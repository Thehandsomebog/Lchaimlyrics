const fs=require('fs'),R=32000,pi=2*Math.PI
function render(name,bpm,chords,lead,mode){
const beat=60/bpm, samples=new Float64Array(20*R)
let seed=4527,rand=()=>(seed=seed*16807%2147483647)/2147483647
const sin=Math.sin
function voice(time,midi,beats,gain,kind){
 const w=pi*440*2**((midi-69)/12),n=Math.round(time*beat*R),len=beats*beat
 let last=0
 for(let j=0;j<len*R&&j+n<samples.length;j++){
 let t=j/R,x=w*t,edge=Math.min(1,(len-t)*15),env=1-Math.exp(-300*t),v=0
 if(kind==='keys')v=(sin(x+0.5*sin(2*x)*Math.exp(-5*t))+.38*sin(x*2.001)+.13*sin(3.003*x)+.06*sin(5.01*x))*Math.exp(-2.6*t)
 if(kind==='strings')v=(sin(x+0.07*sin(32*t))+sin(1.003*x)+0.23*sin(2*x))*Math.min(1,t*4)*Math.min(1,(len-t)*3)
 if(kind==='bass')v=(sin(x)+0.32*sin(x*2))*Math.exp(-1.8*t)
 if(kind==='lead')v=(sin(x+.24*sin(x*2+.075*sin(t*32)))+.55*sin(x*1.0015)+.12*sin(3*x)+.15*sin(2*x))*Math.exp(-1.55*t)
 if(kind==='kick')v=sin(pi*(50*t+1.6*(1-Math.exp(-50*t))))*Math.exp(-12*t)
 if(kind==='hat'||kind==='clap'){let z=rand()-.5;v=(z-last)*Math.exp(-(kind==='hat'?55:19)*t);last=z;if(kind==='clap')v+=.33*sin(pi*185*t)*Math.exp(-25*t)}
 samples[n+j]+=gain*env*v*edge
 }}
for(let i=0;i<chords.length;i++){
 let c=chords[i],t=i*4
 c.forEach((m,k)=>voice(t+.012*k,m,4.35,.038,'strings'))
 for(let j=0;j<8;j++){
 let m=c[[0,1,2,1,3,2,1,2][j]];voice(t+j*.5+rand()*.014,m+(j===4?12:0),1.52,.098*(j%2?.62:1),'keys')
 if(mode!==0||i>1)voice(t+j*.5,0,.23,j%2?.05:.026,'hat')
 }
 for(let j=0;j<4;j++){
 if(mode!==0||j===0)voice(t+j,0,.69,mode===0?.105:.29,'kick')
 if(j%2&&mode)voice(t+j,0,.45,.152,'clap')
 if(j%2===0||mode===2)voice(t+j+(mode===2?.5:0),c[0]-12,mode===2?.46:1.9,.175,'bass')
 }
 lead[i].forEach((m,j)=>{if(m){voice(t+j*.5,m,1.49,.144,'lead');voice(t+j*.5+.75,m,1.04,.029,'lead')}})
}
for(let i=0;i<samples.length;i++)for(let [d,s] of [[.071,.12],[.139,.14],[.306,.11],[.431,.1]])if(i>d*R)samples[i]+=s*samples[i-Math.round(d*R)]
let b=Buffer.alloc(44+samples.length*2);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(R,24);b.writeUInt32LE(2*R,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40)
samples.forEach((v,i)=>b.writeInt16LE(Math.round(29700*Math.tanh(1.6*v)*Math.min(1,(samples.length-i)/R)),44+i*2));fs.writeFileSync(require('path').join(process.argv[2], name+'.wav'),b)
}
const D=[50,57,62,65],G=[55,58,62,67],A=[45,57,61,64],B=[46,53,58,62],F=[53,57,60,65],C=[48,55,60,64]
render('after-the-toast',80,[F,C,D,B,C,F],[[69,0,72,0,76,74,72],[67,0,0,64,67,0,72],[69,0,74,0,77,76,74],[72,0,70,0,65,0,69],[67,0,72,0,74,72,67,64],[65,0,69,0,72,0,77]],0)
render('bar-entrance',126,[D,G,A,D,B,G,A,D,A,D],[[74,0,77,76,74,0,69,72],[70,0,67,0,74,0,70],[69,0,73,74,76,73,69],[74,0,0,69,74,76,77],[77,0,82,81,77,0,74],[79,0,77,74,70,0,67,70],[69,73,76,0,81,79,76,73],[74,0,77,76,74,0,69,65],[64,0,69,0,73,74,76,73],[74,0,69,0,74,0,86]],2)
render('bat-entrance',114,[B,F,C,D,B,F,C,B,F],[[70,0,72,74,0,77,0,74],[69,0,72,0,77,0,72,69],[67,0,72,0,76,74,72],[69,0,65,0,74,0,72],[70,0,72,74,0,77,81,82],[81,0,77,0,72,0,69,72],[76,0,72,0,67,0,72],[70,0,74,77,0,74,0,70],[69,0,72,0,77,0,81]],1)
