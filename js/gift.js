/* Private song room. Keep tokens in memory and treat all order text as plain text. */
(() => {
    'use strict';
    const tokenPattern = /^[a-f0-9]{64}$/i;
    const statuses = {
        awaiting_payment: 'Waiting for payment',
        preview: 'Preview',
        in_progress: 'In production',
        approval: 'Ready for your review',
        approved: 'Approved for recording',
        changes: 'Changes requested',
        delivered: 'Song delivered'
    };
    const fields = {recipient: 100, sender: 100, title: 140, dedication: 1000, lyrics: 20000};
    const MAX_AUDIO = 20 * 1024 * 1024;
    const MAX_FILE = 29 * 1024 * 1024;

    function safeFile(value, site, api) {
        if (typeof value !== 'string' || !value.trim()) return '';
        try {
            const url = new URL(value, site);
            if (url.username || url.password) return '';
            if (!['https:', 'http:'].includes(url.protocol)) return '';
            if (url.origin === site || (api && url.origin === new URL(api, site).origin)) return url.href;
            if (url.protocol === 'https:' && url.hostname.endsWith('.r2.cloudflarestorage.com')) return url.href;
        } catch { /* Invalid or unavailable media. */ }
        return '';
    }

    function timedLyrics(lines) {
        if (!Array.isArray(lines)) return [];
        return lines.filter(line => line && Number.isFinite(line.time) && line.time >= 0 &&
            typeof line.text === 'string').sort((a, b) => a.time - b.time);
    }

    function parseGift(value) {
        if (value?.format !== 'lchaim-gift-1' || typeof value.audio !== 'string' ||
            value.audio.length > Math.ceil(MAX_AUDIO / 3) * 4 || !/^[a-z0-9+/]+=*$/i.test(value.audio)) {
            throw Error('Choose the original L’Chaim Lyrics gift file.');
        }
        const result = {format: value.format, audio: value.audio};
        for (const [key, limit] of Object.entries(fields)) {
            if (typeof value[key] !== 'string' || value[key].length > limit) throw Error('Invalid gift details.');
            result[key] = value[key].trim();
        }
        if (!result.title || !result.recipient || !result.sender) throw Error('Include a title and both names.');
        return result;
    }

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {safeFile, timedLyrics, parseGift, tokenPattern};
        return;
    }

    const byId = id => document.getElementById(id);
    const songs = byId('songs');
    const status = byId('status');
    const entry = byId('entry');
    const isLibrary = document.body.dataset.page === 'orders';
    const mediaUrl = value => safeFile(value, location.origin, window.studioApi?.origin);
    const studio = (path, data) => window.studioApi(path, data);
    const token = new URLSearchParams(location.hash.slice(1)).get('token');
    if (token) history.replaceState(null, '', location.pathname);

    function el(tag, cls, text) {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        return node;
    }
    function btn(label, click, cls = 'btn btn-secondary') {
        const node = el('button', cls, label);
        node.type = click ? 'button' : 'submit';
        if (click) node.addEventListener('click', click);
        return node;
    }
    function note() {
        const n = el('p', 'fine');
        n.setAttribute('role', 'status');
        return n;
    }
    function panel(title) {
        const section = el('section', 'card');
        section.append(el('h2', '', title));
        return section;
    }
    function link(href, text, name) {
        const a = el('a', name ? 'btn btn-secondary' : '', text);
        a.href = href;
        a.rel = 'noreferrer noopener';
        if (name) a.download = name;
        return a;
    }
    function download(blob, name) {
        const url = URL.createObjectURL(blob);
        link(url, 'Download', name).click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
    function labeled(text, input) {
        const label = el('label','',text);
        label.append(input);
        return label;
    }
    function check(form, text, required = false) {
        const input = el('input');
        input.type = 'checkbox';
        input.required = required;
        const label = el('label', 'check');
        label.append(input, document.createTextNode(text));
        form.append(label);
        return input;
    }
    function message(form, label, max, required) {
        const box = el('textarea');
        box.dir = 'auto';
        box.rows = 4;
        box.maxLength = max;
        box.required = required;
        form.append(labeled(label, box));
        return box;
    }
    function onSubmit(form, task) {
        const report = form.querySelector('[role=status]');
        const button = form.querySelector('button[type=submit]');
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (button.disabled) return;
            button.disabled = true;
            report.textContent = 'One moment…';
            try {
                report.textContent = await task();
            } catch {
                report.textContent = 'We couldn’t complete that request. Try again or contact the studio.';
            } finally {
                button.disabled = false;
            }
        });
    }
    function promptCopy(host, text, label) {
        const box = el('input');
        box.readOnly = true;
        box.value = text;
        host.append(labeled(label, box));
        box.focus();
        box.select();
    }
    function shareControls(label, url, native = false) {
        const box = el('div');
        const report = note();
        box.append(btn(label, async () => {
            report.replaceChildren();
            if (native && navigator.share) {
                try {
                    await navigator.share({title:'L’Chaim Lyrics',url});
                    return;
                } catch (error) {
                    if (error.name === 'AbortError') return;
                }
            }
            try {
                await navigator.clipboard.writeText(url);
                report.textContent = 'Link copied. Send it privately.';
            } catch {
                promptCopy(report, url, 'Copy this link to send it privately');
            }
        }),report);
        return box;
    }

    // QR data never goes through an external generator.
    function qrPanel(url) {
        const details = el('details');
        details.append(el('summary','','Gift QR code'));
        details.addEventListener('toggle', () => {
            if (!details.open || details.querySelector('canvas')) return;
            const cells = giftQR(url);
            const canvas = el('canvas', 'qr');
            canvas.setAttribute('aria-label','QR code for the recipient’s private link');
            const scale = 12;
            canvas.width = canvas.height = (cells.length + 8) * scale;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'white';
            ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle = '#0A2463';
            cells.forEach((row,y) => row.forEach((dark,x) => {
                if (dark) ctx.fillRect((x+4)*scale, (y+4)*scale, scale, scale);
            }));
            details.append(canvas,btn('Save QR image', () => canvas.toBlob(blob => {
                if (blob) download(blob, 'private-song-qr.png');
            })));
        });
        return details;
    }
    function sharing(order) {
        const area = panel('Give the song');
        area.classList.add('actions');
        const valid = key => tokenPattern.test(key) && key !== token;
        const recipient = valid(order.recipientToken);
        const dj = valid(order.djToken) && order.djToken !== order.recipientToken;
        if (!recipient && !dj) return null;
        const gift = key => location.origin + '/gift.html#token=' + key;
        area.append(el('p','fine','Anyone with a link or QR code can open that version. Share only with people you trust.'));
        const row = el('div','row');
        if (recipient) {
            const url = gift(order.recipientToken);
            row.append(shareControls('Copy gift link', url), shareControls('Share gift',url,true));
        }
        if (dj) row.append(shareControls('Forward to DJ',gift(order.djToken),true));
        area.append(row);
        if (recipient) area.append(qrPanel(gift(order.recipientToken)));
        return area;
    }
    function approval(order) {
        const block = panel('Check the words and names');
        block.classList.add('actions');
        block.append(el('p','','Read the lyrics and check the pronunciation before we record.'));
        const words = el('p','sheet',order.pronunciation || 'No pronunciation notes supplied.');
        words.dir = 'auto';
        block.append(el('h3','','Pronunciation'), words);
        if (!order.lyrics && !order.lines?.length) {
            block.append(el('p','','Please contact the studio for the missing lyrics.'));
            return block;
        }
        const form = el('form');
        const select = el('select');
        select.add(new Option('Request changes','edits'));
        select.add(new Option('Approve for recording','approve'));
        form.append(labeled('Your decision',select));
        const changes = message(form,'What should we change?',2000,true);
        const confirm = check(form,'I’ve checked the lyrics and pronunciation. They’re ready to record.');
        const submit = btn('Send changes',null,'btn btn-primary');
        form.append(submit,note());
        const update = () => {
            const approve = select.value === 'approve';
            submit.textContent = approve ? 'Approve for recording' : 'Send changes';
            changes.required = !approve;
            changes.parentElement.hidden = approve;
            confirm.required = approve;
            confirm.parentElement.hidden = !approve;
            confirm.checked = false;
        };
        select.onchange = update;
        update();
        onSubmit(form,async () => {
            const approved = select.value === 'approve';
            if (!approved && !changes.value.trim()) return 'Please describe at least one change.';
            if (approved && !confirm.checked) return 'Check the box to approve the draft.';
            const response = await studio('/approve',{token,id:order.id,draftId:order.draftId,approved,
                changes:approved?'':changes.value.trim()});
            order.status = approved ? 'approved' : 'changes';
            if (!form.isConnected) return '';
            display(order);
            status.textContent = response.message || (approved ? 'Approved for recording.' : 'Changes sent to the studio.');
            return '';
        });
        block.append(form);
        return block;
    }
    function feedback(order) {
        const details = el('details','card actions');
        details.append(el('summary','','Tell us about your experience'));
        const form = el('form');
        const rating = el('select');
        rating.required = true;
        rating.add(new Option('Choose a rating',''));
        for(let n=1;n<=5;n++) rating.add(new Option(n+' of 5',String(n)));
        form.append(labeled('How did we do?',rating));
        const review = message(form,'What worked well or could be better?',1500,true);
        const permission = check(form,'The studio may quote my comments publicly without my name.');
        const media = check(form,'The studio may contact me about a photo or reaction video. Publishing it would need separate permission.');
        form.append(btn('Send feedback',null,'btn btn-primary'),note());
        onSubmit(form, async () => {
            if (!review.value.trim()) return 'Please include a comment.';
            const response = await studio('/review',{token,id:order.id,rating:Number(rating.value),
                review:review.value.trim(),permission:permission.checked,mediaPermission:media.checked});
            order.reviewed = true;
            const result = note();
            result.textContent = response.message || 'Thank you for sharing your feedback.';
            details.replaceWith(result);
            return '';
        });
        details.append(form);
        return details;
    }
    function lyricSheet(order, audio) {
        const card = panel('Lyrics');
        const heading = el('div','print-heading');
        heading.append(el('h2','',order.title || 'L’Chaim Lyrics'),el('p','',order.recipient || ''));
        card.prepend(heading);
        const sheet = el('div','sheet');
        sheet.dir = 'auto';
        const lines = timedLyrics(order.lines);
        if (lines.length) {
            const nodes = lines.map(line => el('span','line',line.text || ' '));
            sheet.append(...nodes);
            if (audio) {
                let active = -1;
                audio.addEventListener('timeupdate', () => {
                    let next = -1;
                    for (let i=0; i<lines.length && lines[i].time<=audio.currentTime; i++) next = i;
                    if (next === active) return;
                    nodes[active]?.classList.remove('active');
                    nodes[next]?.classList.add('active');
                    active = next;
                });
            }
        } else sheet.textContent = order.lyrics;
        const row = el('div','row');
        row.append(btn('Print lyrics or save as PDF',() => window.print()));
        card.append(sheet,row);
        return card;
    }

    function display(order, localGift = null) {
        songs.querySelector('audio')?.pause();
        songs.replaceChildren();
        const owner = order.role === 'owner';
        const dj = order.role === 'dj';
        const title = order.title || 'Your song';
        const delivered = order.status === 'delivered';
        const preview = order.preview === true || order.mode === 'preview';
        const recipient = order.recipient || 'you';
        const album = el('div','album');
        const cover = !localGift && mediaUrl(order.cover);
        const disc = el('div','vinyl');
        disc.setAttribute('aria-hidden','true');
        const initials = recipient.trim().split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).slice(0,2)
            .map(w => Array.from(w)[0]).join('').toUpperCase();
        disc.append(el('span','',initials || '♪'));
        if (cover) {
            const art = el('img','cover');
            art.alt = '';
            art.onerror = () => art.replaceWith(disc);
            art.src = cover;
            album.append(art);
        } else album.append(disc);
        const main = el('div');
        main.append(el('span','kicker',dj?'DJ playback':owner?preview?'Your 30-second sample':statuses[order.status] || 'Your order':'A gift for '+recipient));
        const name = el('h2','',title);
        name.dir = 'auto';
        main.append(name);
        if (owner && order.recipient) main.append(el('p','','For '+recipient));
        if (!dj && order.sender) main.append(el('p','','From '+order.sender));
        if (!dj && order.dedication) {
            const dedication = el('p','dedication', order.dedication);
            dedication.dir = 'auto';
            main.append(dedication);
        }
        const tracks = [];
        if (localGift) {
            const bytes = Uint8Array.from(atob(localGift.audio), c=>c.charCodeAt(0));
            if (bytes.length > MAX_AUDIO) throw Error('File too large.');
            const localUrl = URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
            tracks.push(['MP3',localUrl]);
            localMedia = localUrl;
        } else {
            for (const kind of ['mp3','wav']) {
                const url = mediaUrl(order[kind]);
                if (url) tracks.push([kind.toUpperCase(),url]);
            }
        }
        const audio = tracks.length ? el('audio') : null;
        if (audio) {
            audio.controls = true;
            audio.preload = 'metadata';
            audio.setAttribute('aria-label','Play '+title);
            audio.src = tracks[0][1];
            audio.addEventListener('error',() => {
                const n = note();
                n.textContent = 'This recording couldn’t play. Try downloading a copy or ask the sender for a fresh link.';
                main.append(n);
            },{once:true});
            main.append(audio);
        } else if (delivered) main.append(el('p','','Please contact the studio for a fresh recording link.'));
        else if (order.status === 'awaiting_payment') main.append(el('p','','Check your order email for payment instructions.'));
        else if (order.status === 'changes') main.append(el('p','','The studio has your notes. Look for an updated draft by email.'));
        album.append(main);
        songs.append(album);
        if (tracks.length) {
            const row = el('div','row');
            for (const [kind,url] of tracks) {
                const downloadUrl = new URL(url);
                if (downloadUrl.origin === window.studioApi?.origin) downloadUrl.searchParams.set('download','1');
                const a = link(downloadUrl.href,'Download '+kind,'song.'+kind.toLowerCase());
                a.target = '_blank';
                row.append(a);
            }
            if (dj || owner) {
                if (order.bpm) row.append(el('strong','',order.bpm+' BPM'));
                if (order.cue != null && order.cue !== '') row.append(el('span','',typeof order.cue === 'number' ?
                    'Start at '+order.cue+' seconds' : order.cue));
            }
            songs.append(row);
        }
        const body = el('div','boxset');
        if (!dj && (order.lyrics || timedLyrics(order.lines).length)) body.append(lyricSheet(order,audio));
        if (owner && order.status === 'approval') body.append(approval(order));
        if (owner && delivered && tracks.length && !preview) {
            const share = sharing(order);
            if (share) body.append(share);
            const upgrades=panel('Keep the celebration going');
            const choices=[['lyrics','Printable lyric PDF · $19'],['instrumental','Instrumental · $39'],
                ['alternate','Second vocal version · $49'],['montage','Photo montage · $99']];
            for (const [id,label] of choices) {
                if (!(order.addons || []).includes(id)) {
                    const subject=encodeURIComponent('Song extra request – '+label);
                    upgrades.append(el('p','',link('mailto:hello@lchaimlyrics.com?subject='+subject,label)));
                }
            }
            upgrades.append(el('p','fine','Ask the studio about extras, streaming, plaques or bundles. We’ll confirm the details before you pay.'),
                link('mailto:hello@lchaimlyrics.com?subject=Keepsake%20inquiry','Ask about keepsakes'));
            body.append(upgrades);
        }
        if (owner && delivered && preview) {
            const next = panel('Make it a full song');
            next.classList.add('actions');
            next.append(el('p','','Keep the parts you love. Tell us what to build on and use the same email so we can match your preview.'));
            const build = link('/builder.html','Start my full song');
            build.className = 'btn btn-primary';
            next.append(build);
            body.append(next);
        }
        if (body.childElementCount === 1) body.className = '';
        songs.append(body);
        if (owner && delivered && !order.reviewed) songs.append(feedback(order));
    }

    function reveal(order, data) {
        const wrap = panel('For '+(order.recipient || 'you'));
        wrap.classList.add('narrow');
        if (order.sender) wrap.append(el('p','','From '+order.sender));
        wrap.append(btn('Open my song',() => {
            display(order,data);
            songs.querySelector('audio')?.focus();
        },'btn btn-primary'));
        songs.replaceChildren(wrap);
    }

    function library(orders) {
        if (orders.length > 1) {
            const select = el('select');
            orders.forEach((order,i) => select.add(new Option(order.title || 'Song '+(i+1),String(i))));
            select.onchange = () => {status.textContent = '';display(orders[Number(select.value)]);};
            const control = labeled('Choose an order',select);
            control.className = 'narrow actions';
            songs.before(control);
        }
        if (orders[0].role === 'recipient') reveal(orders[0]);
        else display(orders[0]);
    }

    let localMedia;
    function clearMedia() {
        songs.querySelector('audio')?.pause();
        if (localMedia) URL.revokeObjectURL(localMedia);
        localMedia = null;
    }
    function localFile(file) {
        return new Promise((resolve,reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
    // Build an inert document. All user text is assigned via textContent.
    // A strict policy keeps the portable file offline, even when opened as a web page.
    function portableGift(data) {
        const doc = document.implementation.createHTMLDocument('A song for you · L’Chaim Lyrics');
        const charset = el('meta');
        charset.setAttribute('charset','utf-8');
        const csp = el('meta');
        csp.httpEquiv = 'Content-Security-Policy';
        csp.content = "default-src 'none'; style-src 'unsafe-inline'; media-src data:; base-uri 'none'; form-action 'none'";
        const viewport = el('meta');
        viewport.name = 'viewport';
        viewport.content = 'width=device-width,initial-scale=1';
        doc.head.prepend(charset,csp,viewport);
        doc.documentElement.lang = 'en';
        doc.head.append(el('style','',`
            body{margin:0 auto;max-width:680px;padding:5vw;background:#fdfbf7;color:#0a2463;
                font:1.1rem/1.65 Lato,Arial,sans-serif;overflow-wrap:anywhere}
            article{background:#0a2463;color:#fdfbf7;border-radius:24px;padding:clamp(24px,6vw,52px);text-align:center}
            h1{font:600 clamp(2rem,6vw,3.5rem)/1.2 "Playfair Display",Georgia,serif;margin:.4em 0}
            strong{color:#d4af37}audio{margin-top:1em;width:100%}
            p,section{white-space:pre-wrap}p{font:italic 1.2rem/1.6 Georgia,serif}
            section{padding:4vw}footer{text-align:center;font:600 1.2rem Georgia,serif}
            @media print{article,strong{background:#fff;color:#0a2463}audio{display:none}}`));
        const article = el('article');
        const player = el('audio');
        player.controls = true;
        player.src = 'data:audio/mpeg;base64,' + data.audio;
        article.append(el('strong','','For '+data.recipient),el('h1','',data.title),el('div','','From '+data.sender));
        if (data.dedication) article.append(el('p','',data.dedication));
        article.append(player);
        doc.body.append(article);
        if (data.lyrics) doc.body.append(el('section','',data.lyrics));
        doc.body.append(el('footer','','L’Chaim Lyrics'));
        doc.querySelectorAll('h1,p,section,strong,div').forEach(node=>node.dir='auto');
        const page = new Blob(['<!doctype html>',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'});
        download(page,'lchaim-song.html');
    }

    function offline() {
        const input = byId('gift-file');
        const fileStatus = byId('file-status');
        const compose = byId('compose');
        const heading = document.querySelector('h1');
        function open(data, author) {
            clearMedia();
            entry.hidden = true;
            heading.textContent = author ? 'Your gift preview' : 'A song for you';
            if (author) display(data, data);
            else reveal(data, data);
            const tools = el('div','card actions');
            if (author) {
                const downloads = el('div','row');
                downloads.append(
                    btn('Save offline page',() => portableGift(data),'btn btn-primary'),
                    btn('Save gift file',() => download(new Blob([JSON.stringify(data)],{type:'application/json'}),'lchaim-gift.json'))
                );
                tools.append(el('h2','','Send the song privately'),
                    el('p','','Anyone with the file can listen. Save the offline page to open in a browser without internet access.'),
                    downloads,
                    el('p','fine','If using the JSON gift file, tell the recipient to visit '+location.origin+'/gift.html and choose lchaim-gift.json.'));
            }
            tools.append(btn(author?'Edit the gift':'Open another gift',() => {
                clearMedia();
                songs.replaceChildren();
                tools.remove();
                entry.hidden = false;
                heading.textContent = 'A song for you';
                if (author) byId('recipient').focus();
                else input.focus();
            },'text-action'));
            songs.after(tools);
            songs.querySelector('audio,button')?.focus();
        }
        input.onchange = async () => {
            const file = input.files[0];
            if (!file) return;
            input.value = '';
            fileStatus.textContent = '';
            try {
                if (file.size > MAX_FILE) throw Error('Too large.');
                const gift = parseGift(JSON.parse(await file.text()));
                atob(gift.audio);
                open(gift,false);
            } catch {fileStatus.textContent = 'Please choose an original L’Chaim Lyrics gift file containing an MP3 up to 20 MB.';}
        };
        onSubmit(compose,async () => {
            const file = byId('recording').files[0];
            if (!file?.size || file.size > MAX_AUDIO || !/\.mp3$/i.test(file.name)) return 'Choose an MP3 up to 20 MB.';
            const values = Object.fromEntries(Object.keys(fields).map(key=>[key,byId(key).value.trim()]));
            if (!values.recipient || !values.sender || !values.title) return 'Please include a title and both names.';
            open(parseGift({...values,format:'lchaim-gift-1',audio:await localFile(file)}),true);
            return '';
        });
    }

    async function start() {
        if (isLibrary && !token) {
            const payment = new URLSearchParams(location.search).get('payment');
            if (payment === 'returned') {
                status.textContent = 'Welcome back from checkout. We’ll email you after we verify payment. If you’re unsure whether it went through, contact the studio before trying again.';
            } else if (payment === 'cancelled') {
                status.textContent = 'Checkout was cancelled. If you already paid, please contact the studio before trying again. We’ll email you only after we verify payment.';
            }
        }
        if (token) {
            status.textContent = 'Opening your private link…';
            try {
                if (!tokenPattern.test(token)) throw Error();
                const {orders} = await studio('/open',{token});
                if (!Array.isArray(orders) || !orders.length ||
                    orders.some(order => !['dj','owner','recipient'].includes(order.role))) throw Error();
                status.textContent = '';
                library(orders);
                return;
            } catch {
                status.textContent = 'We couldn’t open this link. Please request a fresh link or contact the sender.';
            }
        }
        entry.hidden = false;
        if (!isLibrary) {offline();return;}
        try {
            if ((await studio('/config')).orders) {
                const form = byId('lookup');
                form.hidden = false;
                onSubmit(form,async () => {
                    const reply = await studio('/lookup',{email:byId('order-email').value.trim()});
                    form.reset();
                    return reply.message || 'Check your email for a sign-in link if an order matches.';
                });
                return;
            }
        } catch { /* Contact the studio if lookup is unavailable. */ }
        byId('manual-title').textContent = 'Find your order by email';
    }
    // Opening a second private link in the same tab may change only the fragment.
    // Reload the page to clear the first order and all of its controls.
    window.addEventListener('hashchange', () => {
        if (new URLSearchParams(location.hash.slice(1)).has('token')) location.reload();
    });
    // Navigating back to an old authenticated page should not reveal the previous session.
    if (token) window.addEventListener('pageshow',event => {
        if (event.persisted) location.reload();
    });
    start();
})();
