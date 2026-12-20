/* A voucher fragment is a bearer code. Never send it to analytics or an external QR service. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const codeFrom = fragment => {
    const code=new URLSearchParams(fragment.slice(1)).get('code');
    return /^[0-9a-f]{32}$/i.test(code) ? code.toLowerCase() : '';
};
const code=codeFrom(location.hash);
const error=$('gift-error');
const form=$('purchase');
function design() {
    $('to-label').textContent=$('recipient').value.trim() || 'you';
    $('from-label').textContent=$('sender').value.trim()?'From '+$('sender').value.trim():'';
    $('note-label').textContent=$('dedication').value.trim();
}
function renderQR(url) {
    const canvas=$('voucher-qr');
    try {
        const matrix=giftQR(url);
        const ctx=canvas.getContext('2d');
        canvas.width=canvas.height=(matrix.length+8)*8;
        ctx.fillStyle='white';
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle='#0A2463';
        matrix.forEach((row,i)=>row.forEach((dark,j)=>{
            if (dark) ctx.fillRect((j+4)*8,(i+4)*8,8,8);
        }));
    } catch {
        canvas.hidden=true;
    }
}
async function show() {
    $('recipient').required=$('sender').required=false;
    form.addEventListener('input',design);
    form.hidden=false;
    if (code) {
        $('ask').hidden=$('watermark').hidden=true;
        $('deliver').hidden=$('ticket').hidden=false;
        document.querySelector('h1').textContent='A song to share';
        $('how').textContent='Redeem the code from your voucher email, or personalize the printed card here. Only the code travels with the private link. Anyone with it can redeem the gift once, subject to studio verification.';
        $('code-label').textContent=code;
        const fragment='#code='+code;
        $('use').href='/builder.html'+fragment;
        renderQR('https://lchaimlyrics.com/builder.html'+fragment);
        $('print').onclick=()=>window.print();
        $('copy').onclick=async()=>{
            const url='https://lchaimlyrics.com/voucher.html'+fragment;
            try {
                await navigator.clipboard.writeText(url);
                $('copy-status').textContent='Gift link copied. Share privately.';
            } catch {
                $('manual-link').hidden=false;
                $('manual-link').value=url;
                $('manual-link').select();
                $('copy-status').textContent='Select Copy on your device.';
            }
        };
        return;
    }
    $('code-link').hidden=$('redeem').hidden=false;
    if(location.hash.includes('code='))error.textContent='That code format is unfamiliar. Check the original voucher email.';
    try {
        const config=await window.studioApi('/config');
        if(config.voucher!==true || config.checkout!==true) return;
        $('ask').hidden=true;
        $('payment').hidden=false;
        for(const key of ['recipient','sender','email','agree']) $(key).required=true;
    } catch { /* Manual request remains available. */ }
}
$('redeem').onsubmit=e=>{
    e.preventDefault();
    location.assign('/builder.html#code='+$('code').value.trim().toLowerCase());
};
form.onsubmit=async e=>{
    e.preventDefault();
    if ($('payment').hidden || form.getAttribute('aria-busy')==='true') return;
    const data={name:$('sender').value.trim(),recipient:$('recipient').value.trim(),email:$('email').value.trim(),
        dedication:$('dedication').value.trim(),consent:$('agree').checked};
    if(!data.name||!data.recipient){ error.textContent='Enter both names before continuing.';return; }
    form.setAttribute('aria-busy','true');
    const button=form.querySelector('button');
    button.disabled=true;
    error.textContent='';
    try {
        const result=await window.studioApi('/voucher',data);
        const url=new URL(result.url);
        if(!['https://checkout.stripe.com','https://buy.stripe.com'].includes(url.origin)) throw new Error('Unexpected checkout');
        location.assign(url.href);
    } catch {
        button.disabled=false;
        form.removeAttribute('aria-busy');
        error.textContent='We could not open checkout. Please email hello@lchaimlyrics.com for help.';
        $('ask').hidden=false;
    }
};
show();
})();
