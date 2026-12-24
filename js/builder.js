/* The studio form keeps stories in memory. Only explicit submission sends a brief.
   The hosted fallback receives enumerated defaults, never the family's text in a URL. */
(function () {
'use strict';

const occasions = {
    wedding: 'Wedding|Mariage|Boda|חתונה',
    'bar-mitzvah': 'Bar Mitzvah|Bar Mitsva|Bar Mitzvá|בר מצווה',
    'bat-mitzvah': 'Bat Mitzvah|Bat Mitsva|Bat Mitzvá|בת מצווה',
    henna: 'Henna|Henné|Henna|חינה',
    engagement: 'Engagement|Fiançailles|Compromiso|אירוסין',
    anniversary: 'Anniversary|Anniversaire de mariage|Aniversario|יום נישואין',
    birthday: 'Birthday|Anniversaire|Cumpleaños|יום הולדת',
    'milestone-birthday': 'Milestone birthday|Anniversaire marquant|Cumpleaños especial|יום הולדת עגול',
    brit: 'Brit|Brit Mila|Brit Milá|ברית מילה',
    'baby-naming': 'Baby naming|Nom du bébé|Nombre del bebé|מתן שם',
    'jewish-holiday': 'Jewish holiday|Fête juive|Fiesta judía|חג יהודי',
    proposal: 'Proposal|Demande en mariage|Propuesta de matrimonio|הצעת נישואין',
    memorial: 'In remembrance|En souvenir|En memoria|לזכרם',
    'just-because': 'Just because|Juste comme ça|Porque sí|סתם כך'
};
const occasionArt = {
    wedding:'wedding', 'bar-mitzvah':'bar', 'bat-mitzvah':'bat', henna:'henna',
    engagement:'engagement', anniversary:'anniversary', birthday:'birthday',
    'milestone-birthday':'milestone', brit:'naming', 'baby-naming':'naming',
    'jewish-holiday':'holiday', proposal:'proposal', memorial:'remembrance', 'just-because':'tuesday'
};
function artworkFor(id) {
    return included(occasionArt,id) ? '/assets/images/simcha-'+occasionArt[id]+'.webp' : '/assets/images/builder-studio.webp';
}
const moments = {
    Entrance:'Entrance|Entrée|Entrada|כניסה', Montage:'Montage|Diaporama|Montaje|מצגת',
    Chuppah:'Chuppah|Houppa|Jupá|חופה', 'First dance':'First dance|Première danse|Primer baile|ריקוד ראשון',
    'Family tribute':'Family tribute|Hommage familial|Homenaje familiar|מחווה משפחתית',
    'Private gift':'Private gift|Cadeau privé|Regalo privado|מתנה אישית',
    'Other or undecided':'Other or undecided|Autre ou à décider|Otro o por decidir|אחר או טרם הוחלט'
};
const voices = {
    unsure:'Help me decide|Aidez-moi à choisir|Ayúdenme a elegir|אשמח לעזרה',
    male:'Male voice|Voix masculine|Voz masculina|קול גברי',
    female:'Female voice|Voix féminine|Voz femenina|קול נשי',
    duet:'Duet|Duo|Dúo|דואט'
};
const styles = {
    Klezmer:'Hora / Klezmer|Hora / Klezmer|Hora / Klezmer|הורה / כליזמר',
    Ballad:'Piano ballad|Ballade au piano|Balada de piano|בלדת פסנתר',
    Pop:'Israeli pop|Pop israélienne|Pop israelí|פופ ישראלי',
    Henna:'Henna|Henné|Henna|חינה', Folk:'Acoustic folk|Folk acoustique|Folk acústico|פולק אקוסטי',
    Rock:'Rock / Pop|Rock / Pop|Rock / Pop|רוק / פופ', Jazz:'Jazz / Lounge|Jazz / Lounge|Jazz / Lounge|ג׳אז',
    Unsure:voices.unsure
};
const plans = {
    essential:['Essential',19918,'MP3 · 1 revision · 48 h|MP3 · 1 retouche · 48 h|MP3 · 1 revisión · 48 h|MP3 · תיקון אחד · 48 שעות'],
    'simcha-special':['Simcha Special',28936,'MP3 + WAV · 3 revisions · 48 h|MP3 + WAV · 3 retouches · 48 h|MP3 + WAV · 3 revisiones · 48 h|MP3 + WAV · 3 סבבים · 48 שעות'],
    'ldor-vdor':["L'Dor V'Dor",38954,'MP3 + WAV · 5 revisions · 24 h|MP3 + WAV · 5 retouches · 24 h|MP3 + WAV · 5 revisiones · 24 h|MP3 + WAV · 5 סבבים · 24 שעות']
};
const extras = {
    lyrics:['Printable lyric PDF|Paroles en PDF|Letra en PDF|מילים להדפסה',1900],
    instrumental:['Instrumental track|Version instrumentale|Pista instrumental|גרסה אינסטרומנטלית',3900],
    alternate:['Second vocal version|Seconde version chantée|Segunda versión vocal|גרסה קולית נוספת',4900],
    rush:['24-hour rush|Express 24 h|Entrega en 24 h|הפקה תוך 24 שעות',4900],
    montage:['Photo montage video|Montage photo vidéo|Videomontaje de fotos|סרטון תמונות',9900]
};
const included = (catalog,key) => Object.hasOwn(catalog,key);
const money = cents => '$' + (cents / 100).toFixed(2);
const total = (plan, addons) => plans[plan][1] + addons.reduce((sum, id) => sum + extras[id][1],0);
const t = (text,locale) => text.split('|')[['en','fr','es','he'].indexOf(locale)] || text.split('|')[0];
const isCouple = id => ['wedding','henna','engagement','anniversary','proposal'].includes(id);
const isBaby = id => ['brit','baby-naming'].includes(id);
const isMitzvah = id => ['bar-mitzvah','bat-mitzvah'].includes(id);
function momentsFor(id) {
    const list = ['Montage','Family tribute','Private gift','Other or undecided'];
    if (!isBaby(id) && id !== 'memorial') list.unshift('Entrance');
    if (id === 'wedding') list.unshift('Chuppah','First dance');
    else if (isCouple(id)) list.unshift('First dance');
    return list;
}
function initialState(search,fragment='') {
    const raw = new URLSearchParams(fragment.slice(1)).get('code');
    const voucherCode = /^[0-9a-f]{32}$/i.test(raw) ? raw.toLowerCase() : '';
    const params = new URLSearchParams(search);
    const known = (key, catalog, fallback='') => included(catalog,params.get(key)) ? params.get(key) : fallback;
    const occasion = known('occasion', occasions);
    const moment = params.get('moment_choice');
    const code = params.get('ref_code');
    return {
        occasion, moment:momentsFor(occasion).includes(moment) ? moment : '',
        vocalist:known('vocalist',voices,'unsure'), plan:voucherCode?'essential':known('plan',plans,'essential'),
        mode:!voucherCode && params.get('mode')==='preview' ? 'preview' : 'order',
        ref_code:/^(p0[1-6]|d\d{3}|r01)$/.test(code) ? code : '',
        style:'Unsure', language:'', deadline:'', recipient:'', pronunciation:'', name:'', email:'',
        story:'', own:false, ownWords:'', lyrics:'', detail:'', exclusions:'', dedication:'', cue:'',
        addons:[], voucherCode, invalidCode:raw!==null && !voucherCode, consent:false, approved:false, followup:false
    };
}
const occasionDefaults = {
    wedding:'Wedding Simcha', 'bar-mitzvah':'Bar Mitzvah', 'bat-mitzvah':'Bat Mitzvah',
    henna:'Henna', engagement:'Engagement', anniversary:'Anniversary', birthday:'Birthday',
    'milestone-birthday':'Milestone birthday', brit:'Brit', 'just-because':'Just Because',
    'jewish-holiday':'Jewish holiday', proposal:'Proposal', memorial:'Memorial', 'baby-naming':'Brit'
};
const voiceDefaults = {male:'Male Voice', female:'Female Voice', duet:'Duet (Male & Female)'};
const extraDefaults={lyrics:'Lyric PDF',instrumental:'Instrumental',rush:'24-hour rush',alternate:'Alternate version',montage:'Photo montage'};
function hostedUrl(s, preview) {
    const url = new URL('https://tally.so/r/' + (preview ? 'Eq17lA' : 'QK7l77'));
    const p = url.searchParams;
    p.set('source','lchaimlyrics');
    if (s.ref_code) p.set('ref_code',s.ref_code);
    if (included(occasionDefaults,s.occasion)) p.set('occasion_choice',occasionDefaults[s.occasion]);
    if (!preview) {
        if (included(voiceDefaults,s.vocalist)) p.set('voice_choice',voiceDefaults[s.vocalist]);
        if (included(moments,s.moment)) p.set('moment_choice',s.moment);
        if (s.addons.length) p.set('extras_choice',s.addons.map(id=>extraDefaults[id]).join(', '));
        p.set('package_choice', plans[s.plan][0] + ' · ' + money(plans[s.plan][1]));
    }
    return url.href;
}

// An editable first verse built around the family's exact words, entirely in the browser.
function verse(s, lang, variant=0) {
    if (s.own) return s.ownWords.trim();
    const line = key => t(key,lang);
    const name = s.recipient.trim();
    const quiet = s.occasion === 'memorial';
    const dancing = !quiet && (s.moment==='Entrance' || ['Klezmer','Henna','Pop','Rock'].includes(s.style));
    const opening = quiet ? 'Some days the room falls still|Certains jours tout se tait|Hay días en que todo calla|לפעמים החדר שקט' :
        isBaby(s.occasion) ? 'Before we learned your lullaby|Avant de connaître ta berceuse|Antes de aprender tu nana|לפני שלמדנו את שיר הערש שלך' :
        isMitzvah(s.occasion) ? 'A child once stood upon a chair|Un enfant debout sur une chaise|De pie en una silla de niño|פעם עמדת על כיסא' :
        s.moment==='Chuppah' ? 'Under the cloth against the sky|Sous la toile face au ciel|Bajo el manto frente al cielo|תחת החופה מול השמיים' :
        isCouple(s.occasion) ? 'One small moment made a home|Un instant a bâti une maison|Un instante se hizo hogar|מרגע קטן צמח לו בית' :
        s.occasion.includes('birthday') ? 'Another candle lights the room|Une autre bougie éclaire la salle|Otra vela ilumina la sala|עוד נר מאיר את החדר' :
        'The table fills with voices|Les voix emplissent la maison|Voces alrededor de la mesa|סביב השולחן קולות';
    const memory = s.story.trim().replace(/\s+/g,' ');
    const parts = memory.match(/.{1,48}(?:\s|$)|\S+/gu) || [];
    const detail = s.detail.trim();
    const refrain = quiet ? 'We hear you in the little things|Dans les petits riens, on t’entend|En cada detalle oímos tu voz|בכל פרט קטן שומעים אותך' :
        dancing ? 'the floor is yours tonight|la piste est à vous ce soir|esta noche la pista es tuya|הלילה הרחבה שלך' :
        'this is where our song begins|ici commence notre chanson|aquí comienza nuestra canción|כאן מתחיל השיר שלנו';
    const accent = quiet ? 'Your echo stays with us|Ton écho reste avec nous|Tu eco nos acompaña|ההד שלך נשאר איתנו' :
        dancing ? 'One clap, two steps, every voice|Une main, deux pas, toutes les voix|Una palma, dos pasos, todas las voces|מחיאה, שני צעדים וכל הקולות' :
        'One voice, then another|Une voix, puis une autre|Una voz, después otra|קול אחד ועוד אחד';
    const hook = name + ', ' + line(refrain);
    const quote = parts.map(part=>part.trim()).join('\n');
    const lines = variant % 2 ? [hook,line(accent),'',quote,detail,'',line(opening),hook] :
        [line(opening),quote,detail,'',line(accent),hook];
    return lines.join('\n').replace(/\n{3,}/g,'\n\n').trim();
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports={occasions,occasionArt,artworkFor,initialState,hostedUrl,verse,momentsFor,total,plans,extras};
    return;
}

const $ = id => document.getElementById(id);
const state = initialState(location.search,location.hash);
const manualGift=()=>Boolean(state.voucherCode && !(config.checkout && config.voucher));
const giftHelp='Contact the studio to redeem this gift by email. Please don’t pay again.|Contactez le studio par e-mail pour utiliser ce bon, sans payer à nouveau.|Escribe al estudio para canjear el regalo. No vuelvas a pagar.|פנו לסטודיו במייל למימוש המתנה. אין צורך לשלם שוב.';
const giftEmail=()=>el('a',{href:'mailto:hello@lchaimlyrics.com?subject=Gift%20redemption'},'hello@lchaimlyrics.com');
let lang = new URLSearchParams(location.search).get('lang');
if (!lang) {
    try { lang = localStorage.getItem('lchaimlyrics-language'); } catch { /* optional preference */ }
}
if (!['fr','es','he'].includes(lang)) lang='en';
const tr = string => t(string,lang);
const title = $('question'), fields = $('fields'), form = $('brief'), alt = $('alternatives');
let step='occasion', variant=0, generated='', submitting=false;
let config = {preview:'pilot',checkout:false,automatic:false,addons:[],voucher:false};
const labels = {
    occasion:'Occasion|Occasion|Ocasión|אירוע', person:'Recipient|Destinataire|Destinatario|למי השיר',
    sound:'Music|Musique|Música|מוזיקה', story:'Story|Histoire|Historia|סיפור',
    draft:'Lyrics|Paroles|Letra|מילים', package:'Package|Offre|Paquete|חבילה',
    contact:'Review|Vérification|Revisión|בדיקה',
    next:'Continue|Continuer|Continuar|המשך', back:'Back|Retour|Atrás|חזרה',
    preview:'Request a free sample|Demander un extrait gratuit|Pedir una muestra gratis|בקשת דוגמה בחינם',
    order:'Order a full song|Commander la chanson|Pedir la canción completa|הזמנת שיר מלא',
    name:'Your name|Votre nom|Tu nombre|השם שלך', email:'Adult’s email|E-mail d’un adulte|Correo de un adulto|דוא״ל של מבוגר',
    pronounce:'How do you say it?|Quelle prononciation ?|¿Cómo se pronuncia?|איך הוגים את השם?',
    optional:'optional|facultatif|opcional|רשות', timing:'Playback|Diffusion|Reproducción|השמעה',
    language:'Song languages|Langues de la chanson|Idiomas de la canción|שפות השיר',
    voice:'Singing voice|Voix|Voz|שירה', style:'Style|Style|Estilo|סגנון',
    copy:'Copy my brief|Copier mes réponses|Copiar mis respuestas|העתקת הפרטים',
    download:'Download my brief|Télécharger mes réponses|Descargar mis respuestas|הורדת הפרטים'
};
function el(tag,attrs,...children) {
    const n = document.createElement(tag);
    for (const [key,value] of Object.entries(attrs || {})) {
        if (key.startsWith('on')) n.addEventListener(key.slice(2),value);
        else if (value !== undefined && value !== false) n.setAttribute(key,value===true ? '' : value);
    }
    n.append(...children.filter(x => x!=null));
    return n;
}
const paragraph = text => el('p',{class:'intro-note'},tr(text));
const linkButton = (text, action) => el('button',{class:'text-link',type:'button',onclick:action},tr(text));
function input(key,caption,opts={}) {
    const {type='text',required=false,example='',max=200,help='',rows}=opts;
    const id = 'song-'+key;
    const ctrl=el(rows?'textarea':'input',{id,dir:'auto',type:rows?undefined:type,required,rows,maxlength:max,
        placeholder:tr(example),min:opts.min,autocomplete:opts.autocomplete || 'off',
        'aria-describedby':help?id+'-hint':undefined,oninput:()=>{
            state[key]=ctrl.value;
            ctrl.setCustomValidity('');
            if (['lyrics','story','detail','pronunciation','recipient','ownWords'].includes(key)) clearApproval();
            showGift();
        }});
    ctrl.value=state[key];
    return el('label',{class:'builder-field',for:id},
        el('span',{class:'label-text'},tr(caption)+(required?'':' ('+tr(labels.optional)+')')),ctrl,
        help?el('small',{class:'helper',id:id+'-hint'},tr(help)):null);
}
function check(key,caption,required=false,callback=()=>{}) {
    return el('label',{class:'check'},el('input',{id:'song-'+key,type:'checkbox',checked:state[key],required,
        onchange:e=>{state[key]=e.target.checked;callback();}}),el('span',{},tr(caption)));
}
function options(key,items,caption,changed=()=>{}) {
    const select=el('select',{id:'song-'+key,required:true,onchange:e=>{
        state[key]=e.target.value;changed();
    }});
    if (!state[key]) select.append(el('option',{value:''},tr('Choose…|Choisir…|Elegir…|בחירה…')));
    for (const [id,text] of Object.entries(items)) select.append(el('option',{value:id},tr(text)));
    select.value=state[key];
    return el('label',{class:'builder-field'},el('span',{class:'label-text'},tr(caption)),select);
}
function thumbnail(occasion) {
    return el('span',{class:'choice-art','aria-hidden':'true','data-art':occasion});
}
function packageImage(id) {
    return el('img',{class:'package-art',src:'/assets/images/package-'+id+'.webp',width:100,height:76,alt:''});
}
function radio(key,id,text,changed,sub,price) {
    return el('label',{class:'pick'},el('input',{type:'radio',name:key,value:id,required:true,checked:state[key]===id,onchange:e=>{
        if (!e.target.checked) return;
        state[key]=id;changed();
    }}),key==='occasion' ? thumbnail(id) : packageImage(id),
        el('span',{class:'pick-copy'},text,sub?el('small',{},sub):null),price?el('span',{class:'price-tag',dir:'ltr'},price):null);
}
function clearApproval() {
    state.approved=false;
    if ($('song-approved')) $('song-approved').checked=false;
}
function showGift() {
    const cover=$('cover-art'), src=artworkFor(state.occasion);
    if (cover.getAttribute('src')!==src) cover.src=src;
    $('gift-caption').textContent=state.occasion?tr(occasions[state.occasion]):'L’Chaim Lyrics';
    $('gift-recipient').textContent=state.recipient || tr('Your song|Votre chanson|Tu canción|השיר שלכם');
    $('gift-from').textContent=state.name?tr('From |De |De |מאת ')+state.name:'';
    $('gift-note').textContent=state.dedication;
    const proof=$('proof');
    proof.hidden=step!=='story' || !['wedding','henna','bat-mitzvah'].includes(state.occasion);
    if (!proof.hidden) {
        const bat=state.occasion==='bat-mitzvah';
        const quote=proof.querySelector('blockquote');
        quote.lang='en'; quote.dir='ltr';
        quote.textContent=bat?'“A song for our Orlando girl who dreams of becoming a doctor to help kids. Her love for animals made it in too!”':'“A celebration of our Miami love story that had everyone at the henna dancing and singing along. It captured our spirits perfectly.”';
        proof.querySelector('figcaption').textContent=bat?'Myriam · Bat Mitzvah':'Raquel · Henna';
    }
}
function occasionStep() {
    title.textContent=tr('What’s the occasion?|Quelle est l’occasion ?|¿Cuál es la ocasión?|מה האירוע?');
    if(state.invalidCode){
        fields.append(paragraph('Check the code in your voucher email.|Vérifiez le code reçu par e-mail.|Revisa el código que recibiste por correo.|בדקו את הקוד שקיבלתם במייל.'),
            el('a',{href:'/voucher.html#redeem'},tr('Enter a gift code|Saisir un code|Introducir código|הזנת קוד')));
        $('next').hidden=true;
        return;
    }
    if(state.voucherCode) fields.append(el('p',{class:'aside-note'},tr(manualGift()?giftHelp:
        'Essential gift code applied · Verified when submitted|Code Essential appliqué · Vérifié à l’envoi|Código Essential aplicado · Se verifica al enviar|קוד Essential הוזן · ייבדק בעת השליחה'),manualGift()?giftEmail():null));
    fields.append(paragraph(state.voucherCode ?
        'Choose an occasion. Your draft stays here until you share it.|Choisissez l’occasion. Le brouillon reste ici tant que vous ne le partagez pas.|Elige la ocasión. Tu borrador queda aquí hasta que lo compartas.|בחרו אירוע. הטיוטה תישאר כאן עד שתשתפו אותה.' :
        'Try a lyric draft for free. Full songs from $199.18 USD.|Essayez une ébauche gratuite. Chanson complète à partir de 199,18 USD.|Prueba un borrador gratis. Canciones desde 199,18 USD.|נסו טיוטת מילים בחינם. שיר מלא החל מ־199.18 דולר.'));
    const list=el('fieldset',{'aria-labelledby':'question',class:'option-grid'});
    for (const [id,label] of Object.entries(occasions)) {
        list.append(radio('occasion',id,tr(label),()=>{
            if (!momentsFor(id).includes(state.moment)) state.moment='';
            clearApproval();
            showGift();
        }));
    }
    fields.append(list);
    if (config.preview!=='off' && !state.voucherCode) {
        const note=tr('Free 30-second sample by email · No card|Extrait gratuit de 30 s par e-mail · Sans carte|Muestra gratis de 30 s por correo · Sin tarjeta|דוגמה חינם של 30 שניות במייל · ללא כרטיס');
        fields.append(el('p',{class:'aside-note'},note,config.preview==='pilot'?el('small',{},tr('Ten requests in total, one per email, while available.|Dix demandes au total, une par e-mail, selon disponibilité.|Diez solicitudes en total, una por correo, según disponibilidad.|עשר בקשות בסך הכול, אחת לכל כתובת מייל, בכפוף לזמינות.')):null));
    }
    if ((!config.checkout || (state.mode==='preview' && config.preview==='pilot')) && !state.voucherCode) {
        const direct=el('a',{href:hostedUrl(state,state.mode==='preview'),target:'_blank',rel:'noopener'},
            tr('Use the short English form instead|Ouvrir le formulaire court en anglais|Ir al formulario breve en inglés|פתיחת הטופס הקצר באנגלית'));
        direct.addEventListener('click',()=>{direct.href=hostedUrl(state,state.mode==='preview');});
        alt.append(direct);
    }
}
function personStep() {
    title.textContent=tr('Whose name should we sing?|Quel nom chanter ?|¿Qué nombre cantaremos?|איזה שם נשיר?');
    const allowed=momentsFor(state.occasion);
    fields.append(input('recipient',isCouple(state.occasion)?'Both first names|Les deux prénoms|Los dos nombres|שני השמות':'First name or nickname|Prénom ou surnom|Nombre o apodo|שם פרטי או כינוי',
        {required:true,max:120,example:isCouple(state.occasion)?'Rivka & Avi':'Maya'}),
        input('pronunciation',labels.pronounce,{required:true,example:'ri-VKA, AH-vee',help:'Capitalize the stressed syllable. Include Hebrew or Yiddish spellings if helpful.|Indiquez la syllabe accentuée en majuscules. Ajoutez l’hébreu ou le yiddish si utile.|Destaca la sílaba acentuada en mayúsculas. Puedes añadir el nombre en hebreo o yidis.|כתבו את ההברה המודגשת באותיות לטיניות גדולות. אפשר להוסיף איות בעברית או ביידיש.'}),
        options('moment',Object.fromEntries(allowed.map(id=>[id,moments[id]])), 'When will you play it?|Quand la passerez-vous ?|¿Cuándo sonará?|מתי תשמיעו את השיר?',()=>{clearApproval();cue.hidden=!needsCue();}),
    );
    const needsCue=()=>['Montage','Entrance','First dance','Chuppah'].includes(state.moment);
    const cue=input('cue','DJ cues or timing|Repères pour le DJ|Indicaciones para el DJ|תזמון לדי־ג׳יי',{example:'0:15 · Chorus / Refrain / Estribillo / פזמון'});
    cue.hidden=!needsCue();
    const now=new Date();
    fields.append(cue,input('deadline','When do you need the recording?|Date souhaitée|¿Cuándo necesitas la grabación?|עד מתי נדרשת ההקלטה?',{type:'date',
        min:new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10),
        help:'Allow time for review and edits. Contact us first for tight dates.|Prévoyez du temps pour les retouches. Contactez-nous en cas d’urgence.|Deja tiempo para cambios. Consulta primero si falta poco.|השאירו זמן לבדיקות ולתיקונים. אם האירוע קרוב, פנו אלינו תחילה.'}));
}
function soundStep() {
    title.textContent=tr('Find a sound for |Un son pour |Un estilo para |צליל עבור ')+state.recipient;
    const demos={
        Pop:['Ari · Grandpa’s Beat','ari-grandpas-beat-clip.mp3'],
        Ballad:['Sara · The Blue Notebook','sara-blue-notebook-clip.mp3'],
        Folk:['Yonel & Raquel · The Yellow Umbrella','yonel-raquel-yellow-umbrella-clip.mp3']
    };
    const samples=el('div',{class:'samples'});
    const selector=options('style',styles,labels.style,clearApproval);
    for (const [id,[name,file]] of Object.entries(demos)) {
        const src='/assets/audio/'+file;
        const audio=el('audio',{controls:true,src,preload:'none','aria-label':name,onplay:()=>{
            for (const other of samples.querySelectorAll('audio')) if (audio!==other) other.pause();
        }});
        const choose=linkButton(tr('Choose |Choisir |Elegir |בחירה ב')+tr(styles[id]),()=>{
            selector.querySelector('select').value=id;state.style=id;clearApproval();
            for(const b of samples.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b===choose));
        });
        choose.setAttribute('aria-pressed',String(state.style===id));
        choose.dataset.style=id;
        samples.append(el('div',{class:'sample-picker'},el('div',{},el('strong',{class:'demo-name'},thumbnail({Pop:'bar-mitzvah',Ballad:'bat-mitzvah',Folk:'engagement'}[id]),name),audio),choose));
    }
    selector.addEventListener('change',()=>samples.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(state.style===b.dataset.style))));
    fields.append(paragraph('Hear 20 seconds of each Hebrew song. Choose a style below.|Écoutez 20 secondes de chaque chanson en hébreu, puis choisissez un style.|Escucha 20 segundos de cada canción en hebreo y elige un estilo.|האזינו ל־20 שניות מכל שיר בעברית ובחרו סגנון.'),samples,selector,
        options('vocalist',voices,labels.voice),input('language',labels.language,{example:'English + עברית'}));
}
function storyStep() {
    title.textContent=tr('What makes you think of |Quel souvenir évoque |¿Qué te recuerda a |מה מזכיר לכם את ')+state.recipient+'?';
    const examples=state.occasion==='memorial'?'A phrase you still say in their voice|Une phrase que vous entendez encore|Una frase que aún oyes en su voz|משפט שעדיין שומעים בקולם':
        isCouple(state.occasion)?'We missed the last bus and walked home in the rain.|On a raté le dernier bus et on est rentrés sous la pluie.|Perdimos el último autobús y volvimos andando bajo la lluvia.|פספסנו את האוטובוס האחרון וחזרנו ברגל בגשם.':
        isBaby(state.occasion)?'The first time we held you, the sun was rising.|Le soleil se levait quand nous t’avons pris dans nos bras.|Amanecía cuando te abrazamos por primera vez.|השמש זרחה כשהחזקנו אותך בפעם הראשונה.':
        'Two spoons drumming on the Friday night table|Deux cuillères en rythme sur la table du vendredi soir|Dos cucharas marcando el ritmo en la mesa del viernes|שתי כפות מתופפות על שולחן השבת';
    fields.append(check('own','I have my own lyrics or poem|J’ai mes paroles ou mon poème|Tengo mi propia letra o poema|יש לי מילים או שיר משלי',false,()=>{
        if (state.lyrics && state.lyrics!==generated && !window.confirm(tr('Replace your edits?|Remplacer vos modifications ?|¿Reemplazar los cambios?|להחליף את השינויים?'))) {
            state.own=!state.own;
            $('song-own').checked=state.own;
            return;
        }
        state.lyrics='';
        clearApproval();storyRedraw();
    }));
    const custom=input('ownWords','Your lyrics or poem|Vos paroles ou votre poème|Tu letra o poema|המילים שלך',{required:true,max:6000,rows:8,help:'Only use words you have permission to share.|Utilisez un texte que vous avez le droit de partager.|Usa solo texto que puedes compartir.|שתפו רק מילים שיש לכם רשות לשתף.'});
    const personal=input('story','One memory, in your words|Un souvenir, avec vos mots|Un recuerdo, con tus palabras|זיכרון אחד, במילים שלכם',{max:2000,rows:4,example:examples,required:true,help:'A line is enough. Skip private details like addresses and school names.|Une ligne suffit. Évitez les adresses et noms d’école.|Basta una frase. Evita direcciones y nombres de colegios.|מספיקה שורה אחת. הימנעו מכתובות ומשמות בתי ספר.'});
    function storyRedraw(){
        personal.hidden=state.own;
        personal.querySelector('textarea').required=!state.own;
        custom.hidden=!state.own;
        custom.querySelector('textarea').required=state.own;
    }
    storyRedraw();
    fields.append(personal,custom,
        input('detail','Family saying or inside joke|Expression ou blague de famille|Dicho familiar o broma|אמרה או בדיחה משפחתית'),
        input('exclusions','Anything we should leave out?|Sujets à éviter|¿Algo que prefieres omitir?|מה להשמיט?'),
        input('dedication','Gift message|Dédicace|Dedicatoria|הקדשה'));
}
function draftStep() {
    title.textContent=tr('A first draft for |Une ébauche pour |Un borrador para |טיוטה עבור ')+state.recipient;
    if (!state.lyrics || state.lyrics===generated) {
        generated=verse(state,lang,variant);
        state.lyrics=generated;
    }
    fields.append(paragraph('Edit this starting point. Your studio lyrics and pronunciation will be reviewed with you before recording.|Modifiez cette ébauche. Vous vérifierez les paroles et la prononciation avant l’enregistrement.|Edita el borrador. Revisarás la letra y pronunciación antes de grabar.|ערכו את הטיוטה. לפני ההקלטה נעבור יחד על המילים וההגייה.'),
        input('lyrics',labels.draft,{rows:8,max:6000,required:true}));
    fields.append(linkButton(state.own?'Restore my original words|Restaurer mon texte|Restaurar mi texto|שחזור הטקסט שלי':'Try a different verse|Essayer un autre couplet|Probar otra estrofa|נסו בית אחר',()=>{
        if(state.lyrics!==generated && !window.confirm(tr('Replace your edits?|Remplacer vos modifications ?|¿Reemplazar los cambios?|להחליף את השינויים?'))) return;
        variant++;clearApproval();state.lyrics='';render();$('song-lyrics').focus();
    }));
    fields.append(input('pronunciation',labels.pronounce,{required:true}),
        check('approved','I’ve checked these words and names for the brief.|J’ai vérifié le texte et les noms.|He revisado el texto y los nombres.|בדקתי את המילים והשמות בטופס.',true));
    if (config.preview!=='off' && !state.voucherCode) {
        $('next').textContent=tr(state.mode==='preview'?labels.preview:labels.order);
        alt.append(linkButton(state.mode==='preview'?'Skip the sample and order now|Commander sans extrait|Pedir sin muestra|דלגו על הדוגמה והזמינו':labels.preview,()=>{
            if(!valid()) return;
            state.mode=state.mode==='preview'?'order':'preview';go(state.mode==='order'?'package':'contact');
        }));
    }
}
function packageStep() {
    title.textContent=tr('Choose your recording|Choisissez votre version|Elige tu grabación|בחרו חבילה');
    const list=el('fieldset',{class:'stack plan-options','aria-labelledby':'question'});
    const amount=el('strong',{dir:'ltr'});
    const updateAmount=()=>{
        amount.textContent=state.voucherCode.trim()?tr('Gift code · Pending verification|Code à vérifier|Código por verificar|ממתין לאימות הקוד'):money(total(state.plan,state.addons));
    };
    const additional=el('fieldset',{class:'stack'},el('legend',{},tr('Optional extras|Suppléments facultatifs|Extras opcionales|תוספות לבחירה')));
    const supported=config.checkout?config.addons:Object.keys(extras);
    function refresh(){
        for(const box of additional.querySelectorAll('input')){
            const blocked=state.plan==='ldor-vdor'&&box.value==='rush';
            box.parentElement.hidden=blocked;
            if(blocked) box.checked=false;
        }
        state.addons=Array.from(additional.querySelectorAll('input:checked'),box=>box.value);
        updateAmount();
    }
    for (const [id,[label,cents,details]] of Object.entries(plans)) {
        list.append(radio('plan',id,label,refresh,tr(details),money(cents)));
    }
    for(const [id,[label,cents]] of Object.entries(extras)){
        if(!supported.includes(id)) continue;
        const box=el('input',{type:'checkbox',value:id,checked:state.addons.includes(id),onchange:refresh});
        additional.append(el('label',{class:'pick'},box,el('span',{},tr(label)),el('span',{class:'price-tag',dir:'ltr'},'+'+money(cents))));
    }
    fields.append(paragraph('USD before tax. Allow time for approvals and edits. Studio errors are corrected free of charge.|Prix en USD hors taxes. Prévoyez du temps pour les validations et retouches. Les erreurs du studio sont corrigées gratuitement.|USD antes de impuestos. Deja tiempo para la aprobación y los cambios. Corregimos errores del estudio sin coste.|דולר ארה״ב לפני מס. השאירו זמן לאישור ותיקונים. טעויות של הסטודיו יתוקנו בחינם.'),list);
    if(additional.children.length>1) fields.append(additional);
    if(!config.automatic && !state.voucherCode) fields.append(paragraph('We’ll confirm availability and arrange separate payment for extras. Stripe charges only the song package at checkout.|Nous confirmerons les suppléments et leur paiement séparé. Stripe facture seulement la chanson.|Confirmaremos la disponibilidad y el cobro aparte de los extras. Stripe solo cobra el paquete.|נאשר בנפרד זמינות ותשלום עבור התוספות. ב־Stripe משלמים רק על החבילה.'));
    fields.append(el('div',{class:'running-total','aria-live':'polite'},tr('Estimated total|Total estimé|Total estimado|סה״כ משוער'),amount));
    refresh();
    if (manualGift()){
        list.disabled=true;
        additional.hidden=true;
        fields.append(paragraph(giftHelp),giftEmail());
    }
    if (config.voucher && config.checkout) {
        const voucher=input('voucherCode','Essential gift code|Code cadeau Essential|Código regalo Essential|קוד מתנה Essential',{max:32,help:'32 characters · Essential only, without extras|32 caractères · Essential seul, sans supplément|32 caracteres · Solo Essential, sin extras|32 תווים · Essential בלבד ללא תוספות'});
        voucher.querySelector('input').pattern='[A-Fa-f0-9]{32}';
        voucher.addEventListener('input',()=>{
            if (state.voucherCode.trim()) {
                state.plan='essential';
                list.querySelector('input').checked=true;
                additional.querySelectorAll('input').forEach(i=>i.checked=false);
            }
            list.disabled=additional.disabled=Boolean(state.voucherCode.trim());
            refresh();
        });
        fields.append(voucher);
        if(state.voucherCode) voucher.dispatchEvent(new Event('input'));
    }
    alt.append(el('a',{href:'/voucher.html',target:'_blank',rel:'noopener'},tr('Gift vouchers|Bons cadeaux|Vales de regalo|שוברי מתנה')),
        el('a',{href:'mailto:hello@lchaimlyrics.com?subject=Keepsakes%20and%20distribution'},tr('Ask about streaming, plaques or bundles|Demander une diffusion, plaque ou offre groupée|Consultar por plataformas, placas o paquetes|בירור על הפצה, לוחות וחבילות')));
}
function summaryRows() {
    const s=state;
    const rows=[
        [tr(labels.occasion),tr(occasions[s.occasion])],[tr(labels.person),s.recipient],
        [tr('Pronunciation|Prononciation|Pronunciación|הגייה'),s.pronunciation],
        [tr(labels.timing),tr(moments[s.moment])],[tr('Timing|Repères|Tiempos|תזמון'),s.cue],
        [tr('Deadline|Date souhaitée|Fecha deseada|תאריך יעד'),s.deadline],
        [tr(labels.style),tr(styles[s.style])],[tr(labels.voice),tr(voices[s.vocalist])],
        [tr(labels.language),s.language],[tr(labels.story),s.own?'':s.story],
        [tr('Extra detail|Précision|Detalle|פרט נוסף'),s.detail],
        [tr('Avoid|À éviter|Evitar|להשמיט'),s.exclusions],
        [tr('Dedication|Dédicace|Dedicatoria|הקדשה'),s.dedication],[tr(labels.draft),s.lyrics]
    ];
    if(s.mode==='order') rows.push([tr(labels.package),plans[s.plan][0]],
        [tr('Extras|Suppléments|Extras|תוספות'),s.addons.map(id=>tr(extras[id][0])).join(', ')]);
    return rows.filter(row=>row[1]);
}
function briefText() { return summaryRows().map(([label,value])=>label+' — '+value).join('\n'); }
function download() {
    const url=URL.createObjectURL(new Blob([briefText()],{type:'text/plain;charset=utf-8'}));
    el('a',{download:'song-brief.txt',href:url}).click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function fallbackStep(preview) {
    fields.append(paragraph(manualGift()?giftHelp:'Keep this page open. Copy the brief below into the story field of the English form. Only menu choices transfer automatically.|Gardez cette page ouverte. Copiez votre texte dans le champ du récit du formulaire anglais. Seuls les choix du menu sont transférés.|Mantén abierta esta página. Pega el texto en el campo de la historia del formulario en inglés. Solo se transfieren las opciones del menú.|השאירו עמוד זה פתוח. העתיקו את הפרטים לשדה הסיפור בטופס באנגלית. רק בחירות התפריט עוברות אוטומטית.'));
    const summary=el('textarea',{readonly:true,rows:6,dir:'auto','aria-label':tr(labels.contact)});
    summary.value=briefText();
    const copied=el('p',{role:'status'});
    const copy=linkButton(labels.copy,async()=>{
        try { await navigator.clipboard.writeText(summary.value); copied.textContent=tr('Copied|Copié|Copiado|הועתק'); }
        catch { summary.focus();summary.select();copied.textContent=tr('Select Copy on your device.|Sélectionnez Copier.|Selecciona Copiar.|בחרו בהעתקה במכשיר.'); }
    });
    fields.append(summary,el('div',{class:'copy-actions'},copy,linkButton(labels.download,download)),copied);
    if(manualGift()){
        $('next').hidden=true;
        alt.append(giftEmail());
        return;
    }
    if(!preview){
        fields.append(el('p',{class:'aside-note'},tr('Package at checkout · |Forfait au paiement · |Paquete al pagar · |לתשלום עבור החבילה · '),
            plans[state.plan][0]+' · '+money(plans[state.plan][1]),state.addons.length?el('small',{},tr('Extras billed separately · |Suppléments à part · |Extras por separado · |תוספות בתשלום נפרד · ')+money(total(state.plan,state.addons)-plans[state.plan][1])):null));
    }
    $('next').hidden=true;
    $('actions-link')?.remove();
    const cta=el('a',{id:'actions-link',href:hostedUrl(state,preview),target:'_blank',rel:'noopener',class:'btn btn-primary'},
        tr(preview?'Open preview form|Formulaire d’extrait|Abrir formulario de muestra|טופס לדוגמה':'Open order form|Formulaire de commande|Abrir pedido|טופס הזמנה'));
    $('next').after(cta);
}
function contactStep() {
    const preview=state.mode==='preview';
    title.textContent=tr(preview?'A sample for |Un extrait pour |Una muestra para |דוגמה עבור ':'Review your song for |Vérifiez la chanson pour |Revisa la canción para |בדיקת השיר עבור ')+state.recipient;
    if(preview)fields.append(paragraph('Private 30-second sample by email. No card or reservation.|Extrait privé de 30 secondes par e-mail, sans carte ni réservation.|Muestra privada de 30 segundos por correo. Sin tarjeta ni reserva.|דוגמה פרטית של 30 שניות במייל. ללא כרטיס וללא שמירת מועד.'));
    if(!preview) fields.append(el('div',{class:'plan-review'},packageImage(state.plan),
        el('div',{},el('strong',{},plans[state.plan][0]),el('small',{},tr(plans[state.plan][2])))));
    if(!config.checkout || manualGift() || (preview && config.preview==='pilot')) fallbackStep(preview);
    else {
        const details=el('details',{},el('summary',{},tr('Read your brief|Lire mes réponses|Ver mis respuestas|צפייה בפרטים')),
            el('div',{class:'brief-review',dir:'auto'},briefText()),linkButton(labels.download,download));
        fields.append(details);
        if(!preview && state.addons.length && !config.automatic) fields.append(el('p',{class:'aside-note'},
            tr('Package at checkout · |Forfait au paiement · |Paquete al pagar · |לתשלום עבור החבילה · ')+money(plans[state.plan][1]),
            el('small',{},tr('Extras billed separately · |Suppléments à part · |Extras por separado · |תוספות בתשלום נפרד · ')+money(total(state.plan,state.addons)-plans[state.plan][1]))));
        if(!preview)fields.append(el('div',{class:'running-total'},state.addons.length?tr('Estimated total|Total estimé|Total estimado|סה״כ משוער'):plans[state.plan][0],el('strong',{dir:'ltr'},state.voucherCode.trim()?tr('Gift code|Code cadeau|Código de regalo|קוד מתנה'):money(total(state.plan,state.addons)))));
        fields.append(input('name',labels.name,{required:true,autocomplete:'name',max:120}),
            input('email',labels.email,{type:'email',required:true,autocomplete:'email'}),
            check('consent','I’m an adult with permission to share these details. I agree to the terms and privacy policy.|Je suis adulte et autorisé à communiquer ces informations. J’accepte les conditions et la politique de confidentialité.|Soy mayor de edad y tengo permiso para compartir los datos. Acepto las condiciones y la política de privacidad.|אני בגיר/ה עם רשות לשתף את הפרטים ומסכים/ה לתנאים ולמדיניות הפרטיות.',true),
            check('followup','Email me an optional follow-up about this song.|J’accepte un e-mail de suivi pour cette chanson.|Acepto un correo de seguimiento sobre esta canción.|אשמח למייל המשך בנושא השיר.'));
        if(!preview && !state.voucherCode) {
            fields.append(el('ul',{class:'payment-options',dir:'ltr'},...['Stripe','Visa','Mastercard','Apple Pay'].map(x=>el('li',{},x))),
                paragraph('Payment options vary by device. You’ll approve lyrics and pronunciation before recording. Our 14-day guarantee includes a revision before a refund.|Moyens de paiement selon l’appareil. Vous approuvez paroles et prononciation avant l’enregistrement. Garantie de 14 jours avec révision avant remboursement.|Los métodos de pago dependen del dispositivo. Aprobarás la letra y la pronunciación antes de grabar. Garantía de 14 días con revisión antes del reembolso.|אפשרויות התשלום תלויות במכשיר. המילים וההגייה יעברו לאישורכם לפני ההקלטה. אחריות ל-14 יום עם תיקון לפני החזר.'));
        }
        $('next').textContent=tr(preview?labels.preview:state.voucherCode.trim()?'Redeem gift|Utiliser le bon|Canjear regalo|מימוש המתנה':'Continue to Stripe|Continuer vers Stripe|Continuar a Stripe|מעבר ל־Stripe');
    }
    if(preview) alt.append(linkButton('Skip the sample and order now|Commander sans extrait|Pedir sin muestra|דלגו על הדוגמה והזמינו',()=>{state.mode='order';go('package');}));
}
function payload() {
    const s=state;
    const preview=s.mode==='preview';
    return {mode:s.mode,plan:s.plan,addons:preview?[]:s.addons,email:s.email.trim(),name:s.name.trim(),
        recipient:s.recipient.trim(),occasion:s.occasion,pronunciation:s.pronunciation.trim(),
        story:[s.own?'Own lyrics':s.story,s.detail,s.cue?'Timing — '+s.cue:'',s.exclusions?'Avoid — '+s.exclusions:''].filter(Boolean).join('\n'),
        lyrics:s.lyrics.trim(),moment:s.moment,vocalist:s.vocalist,style:s.style,language:s.language,deadline:s.deadline,
        dedication:s.dedication,ref_code:s.ref_code,consent:s.consent,approved:s.approved,followup:s.followup,voucherCode:preview?'':s.voucherCode.trim().toLowerCase()};
}
const screens={occasion:occasionStep,person:personStep,sound:soundStep,story:storyStep,draft:draftStep,package:packageStep,contact:contactStep};
function stages() {
    return Object.keys(screens).filter(id=>id!=='package'||state.mode==='order');
}
function render(){
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='he'?'rtl':'ltr';
    $('locale').value=lang;
    $('skip').textContent=tr('Skip to builder|Aller au formulaire|Ir al formulario|מעבר לטופס');
    $('privacy').textContent=tr('Privacy|Confidentialité|Privacidad|פרטיות');
    $('terms').textContent=tr('Terms|Conditions|Condiciones|תנאים');
    $('refunds').textContent=tr('Refunds|Remboursement|Reembolsos|החזרים');
    $('tracker').hidden=$('cover').hidden=form.hidden=false;
    $('back').hidden=step==='occasion';
    $('back').textContent=tr(labels.back);
    $('next').textContent=tr(labels.next);
    $('next').hidden=false;
    $('actions-link')?.remove();
    $('problem').hidden=true;
    const list=stages(),position=list.indexOf(step)+1;
    $('cover').classList.toggle('intro',step==='occasion');
    $('stage-label').textContent=tr(labels[step]);
    $('stage-number').textContent=position+' / '+list.length;
    $('stage-number').dir='ltr';
    $('progress').max=list.length;
    $('progress').value=position;
    fields.querySelectorAll('audio').forEach(a=>a.pause());
    fields.replaceChildren();
    alt.replaceChildren();
    screens[step]();
    showGift();
    $('fallback').hidden=true;
}
function go(id) {
    if (submitting || !id) return;
    if (step==='person' && !['Entrance','Montage','Chuppah','First dance'].includes(state.moment)) state.cue='';
    step=id;
    render();
    window.scrollTo({top:0,behavior:'instant'});
    title.focus({preventScroll:true});
}
function valid() {
    for(const field of fields.querySelectorAll('textarea[required],input[type=text][required]')){
        field.setCustomValidity(field.value.trim()?'':tr('Please fill out this field.|Merci de remplir ce champ.|Completa este campo.|יש למלא את השדה.'));
    }
    return form.reportValidity();
}
async function submit() {
    if(submitting || state.invalidCode || !valid()) return;
    if(step!=='contact') return go(stages()[stages().indexOf(step)+1]);
    if(!config.checkout || manualGift() || (state.mode==='preview' && config.preview==='pilot') || !state.approved || !state.consent) return;
    submitting=true;
    $('problem').hidden=true;
    const controls=Array.from(form.querySelectorAll('input,textarea,button,select')).concat($('locale'));
    controls.forEach(n=>n.disabled=true);
    form.setAttribute('aria-busy','true');
    try {
        const result=await window.studioApi('/brief',payload());
        if(result.url) {
            const target=new URL(result.url,location.origin);
            if(target.origin!==location.origin && !['https://checkout.stripe.com','https://buy.stripe.com'].includes(target.origin)) throw new Error('Unexpected checkout destination');
            location.assign(target.href);
            return;
        }
        if(!result.message) throw new Error('No confirmation');
        $('tracker').hidden=form.hidden=true;
        title.textContent=tr('Thank you|Merci|Gracias|תודה');
        $('complete').hidden=false;
        $('complete').append(el('p',{},result.message),el('a',{href:'/'},'L’Chaim Lyrics'));
        title.focus();
    } catch (error) {
        $('problem').hidden=false;
        const problems={
            'Gift code unavailable. Contact the studio.':'This gift code is unavailable. Check the voucher email or contact the studio. No payment is due.|Ce code est indisponible. Vérifiez le bon ou contactez le studio. Aucun paiement dû.|Código no disponible. Revisa el correo del vale o consulta con el estudio. No debes pagar.|הקוד אינו זמין. בדקו את השובר או פנו לסטודיו. אין צורך לשלם.',
            'Please check the email address.':'Check your email address.|Vérifiez votre adresse e-mail.|Revisa tu correo electrónico.|בדקו את כתובת המייל.',
            'Please try again later.':'Please wait before trying again, or contact the studio.|Merci de patienter ou de contacter le studio.|Espera antes de volver a intentarlo o contacta al estudio.|המתינו לפני ניסיון נוסף או פנו לסטודיו.'
        };
        $('problem').textContent=tr(included(problems,error?.message)?problems[error.message]:'We couldn’t confirm this request. Check your inbox or contact the studio before trying again.|Demande non confirmée. Vérifiez vos e-mails ou contactez le studio avant de réessayer.|No pudimos confirmar tu solicitud. Revisa el correo o consulta al estudio antes de repetirla.|לא התקבל אישור. בדקו את הדואר או פנו לסטודיו לפני ניסיון נוסף.');
        submitting=false;
        controls.forEach(n=>n.disabled=false);
    } finally {
        form.removeAttribute('aria-busy');
    }
}
form.addEventListener('submit',e=>{e.preventDefault();submit();});
$('locale').addEventListener('change',e=>{lang=e.target.value;clearApproval();if(['package','contact'].includes(step)) go('draft'); else render();});
$('back').addEventListener('click',()=>go(stages()[stages().indexOf(step)-1]));
async function start() {
    if(state.voucherCode || state.invalidCode) $('fallback').hidden=true;
    if(typeof window.studioApi==='function') {
        try {
            const info=await window.studioApi('/config');
            config={checkout:info.checkout===true,automatic:info.checkout===true && info.automatic===true,preview:['all','pilot','off'].includes(info.preview)?info.preview:'pilot',
                voucher:info.voucher===true,addons:Array.isArray(info.addons)?info.addons:[]};
        } catch { /* Hosted form available even while the API is offline. */ }
    }
    if(config.preview==='off')state.mode='order';
    render();
}
start();
})();
