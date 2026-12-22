/* L'Chaim Lyrics — scroll-driven sleeve and listening room. */
(() => {
    const host = document.querySelector('.vinyl');
    if (!host || !window.matchMedia || !CSS.supports('width', '1cqw')) return;
    const find = selector => host.querySelector(selector);
    const art = find('#lp-art');
    const layers = Object.fromEntries(Array.from(art.querySelectorAll('g[id]'), el => [el.id, el]));
    const cover = layers.jacket.querySelector('text');
    const sleeve = layers.jacket.querySelector('image');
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
    const levels = [[8, 8, 8, 22, 11, 13, 24, 15, 13, 24, 11, 8, 15, 8, 8, 26, 8, 34, 19, 13, 8, 39, 13, 10, 24, 24, 13, 17, 13, 11, 19, 8, 8, 10, 19, 8, 13, 22, 24, 22, 13, 54, 26, 8, 8, 51, 29, 8, 48, 8, 8, 45, 8, 8, 11, 10, 8, 11, 8, 8, 13, 8, 8, 11, 8, 8, 22, 8, 24, 11, 8, 15, 17, 11, 15, 26, 13, 10, 100, 8, 13, 11, 8, 13, 22, 10, 13, 24, 13, 8, 22, 8, 13, 26, 13, 17, 31, 19, 13, 37], [55, 34, 34, 49, 73, 25, 34, 21, 21, 34, 21, 21, 49, 55, 17, 55, 44, 21, 39, 13, 34, 100, 29, 29, 80, 49, 39, 61, 61, 25, 55, 25, 34, 55, 29, 39, 80, 34, 29, 55, 39, 55, 67, 49, 49, 86, 44, 67, 80, 49, 21, 61, 29, 34, 61, 80, 55, 49, 44, 25, 44, 17, 34, 73, 49, 25, 73, 39, 21, 93, 34, 25, 39, 10, 8, 67, 13, 29, 80, 34, 17, 55, 29, 25, 49, 29, 25, 39, 25, 8, 44, 21, 13, 61, 29, 8, 29, 17, 29, 39], [15, 15, 8, 58, 25, 31, 66, 44, 8, 66, 51, 19, 74, 25, 19, 58, 31, 31, 100, 15, 25, 74, 44, 31, 91, 44, 51, 82, 31, 15, 100, 37, 37, 82, 51, 44, 37, 8, 19, 44, 15, 58, 58, 10, 8, 44, 31, 19, 51, 37, 37, 58, 37, 58, 37, 19, 44, 74, 15, 15, 66, 15, 15, 58, 19, 15, 100, 25, 37, 66, 19, 15, 66, 25, 25, 58, 19, 25, 58, 25, 25, 37, 31, 8, 37, 25, 44, 37, 44, 19, 74, 10, 8, 37, 25, 10, 82, 8, 8, 44], [70, 62, 61, 68, 84, 69, 55, 77, 81, 87, 84, 57, 71, 67, 87, 65, 65, 60, 48, 77, 73, 71, 69, 81, 92, 80, 79, 58, 59, 59, 50, 45, 75, 81, 75, 79, 47, 40, 63, 61, 63, 57, 65, 75, 63, 78, 55, 61, 62, 55, 76, 81, 79, 80, 78, 84, 93, 89, 79, 76, 58, 50, 60, 73, 82, 81, 80, 72, 60, 70, 77, 75, 60, 69, 72, 100, 82, 64, 67, 67, 54, 78, 78, 81, 72, 69, 70, 63, 77, 62, 72, 63, 65, 58, 46, 16, 8, 8, 8, 8], [100, 75, 66, 61, 59, 66, 62, 59, 35, 50, 68, 69, 30, 66, 37, 48, 88, 44, 60, 58, 57, 79, 60, 63, 63, 34, 59, 61, 54, 68, 38, 48, 63, 39, 67, 50, 57, 77, 47, 56, 48, 34, 89, 74, 65, 66, 61, 67, 58, 55, 71, 54, 69, 64, 35, 59, 37, 34, 81, 49, 55, 55, 58, 83, 60, 58, 72, 36, 65, 60, 49, 80, 48, 57, 85, 64, 75, 58, 52, 77, 76, 52, 35, 65, 91, 73, 47, 70, 37, 64, 63, 37, 66, 29, 20, 8, 8, 8, 8, 8], [92, 61, 29, 30, 58, 41, 29, 61, 73, 66, 48, 70, 54, 32, 28, 83, 57, 33, 22, 22, 54, 70, 72, 67, 53, 44, 66, 52, 30, 29, 78, 55, 27, 35, 71, 50, 36, 74, 80, 67, 53, 72, 51, 31, 28, 100, 73, 43, 43, 76, 53, 37, 61, 65, 45, 35, 67, 53, 38, 24, 76, 52, 47, 42, 71, 44, 33, 65, 70, 76, 66, 78, 52, 72, 53, 100, 61, 31, 35, 68, 45, 31, 58, 69, 41, 28, 55, 38, 24, 27, 15, 8, 8, 8, 8, 8, 8, 8, 8, 8]];
    const clamp = x => Math.min(1, Math.max(0,x));
    const mix = (a,b,p) => a + (b-a)*p;
    function smooth(a,b,p) {
        const t = clamp((p-a)/(b-a));
        return t*t*(3-2*t);
    }
    let selected = 0, frame = 0, started = performance.now(), last = started;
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

    function reflectTime() {
        const elapsed = Math.min(20,audio.currentTime || 0);
        const t = Math.floor(elapsed || 20);
        timer.textContent = '0:' + String(t).padStart(2,'0');
        seek.value = elapsed;
        seek.setAttribute('aria-valuetext',Math.round(elapsed)+' / 20 s');
        bars.forEach((bar,i) => bar.setAttribute('fill',i*0.4 < elapsed ? '#D4AF37' : 'currentColor'));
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
        if (sleeve.getAttribute('href') !== track.dataset.cover) {
            sleeve.setAttribute('href',track.dataset.cover);
            if (!reduced.matches) sleeve.animate?.([{opacity:.4},{opacity:1}],{duration:260});
        }
        type.textContent = track.lastElementChild.textContent;
        audio.dataset.sampleId = track.dataset.audio.split('/').pop().split('.')[0];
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
        status.textContent = 'Could not play this clip. Try the recordings below.';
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
    sleeve.addEventListener('error',() => {
        const thumbnail = tracks[selected].querySelector('img').getAttribute('src');
        if (sleeve.getAttribute('href') === tracks[selected].dataset.cover) sleeve.setAttribute('href',thumbnail);
    });
    document.querySelectorAll('.record audio').forEach(recording => {
        recording.addEventListener('play',() => {
            const index = tracks.findIndex(row => row.dataset.recording === recording.dataset.sampleId);
            if (index >= 0 && index !== selected) choose(index);
        });
    });
    toggle.addEventListener('click',() => play());
    mini.addEventListener('click',() => audio.pause());
    find('#lp-prev').addEventListener('click',() => play((selected+tracks.length-1)%tracks.length));
    find('#lp-next').addEventListener('click',() => play((selected+1)%tracks.length));
    for (const layer of [layers.jacket,layers.record]) layer.addEventListener('click',() => play());
    seek.addEventListener('input',() => {
        if (audio.readyState === 0 && audio.networkState !== 2) audio.load();
        audio.currentTime = Math.min(19.95,Number(seek.value));
        reflectTime();
    });
    audio.addEventListener('error',failed);
    audio.addEventListener('play',sync);
    audio.addEventListener('pause',sync);
    audio.addEventListener('timeupdate',reflectTime);
    audio.addEventListener('ended',() => {audio.currentTime=0;reflectTime();sync();});
    document.addEventListener('homepage-language',() => {
        type.textContent = tracks[selected].lastElementChild.textContent;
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
        speed = still ? 0 : mix(speed,Number(!audio.paused),glide);
        rotation = (rotation + speed*Math.min(dt,.06)*111)%360;
        const night = smooth(.315,.727,p);
        const settle = smooth(.28,.83,p);
        const fade = smooth(.015,.31,p);
        const eject = smooth(0,.45,p);
        const slide = still ? 1 : 1-Math.pow(1-clamp((now-started)/1150),3);
        const free = 1-eject;
        const size = m ? .52 : 1;
        const left = m ? 145 : 962, top = m ? 540 : 414;
        const deckX = m ? 178 : 390, deckY = m ? 207 : 423, deckSize = m ? .46 : 1.26;
        const rx = mix(left+(m?107:205)*slide+size*eject*103+dx*3*free,deckX,settle);
        const ry = mix(top+(m?-7:-13)+dy*3*free-(m?10:50)*Math.sin(Math.PI*settle),deckY,settle);
        move(layers.nightfall,rx,ry,0,night*(m?1500:2500)+.0001,night>0?1:0);
        pin.style.backgroundColor = night>.94 ? 'var(--ink)' : '';
        move(layers.record,rx,ry,0,mix(size,deckSize,settle));
        move(layers.label,0,0,still?0:rotation+p*263);
        move(layers.jacket,left-eject*(m?287:713)+dx*10*free,top+dy*9*free-eject*(m?163:297),
            -6.5+dx*2*free-eject*19,size,1-smooth(.18,.43,p));
        layers.jacket.style.visibility = p>.43 ? 'hidden' : 'visible';
        move(layers.platter,deckX,deckY,0,deckSize*(.8+.2*settle),smooth(.5,.8,p));
        const arm = smooth(.68,.93,p);
        move(layers.arm,deckX+deckSize*222,deckY-deckSize*146,
            -23+arm*(25+speed*(13+audio.currentTime*.4)),deckSize,arm);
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
        controls.style.top = (m ? 85.85-45*change : 81.25+6*change)+'%';
        show(controls,1-smooth(.15,.36,p)+smooth(.63,.84,p));
        if (!still && (slide<1 || !audio.paused || speed>.002 ||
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
