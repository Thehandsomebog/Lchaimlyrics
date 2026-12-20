const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {parseGift,safeFile,timedLyrics,tokenPattern} = require('../js/gift.js');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const valid = {format:'lchaim-gift-1', recipient:'Maya', sender:'Family', title:'Our song', dedication:'', lyrics:'', audio:'SUQz'};
const base = 'https://lchaimlyrics.com';
const api = 'https://api.lchaimlyrics.com';

test('private pages contain no tracking or third-party script requests',() => {
    for (const name of ['gift.html','orders.html']) {
        const html = read(name);
        assert.match(html,/name="robots" content="noindex, nofollow/);
        assert.match(html,/name="referrer" content="no-referrer"/);
        assert.doesNotMatch(html,/googletagmanager|facebook\.com|fonts\.google|src="https?:|gtag\(/i);
        assert.doesNotMatch(read('js/gift.js'),/\.innerHTML\s*=|localStorage|sessionStorage|document\.cookie/);
    }
});

test('only opaque tokens are accepted',() => {
    assert(tokenPattern.test('a'.repeat(64)));
    for(const value of ['a'.repeat(63),'g'.repeat(64),'person@example.org','https://example.org/']) {
        assert(!tokenPattern.test(value));
    }
});

test('song files resolve only on trusted media origins',() => {
    assert.equal(safeFile('/assets/test.mp3',base),base+'/assets/test.mp3');
    assert.equal(safeFile(api+'/files',base,api),api+'/files');
    const r2 = 'https://media.account.r2.cloudflarestorage.com/recording.wav?key=mock';
    assert.equal(safeFile(r2,base,api),r2);
    for (const value of [null, '', 'data:text/html,test', 'javascript:void(0)', 'blob:'+base+'/invalid',
        'https://user:pass@lchaimlyrics.com', 'https://api.lchaimlyrics.com.untrusted.example',
        '//redirect.example/track','https://fake-r2.cloudflarestorage.com/asset',
        'http://media.account.r2.cloudflarestorage.com/asset']) {
        assert.equal(safeFile(value, base, api),'');
    }
});

test('offline gifts are plain data and cannot grant roles or import arbitrary links',() => {
    assert.deepEqual(parseGift({...valid,role:'owner',mp3:'https://untrusted.example/',recipientToken:'a'.repeat(64)}),valid);
    for (const edit of [{audio:'data:text/html;base64,SUQz'}, {recipient:' '}, {title:'x'.repeat(141)},
        {format:'unrecognized'}, {lyrics:34}, {audio:'='}]) {
        assert.throws(() => parseGift({...valid,...edit}));
    }
});

test('timed lyrics use valid timestamps and preserve the original lines', () => {
    const a = {text:'Last',time:18};
    const b = {text:'First',time:0};
    const original = [a, null, {time:-1,text:'bad'}, b, {time:Infinity,text:'bad'}, {time:10,text:34}];
    assert.deepEqual(timedLyrics(original),[b,a]);
    assert.equal(original[0],a);
    assert.deepEqual(timedLyrics(null),[]);
});

test('local QR encoder renders a gift URL with no network calls',() => {
    const encode=vm.runInNewContext(read('js/gift-qr.js')+'; giftQR');
    const matrix=encode(base+'/gift.html#token='+'a'.repeat(64));
    assert.ok(matrix.length >= 21);
    assert.equal(matrix.length%4,1);
    for(const row of matrix) assert.equal(row.length,matrix.length);
    assert.ok(matrix[0].slice(0,7).every(Boolean));
    assert.ok(matrix[1].slice(1,6).every(x=>!x));
    assert.ok(matrix[2].slice(2,5).every(Boolean));
});
