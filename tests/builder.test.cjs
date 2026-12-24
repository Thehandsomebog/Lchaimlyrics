const test = require('node:test');
const assert = require('node:assert/strict');
const {initialState,hostedUrl,verse,momentsFor,total,plans,extras} = require('../js/builder.js');

test('all three builder packages match the published catalog exactly', () => {
    const catalog = require('../config/packages.json').packages;
    assert.deepEqual(Object.keys(catalog),Object.keys(plans));
    for (const [id,plan] of Object.entries(catalog)) {
        const s=initialState('?plan='+id);
        assert.equal(total(id,[]),Math.round(plan.price*100));
        assert.equal(new URL(hostedUrl(s,false)).searchParams.get('package_choice'),plan.name+' · $'+plan.price.toFixed(2));
    }
    assert.equal(total('essential',['lyrics','instrumental','rush']),30618);
    assert.deepEqual(Object.keys(extras).sort(),['alternate','instrumental','lyrics','montage','rush']);
});

test('hosted forms get only known options, with no names or personal content in the URL',()=>{
    const s=initialState('?occasion=wedding&vocalist=duet&ref_code=d011&moment_choice=Chuppah&recipient=PRIVATE');
    assert.equal(s.recipient,'');
    Object.assign(s,{recipient:'PRIVATE',story:'PRIVATE',lyrics:'PRIVATE',name:'PRIVATE',voucherCode:'PRIVATE',email:'PRIVATE',addons:['lyrics','rush']});
    for (const preview of [true,false]) {
        const url=new URL(hostedUrl(s,preview));
        assert.equal(url.hostname,'tally.so');
        assert.equal(url.pathname,preview?'/r/Eq17lA':'/r/QK7l77');
        assert.doesNotMatch(url.href,/PRIVATE/);
        assert.equal(url.searchParams.get('ref_code'),'d011');
        assert.equal(url.searchParams.get('occasion_choice'),'Wedding Simcha');
        assert.equal(url.searchParams.get('voice_choice'),preview?null:'Duet (Male & Female)');
        assert.equal(url.searchParams.get('moment_choice'),preview?null:'Chuppah');
        assert.equal(url.searchParams.get('extras_choice'),preview?null:'Lyric PDF, 24-hour rush');
    }
});

test('unknown inputs and inappropriate moments are not carried forward',()=>{
    const s=initialState('?occasion=memorial&moment_choice=Chuppah&vocalist=__proto__&plan=constructor&ref_code=me%40example.com');
    assert.equal(s.moment,'');
    assert.equal(s.vocalist,'unsure');
    assert.equal(s.plan,'essential');
    assert.equal(s.ref_code,'');
    assert.equal(initialState('?occasion=__proto__').occasion,'');
    assert(!momentsFor('memorial').includes('Entrance'));
    assert(momentsFor('wedding').includes('Chuppah'));
});

test('personalized draft reflects memory, pronunciation-independent names and original lyrics',()=>{
    const s=initialState('?occasion=bat-mitzvah');
    Object.assign(s,{recipient:'Maya',story:'Spoons at the Shabbat table',detail:'Here we go!'});
    for(const lang of ['en','es','fr','he']) {
        const text=verse(s,lang);
        assert.ok(text.includes(s.recipient)&&text.includes(s.story)&&text.includes(s.detail));
        assert.notEqual(text,verse(s,lang,1));
    }
    Object.assign(s,{own:true,ownWords:'My poem\nAnother line'});
    assert.equal(verse(s,'en'),s.ownWords);
});

test('voucher redemption accepts only private fragments and always uses Essential',()=>{
    const code='ABCD0123'.repeat(4);
    const s=initialState('?plan=ldor-vdor&mode=preview','#code='+code);
    assert.equal(s.plan,'essential');
    assert.equal(s.mode,'order');
    assert.equal(s.voucherCode,code.toLowerCase());
    assert.equal(initialState('?code='+code).voucherCode,'');
    assert.equal(initialState('','#code=bad').invalidCode,true);
    assert(!hostedUrl(s,false).includes(s.voucherCode));
});

test('every occasion has a thumbnail and a local cover, unknown choices use the studio', () => {
    const {occasions,occasionArt,artworkFor} = require('../js/builder.js');
    const {existsSync,readFileSync} = require('node:fs');
    const root=__dirname+'/..';
    const css=readFileSync(root+'/css/styles.css','utf8');
    assert.deepEqual(Object.keys(occasionArt).sort(), Object.keys(occasions).sort());
    for (const id of Object.keys(occasions)) {
        assert.ok(existsSync(root+artworkFor(id)),id);
        assert.ok(css.includes('.choice-art[data-art="'+id+'"]'),id);
    }
    for (const unknown of ['', 'toString', '../file']) assert.equal(artworkFor(unknown),'/assets/images/builder-studio.webp');
    assert.ok(existsSync(root+artworkFor('')));
    assert.ok(existsSync(root+'/assets/images/builder-occasions.webp'));
    for (const id of Object.keys(plans)) assert.ok(existsSync(root+'/assets/images/package-'+id+'.webp'));
});
