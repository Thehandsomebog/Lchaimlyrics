/**
 * Private, read-only reconciliation for the live store. Run locally with Node 22:
 * node scripts/order-report.cjs
 * Supply TALLY_API_KEY and STRIPE_READ_KEY via the environment, never in public
 * files. Use a restricted live Stripe key with read access to Payment Links
 * and Checkout Sessions only. No data is saved, logged by customer, or sent to GA.
 *
 * For matching, append ?client_reference_id=brief_<Submission ID> to each
 * Tally redirect using its dynamic Submission ID field. Older payments and
 * direct checkout links count as paid but remain unmatched. A reference is
 * for reporting only, never an authorization to fulfill or release a recording.
 * Covers all available history for the three current links, before refunds.
 */
const fs = require('node:fs');
const path = require('node:path');

function catalog() {
    const html = fs.readFileSync(path.join(__dirname, '..', 'questionnaire.html'), 'utf8');
    const plans = new Map();
    for (const [,url,plan] of html.matchAll(/href="(https:\/\/buy\.stripe\.com\/\w+)"[^>]*data-payment-plan="([a-z-]+)"/g)) {
        plans.set(url, plan);
    }
    if (plans.size !== 3) throw Error('Check the payment links on the questionnaire page.');
    return plans;
}

async function read(url, key) {
    const response = await fetch(url, {
        headers: {Authorization: 'Bearer ' + key},
        redirect: 'error', signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) throw Error(url.hostname + ' returned HTTP ' + response.status);
    return response.json();
}

async function* stripeList(endpoint, filter, get) {
    const url = new URL('https://api.stripe.com/v1/' + endpoint);
    url.search = new URLSearchParams({limit: 100, ...filter});
    while (true) {
        const page = await get(url);
        if (!Array.isArray(page.data) || typeof page.has_more !== 'boolean') throw Error('Invalid Stripe page.');
        yield* page.data;
        if (!page.has_more) return;
        const last = page.data.at(-1)?.id;
        if (!last || last === url.searchParams.get('starting_after')) throw Error('Incomplete Stripe pagination.');
        url.searchParams.set('starting_after', last);
    }
}

async function report(getTally, getStripe) {
    const plans = catalog();
    const links = new Map();
    for await (const link of stripeList('payment_links', {}, getStripe)) {
        if (link.livemode && link.id && plans.has(link.url)) links.set(link.id, plans.get(link.url));
    }
    if (new Set(links.values()).size !== plans.size) throw Error('Could not confirm all live package links.');

    const briefs = new Set();
    const url = new URL('https://api.tally.so/forms/QK7l77/submissions?filter=completed');
    for (let page = 1; ; page++) {
        url.searchParams.set('page', String(page));
        const batch = await getTally(url);
        if (batch.page !== page || typeof batch.hasMore !== 'boolean' || !Array.isArray(batch.submissions)) {
            throw Error('Incomplete Tally pagination.');
        }
        for (const entry of batch.submissions) {
            if (entry.formId === 'QK7l77' && entry.isCompleted && entry.id) briefs.add('brief_' + entry.id);
        }
        if (!batch.hasMore) break;
    }

    const paid = new Set(), matched = new Set();
    let unmatched = 0;
    const byPackage = Object.fromEntries([...plans.values()].map(name => [name, 0]));
    for (const [id, plan] of links) {
        const filter = {payment_link: id, status: 'complete'};
        for await (const session of stripeList('checkout/sessions', filter, getStripe)) {
            if (!session.livemode || session.payment_link !== id || session.mode !== 'payment' ||
                session.status !== 'complete' || session.payment_status !== 'paid' ||
                !session.id || paid.has(session.id)) continue;
            paid.add(session.id);
            byPackage[plan]++;
            if (briefs.has(session.client_reference_id)) matched.add(session.client_reference_id);
            else unmatched++;
        }
    }
    return {
        completedBriefs: briefs.size, paidCheckoutsBeforeRefunds: paid.size, byPackage,
        briefsWithMatchingPayment: matched.size, unmatchedPayments: unmatched,
        additionalPaymentsForMatchedBriefs: paid.size - unmatched - matched.size
    };
}

module.exports = {report, catalog};
if (require.main === module) {
    const {TALLY_API_KEY, STRIPE_READ_KEY} = process.env;
    if (!TALLY_API_KEY || !STRIPE_READ_KEY?.startsWith('rk_live_')) {
        console.error('Requires TALLY_API_KEY and a restricted live STRIPE_READ_KEY in the local environment.');
        process.exitCode = 1;
    } else {
        report(url => read(url, TALLY_API_KEY), url => read(url, STRIPE_READ_KEY))
            .then(result => console.log(JSON.stringify(result, null, 2)))
            .catch(error => {
                console.error('Report stopped. Check read access, the payment links and service availability.');
                process.exitCode = 1;
            });
    }
}
