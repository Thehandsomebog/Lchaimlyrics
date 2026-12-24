/**
 * L'Chaim Lyrics - Main JavaScript
 * Handles audio player functionality and UI interactions
 */

document.addEventListener('DOMContentLoaded', () => {
    initAnalyticsPreference();
    initAudioPlayers();
    initBuilderLinks();
    initBriefStarter();
    initSmoothScroll();
    initNavbarScroll();
    initHowItWorksMotion();
    initCelebrationGallery();
    initCardMotion(document.querySelector('.offers'));
    initMobileNav();
    initLanguageSwitcher();
    initLyricPreview();
    initBlogFilters();
    initShareButtons();
    initQuestionnairePage();
    initThankYouPage();
    initFunnelTracking();
});

// The release build adds this control only to public, indexable pages.
// No remote tag, analytics event queue or cookies before an explicit opt-in.
function initAnalyticsPreference() {
    const control = document.querySelector('[data-analytics-consent]');
    if (!control) return;
    const key = 'lchaimlyrics-analytics';
    const id = 'G-ND48VMKB6V';
    const live = ['lchaimlyrics.com', 'www.lchaimlyrics.com'].includes(location.hostname);
    let loaded = false;
    const readChoice = () => {
        try { return localStorage.getItem(key) === 'allow'; }
        catch { return false; }
    };
    const apply = allowed => {
        control.checked = allowed;
        if (!live) return;
        window['ga-disable-' + id] = !allowed;
        if (!allowed) {
            if (loaded) {
                delete window.gtag;
                for (const pair of document.cookie.split(';')) {
                    const name = pair.trim().split('=')[0];
                    if (!/^_ga(?:_[A-Z0-9]+)?$/.test(name)) continue;
                    for (const domain of ['', '; Domain=lchaimlyrics.com']) {
                        document.cookie = name + '=; Max-Age=0; Path=/' + domain;
                    }
                }
            }
            return;
        }
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        if (loaded) return;
        loaded = true;
        window.gtag('consent', 'default', {
            analytics_storage: 'granted', ad_storage: 'denied',
            ad_user_data: 'denied', ad_personalization: 'denied'
        });
        window.gtag('js', new Date());
        window.gtag('config', id, {
            page_location: location.origin + location.pathname, page_referrer: '',
            allow_google_signals: false, allow_ad_personalization_signals: false
        });
        const tag = document.createElement('script');
        tag.async = true;
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        document.head.append(tag);
    };
    control.closest('.analytics-preference').hidden = false;
    apply(readChoice());
    control.addEventListener('change', () => {
        try { localStorage.setItem(key, control.checked ? 'allow' : 'deny'); }
        catch { /* Current page only if browser storage is disabled. */ }
        apply(control.checked);
    });
    window.addEventListener('storage', event => {
        if (!event.key || event.key === key) apply(readChoice());
    });
    window.addEventListener('pageshow', event => { if (event.persisted) apply(readChoice()); });
}

/** Native playback stays available without JavaScript. Only one recording may play. */
function initAudioPlayers() {
    const players = Array.from(document.querySelectorAll('audio'));
    for (const player of players) {
        const reported = new Set();
        player.addEventListener('play', () => {
            players.forEach(other => { if (player !== other) other.pause(); });
        });
        // Only count a sample once playback actually begins, even on slow networks.
        player.addEventListener('playing', () => {
            if (player.dataset.sampleId && !reported.has(player.dataset.sampleId) && typeof gtag === 'function') {
                gtag('event', 'sample_play', { sample_id: player.dataset.sampleId });
                reported.add(player.dataset.sampleId);
            }
        });
        if (player.controls) enhancePlayer(player);
    }
}

function enhancePlayer(audio) {
    const label = audio.getAttribute('aria-label') || 'recording';
    const deck = document.createElement('div');
    deck.className = 'deck';
    deck.setAttribute('translate', 'no');
    deck.innerHTML = '<button type="button" aria-pressed="false"></button>' +
        '<div class="wave"><svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"></svg>' +
        '<input type="range" value="0" min="0" max="100" step="0.1"></div>' +
        '<output aria-live="off">0:00</output><span role="status"></span>';
    const toggle = deck.querySelector('button');
    const range = deck.querySelector('input');
    const clock = deck.querySelector('output');
    const status = deck.querySelector('[role=status]');
    const svg = deck.querySelector('svg');
    range.setAttribute('aria-label', 'Seek through ' + label);
    // Decorative waveform with playback progress.
    function draw(peaks) {
        svg.replaceChildren();
        peaks.forEach((height, i) => {
            const bar = document.createElementNS(svg.namespaceURI, 'rect');
            Object.entries({x: i * 5, y: 20 - height, width: 3, height: height * 2, rx: 1.5, fill: 'currentColor'})
                .forEach(([key, value]) => bar.setAttribute(key, value));
            svg.append(bar);
        });
    }
    draw(Array.from({length:60}, (_,i) => 3+Math.abs(Math.sin(i*1.13)*Math.cos(i*.18))*15));
    const start = Number(audio.dataset.start || 0);
    const excerpt = Number(audio.dataset.duration || 0);
    let seeking = null;
    const resetClip = () => {
        if (excerpt && audio.currentTime >= start + excerpt - 0.03) {
            audio.pause();
            audio.currentTime = start;
        }
    };
    audio.addEventListener('pause', resetClip);
    const sync = () => {
        resetClip();
        const elapsed = Math.max(0, audio.currentTime - start);
        const length = excerpt || audio.duration;
        const progress = Number.isFinite(length) && length > 0 ? 100 * elapsed / length : 0;
        range.value = progress;
        deck.style.setProperty('--seek', progress + '%');
        clock.textContent = formatTime(elapsed) + (Number.isFinite(length) ? ' / ' + formatTime(length) : '');
        updateProgressAccessibility(range, elapsed, length, label);
        Array.from(svg.children).forEach((bar, i) => bar.setAttribute('fill', i < progress * .6 ? '#D4AF37' : 'currentColor'));
    };
    const state = () => {
        toggle.setAttribute('aria-label', (audio.paused ? 'Play ' : 'Pause ') + label);
        toggle.setAttribute('aria-pressed', String(!audio.paused));
    };
    const fail = () => {
        status.textContent = 'This recording could not play. Please try again.';
        state();
    };
    toggle.addEventListener('click', async () => {
        status.textContent = '';
        if (!audio.paused) { audio.pause(); return; }
        if (audio.error) audio.load();
        if (excerpt && (audio.currentTime < start || audio.currentTime >= start + excerpt)) audio.currentTime = start;
        try { await audio.play(); }
        catch (error) { if (error.name !== 'AbortError') fail(); }
    });
    function seek() {
        if (seeking === null || !Number.isFinite(audio.duration)) return;
        audio.currentTime = start + (excerpt || audio.duration) * seeking;
        seeking = null;
        sync();
    }
    range.addEventListener('input', () => {
        seeking = Number(range.value) / 100;
        if (!audio.readyState && audio.networkState !== 2) audio.load();
        seek();
    });
    audio.addEventListener('loadedmetadata', () => { seek(); sync(); });
    audio.addEventListener('timeupdate', sync);
    audio.addEventListener('error', fail);
    ['play','pause','ended'].forEach(name => audio.addEventListener(name, state));
    audio.addEventListener('ended', () => { audio.currentTime = start; sync(); });
    state();
    sync();
    audio.after(deck);
    audio.controls = false;
    audio.hidden = true;
}

/**
 * Format time in M:SS format
 */
function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function updateProgressAccessibility(progressInput, currentTime, duration, songTitle) {
    const currentLabel = formatAccessibleTime(currentTime);
    if (!duration || isNaN(duration)) {
        progressInput.setAttribute('aria-valuetext', `${songTitle} at ${currentLabel}`);
        return;
    }

    const durationLabel = formatAccessibleTime(duration);
    progressInput.setAttribute('aria-valuetext', `${songTitle} at ${currentLabel} of ${durationLabel}`);
}

function formatAccessibleTime(seconds) {
    if (isNaN(seconds) || seconds <= 0) return '0 seconds';

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    if (mins === 0) {
        return `${secs} second${secs === 1 ? '' : 's'}`;
    }

    return `${mins} minute${mins === 1 ? '' : 's'} ${secs} second${secs === 1 ? '' : 's'}`;
}

/**
 * Smooth scroll for anchor links
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const hash = this.getAttribute('href');
            if (!hash || hash === '#') return;
            let target;
            try { target = document.getElementById(decodeURIComponent(hash.slice(1))); }
            catch { return; }
            if (target) {
                e.preventDefault();
                const navHeight = document.querySelector('.nav')?.offsetHeight || 0;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;
                if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
                window.history.pushState(null, '', hash);

                window.scrollTo({
                    top: targetPosition,
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
                });
            }
        });
    });
}

/**
 * Add shadow to navbar on scroll
 */
function initNavbarScroll() {
    const nav = document.querySelector('.nav');
    if (!nav) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.style.boxShadow = '0 2px 20px rgba(10, 36, 99, 0.1)';
        } else {
            nav.style.boxShadow = 'none';
        }
    });
}

function initCelebrationGallery() {
    const gallery = document.querySelector('.simcha-gallery');
    if (!gallery) return;

    const more = document.querySelector('.simcha-more');
    if (more) {
        document.addEventListener('click', event => {
            if (more.open && !more.contains(event.target)) more.open = false;
        });
        more.addEventListener('keydown', event => {
            if (event.key === 'Escape' && more.open) {
                more.open = false;
                more.querySelector('summary').focus();
            }
        });
    }

    initCardMotion(gallery);
}

// Cards start visible. Animate only when they first reach the viewport.
function initCardMotion(container) {
    if (!container) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const reveal = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('has-entered');
            reveal.unobserve(entry.target);
        }
    });
    for (const card of container.children) reveal.observe(card);
}

function initHowItWorksMotion() {
    const sections = document.querySelectorAll('.how-it-works');
    if (!sections.length) return;

    if (!('IntersectionObserver' in window)) {
        sections.forEach(section => {
            section.classList.add('how-it-works-motion-ready', 'is-visible');
        });
        return;
    }

    const observer = new IntersectionObserver((entries, activeObserver) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add('is-visible');
            activeObserver.unobserve(entry.target);
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -10% 0px'
    });

    sections.forEach(section => {
        section.classList.add('how-it-works-motion-ready');
        observer.observe(section);
    });
}

/**
 * Mobile navigation toggle
 */
function initMobileNav() {
    const nav = document.querySelector('.nav');
    const toggle = document.querySelector('.nav-toggle');
    const panel = nav?.querySelector('.nav-mobile-panel');

    if (!nav || !toggle || !panel) return;
    panel.id ||= 'mobile-navigation';
    toggle.setAttribute('aria-controls', panel.id);

    const setNavState = (isOpen) => {
        nav.classList.toggle('nav-open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        panel.toggleAttribute('inert', !isOpen);
        panel.setAttribute('aria-hidden', String(!isOpen));
    };

    setNavState(false);

    const closeNav = () => setNavState(false);

    toggle.addEventListener('click', () => {
        setNavState(!nav.classList.contains('nav-open'));
    });

    nav.querySelectorAll('.nav-mobile-links a, .nav-mobile-cta').forEach(link => {
        link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('nav-open')) {
            closeNav();
            toggle.focus();
        }
    });
    document.addEventListener('click', event => {
        if (!nav.contains(event.target)) closeNav();
    });
    nav.addEventListener('focusout', event => {
        if (event.relatedTarget && !nav.contains(event.relatedTarget)) closeNav();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            closeNav();
        }
    });
}

function initLanguageSwitcher() {
    if (typeof initHomepageLanguageSwitcher === 'function') {
        initHomepageLanguageSwitcher();
        return;
    }
    // Other pages remain English; the language menu explicitly links to translated homepages.
    document.querySelectorAll('[data-language-switcher]').forEach(switcher => {
        const toggle = switcher.querySelector('.language-toggle');
        const menu = switcher.querySelector('.language-menu');
        if (!toggle || !menu) return;
        toggle.setAttribute('aria-label', 'Choose homepage language');
        const close = () => {
            menu.hidden = true;
            switcher.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
        };
        toggle.addEventListener('click', () => {
            const opening = menu.hidden;
            close();
            if (opening) {
                menu.hidden = false;
                switcher.classList.add('is-open');
                toggle.setAttribute('aria-expanded', 'true');
            }
        });
        switcher.querySelectorAll('[data-language-option]').forEach(option => {
            option.append(' — homepage');
            option.addEventListener('click', () => {
                const lang = option.dataset.languageOption;
                if (['en', 'fr', 'he', 'es'].includes(lang)) window.location.assign(`/?lang=${lang}`);
            });
        });
        document.addEventListener('click', event => {
            if (!switcher.contains(event.target)) close();
        });
        switcher.addEventListener('keydown', event => {
            if (event.key === 'Escape') { close(); toggle.focus(); }
        });
    });
}

function initLyricPreview() {
    const box = document.getElementById('lyric-preview');
    if (!box) return;
    box.hidden = false;
    document.querySelectorAll('[data-verse-link]').forEach(link => { link.hidden = false; });
    const first = box.querySelector('#first'), place = box.querySelector('#place');
    const result = box.querySelector('#verse-result');
    const link = box.querySelector('a');
    let version = 0;
    const render = () => {
        const lang = document.documentElement?.lang || 'en';
        const name = first.value.trim(), where = place.value.trim();
        if (!name || !where) {
            result.textContent = ({
                fr: 'Indiquez un prénom et un lieu pour essayer un couplet.',
                es: 'Escribe un nombre y un lugar para probar una estrofa.',
                he: 'הזינו שם פרטי ומקום לדוגמה של בית מהשיר.'
            })[lang] || 'Enter a first name and a place to try a verse.';
            (name ? place : first).focus();
            link.hidden = true;
            return;
        }
        // Use text nodes only. No form action, storage, network call or analytics payload.
        const drafts = ({
            fr: [
                [name + ', on entend encore ton rire', 'Quand on repense à ce lieu, ' + where + '.', 'Ce soir tout le monde reprend', 'Ta mélodie, tout doucement.'],
                ['Un souvenir de ' + where + ',', 'Une lumière qui ne part pas.', name + ', dès les premières notes,', 'Nos voix s’élèvent avec la tienne.']
            ],
            es: [
                [name + ', aún se oye tu risa', 'Al recordar ' + where + '.', 'Esta noche te cantamos', 'Con mil voces a la vez.'],
                ['Desde aquel día en ' + where + ',', name + ', nos llenas de luz.', 'Y al sonar la primera nota,', 'Toda la sala canta por ti.']
            ],
            he: [
                [name + ', עוד שומעים את הצחוק שלך', 'כשנזכרים במקום ההוא, ' + where + '.', 'הלילה נשיר לך יחד', 'בקול אחד, במנגינה אחת.'],
                ['מאז אותו יום ב' + where + ',', name + ', הכנסת אור לחיינו.', 'ועם הצליל הראשון', 'כולנו שרים לך היום.']
            ]
        })[lang] || [
            [name + ', we still hear your laughter', 'When we think of ' + where + '.', 'Tonight we sing it back to you,', 'A room of voices, one sweet tune.'],
            ['From ' + where + ' to this very night,', name + ', you’ve filled our days with light.', 'And as the music starts to play,', 'We’ll hold this moment all the way.']
        ];
        result.textContent = drafts[version++ % drafts.length].join('\n');
        link.hidden = false;
    };
    box.querySelector('button').addEventListener('click', render);
    document.addEventListener('homepage-language', () => {
        if (!result.textContent) return;
        if (version) version--;
        render();
    });
}

// Tally matches editable defaults against the exact labels in the published form.
const occasionLabels = new Map([
    ['wedding', 'Wedding Simcha'], ['henna', 'Henna'], ['engagement', 'Engagement'],
    ['bar-mitzvah', 'Bar Mitzvah'], ['bat-mitzvah', 'Bat Mitzvah'],
    ['birthday', 'Birthday'], ['anniversary', 'Anniversary'],
    ['milestone-birthday', 'Milestone birthday'], ['brit', 'Brit'], ['baby-naming', 'Brit'],
    ['jewish-holiday', 'Jewish holiday'], ['proposal', 'Proposal'], ['memorial', 'Memorial'],
    ['just-because', 'Just Because']
]);
const voiceLabels = new Map([['male', 'Male Voice'], ['female', 'Female Voice'], ['duet', 'Duet (Male & Female)']]);

function syncBriefChoices(url) {
    const params = url.searchParams;
    for (const [source, target, labels] of [
        ['occasion', 'occasion_choice', occasionLabels],
        ['vocalist', 'voice_choice', voiceLabels]
    ]) {
        const label = labels.get(params.get(source));
        if (label) params.set(target, label);
        else params.delete(target);
    }
    const plan = getSongPlan(params.get('plan'));
    if (plan.known) params.set('package_choice', plan.name + ' · $' + plan.price);
    else params.delete('package_choice');
    return url;
}

// Preserve the direct form in HTML. Enhanced links carry only known preferences.
function initBuilderLinks() {
    const campaign = referralCode(new URLSearchParams(location.search).get('ref_code'));
    const page = location.pathname.split('/').pop();
    const occasions = {
        'bar-mitzvah-song.html':'bar-mitzvah', 'bat-mitzvah-song.html':'bat-mitzvah',
        'parent-tribute-song-for-bar-mitzvah.html':'bar-mitzvah',
        'bat-mitzvah-entrance-song-ideas.html':'bat-mitzvah',
        'custom-wedding-song.html':'wedding', 'custom-anniversary-song.html':'anniversary',
        'custom-birthday-song.html':'birthday', 'henna-party-song.html':'henna',
        'jewish-engagement-song.html':'engagement', 'baby-naming-song.html':'brit',
        'jewish-holiday-song.html':'jewish-holiday', 'proposal-song.html':'proposal',
        'memorial-song.html':'memorial', 'milestone-birthday-song.html':'milestone-birthday',
        'just-because-song.html':'just-because'
    };
    const moments = ['Entrance','Montage','Chuppah','First dance','Family tribute','Private gift'];
    if (page === 'builder.html' || page === 'questionnaire.html') return;
    document.querySelectorAll('a[href]').forEach(link => {
        const url = new URL(link.href, location.origin);
        const form = url.origin === 'https://tally.so' && ['/r/QK7l77','/r/Eq17lA'].includes(url.pathname);
        const local = url.origin === location.origin;
        if (!form && !(local && url.pathname === '/builder.html')) {
            if (campaign && local && (url.pathname.endsWith('-song.html') ||
                (url.pathname === '/' && location.pathname !== '/'))) {
                url.searchParams.set('ref_code', campaign);
                link.href = url.href;
            }
            return;
        }
        const source = url.searchParams;
        const next = new URL('/builder.html', location.origin);
        const prefs = next.searchParams;
        const occasion = source.get('occasion') || occasions[page];
        const voice = source.get('vocalist');
        const moment = source.get('moment_choice');
        const plan = getSongPlan(source.get('plan'));
        const ref = campaign || referralCode(source.get('ref_code'));
        if (occasionLabels.has(occasion)) prefs.set('occasion', occasion);
        if (voiceLabels.has(voice)) prefs.set('vocalist', voice);
        if (plan.known) prefs.set('plan', plan.key);
        if (moments.includes(moment)) prefs.set('moment_choice', moment);
        if (ref) prefs.set('ref_code', ref);
        if (url.pathname === '/r/Eq17lA' || source.get('mode') === 'preview') prefs.set('mode', 'preview');
        link.href = next.href;
        link.dataset.builderLink = '';
    });
}

function initBriefStarter() {
    const starter = document.querySelector('[data-brief-starter]');
    if (!starter) return;

    const occasionButtons = Array.from(starter.querySelectorAll('[data-occasion-option]'));
    const vocalistButtons = Array.from(starter.querySelectorAll('[data-vocalist-option]'));
    const ctaLink = starter.querySelector('[data-starter-cta]');
    const pageLink = starter.querySelector('[data-starter-page-link]');
    if (!ctaLink) return;

    starter.hidden = false;
    const moments = Array.from(starter.querySelectorAll('[data-moment]'));
    const preview = starter.querySelector('[data-starter-preview]');
    let selectedMoment;
    const campaign = referralCode(new URLSearchParams(window.location.search).get('ref_code'));
    const baseHref = ctaLink.getAttribute('href') || 'https://tally.so/r/QK7l77?source=lchaimlyrics';
    let selectedOccasion = occasionButtons.find(btn => btn.getAttribute('aria-pressed') === 'true');
    let selectedVocalist = vocalistButtons.find(btn => btn.getAttribute('aria-pressed') === 'true') || vocalistButtons[0];

    const syncStarter = () => {
        const nextUrl = new URL(baseHref, window.location.origin);
        const hosted = nextUrl.origin === 'https://tally.so';
        if (hosted) nextUrl.searchParams.set('source', 'lchaimlyrics');
        if (campaign) nextUrl.searchParams.set('ref_code', campaign);
        if (selectedOccasion?.dataset.occasionOption) {
            nextUrl.searchParams.set('occasion', selectedOccasion.dataset.occasionOption);
        }
        if (selectedVocalist?.dataset.vocalistOption && selectedVocalist.dataset.vocalistOption !== 'undecided') {
            nextUrl.searchParams.set('vocalist', selectedVocalist.dataset.vocalistOption);
        } else {
            nextUrl.searchParams.delete('vocalist');
        }
        // Match the options the builder can honor for this occasion.
        const occasion = nextUrl.searchParams.get('occasion');
        moments.forEach(button => {
            const value = button.dataset.moment;
            button.hidden = (value === 'Chuppah' && occasion !== 'wedding') ||
                (value === 'First dance' && !['wedding','henna','engagement','anniversary','proposal'].includes(occasion)) ||
                (value === 'Entrance' && ['brit','baby-naming','memorial'].includes(occasion));
            if (button.hidden && selectedMoment === button) {
                selectedMoment = null;
                button.setAttribute('aria-pressed', 'false');
            }
        });
        if (selectedMoment) nextUrl.searchParams.set('moment_choice', selectedMoment.dataset.moment);
        if (preview) preview.hidden = false;
        ctaLink.setAttribute('href', (hosted ? syncBriefChoices(nextUrl) : nextUrl).toString());
        document.querySelectorAll('a[data-builder-link]').forEach(link => {
            if (link.closest?.('.song-context')) return;
            const url = new URL(link.href);
            for (const key of ['occasion','vocalist','moment_choice']) {
                const value = nextUrl.searchParams.get(key);
                if (value) url.searchParams.set(key, value);
                else url.searchParams.delete(key);
            }
            link.href = url.href;
        });

        if (selectedOccasion?.dataset.ctaLabel) {
            if (selectedOccasion.dataset.ctaLabel !== 'Start My Song') ctaLink.textContent = selectedOccasion.dataset.ctaLabel;
        }
        if (pageLink && selectedOccasion?.dataset.pageHref && selectedOccasion?.dataset.pageLabel) {
            pageLink.hidden = false;
            pageLink.setAttribute('href', selectedOccasion.dataset.pageHref + (campaign ? '?ref_code=' + campaign : ''));
            pageLink.textContent = selectedOccasion.dataset.pageLabel;
            pageLink.setAttribute('data-page-label', selectedOccasion.dataset.pageLabel);
            window.refreshHomepageLinks?.();
        }
    };

    occasionButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedOccasion = btn;
            occasionButtons.forEach(other => other.setAttribute('aria-pressed', String(other === btn)));
            syncStarter();
        });
    });

    moments.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedMoment = selectedMoment === btn ? null : btn;
            moments.forEach(other => other.setAttribute('aria-pressed', String(other === selectedMoment)));
            syncStarter();
        });
    });

    vocalistButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedVocalist = btn;
            vocalistButtons.forEach(other => other.setAttribute('aria-pressed', String(other === btn)));
            syncStarter();
        });
    });

    syncStarter();
}

function initBlogFilters() {
    const root = document.querySelector('[data-blog-filter-root]');
    if (!root) return;

    const searchInput = root.querySelector('[data-blog-search]');
    const filterButtons = Array.from(root.querySelectorAll('[data-blog-category]'));
    const cards = Array.from(root.querySelectorAll('.blog-card'));
    const countLabel = root.querySelector('[data-blog-count]');
    const emptyState = root.querySelector('[data-blog-empty]');
    if (!cards.length) return;

    let activeCategory = 'all';

    const applyFilter = () => {
        const query = (searchInput?.value || '').trim().toLowerCase();
        let visibleCount = 0;

        cards.forEach(card => {
            const categoryText = (card.querySelector('.blog-category')?.textContent || '').trim().toLowerCase();
            const fullText = (card.textContent || '').toLowerCase();
            const matchesCategory = activeCategory === 'all' || categoryText.includes(activeCategory);
            const matchesQuery = !query || fullText.includes(query);
            const show = matchesCategory && matchesQuery;
            card.hidden = !show;
            if (show) visibleCount += 1;
        });

        if (countLabel) {
            countLabel.textContent = `Showing ${visibleCount} of ${cards.length} guides`;
        }
        if (emptyState) {
            emptyState.hidden = visibleCount > 0;
        }
    };

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            activeCategory = (btn.dataset.blogCategory || 'all').toLowerCase();
            filterButtons.forEach(other => other.setAttribute('aria-pressed', String(other === btn)));
            applyFilter();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', applyFilter);
    }

    applyFilter();
}

function initShareButtons() {
    document.querySelectorAll('[data-copy-link]').forEach(button => {
        const defaultLabel = button.dataset.copyLabel || 'Copy guide link';
        button.addEventListener('click', async () => {
            const url = window.location.href;
            try {
                if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(url);
                } else {
                    const temp = document.createElement('input');
                    temp.value = url;
                    document.body.append(temp);
                    temp.select();
                    document.execCommand('copy');
                    temp.remove();
                }
                const labelSpan = button.querySelector('[data-copy-text]');
                if (labelSpan) labelSpan.textContent = 'Link copied!';
                window.setTimeout(() => {
                    if (labelSpan) labelSpan.textContent = defaultLabel;
                }, 2200);
            } catch (error) {
                // Clipboard access may be restricted in some browsers.
            }
        });
    });
}

function initThankYouPage() {
    const page = document.querySelector('[data-thank-you-page]');
    if (!page) return;
    // URL parameters are not proof of payment. Only a trusted payment integration may report revenue.
    revealThankYouConfirmation(page);
}

function revealThankYouConfirmation(thankYouPage) {
    window.requestAnimationFrame(() => {
        thankYouPage.classList.add('thank-you-motion-ready');
    });
}

function initQuestionnairePage() {
    const questionnairePage = document.querySelector('[data-questionnaire-page]');
    if (!questionnairePage) return;

    const params = new URLSearchParams(window.location.search);
    const plan = getSongPlan(params.get('plan') || params.get('package'));
    const tallySection = document.querySelector('[data-tally-url]');
    const tallyLink = document.querySelector('[data-tally-link]');
    const tallyStatus = document.querySelector('[data-tally-status]');
    const rawTallyUrl = tallySection ? tallySection.dataset.tallyUrl : '';
    const tallyUrl = buildQuestionnaireUrl(rawTallyUrl, plan, params);

    setText('[data-selected-plan-name]', plan.known ? plan.name : 'Choose after the brief');
    setText('[data-selected-plan-delivery]', plan.known ? plan.delivery : 'Based on package');
    highlightSelectedPlan(plan.key);
    revealQuestionnairePackageSummary(questionnairePage, Boolean(plan.known));

    if (!tallyLink) return;

    if (!tallyUrl) {
        tallyLink.textContent = 'Email Us for the Questionnaire';
        tallyLink.setAttribute('href', 'mailto:hello@lchaimlyrics.com?subject=L%27Chaim%20Lyrics%20Questionnaire%20Link');
        tallyLink.removeAttribute('target');
        tallyLink.removeAttribute('rel');
        return;
    }

    tallyLink.textContent = 'Open Questionnaire';
    tallyLink.setAttribute('href', tallyUrl);
    tallyLink.setAttribute('target', '_self');
    tallyLink.removeAttribute('rel');
    // Keep the legacy questionnaire URL working without forwarding arbitrary query data.
    if (new URL(tallyUrl).origin === 'https://tally.so') window.location.replace(tallyUrl);

    if (tallyStatus) {
        tallyStatus.textContent = 'The questionnaire opens as a full page so Tally can redirect you cleanly to Stripe after you choose a package.';
    }
}

function revealQuestionnairePackageSummary(questionnairePage, hasSelectedPlan) {
    questionnairePage.classList.toggle('has-selected-plan', hasSelectedPlan);

    window.requestAnimationFrame(() => {
        questionnairePage.classList.add('questionnaire-motion-ready');
    });
}

function buildQuestionnaireUrl(rawUrl, plan, preferences = new URLSearchParams()) {
    const sanitizedUrl = sanitizeQuestionnaireUrl(rawUrl);
    if (!sanitizedUrl) return '';

    try {
        const parsedUrl = new URL(sanitizedUrl);
        if (plan && plan.known) {
            parsedUrl.searchParams.set('plan', plan.key);
            parsedUrl.searchParams.set('package', plan.name);
        }
        parsedUrl.searchParams.set('source', 'lchaimlyrics');
        const occasion = preferences.get('occasion'), voice = preferences.get('vocalist');
        if (occasionLabels.has(occasion)) parsedUrl.searchParams.set('occasion', occasion);
        if (voiceLabels.has(voice)) parsedUrl.searchParams.set('vocalist', voice);
        return syncBriefChoices(parsedUrl).toString();
    } catch (error) {
        return '';
    }
}

function highlightSelectedPlan(planKey) {
    document.querySelectorAll('[data-plan-card]').forEach(card => {
        card.classList.toggle('plan-selected', card.dataset.planCard === planKey);
    });
}

// Only pass anonymous placement codes. Never copy arbitrary query strings into a brief.
function referralCode(value) {
    return /^(?:p0[1-6]|d[0-9]{3}|r01)$/.test(value) ? value : '';
}

function initFunnelTracking() {
    const campaign = referralCode(new URLSearchParams(window.location.search).get('ref_code'));
    // Uses the existing GA4 tag; no personal details or complete query strings are sent.
    document.querySelectorAll('a[href]').forEach(link => {
        let destination;
        try { destination = new URL(link.href, window.location.origin); } catch { return; }
        const local = destination.origin === window.location.origin && destination.pathname === '/builder.html';
        const isBrief = local || (destination.origin === 'https://tally.so' && destination.pathname === '/r/QK7l77');
        const isPreview = (local && destination.searchParams.get('mode') === 'preview') ||
            (destination.origin === 'https://tally.so' && destination.pathname === '/r/Eq17lA');
        if ((isBrief || isPreview) && campaign) {
            destination.searchParams.set('ref_code', campaign);
            link.href = destination.href;
        }
        if (isPreview) {
            link.addEventListener('click', () => {
                if (typeof gtag === 'function') gtag('event', 'preview_request_click', {
                    placement: referralCode(destination.searchParams.get('ref_code')) || 'other'
                });
            });
            return;
        }
        const isCheckout = destination.origin === 'https://buy.stripe.com' && link.hasAttribute('data-payment-plan');
        if (!isBrief && !isCheckout) return;
        link.addEventListener('click', () => {
            if (typeof gtag !== 'function') return;
            const plan = getSongPlan(link.dataset.paymentPlan || new URL(link.href, window.location.origin).searchParams.get('plan'));
            gtag('event', isCheckout ? 'begin_checkout' : 'brief_link_click', {
                plan: plan.known ? plan.key : 'undecided',
                placement: link.closest?.('nav') ? 'navigation' : link.closest?.('.offer') ? 'package' :
                    link.closest?.('header') ? 'intro' : link.closest?.('article') ? 'guide' : 'other'
            });
        });
    });
}

function getSongPlan(rawPlan) {
    const normalizedPlan = normalizePlanKey(rawPlan);
    const aliases = {
        essential: 'essential',
        simcha: 'simcha-special',
        'simcha-special': 'simcha-special',
        simchaspecial: 'simcha-special',
        ldor: 'ldor-vdor',
        'ldor-vdor': 'ldor-vdor',
        'ldor-v-dor': 'ldor-vdor',
        'l-dor-v-dor': 'ldor-vdor'
    };

    const planKey = aliases[normalizedPlan] || normalizedPlan;
    const plans = {
        essential: {
            key: 'essential',
            price: '199.18',
            name: 'Essential',
            known: true,
            delivery: '48 hours'
        },
        'simcha-special': {
            key: 'simcha-special',
            price: '289.36',
            name: 'Simcha Special',
            known: true,
            delivery: '48 hours'
        },
        'ldor-vdor': {
            key: 'ldor-vdor',
            price: '389.54',
            name: "L'Dor V'Dor",
            known: true,
            delivery: '24-hour priority delivery'
        }
    };

    return plans[planKey] || {
        key: 'custom-song',
        name: 'custom song',
        known: false,
        delivery: '48 hours'
    };
}

function normalizePlanKey(value) {
    if (!value) return '';

    return value
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

function sanitizeQuestionnaireUrl(rawUrl) {
    if (!rawUrl) return '';

    try {
        const parsedUrl = new URL(rawUrl, window.location.origin);
        const isSameOrigin = parsedUrl.origin === window.location.origin;
        const isTallyUrl = parsedUrl.hostname === 'tally.so' || parsedUrl.hostname.endsWith('.tally.so');

        if (!isSameOrigin && parsedUrl.protocol !== 'https:') {
            return '';
        }

        if (isSameOrigin || isTallyUrl) {
            return parsedUrl.toString();
        }

        return '';
    } catch (error) {
        return '';
    }
}

function setText(selector, value) {
    document.querySelectorAll(selector).forEach(element => {
        element.textContent = value;
    });
}
