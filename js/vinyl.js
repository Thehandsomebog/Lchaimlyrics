/* L'Chaim Lyrics — scroll-driven sleeve and listening room. */
(() => {
    const host = document.querySelector('.vinyl');
    if (!host || !window.matchMedia || !CSS.supports('width', '1cqw')) return;
    const find = selector => host.querySelector(selector);
    const art = find('#lp-art');
    const layers = Object.fromEntries(Array.from(art.querySelectorAll('g[id]'), el => [el.id, el]));
    const cover = layers.jacket.querySelector('text');
    const sleeve = layers.jacket.querySelector('image');
    const discArt = layers.label.querySelector('image');
    const pin = find('.lp-window');
    const intro = find('.lp-copy');
    const cue = find('.lp-down');
    const room = find('.lp-room');
    const controls = find('.lp-controls');
    const tracks = [...find('.lp-list').querySelectorAll('button')];
    const audio = find('audio');
    const toggle = find('#lp-play');
    const mini = document.querySelector('.lp-mini');
    const seek = find('input');
    const wave = find('.lp-wave svg');
    const timer = find('#lp-clock');
    const status = find('#lp-message');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const portrait = matchMedia('(max-width:760px) and (orientation:portrait),(max-aspect-ratio:1/1)');
    const title = find('.lp-title strong');
    const type = find('.lp-title span');
    const levels = [[8, 8, 8, 22, 11, 13, 24, 15, 13, 24, 11, 8, 15, 8, 8, 26, 8, 34, 19, 13, 8, 39, 13, 10, 24, 24, 13, 17, 13, 11, 19, 8, 8, 10, 19, 8, 13, 22, 24, 22, 13, 54, 26, 8, 8, 51, 29, 8, 48, 8, 8, 45, 8, 8, 11, 10, 8, 11, 8, 8, 13, 8, 8, 11, 8, 8, 22, 8, 24, 11, 8, 15, 17, 11, 15, 26, 13, 10, 100, 8, 13, 11, 8, 13, 22, 10, 13, 24, 13, 8, 22, 8, 13, 26, 13, 17, 31, 19, 13, 37], [55, 34, 34, 49, 73, 25, 34, 21, 21, 34, 21, 21, 49, 55, 17, 55, 44, 21, 39, 13, 34, 100, 29, 29, 80, 49, 39, 61, 61, 25, 55, 25, 34, 55, 29, 39, 80, 34, 29, 55, 39, 55, 67, 49, 49, 86, 44, 67, 80, 49, 21, 61, 29, 34, 61, 80, 55, 49, 44, 25, 44, 17, 34, 73, 49, 25, 73, 39, 21, 93, 34, 25, 39, 10, 8, 67, 13, 29, 80, 34, 17, 55, 29, 25, 49, 29, 25, 39, 25, 8, 44, 21, 13, 61, 29, 8, 29, 17, 29, 39], [15, 15, 8, 58, 25, 31, 66, 44, 8, 66, 51, 19, 74, 25, 19, 58, 31, 31, 100, 15, 25, 74, 44, 31, 91, 44, 51, 82, 31, 15, 100, 37, 37, 82, 51, 44, 37, 8, 19, 44, 15, 58, 58, 10, 8, 44, 31, 19, 51, 37, 37, 58, 37, 58, 37, 19, 44, 74, 15, 15, 66, 15, 15, 58, 19, 15, 100, 25, 37, 66, 19, 15, 66, 25, 25, 58, 19, 25, 58, 25, 25, 37, 31, 8, 37, 25, 44, 37, 44, 19, 74, 10, 8, 37, 25, 10, 82, 8, 8, 44], [8, 21, 42, 38, 46, 37, 54, 40, 36, 45, 38, 44, 46, 36, 25, 37, 41, 36, 40, 63, 52, 45, 31, 46, 41, 27, 52, 78, 37, 44, 40, 36, 27, 47, 47, 35, 35, 26, 35, 33, 46, 49, 42, 36, 39, 39, 100, 34, 33, 49, 30, 38, 43, 38, 46, 55, 41, 40, 43, 26, 71, 33, 39, 36, 41, 37, 41, 53, 32, 33, 45, 28, 39, 42, 27, 42, 35, 43, 35, 41, 57, 32, 30, 39, 42, 38, 30, 36, 63, 40, 33, 35, 40, 39, 42, 26, 40, 18, 16, 8], [8, 14, 23, 32, 38, 46, 66, 56, 61, 77, 69, 57, 53, 63, 61, 48, 77, 38, 57, 45, 40, 54, 46, 64, 52, 48, 48, 41, 50, 46, 47, 45, 36, 46, 38, 49, 100, 49, 46, 65, 51, 40, 61, 41, 38, 59, 51, 46, 67, 59, 53, 65, 53, 72, 65, 54, 65, 53, 54, 53, 59, 55, 77, 48, 49, 51, 48, 47, 44, 63, 55, 59, 59, 53, 56, 59, 68, 69, 79, 54, 62, 75, 68, 58, 55, 48, 57, 63, 73, 62, 59, 76, 78, 60, 49, 54, 46, 38, 21, 8], [8, 21, 46, 52, 40, 78, 46, 44, 54, 48, 79, 41, 33, 36, 54, 54, 26, 49, 50, 22, 24, 56, 39, 40, 28, 34, 42, 25, 39, 26, 22, 21, 47, 38, 37, 29, 39, 26, 28, 52, 63, 25, 25, 58, 52, 40, 36, 35, 100, 51, 28, 36, 27, 38, 78, 44, 35, 26, 70, 39, 42, 32, 43, 29, 54, 40, 39, 43, 30, 43, 38, 30, 29, 48, 20, 35, 45, 32, 48, 45, 43, 83, 42, 31, 35, 31, 41, 35, 63, 57, 49, 33, 51, 42, 33, 37, 20, 15, 8, 8]];
    const clamp = x => Math.min(1, Math.max(0,x));
    const mix = (a,b,p) => a + (b-a)*p;
    function smooth(a,b,p) {
        const t = clamp((p-a)/(b-a));
        return t*t*(3-2*t);
    }
    let selected = 0, frame = 0, started = performance.now(), last = started;
    const notes = [...room.querySelectorAll('.song-context')];
    const songbook = document.getElementById('songbook');
    room.querySelectorAll('.open-lyrics').forEach(button => {
        button.addEventListener('click',() => {
            songbook.querySelectorAll('[id^="text-"]').forEach(section => section.hidden = section.id !== button.dataset.text);
            songbook.querySelector('h2').textContent = title.textContent;
            songbook.showModal();
            songbook.scrollTop = 0;
        });
    });
    songbook.addEventListener('click',event => {
        if (event.target === songbook) {
            const r = songbook.getBoundingClientRect();
            if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) songbook.close();
        }
    });
    const menus = [...document.querySelectorAll('.occasion-menu')];
    document.addEventListener('click', event => menus.forEach(menu => {
        if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
    }));
    menus.forEach(menu => {
        menu.addEventListener('keydown',event => {
            if (event.key === 'Escape' && menu.open) {
                menu.open = false;
                menu.querySelector('summary').focus();
                event.stopPropagation();
            }
        });
        menu.addEventListener('focusout',event => {if (!menu.contains(event.relatedTarget)) menu.open = false;});
    });
    let speed = 0, rotation = 0, dx = 0, dy = 0, aimX = 0, aimY = 0;
    let travel = 0, delay = 0, end = 0, compact = false, melodyStart = 0, melodyRange = 1;
    const melody = document.querySelector('.lp-melody path');
    const note = melody.nextElementSibling;
    const length = melody.getTotalLength();
    const anchor = document.getElementById('listen');
    const bars = Array.from({length:50}, (_,i) => {
        const bar = document.createElementNS('http://www.w3.org/2000/svg','rect');
        bar.setAttribute('width',1.9);
        bar.setAttribute('x',i*3);
        bar.setAttribute('rx',.95);
        wave.append(bar);
        return bar;
    });

    function clock(seconds) {
        const time = Math.floor(seconds);
        return Math.floor(time/60) + ':' + String(time%60).padStart(2,'0');
    }
    function reflectTime() {
        const [min,sec] = tracks[selected].querySelector('time').textContent.split(':').map(Number);
        const length = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : min*60+sec;
        const elapsed = Math.min(length,audio.currentTime || 0);
        timer.textContent = clock(elapsed || length);
        seek.max = length;
        seek.value = elapsed;
        seek.setAttribute('aria-valuetext',clock(elapsed)+' / '+clock(length));
        bars.forEach((bar,i) => bar.setAttribute('fill',i/bars.length < elapsed/length ? '#D4AF37' : 'currentColor'));
    }

    function sync() {
        const playing = !audio.paused;
        toggle.setAttribute('aria-pressed',String(playing));
        toggle.setAttribute('aria-label',(playing?'Pause ':'Play ')+title.textContent);
        tracks.forEach((row,i) => row.setAttribute('aria-pressed',String(i===selected && playing)));
        mini.hidden = !playing || window.scrollY < end-65;
        wake();
    }

    function choose(index) {
        selected = index;
        tracks.forEach((row,i) => row.classList.toggle('selected',i===selected));
        const track = tracks[selected];
        const name = track.querySelector('span').textContent;
        title.textContent = cover.textContent = mini.querySelector('span').textContent = name;
        cover.setAttribute('font-size',name.length > 18 ? 28 : name.length > 15 ? 39 : 44);
        for (const image of [sleeve,discArt]) {
            if (image.getAttribute('href') === track.dataset.cover) continue;
            image.setAttribute('href',track.dataset.cover);
            if (!reduced.matches) image.animate?.([{opacity:.4},{opacity:1}],{duration:260});
        }
        type.textContent = track.querySelector('small').textContent;
        notes.forEach((note,i) => note.hidden = i !== selected);
        audio.dataset.sampleId = track.dataset.recording;
        audio.src = track.dataset.audio;
        bars.forEach((bar,i) => {
            const height = 40 * Math.pow(levels[selected][2*i]/100,.57);
            bar.setAttribute('height',height);
            bar.setAttribute('y',21-height/2);
        });
        reflectTime();
        sync();
    }

    function failed() {
        status.textContent = 'Could not load this song. Press play to retry.';
    }
    function play(index = selected) {
        status.textContent = '';
        if (index === selected && !audio.paused) return audio.pause();
        if (index !== selected) { audio.pause(); choose(index); }
        if (audio.error) audio.load();
        if (audio.ended) audio.currentTime = 0;
        audio.play().catch(error => { if (error.name !== 'AbortError') failed(); });
    }
    tracks.forEach((row,i) => row.addEventListener('click',() => play(i)));
    for (const image of [sleeve,discArt]) {
        image.addEventListener('error',() => {
            const track = tracks[selected];
            if (image.getAttribute('href') === track.dataset.cover) {
                image.setAttribute('href',track.querySelector('img').getAttribute('src'));
            }
        });
    }
    toggle.addEventListener('click',() => play());
    mini.addEventListener('click',() => audio.pause());
    find('#lp-prev').addEventListener('click',() => play((selected+tracks.length-1)%tracks.length));
    find('#lp-next').addEventListener('click',() => play((selected+1)%tracks.length));
    for (const layer of [layers.jacket,layers.record]) {
        layer.addEventListener('click',() => play());
    }
    seek.addEventListener('input',() => {
        if (audio.readyState === 0 && audio.networkState !== 2) audio.load();
        audio.currentTime = Math.min(Number(seek.max),Number(seek.value));
        reflectTime();
    });
    audio.addEventListener('error',failed);
    audio.addEventListener('play',sync);
    audio.addEventListener('pause',sync);
    audio.addEventListener('loadedmetadata',reflectTime);
    audio.addEventListener('timeupdate',reflectTime);
    audio.addEventListener('ended',() => {audio.currentTime=0;reflectTime();sync();});
    document.addEventListener('homepage-language',() => {
        type.textContent = tracks[selected].querySelector('small').textContent;
        measure();
    });

    function measure() {
        compact = portrait.matches;
        travel = Math.max(1,host.offsetHeight-pin.offsetHeight);
        delay = Math.max(0,-parseFloat(getComputedStyle(pin).top)||0);
        end = host.offsetHeight;
        const rect = melody.getBoundingClientRect();
        melodyStart = window.scrollY + rect.top - innerHeight*.93;
        melodyRange = Math.max(1,innerHeight*.62);
        wake();
    }
    function wake() {
        if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function move(el,x,y,angle=0,scale=1,alpha=1) {
        el.style.transform = 'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+scale+')';
        el.style.opacity = alpha;
    }
    function show(el,alpha) {
        el.style.opacity = alpha;
        el.inert = alpha < .45;
        el.style.visibility = alpha < .01 ? 'hidden' : 'visible';
    }
    function draw(now) {
        frame = 0;
        const y = window.scrollY, still = reduced.matches, m = compact;
        const dt = clamp((now-last)/1000);
        last = now;
        const progress = still ? 1 : clamp((y-melodyStart)/melodyRange);
        if (melody.dataset.drawn !== String(progress)) {
            melody.dataset.drawn = progress;
            melody.style.strokeDasharray = '1';
            melody.style.strokeDashoffset = 1-progress;
            const point = melody.getPointAtLength(length*progress);
            note.setAttribute('transform','translate('+point.x+' '+point.y+')');
        }
        mini.hidden = audio.paused || y < end-65;
        if (y > end) return;
        const raw = clamp((y-delay)/travel);
        const p = still ? Number(raw>=.47) : raw;
        const glide = 1-Math.exp(-dt*8);
        dx = still ? 0 : mix(dx,aimX,glide);
        dy = still ? 0 : mix(dy,aimY,glide);
        const source = audio;
        const playing = !source.paused && !source.ended;
        const progressOnDisc = source.duration ? clamp(source.currentTime / source.duration) : 0;
        speed = still ? 0 : mix(speed,Number(playing),glide);
        rotation = (rotation + speed*Math.min(dt,.06)*111)%360;
        const night = smooth(.315,.727,p);
        const settle = smooth(.28,.83,p);
        const fade = smooth(.015,.31,p);
        const eject = smooth(0,.45,p);
        const slide = still ? 1 : 1-Math.pow(1-clamp((now-started)/1150),3);
        const free = 1-eject;
        const size = m ? .52 : 1;
        const left = m ? 145 : 962, top = m ? 540 : 414;
        const deckX = m ? 178 : 390, deckY = m ? 179 : 408, deckSize = m ? .384 : 1.23;
        const rx = mix(left+(m?107:205)*slide+size*eject*103+dx*3*free,deckX,settle);
        const ry = mix(top+(m?-7:-13)+dy*3*free-(m?10:50)*Math.sin(Math.PI*settle),deckY,settle);
        move(layers.nightfall,rx,ry,0,night*(m?1500:2500)+.0001,night>0?1:0);
        pin.style.backgroundColor = night>.94 ? 'var(--ink)' : '';
        move(layers.record,rx,ry,0,mix(size,deckSize,settle));
        move(layers.label,0,0,still?0:rotation+smooth(0,.93,p)*360);
        move(layers.jacket,left-eject*(m?287:713)+dx*10*free,top+dy*9*free-eject*(m?163:297),
            -6.5+dx*2*free-eject*19,size,1-smooth(.18,.43,p));
        layers.jacket.style.visibility = p>.43 ? 'hidden' : 'visible';
        move(layers.platter,deckX,deckY,0,deckSize*(.8+.2*settle),smooth(.5,.8,p));
        const arm = smooth(.68,.93,p);
        move(layers.arm,deckX+deckSize*222,deckY-deckSize*146,
            -23+arm*(25+speed*(13+progressOnDisc*8)),deckSize,arm);
        layers.staff.style.transform = m ? 'translate(-228px,383px) scale(.46,.30)' : 'translate('+(-50*eject)+'px,'+(-113*eject)+'px)';
        layers.staff.style.opacity = 1-.88*night;
        layers.sparks.style.visibility = fade===1?'hidden':'visible';
        intro.style.transform = 'translateY('+(-fade*22)+'%)';
        show(intro,1-fade);
        show(cue,1-fade);
        show(room,smooth(.60,.86,p));
        room.style.transform = 'translateY('+(1-settle)*12+'%)';
        host.classList.toggle('in-room',p>=.5);
        const change = smooth(.3,.72,p);
        controls.style.left = m ? '5%' : (54-45*change)+'%';
        controls.style.top = (m ? 85.85-50.65*change : 81.25+3.4*change)+'%';
        show(controls,1-smooth(.15,.36,p)+smooth(.63,.84,p));
        if (!still && (slide<1 || playing || speed>.002 ||
            Math.abs(aimX-dx)+Math.abs(aimY-dy)>.002)) wake();
    }

    window.addEventListener('scroll',wake,{passive:true});
    window.addEventListener('resize',measure);
    reduced.addEventListener('change',measure);
    document.addEventListener('visibilitychange',wake);
    window.addEventListener('pageshow',measure);
    pin.addEventListener('pointermove',e => {
        if (e.pointerType !== 'mouse' || reduced.matches) return;
        aimX = e.clientX/innerWidth*2-1;
        aimY = e.clientY/innerHeight*2-1;
        wake();
    },{passive:true});
    pin.addEventListener('pointerleave',() => {aimX=aimY=0;wake();});
    host.classList.add('ready');
    host.prepend(anchor);
    room.hidden = controls.hidden = false;
    choose(0);
    measure();
    document.fonts.ready.then(measure);
})();
