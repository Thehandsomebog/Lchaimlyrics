const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const code = fs.readFileSync(path.join(root, 'js/main.js'), 'utf8');

function runtime(overrides = {}) {
    const events = [];
    const context = {
        URL, URLSearchParams, console,
        document: { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } },
        window: { location: { origin: 'https://lchaimlyrics.com' }, requestAnimationFrame(fn) { fn(); } },
        gtag: (...args) => events.push(args), ...overrides
    };
    vm.createContext(context);
    vm.runInContext(code, context);
    return { context, events };
}

test('homepage scripts parse without dependencies', () => {
    new vm.Script(code);
    new vm.Script(fs.readFileSync(path.join(root, 'js/languages.js'), 'utf8'));
    new vm.Script(fs.readFileSync(path.join(root, 'js/vinyl.js'), 'utf8'));
});

test('an arbitrary thank-you URL cannot report a purchase', () => {
    const { context, events } = runtime({
        document: { addEventListener() {}, querySelector() { return { classList: { add() {} } }; } },
        window: { location: { search: '?plan=essential&value=1&session_id=fake' }, requestAnimationFrame(fn) { fn(); } }
    });
    context.initThankYouPage();
    context.initThankYouPage();
    assert.deepEqual(events, []);
    assert.equal(context.trackThankYouPurchase, undefined);
    assert.equal(context.ensureThankYouTransactionId, undefined);
});

test('only known package aliases are accepted', () => {
    const { context } = runtime();
    assert.equal(context.getSongPlan('simcha').key, 'simcha-special');
    assert.equal(context.getSongPlan("L’Dor V’Dor").key, 'ldor-vdor');
    assert.equal(context.getSongPlan('attacker@email.example').known, false);
});

test('questionnaire URLs only allow same-origin or HTTPS Tally', () => {
    const { context } = runtime();
    for (const url of ['javascript:alert(1)', 'https://evil.example', 'http://tally.so/r/a', 'https://tally.so.evil.example']) {
        assert.equal(context.sanitizeQuestionnaireUrl(url), '');
    }
    assert.equal(context.sanitizeQuestionnaireUrl('https://tally.so/r/QK7l77'), 'https://tally.so/r/QK7l77');
});

test('direct brief clicks are tracked without personal data', () => {
    const handlers = {};
    const link = { href: 'https://tally.so/r/QK7l77?plan=essential&email=private@example.com', dataset: {},
        hasAttribute() { return false; }, addEventListener(event, fn) { handlers[event] = fn; } };
    const { context, events } = runtime({ document: { addEventListener() {}, querySelectorAll() { return [link]; } } });
    context.initFunnelTracking(); handlers.click();
    assert.equal(events[0][1], 'brief_link_click');
    assert.equal(events[0][2].plan, 'essential');
    assert.ok(!JSON.stringify(events).includes('private@'));
});

test('smooth scroll respects reduced motion and focuses the destination', () => {
    let handler, scroll, focused = false;
    const target = { hasAttribute() { return true; }, focus() { focused = true; }, getBoundingClientRect() { return { top: 300 }; } };
    const anchor = { addEventListener(event, fn) { handler = fn; }, getAttribute() { return '#main-content'; } };
    const { context } = runtime({
        document: { addEventListener() {}, querySelectorAll() { return [anchor]; }, getElementById() { return target; }, querySelector() { return { offsetHeight: 80 }; } },
        window: { scrollY: 0, matchMedia() { return { matches: true }; }, history: { pushState() {} }, scrollTo(value) { scroll = value; } }
    });
    context.initSmoothScroll(); handler.call(anchor, { preventDefault() {} });
    assert.equal(scroll.behavior, 'auto'); assert.equal(focused, true);
});

test('native samples pause one another and only report one play each', () => {
    const makePlayer = id => ({ dataset: { sampleId: id }, events: {}, paused: false,
        pause() { this.paused = true; }, addEventListener(event, fn) { this.events[event] = fn; } });
    const a = makePlayer('chuppah'), b = makePlayer('henna');
    const { context, events } = runtime({ document: { addEventListener() {},
        querySelectorAll(selector) { return selector === 'audio' ? [a, b] : []; } } });
    context.initAudioPlayers(); a.events.play(); assert.equal(events.length, 0);
    a.events.playing(); a.events.playing();
    assert.equal(b.paused, true); assert.equal(events.length, 1);
    b.events.play(); b.events.playing(); assert.equal(a.paused, true); assert.equal(events.length, 2);
    a.dataset.sampleId = 'ari-grandpas-beat';
    a.events.playing(); a.events.playing();
    a.dataset.sampleId = 'chuppah';
    a.events.playing();
    assert.equal(events.length, 3);
});

test('mobile navigation closes on Escape and restores toggle focus', () => {
    const attrs = new Map(), panelAttrs = new Map(), handlers = {};
    let open = false, focused = false;
    const panel = { id: '', setAttribute(k, v) { panelAttrs.set(k, v); }, toggleAttribute(k, v) { panelAttrs.set(k, v); } };
    const toggle = { setAttribute(k, v) { attrs.set(k, v); }, addEventListener(k, fn) { handlers[k] = fn; }, focus() { focused = true; } };
    const nav = { classList: { toggle(k, v) { open = v; }, contains() { return open; } },
        querySelector() { return panel; }, querySelectorAll() { return []; }, addEventListener() {}, contains() { return false; } };
    const { context } = runtime({ document: { addEventListener(k, fn) { if (k === 'keydown') handlers[k] = fn; },
        querySelector(selector) { return selector === '.nav' ? nav : toggle; } }, window: { addEventListener() {} } });
    context.initMobileNav(); handlers.click(); assert.equal(attrs.get('aria-expanded'), 'true');
    handlers.keydown({ key: 'Escape' }); assert.equal(attrs.get('aria-expanded'), 'false');
    assert.equal(panelAttrs.get('inert'), true); assert.equal(focused, true);
});

test('brief starter updates Tally parameters and celebration link without personal data', () => {
    const makeBtn = (dataset, pressed = false) => {
        const attrs = new Map([['aria-pressed', String(pressed)]]);
        const handlers = {};
        return {
            dataset,
            handlers,
            getAttribute(k) { return attrs.get(k); },
            setAttribute(k, v) { attrs.set(k, v); },
            addEventListener(k, fn) { handlers[k] = fn; }
        };
    };
    const wedding = makeBtn({ occasionOption: 'wedding', ctaLabel: 'Start My Wedding Song', pageHref: 'custom-wedding-song.html', pageLabel: 'Explore Wedding Songs →' }, true);
    const henna = makeBtn({ occasionOption: 'henna', ctaLabel: 'Start My Henna Song', pageHref: 'henna-party-song.html', pageLabel: 'Explore Henna Songs →' }, false);
    const male = makeBtn({ vocalistOption: 'male' }, false);
    const undecided = makeBtn({ vocalistOption: 'undecided' }, true);
    const ctaAttrs = new Map([['href', 'https://tally.so/r/QK7l77?source=lchaimlyrics']]);
    const cta = {
        textContent: 'Start My Song',
        getAttribute(k) { return ctaAttrs.get(k); },
        setAttribute(k, v) { ctaAttrs.set(k, v); }
    };
    const pageAttrs = new Map();
    const pageLink = {
        textContent: '',
        setAttribute(k, v) { pageAttrs.set(k, v); }
    };
    const starter = {
        querySelectorAll(s) {
            if (s === '[data-occasion-option]') return [wedding, henna];
            if (s === '[data-vocalist-option]') return [undecided, male];
            return [];
        },
        querySelector(s) {
            if (s === '[data-starter-cta]') return cta;
            if (s === '[data-starter-page-link]') return pageLink;
            return null;
        }
    };
    const { context } = runtime({
        document: { addEventListener() {}, querySelector(s) { return s === '[data-brief-starter]' ? starter : null; }, querySelectorAll() { return []; } }
    });
    context.initBriefStarter();
    assert.equal(ctaAttrs.get('href'), 'https://tally.so/r/QK7l77?source=lchaimlyrics&occasion=wedding&occasion_choice=Wedding+Simcha');
    henna.handlers.click();
    male.handlers.click();
    assert.equal(ctaAttrs.get('href'), 'https://tally.so/r/QK7l77?source=lchaimlyrics&occasion=henna&vocalist=male&occasion_choice=Henna&voice_choice=Male+Voice');
    undecided.handlers.click();
    assert.equal(new URL(ctaAttrs.get('href')).searchParams.has('voice_choice'), false);
    assert.equal(cta.textContent, 'Start My Henna Song');
    assert.equal(pageAttrs.get('href'), 'henna-party-song.html');
});

test('blog filters narrow cards by category and search query', () => {
    const makeCard = (category, text) => ({
        hidden: false,
        textContent: `${category} ${text}`,
        querySelector() { return { textContent: category }; }
    });
    const cards = [
        makeCard('Weddings', 'First dance ideas'),
        makeCard('Henna Parties', 'Moroccan henna music')
    ];
    const searchHandlers = {};
    const searchInput = { value: '', addEventListener(k, fn) { searchHandlers[k] = fn; } };
    const allAttrs = new Map([['aria-pressed', 'true']]);
    const hennaAttrs = new Map([['aria-pressed', 'false']]);
    const btnHandlers = {};
    const allBtn = { dataset: { blogCategory: 'all' }, setAttribute(k, v) { allAttrs.set(k, v); }, addEventListener(k, fn) { btnHandlers.all = fn; } };
    const hennaBtn = { dataset: { blogCategory: 'henna' }, setAttribute(k, v) { hennaAttrs.set(k, v); }, addEventListener(k, fn) { btnHandlers.henna = fn; } };
    const countLabel = { textContent: '' };
    const emptyState = { hidden: true };
    const rootEl = {
        querySelector(s) {
            if (s === '[data-blog-search]') return searchInput;
            if (s === '[data-blog-count]') return countLabel;
            if (s === '[data-blog-empty]') return emptyState;
            return null;
        },
        querySelectorAll(s) {
            if (s === '[data-blog-category]') return [allBtn, hennaBtn];
            if (s === '.blog-card') return cards;
            return [];
        }
    };
    const { context } = runtime({
        document: { addEventListener() {}, querySelector(s) { return s === '[data-blog-filter-root]' ? rootEl : null; }, querySelectorAll() { return []; } }
    });
    context.initBlogFilters();
    assert.equal(countLabel.textContent, 'Showing 2 of 2 guides');
    btnHandlers.henna();
    assert.equal(cards[0].hidden, true);
    assert.equal(cards[1].hidden, false);
    assert.equal(countLabel.textContent, 'Showing 1 of 2 guides');
    searchInput.value = 'unmatched';
    searchHandlers.input();
    assert.equal(emptyState.hidden, false);
});

function deckFixture() {
    function element() {
        return { attributes:{}, children:[], handlers:{}, dataset:{}, style:{setProperty(){}},
            append(x){this.children.push(x);}, replaceChildren(){this.children=[];},
            getAttribute(k){return this.attributes[k];}, setAttribute(k,v){this.attributes[k]=v;},
            addEventListener(k,fn){(this.handlers[k] ||= []).push(fn);},
            async emit(k){for(const fn of this.handlers[k]||[]) await fn();} };
    }
    const controls={button:element(),input:element(),output:element(),svg:element(),'[role=status]':element()};
    const deck={...element(),querySelector:s=>controls[s]};
    const audio={...element(), controls:true, paused:true, readyState:1, duration:243, currentTime:0,
        dataset:{start:'67',duration:'20',sampleId:'chuppah-preview'},after(){},
        async play(){this.paused=false;await this.emit('play');await this.emit('playing');},
        pause(){if(!this.paused){this.paused=true;this.emit('pause');}}};
    const {context,events}=runtime({document:{querySelectorAll:()=>[audio],addEventListener(){},createElement:()=>deck,createElementNS:()=>element()}});
    context.initAudioPlayers();
    return {audio,controls,events};
}

test('excerpt starts at the cue, seeks relatively, pauses, resets and only counts once', async () => {
    const {audio,controls,events}=deckFixture();
    await controls.button.emit('click');
    assert.equal(audio.currentTime,67);
    assert.equal(controls.button.attributes['aria-pressed'],'true');
    controls.input.value=50;
    await controls.input.emit('input');
    assert.equal(audio.currentTime,77);
    assert.equal(controls.output.textContent,'0:10 / 0:20');
    audio.currentTime=87;
    await audio.emit('timeupdate');
    assert.equal(audio.paused,true);
    assert.equal(audio.currentTime,67);
    await controls.button.emit('click');
    await controls.button.emit('click');
    assert.equal(events.length,1);
});

test('failed playback leaves a usable control and accessible message', async () => {
    const {audio,controls,events}=deckFixture();
    audio.play=async()=>{throw Error('unavailable')};
    await controls.button.emit('click');
    assert.match(controls['[role=status]'].textContent,/could not play/);
    assert.equal(controls.button.attributes['aria-pressed'],'false');
    assert.equal(events.length,0);
});

test('every service page routes both samples and orders to the builder with the correct defaults',()=>{
    const oldPages={
        'custom-wedding-song.html':'wedding', 'bar-mitzvah-song.html':'bar-mitzvah',
        'bat-mitzvah-song.html':'bat-mitzvah','henna-party-song.html':'henna',
        'custom-anniversary-song.html':'anniversary','custom-birthday-song.html':'birthday',
        'jewish-engagement-song.html':'engagement'
    };
    const pages={...oldPages,'baby-naming-song.html':'brit','memorial-song.html':'memorial',
        'just-because-song.html':'just-because','milestone-birthday-song.html':'milestone-birthday',
        'jewish-holiday-song.html':'jewish-holiday','proposal-song.html':'proposal'};
    assert.deepEqual(fs.readdirSync(root).filter(name=>name.endsWith('-song.html')).sort(),Object.keys(pages).sort());
    for(const [file,occasion] of Object.entries(pages)){
        const page=fs.readFileSync(path.join(root,file),'utf8');
        assert.match(page,/30-second/,file);
        assert.doesNotMatch(page,/private 20-second/,file);
        const links=[...page.matchAll(/href="((?:https:\/\/tally\.so\/r\/(?:QK7l77|Eq17lA)|\/builder\.html)[^"]+)"/g)]
            .map(m=>({href:m[1].replaceAll('&amp;','&'),dataset:{}}));
        const location={origin:'https://lchaimlyrics.com',pathname:'/'+file,search:'?ref_code=d001&name=PRIVATE'};
        if (oldPages[file]){
            assert.match(page,/14 days of delivery/,file);
            const orders=links.filter(link=>link.href.includes('QK7l77')).map(link=>new URL(link.href));
            assert.ok(orders.every(url=>url.searchParams.get('occasion')===occasion),file);
            assert.deepEqual(orders.map(url=>url.searchParams.get('plan')).filter(Boolean),['essential','simcha-special','ldor-vdor'],file);
            assert.ok(links.some(link=>link.href.includes('Eq17lA')),file);
        }
        const {context}=runtime({location,document:{addEventListener(){},querySelectorAll(){return links;}}});
        context.initBuilderLinks();
        const routes=links.map(link=>new URL(link.href));
        assert.ok(routes.some(url=>url.searchParams.get('mode')==='preview'),file);
        assert.ok(routes.some(url=>!url.searchParams.has('mode')),file);
        for(const url of routes) {
            assert.equal(url.origin,location.origin,file);
            assert.equal(url.pathname,'/builder.html',file);
            assert.equal(url.searchParams.get('occasion'),occasion,file);
            assert.equal(url.searchParams.get('ref_code'),'d001',file);
            assert.doesNotMatch(url.href,/PRIVATE/);
        }
        if(oldPages[file])assert.deepEqual(routes.map(url=>url.searchParams.get('plan')).filter(Boolean),['essential','simcha-special','ldor-vdor'],file);
    }
});

test('lyric inputs stay out of links and analytics',()=>{
    const nodes={'#first':{value:'Maya'},'#place':{value:'<b>Miami</b>'},'#verse-result':{},a:{href:'https://tally.so/r/QK7l77'},button:{addEventListener(k,fn){this.click=fn;}}};
    const box={querySelector:s=>nodes[s]};
    const {context,events}=runtime({document:{addEventListener(){},getElementById:()=>box,querySelectorAll:()=>[]}});
    context.initLyricPreview();
    nodes.button.click();
    assert.match(nodes['#verse-result'].textContent,/Maya/);
    assert.match(nodes['#verse-result'].textContent,/<b>Miami/);
    assert.equal(nodes.a.href,'https://tally.so/r/QK7l77');
    assert.equal(events.length,0);
});

test('private report separates confirmed payments, partial briefs, duplicates and unmatched payments', async () => {
    const {report, catalog} = require('../scripts/order-report.cjs');
    const links = [...catalog().keys()].map((url, i) => ({url, livemode: true, id: 'link_' + i}));
    const tally = async url => {
        assert.equal(url.searchParams.get('filter'), 'completed');
        const page = Number(url.searchParams.get('page'));
        return {page, hasMore: page === 1, submissions: [
            {formId:'QK7l77', id:'one', isCompleted:true, responses:[{answer:'private name'}]},
            {formId:'QK7l77', id:'partial', isCompleted:false},
            {formId:'QK7l77', id:'two', isCompleted:page === 2}
        ]};
    };
    const stripe = async url => {
        if (url.pathname.endsWith('/payment_links')) return {has_more:false, data:links};
        const id = url.searchParams.get('payment_link');
        if (id !== 'link_0') return {has_more:false, data:[]};
        const paid = {id:'one', livemode:true, payment_link:id, mode:'payment', status:'complete',
            payment_status:'paid', client_reference_id:'brief_one'};
        if (!url.searchParams.has('starting_after')) return {has_more:true, data:[paid]};
        return {has_more:false, data:[paid, {...paid,id:'two'}, {...paid,id:'three',client_reference_id:'brief_partial'},
            {...paid,id:'four',payment_status:'unpaid'}, {...paid,id:'five',livemode:false}, {...paid,id:'six',status:'open'}]};
    };
    assert.deepEqual(await report(tally, stripe), {
        completedBriefs:2, paidCheckoutsBeforeRefunds:3,
        byPackage:{essential:3,'simcha-special':0,'ldor-vdor':0},
        briefsWithMatchingPayment:1, unmatchedPayments:1, additionalPaymentsForMatchedBriefs:1
    });
    await assert.rejects(report(tally, async () => ({has_more:false, data:[]})), /live package links/);
});

test('every static order link matches the editable Tally defaults, including with JS off', () => {
    const {context} = runtime();
    const catalog = require('../config/packages.json').packages;
    const pages = require('../config/public-pages.json');
    let priced = 0;
    const occasions = new Set();
    for (const file of pages) {
        const page = fs.readFileSync(path.join(root, file), 'utf8');
        for (const [,href] of page.matchAll(/href="(https:\/\/tally\.so\/r\/QK7l77[^"]+)"/g)) {
            const url = new URL(href.replaceAll('&amp;', '&'));
            const params = url.searchParams;
            const expected = context.syncBriefChoices(new URL(url)).searchParams;
            assert.equal(params.get('occasion_choice'), expected.get('occasion_choice'), file);
            assert.equal(params.get('package_choice'), expected.get('package_choice'), file);
            if (params.has('occasion')) occasions.add(params.get('occasion_choice'));
            if (params.has('plan')) {
                const plan = catalog[params.get('plan')];
                assert.equal(params.get('package_choice'), plan.name + ' · $' + plan.price.toFixed(2));
                priced++;
            }
        }
    }
    assert.equal(priced, 24);
    assert.deepEqual([...occasions].sort(), ['Anniversary','Bar Mitzvah','Bat Mitzvah','Birthday','Engagement','Henna','Wedding Simcha']);
});

test('legacy links pass only valid selections to Tally and never include personal inputs', () => {
    const {context} = runtime();
    const base = 'https://tally.so/r/QK7l77';
    const prefs = new URLSearchParams('occasion=bat-mitzvah&vocalist=female&name=PRIVATE&source=PRIVATE');
    const url = new URL(context.buildQuestionnaireUrl(base, context.getSongPlan('ldor'), prefs));
    assert.equal(url.searchParams.get('package_choice'), "L'Dor V'Dor · $389.54");
    assert.equal(url.searchParams.get('occasion_choice'), 'Bat Mitzvah');
    assert.equal(url.searchParams.get('voice_choice'), 'Female Voice');
    assert.ok(!url.href.includes('PRIVATE'));
    const bad = new URLSearchParams('occasion=unknown&vocalist=other&package_choice=changed');
    assert.equal(context.buildQuestionnaireUrl(base, context.getSongPlan(null), bad), base + '?source=lchaimlyrics');
});

test('preview clicks are distinct from paid briefs and pass only permitted referral codes', () => {
    for (const [code, expected] of [['d003','d003'], ['person@example.com','p01'], ['r01','r01'], ['p99','p01']]) {
        let click;
        const link = {href:'https://tally.so/r/Eq17lA?ref_code=p01',
            addEventListener(name, handler) { click = handler; }};
        const {context,events} = runtime({
            document:{addEventListener(){},querySelectorAll(){return [link];}},
            window:{location:{origin:'https://lchaimlyrics.com',search:'?ref_code='+code+'&name=PrivateName'}}
        });
        context.initFunnelTracking();
        click();
        assert.equal(link.href, 'https://tally.so/r/Eq17lA?ref_code='+expected);
        assert.equal(events.length, 1);
        assert.equal(events[0][1], 'preview_request_click');
        assert.equal(events[0][2].placement, expected);
        assert.doesNotMatch(JSON.stringify(events), /PrivateName|example.com/);
    }
});

test('pilot is available on both mitzvah pages, the homepage and two related guides', () => {
    const pages = require('../config/public-pages.json');
    const placements = pages.flatMap(file => {
        const html=fs.readFileSync(path.join(root,file),'utf8');
        const links=[...html.matchAll(/href="https:\/\/tally\.so\/r\/Eq17lA\?ref_code=(p\d+)"/g)];
        if (links.length) assert.match(html,/QK7l77|href="\/(bar|bat)-mitzvah-song.html"/);
        return links.map(m=>m[1]);
    });
    assert.deepEqual(placements.sort(), ['p01','p02','p03','p04','p05','p06']);
});

test('blog preview links reach the correct song builder without exposing arbitrary URL parameters',()=>{
    for(const file of require('../config/public-pages.json').filter(name=>name.startsWith('blog/'))){
        const page=fs.readFileSync(path.join(root,file),'utf8');
        const links=[...page.matchAll(/href="(https:\/\/tally\.so\/r\/Eq17lA[^"]*)"/g)]
            .map(m=>({href:m[1].replaceAll('&amp;','&'),dataset:{}}));
        assert.equal(links.length,1,file);
        assert.match(page,/30-second/,file);
        const location={origin:'https://lchaimlyrics.com',pathname:'/'+file,search:'?name=PRIVATE'};
        const {context}=runtime({location,document:{addEventListener(){},querySelectorAll(){return links;}}});
        context.initBuilderLinks();
        const dest=new URL(links[0].href);
        assert.equal(dest.pathname,'/builder.html',file);
        assert.equal(dest.searchParams.get('mode'),'preview',file);
        if(file.includes('montage')) assert.equal(dest.searchParams.get('moment_choice'),'Montage');
        else if(file!=='blog/index.html') assert.ok(dest.searchParams.get('occasion'),file);
        assert.doesNotMatch(dest.href,/PRIVATE/);
    }
});

test('One listening room defaults to Shir HaShirim and pairs each full track with artwork, a story and an occasion', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const tracks = [...html.matchAll(/<button [^>]*data-recording="([^"]+)"[^>]*data-cover="([^"]+)"[^>]*><img [^>]*src="([^"]+)"/g)];
    const stories = [...html.matchAll(/<div class="song-context"( hidden)?>\s*<p class="song-story">([^<]+)<\/p>\s*<div class="lp-links"><a href="([^"]+)"/g)];
    const recordings = [...html.matchAll(/data-audio="([^"]+)"/g)].map(row => row[1]);
    assert.equal((html.match(/<audio\b/g) || []).length, 1);
    assert.doesNotMatch(html, /class="library"/);
    assert.equal(tracks.length, 6);
    assert.equal(stories.length, tracks.length);
    assert.equal(recordings.length, tracks.length);
    assert.equal(recordings[0], '/assets/audio/Shir%20HaShirim.mp3');
    assert.match(fs.readFileSync(path.join(root, 'js/vinyl.js'), 'utf8'), /\n    choose\(0\);/);
    assert.equal(new Set(stories.map(row => row[2])).size, tracks.length);
    assert.equal(new Set(recordings).size, tracks.length);
    const occasions = ['wedding','wedding','henna','bar-mitzvah','bat-mitzvah','engagement'];
    for (const [i, src] of recordings.entries()) {
        assert.doesNotMatch(src, /-clip\.mp3$/);
        assert.ok(fs.existsSync(path.join(root, decodeURIComponent(src))));
        assert.ok(html.includes('href="' + src + '"'));
        assert.equal(Boolean(stories[i][1]), i !== 0);
        const url = new URL(stories[i][3].replaceAll('&amp;', '&'), 'https://lchaimlyrics.com');
        assert.equal(url.pathname, '/builder.html');
        assert.equal(url.searchParams.get('occasion'), occasions[i]);
        if (!i) assert.equal(url.searchParams.get('moment_choice'), 'Chuppah');
    }
    const disc = html.match(/<g id="label"[^>]*>\s*<image [^>]*href="([^"]+)"/);
    const jacket = html.match(/<g id="jacket"[^>]*>.*?<image [^>]*href="([^"]+)"/);
    assert.equal(disc?.[1], tracks[0][2]);
    assert.equal(jacket?.[1], disc[1]);
    for (const column of [1, 2, 3]) assert.equal(new Set(tracks.map(t => t[column])).size, tracks.length);
    for (const [, id, cover, thumb] of tracks) {
        assert.ok(fs.existsSync(path.join(root, cover)));
        assert.ok(fs.existsSync(path.join(root, thumb)));
        assert.ok(html.includes('data-recording="' + id + '"'));
    }
});

test('Mitzvah landing pages preserve the selected moment and occasion in the song builder', () => {
    const {initialState} = require('../js/builder.js');
    for (const moment of ['Montage','Entrance']) {
        const name = 'mitzvah-' + moment.toLowerCase() + '-songs.html';
        const html = fs.readFileSync(path.join(root, name), 'utf8');
        const links = [...html.matchAll(/href="\/builder.html\?([^"]+)"/g)];
        const choices = links.map(([, query]) => initialState('?' + query.replaceAll('&amp;', '&')));
        assert.deepEqual(choices.map(s => [s.occasion, s.moment, s.mode]), [
            ['bar-mitzvah', moment, 'order'], ['bat-mitzvah', moment, 'order'], ['', moment, 'preview']
        ]);
        for (const file of ['index.html', 'bar-mitzvah-song.html', 'bat-mitzvah-song.html']) {
            assert.ok(fs.readFileSync(path.join(root, file), 'utf8').includes('href="/' + name + '"'));
        }
    }
});

test('Timing tools update minutes, cue points and invalid entries locally', () => {
    const script = fs.readFileSync(path.join(root,'js/mitzvah-timing.js'), 'utf8');
    for (const [timing,values,result] of [
        ['montage', [100,3,9], '5:09 estimated runtime'],
        ['ceremony', [8,37,5], 'First step at 0:08 · Chuppah at 0:45 · Music ends at 0:50'],
        ['reception', [10,80,30], 'First dance at 0:10 · Invite guests at 1:30 · Next track at 2:00'],
        ['entrance', [5,12,45], 'Doors at 0:05 · Dance floor at 0:17 · Next track at 1:02']
    ]) {
        const inputs = values.map(valueAsNumber => ({valueAsNumber,validity:{valid:true}}));
        const output = {};
        let update;
        const planner = {dataset:{timing},hidden:true,querySelectorAll:()=>inputs,querySelector:()=>output,
            addEventListener(type,handler) {assert.equal(type,'input'); update=handler;}};
        vm.runInNewContext(script,{document:{querySelector:()=>planner}});
        assert.equal(planner.hidden,false);
        assert.equal(output.textContent,result);
        inputs[0].validity.valid=false;
        update();
        assert.match(output.textContent,/whole number/);
    }
});

test('Wedding pages open the correct brief for the chuppah, dance and entrance', () => {
    const { initialState } = require('../js/builder.js');
    for (const [page, expected] of [
        ['ceremony', [['Chuppah','order'],['Chuppah','preview']]],
        ['reception', [['First dance','order'],['Entrance','order'],['First dance','preview']]]
    ]) {
        const file = 'jewish-wedding-' + page + '-songs.html';
        const html = fs.readFileSync(path.join(root,file),'utf8');
        const links = [...html.matchAll(/href="\/builder.html\?([^"]+)"/g)];
        const choices = links.map(([, query]) => initialState('?' + query.replaceAll('&amp;', '&')));
        assert.deepEqual(choices.map(s => [s.occasion, s.moment, s.mode]),
            expected.map(([moment, mode]) => ['wedding', moment, mode]));
        for (const from of ['index.html', 'custom-wedding-song.html']) {
            assert.ok(fs.readFileSync(path.join(root,from),'utf8').includes('href="/'+file+'"'));
        }
    }
});

test('Every published blog article has a single card on the blog index', () => {
    const articles = require('../config/public-pages.json').filter(f => f.startsWith('blog/') && f !== 'blog/index.html');
    const index = fs.readFileSync(path.join(root,'blog/index.html'),'utf8');
    const cards = [...index.matchAll(/<article class="blog-card">\s*<a href="\/([^"]+)"/g)];
    assert.deepEqual(cards.map(m => m[1]).sort(),articles.sort());
    assert.ok(index.includes('Showing ' + articles.length + ' of ' + articles.length + ' guides'));
});

test('Hebrew celebration demos have distinct recordings, previews and readable lyrics', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const builder = fs.readFileSync(path.join(root, 'js/builder.js'), 'utf8');
    const lyrics = [...html.matchAll(/<div id="text-([^"]+)" hidden>([\s\S]*?)<\/div>/g)];
    assert.equal(lyrics.length, 3);
    const tracks = [...html.matchAll(/data-audio="([^"]+)" data-recording="([^"]+)"/g)].slice(3);
    const excerpts = [], songs = [];
    assert.equal(tracks.length, 3);
    for (const [, src, id] of tracks) {
        assert.ok(html.includes('data-text="text-' + id + '"'));
        const record = lyrics.find(row => row[1] === id)?.[2];
        assert.ok(record);
        assert.match(record, /lang="he" dir="rtl" translate="no">\s*<strong>[א-ת]/);
        const preview = '/assets/audio/' + id + '-clip.mp3';
        assert.ok(builder.includes(path.basename(preview)));
        assert.equal(src, '/assets/audio/' + id + '.mp3');
        const clip = fs.readFileSync(path.join(root, preview));
        const full = fs.readFileSync(path.join(root, src));
        assert.ok(clip.length > 0 && full.length > clip.length);
        // Compare the audio payload independently of variable artwork and ID3 tags.
        for (const [data, seen] of [[clip, excerpts], [full, songs]]) {
            const tag = data.toString('ascii', 0, 3) === 'ID3'
                ? 10 + data.subarray(6, 10).reduce((n, x) => n * 128 + x, 0) : 0;
            const payload = data.subarray(tag);
            assert.ok(payload.length > 0 && !seen.some(other => other.equals(payload)));
            seen.push(payload);
        }
    }
});

test('Simcha gallery has seven distinct illustrations and all 17 occasion destinations', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const section = html.match(/<section [^>]*id="celebrations"[\s\S]*?<\/section>/)[0];
    const cards = [...section.matchAll(/<a class="simcha-card" href="([^"]+)">\s*<img src="([^"]+)"[^>]*loading="lazy"[^>]*>\s*<h3>([^<]+)<\/h3>/g)];
    assert.equal(cards.length, 7);
    assert.equal(cards[0][3], 'Weddings');
    assert.equal(new Set(cards.map(card => card[2])).size, 7);
    for (const [, dest, image] of cards) {
        assert.ok(fs.existsSync(path.join(root, dest)));
        assert.ok(fs.existsSync(path.join(root, image)));
    }
    assert.equal(new Set([...section.matchAll(/<a [^>]*href="([^"]+)"/g)].map(match => match[1])).size, 17);
    assert.match(section, /<summary>More occasions<\/summary>/);
});

test('Celebration cards enter once and work without animation when reduced motion is enabled', () => {
    const seen = new Set(), pending = new Set();
    const card = { classList: { add(name) { seen.add(name); } } };
    let reveal;
    class Observer {
        constructor(fn) { reveal = fn; }
        observe(element) { pending.add(element); }
        unobserve(element) { pending.delete(element); }
    }
    const {context} = runtime({
        document: {addEventListener() {}, querySelector: s => s === '.simcha-gallery' ? {children:[card]} : null},
        window: {IntersectionObserver: Observer, matchMedia: () => ({matches:true})}, IntersectionObserver: Observer
    });
    context.initCelebrationGallery();
    assert.equal(pending.size, 0);
    context.window.matchMedia = () => ({matches:false});
    context.initCelebrationGallery();
    assert.ok(pending.has(card));
    reveal([{target:card,isIntersecting:false}]);
    assert.equal(seen.size, 0);
    reveal([{target:card,isIntersecting:true}]);
    assert.ok(seen.has('has-entered'));
    assert.equal(pending.size, 0);
});

test('Package illustrations, terms and order links agree across all eight comparisons', () => {
    const config = JSON.parse(fs.readFileSync(path.join(root, 'config/packages.json'), 'utf8'));
    const files = ['index.html', ...fs.readdirSync(root).filter(name => name.endsWith('-song.html'))];
    const comparisons = files.map(file => fs.readFileSync(path.join(root, file), 'utf8')
        .match(/<section id="pricing"[^>]*>[\s\S]*?<\/section>/)?.[0]).filter(Boolean);
    assert.equal(comparisons.length, 8);
    const extras = comparisons[0].match(/<dl class="extras-menu">[\s\S]*?<\/dl>/)[0];
    assert.equal((extras.match(/<dt>/g) || []).length, 5);
    for (const section of comparisons) {
        assert.ok(section.includes(extras));
        assert.match(section, /<details>\s*<summary>Our 14-day guarantee<\/summary>/);
        assert.match(section, /href="\/refund.html"/);
        const cards = section.match(/<article class="offer">[\s\S]*?<\/article>/g);
        assert.equal(cards.length, 3);
        for (const [i, plan] of Object.keys(config.packages).entries()) {
            const card = cards[i];
            const image = '/assets/images/package-' + plan + '.webp';
            assert.ok(fs.existsSync(path.join(root, image)));
            assert.ok(card.includes('src="' + image + '"') && card.includes('loading="lazy"'));
            assert.ok(card.includes('data-cost="' + plan + '">$' + config.packages[plan].price + '</strong>'));
            assert.equal((card.match(/<li>/g) || []).length, 4);
            const href = card.match(/<a href="([^"]+)"/)[1].replaceAll('&amp;', '&');
            assert.equal(new URL(href).searchParams.get('plan'), plan);
        }
    }
});

test('Package cards enter independently once and remain usable without an observer', () => {
    const pending = new Set();
    let run;
    class Observer {
        constructor(fn) { run = fn; }
        observe(card) { pending.add(card); }
        unobserve(card) { pending.delete(card); }
    }
    const {context} = runtime({window: {}, IntersectionObserver: Observer});
    const cards = {children: Array.from({length: 3}, () => ({classList: new Set()}))};
    context.initCardMotion(cards);
    assert.equal(pending.size, 0);
    context.window.IntersectionObserver = Observer;
    context.window.matchMedia = () => ({matches:true});
    context.initCardMotion(cards);
    assert.equal(pending.size, 0);
    context.window.matchMedia = () => ({matches:false});
    context.initCardMotion(cards);
    assert.equal(pending.size, 3);
    cards.children.forEach((target, i) => {
        run([{target, isIntersecting:false}]);
        assert.equal(target.classList.size, 0);
        run([{target, isIntersecting:true}]);
        assert.ok(target.classList.has('has-entered'));
        assert.equal(pending.size, 2-i);
    });
});

test('Homepage FAQ opens the free sample answer and matches the published FAQPage data', () => {
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const faq = html.match(/<section [^>]*id="faq"[^>]*>([\s\S]*?)<\/section>/)[1];
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const questions = schema['@graph'].find(item => item['@type'] === 'FAQPage').mainEntity;
    const rows = [...faq.matchAll(/<details name="studio-faq"( open)?>\s*<summary>(.*?)<\/summary>\s*<p>(.*?)<\/p>/gs)];
    assert.equal(rows.length, questions.length);
    assert.equal(rows[0][2], 'How does the free sample work?');
    rows.forEach(([, open, title, answer], index) => {
        assert.equal(Boolean(open), index === 0);
        assert.equal(title, questions[index].name);
        assert.equal(answer.replace(/<[^>]+>/g, ''), questions[index].acceptedAnswer.text);
    });
    assert.match(faq, /href="mailto:hello@lchaimlyrics\.com">Ask the studio/);
    assert.ok(fs.existsSync(path.join(root, faq.match(/<img src="([^"]+)"/)[1])));
});
