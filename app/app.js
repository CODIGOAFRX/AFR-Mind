/* AFR-MIND · Pedro Gómez · https://github.com/CODIGOAFRX/AFR-MIND */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR=()=>Math.min(window.devicePixelRatio||1,2);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function gauss(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;const t=a[i];a[i]=a[j];a[j]=t}return a}
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function hex(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
const C={};['bg','bg-2','surface','line','line-2','fg','fg-2','fg-3','red'].forEach(k=>C[k]=hex(cssv('--'+k)));
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;
const SANS=cssv('--sans'),MONO=cssv('--mono'),SERIF=cssv('--serif');
const LUT=new Uint8ClampedArray(256*3),BASE=[20,20,20],POS=[236,236,232];
for(let i=0;i<256;i++){const v=i/255*2-1,t=Math.pow(Math.abs(v),.85),c=v>=0?POS:C.red;for(let k=0;k<3;k++)LUT[i*3+k]=BASE[k]+(c[k]-BASE[k])*t}
const li=v=>((clamp(v,-1,1)+1)*127.5)|0;
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),2600)}
const sizes=new Map();
const ro=new ResizeObserver(es=>{for(const e of es){const cv=e.target,d=DPR(),w=e.contentRect.width,h=e.contentRect.height;sizes.set(cv,{w,h});cv.width=Math.max(1,Math.round(w*d));cv.height=Math.max(1,Math.round(h*d));cv._dirty=true}});
const sz=cv=>sizes.get(cv)||{w:0,h:0};
function ctx2(cv){const c=cv.getContext('2d'),d=DPR();c.setTransform(d,0,0,d,0,0);return c}
const vis=new Set();
const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting)vis.add(e.target);else vis.delete(e.target)}},{rootMargin:'120px'});
const QS=(()=>{try{return new URLSearchParams(location.search)}catch(e){return new URLSearchParams()}})();
const PRESET_KEY=QS.get('preset')||window.AFR_DEFAULT_PRESET||null,PRESET=(window.AFR_PRESETS||{})[PRESET_KEY]||null,EMBED=QS.has('embed'),READONLY=!!PRESET;
if(READONLY)document.documentElement.classList.add('readonly');
if(EMBED)document.documentElement.classList.add('embed');
const esc=s=>String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));

let active='brain';
function setTab(t){
  active=t;$$('nav.links button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
  $$('.tab').forEach(s=>s.classList.toggle('on',s.id==='tab-'+t));
  try{history.replaceState(null,'','#'+t)}catch(e){}
  updateStatus();
}
$$('nav.links button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
function updateStatus(){
  const st=$('#status'),tx=$('#statusTxt');
  if(active==='brain'){st.classList.toggle('live',!B.done);tx.textContent=!B.vocab.length?'esperando recuerdos':B.done?'memoria consolidada':'consolidando'}
  else{st.classList.toggle('live',lab.playing);tx.textContent=lab.playing?'entrenando · plugin 02':'en pausa'}
}

/* ======================================================================
   MI CEREBRO
   ====================================================================== */
const HN=12,MAXV=320;
const STOP=new Set(('a al algo alguna algunas alguno algunos ante antes aqui asi aun bajo bien cada casi como con contra cual cuales cuando de del desde donde dos durante el ella ellas ello ellos en entre era eran eres es esa esas ese eso esos esta estaba estan estar estas este esto estos fue fueron ha haber habia han has hasta hay hace hacen hacer hecho he la las le les lo los mas me mi mia mis mismo mucha muchas mucho muchos muy nada ni ninguna ninguno no nos nosotros nuestra nuestro o os otra otras otro otros para pero poco por porque pues puede pueden que quien quienes se sea sean segun ser si sido siempre sin sino sobre sola solo son soy su sus tal tambien tan tanto te tener tengo tiene tienen toda todas todo todos tras tu tus un una unas uno unos usa usan usar uso vez y ya yo cosa cosas forma parte manera cuanto mientras luego entonces aunque ademas permite permiten igual represente representa representan parece parecen parecido combina combinan revela revelan entiende entienden genera generan conecta conectan sirve sirven nace nacen dan da detectan detecta preocupa abre abren aprende aprenden importan importa apagar varios varias simples nadie intenta ocurre hacia dia gran grandes real reales fuera primer importante nivel ejemplos temas personas interes aplicada aplicados servicio hablado escrito cree programe movia reescribia pulir dejar quitar explico trato sustituyo lee explica conozco aporta busco divididos vigilada varias veces segundo propias mantengo orientado controla funciona despliega propia disponible mejor buscar busca abrir partir ajustando minimizan minimiza buena bueno buenas buenos muestra muestran the and of to in is it for on with this that are be as was or an by from at').split(' '));
const fold=w=>w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const PICKS=new Set(((PRESET&&PRESET.picks)||[]).map(fold));
function extract(text){
  const out=[],re=/["“«]([^"”»\n]{2,40})["”»]|([\p{L}\p{N}][\p{L}\p{N}'’-]*)/gu;let m;
  while((m=re.exec(text))){const q=!!m[1],raw=(m[1]||m[2]).trim(),key=fold(raw);
    if(!q&&(key.length<3||STOP.has(key)||/^\d+$/.test(key)))continue;
    if(B.ignore.has(key))continue;
    out.push({key,raw,start:m.index,end:m.index+m[0].length})}
  return out;
}
const DEMO=[
  'Una "red neuronal" aprende ajustando pesos con backpropagation',
  'Entrenar un modelo es buscar los pesos que minimizan el error',
  'Las neuronas de la primera capa detectan patrones simples',
  'La "interpretabilidad mecanicista" intenta abrir la "caja negra" de la "red neuronal"',
  'Apagar neuronas una a una (ablación) revela qué circuitos importan',
  'La superposición ocurre cuando una neurona representa varios conceptos',
  'La "caja negra" de la IA preocupa porque nadie entiende sus decisiones',
  'Los datos limpios importan más que el modelo',
  'El diseño minimal usa espacio negativo, tipografía y contraste',
  'Una identidad visual combina tipografía, color y concepto',
  'El negro y el rojo dan contraste e identidad a una web',
  'La tipografía serif da un tono editorial al diseño',
  'El código creativo genera visuales a partir de datos',
  'Python y Java son la base del backend y de las APIs',
  'Una API conecta datos, lógica y producto',
  'Aprender a programar es práctica, repetición y patrones',
  'Los patrones en el código se parecen a los patrones que detecta una "red neuronal"',
  'Un portfolio muestra proyectos, código y criterio de diseño'
];

class BrainNet{
  constructor(V){this.V=V;this.E=new Float32Array(V*HN);this.W=new Float32Array(V*HN);this.B=new Float32Array(V);this.h=new Float32Array(HN);this.p=new Float32Array(V);this.dh=new Float32Array(HN);
    for(let k=0;k<this.E.length;k++){this.E[k]=gauss()*.6;this.W[k]=gauss()*.15}}
  forward(a){const V=this.V,E=this.E,W=this.W,h=this.h,p=this.p;for(let k=0;k<HN;k++)h[k]=Math.tanh(E[a*HN+k]);
    let mx=-Infinity;for(let v=0;v<V;v++){let s=this.B[v];const o=v*HN;for(let k=0;k<HN;k++)s+=W[o+k]*h[k];p[v]=s;if(s>mx)mx=s}
    let z=0;for(let v=0;v<V;v++){p[v]=Math.exp(p[v]-mx);z+=p[v]}for(let v=0;v<V;v++)p[v]/=z;return p}
  step(a,b,lr){const V=this.V,W=this.W,h=this.h,p=this.forward(a),dh=this.dh,L=-Math.log(Math.max(p[b],1e-9));
    for(let v=0;v<V;v++){const g=p[v]-(v===b?1:0);this.B[v]-=lr*g;const o=v*HN;for(let k=0;k<HN;k++){dh[k]+=W[o+k]*g;W[o+k]-=lr*g*h[k]}}
    const o=a*HN;for(let k=0;k<HN;k++){this.E[o+k]-=lr*dh[k]*(1-h[k]*h[k]);dh[k]=0}
    return L}
}
const NC=['#f2a33a','#e9d54f','#b5d96a','#4fc98a','#4f8ff0','#9d7ff4','#c86ee6','#ec5fb3','#f59aaa','#ff7a5c','#d6b98c','#cfcfcf'].map(hex);
const SPR=NC.map(c=>{const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,rgba(c,.55));gr.addColorStop(.25,rgba(c,.16));gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.fillRect(0,0,64,64);return s});
const SPRW=(()=>{const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.8)');gr.addColorStop(.22,'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return s})();

const B={ignore:new Set(),notes:[],vocab:[],idx:new Map(),alias:new Map(),noteIdx:[],pairs:new Int32Array(0),co:new Set(),net:null,pos:null,vel:null,emb:null,sim:null,adj:[],edges:[],col:null,act:null,pulses:[],
  ep:0,hist:[],cursor:0,order:null,epLoss:0,epN:0,done:false,sel:-1,focusN:-1,hover:-1,yaw:.6,pitch:.28,vyaw:0,drag:null,px:null,py:null,pz:null,pp:null,fitR:1,fireT:0,frame:0,autoAsked:false,zoom:1,zt:1,panX:0,panY:0,ptx:0,pty:0,cx:0,cy:0,armed:false,ptrs:new Map(),pinch:null};
let uidN=0;const nid=()=>Date.now().toString(36)+(uidN++).toString(36);
const canon=k=>B.alias.get(k)||k;

function rebuild(scratch){
  const old={net:B.net,vocab:B.vocab,pos:B.pos,act:B.act};
  const per=B.notes.map(n=>extract(n.text)),cnt=new Map(),forms=new Map();
  for(const cs of per){const seen=new Set();for(const c of cs){if(seen.has(c.key))continue;seen.add(c.key);cnt.set(c.key,(cnt.get(c.key)||0)+1);const f=forms.get(c.key)||new Map();f.set(c.raw,(f.get(c.raw)||0)+1);forms.set(c.key,f)}}
  const alias=new Map();for(const k of cnt.keys()){let b=null;if(k.endsWith('es')&&cnt.has(k.slice(0,-2)))b=k.slice(0,-2);else if(k.endsWith('s')&&cnt.has(k.slice(0,-1)))b=k.slice(0,-1);if(b)alias.set(k,b)}
  B.alias=alias;
  const tot=new Map();for(const[k,v]of cnt){const c=canon(k);tot.set(c,(tot.get(c)||0)+v)}
  const keys=[...tot.keys()].sort((a,b)=>tot.get(b)-tot.get(a)||a.localeCompare(b)).slice(0,MAXV);
  const V=keys.length;B.idx=new Map(keys.map((k,i)=>[k,i]));
  B.vocab=keys.map(k=>{const f=forms.get(k);let best=k,bn=0;if(f)for(const[r,n]of f)if(n>bn){bn=n;best=r}return{key:k,label:best,freq:tot.get(k)}});
  B.noteIdx=per.map(cs=>[...new Set(cs.map(c=>B.idx.get(canon(c.key))).filter(i=>i!==undefined))]);
  const pr=[];B.co=new Set();for(const ix of B.noteIdx)for(const a of ix)for(const b of ix)if(a!==b){pr.push(a,b);B.co.add(a*V+b)}
  B.pairs=Int32Array.from(pr);B.order=null;B.cursor=0;B.epLoss=B.epN=0;B.ep=0;B.hist=[];B.done=!B.pairs.length;
  const net=new BrainNet(V),pos=new Float32Array(V*3),vel=new Float32Array(V*3),act=new Float32Array(V);
  const oi=new Map(old.vocab.map((v,i)=>[v.key,i]));
  for(let i=0;i<V;i++){const o=scratch?undefined:oi.get(keys[i]);
    if(o!==undefined&&old.net){for(let k=0;k<HN;k++){net.E[i*HN+k]=old.net.E[o*HN+k];net.W[i*HN+k]=old.net.W[o*HN+k]}net.B[i]=old.net.B[o];for(let k=0;k<3;k++)pos[i*3+k]=old.pos[o*3+k];act[i]=old.act[o]}
    else{let anchor=-1;if(!scratch)for(const ix of B.noteIdx)if(ix.includes(i)){for(const j of ix)if(j!==i&&oi.has(keys[j])){anchor=oi.get(keys[j]);break}if(anchor>=0)break}
      for(let k=0;k<3;k++)pos[i*3+k]=anchor>=0?old.pos[anchor*3+k]+gauss()*.05:gauss()*.5;act[i]=scratch?0:.9}}
  B.net=net;B.pos=pos;B.vel=vel;B.act=act;B.pulses.length=0;
  if(B.sel>=0){const k=old.vocab[B.sel]&&old.vocab[B.sel].key;B.sel=k&&B.idx.has(k)?B.idx.get(k):-1}
  B.hover=-1;
  refreshGeometry();renderNotes();renderVocab();renderNeurons(true);renderHidden();renderAssoc();updateBrainHud();updateStatus();
  $('#bDemoWrap').hidden=!B.notes.some(n=>n.demo);
}
function refreshGeometry(){
  const V=B.vocab.length,net=B.net;B.emb=new Float32Array(V*HN);const nrm=new Float32Array(V);
  for(let i=0;i<V;i++){let s=0;for(let k=0;k<HN;k++){const v=Math.tanh(net.E[i*HN+k]);B.emb[i*HN+k]=v;s+=v*v}nrm[i]=Math.sqrt(s)||1}
  B.sim=new Float32Array(V*V);B.col=new Uint8Array(V);
  for(let i=0;i<V;i++){let bk=0,bv=-9;for(let k=0;k<HN;k++){const v=B.emb[i*HN+k];if(v>bv){bv=v;bk=k}}B.col[i]=bk;
    for(let j=i+1;j<V;j++){let s=0;for(let k=0;k<HN;k++)s+=B.emb[i*HN+k]*B.emb[j*HN+k];s/=nrm[i]*nrm[j];B.sim[i*V+j]=B.sim[j*V+i]=s}}
  const es=new Map();B.adj=Array.from({length:V},()=>[]);
  for(let i=0;i<V;i++){const nb=[];for(let j=0;j<V;j++)if(j!==i&&B.sim[i*V+j]>.4)nb.push(j);nb.sort((a,b)=>B.sim[i*V+b]-B.sim[i*V+a]);
    for(const j of nb.slice(0,4)){const key=i<j?i*V+j:j*V+i;if(!es.has(key))es.set(key,[Math.min(i,j),Math.max(i,j),B.sim[i*V+j]])}}
  B.edges=[...es.values()];for(const[i,j,s]of B.edges){B.adj[i].push([j,s]);B.adj[j].push([i,s])}
}
function trainSlice(budget){
  if(B.done||!B.net)return;const P=B.pairs.length/2;if(!P){B.done=true;return}
  if(!B.order||B.order.length!==P)B.order=shuffle(Int32Array.from({length:P},(_,i)=>i));
  const t0=performance.now(),lr=Math.max(.015,.07*Math.pow(.993,B.ep));
  while(performance.now()-t0<budget){
    for(let k=0;k<48&&B.cursor<P;k++,B.cursor++){const q=B.order[B.cursor];B.epLoss+=B.net.step(B.pairs[2*q],B.pairs[2*q+1],lr);B.epN++}
    if(B.cursor>=P){const L=B.epLoss/B.epN;B.hist.push(L);B.ep++;B.cursor=0;B.epLoss=B.epN=0;shuffle(B.order);
      const n=B.hist.length;if((n>160&&B.hist[n-31]-L<L*.004)||B.ep>=900){B.done=true;onConsolidated();break}}
  }
}
function onConsolidated(){refreshGeometry();renderNeurons(true);renderHidden();if(B.sel>=0)renderAssoc();updateBrainHud();updateStatus();
  if(!B.autoAsked&&B.sel<0&&B.vocab.length){B.autoAsked=true;let best=0;for(let i=1;i<B.vocab.length;i++)if(B.vocab[i].freq>B.vocab[best].freq)best=i;if(PRESET&&PRESET.focus&&B.idx.has(canon(fold(PRESET.focus))))best=B.idx.get(canon(fold(PRESET.focus)));ask(best,true)}}
function layoutStep(){
  const V=B.vocab.length,p=B.pos,v=B.vel,S=B.sim;if(!V)return;
  for(let i=0;i<V;i++){const ix=i*3;let fx=-p[ix]*.006,fy=-p[ix+1]*.006,fz=-p[ix+2]*.006;
    for(let j=0;j<V;j++){if(j===i)continue;const jx=j*3,dx=p[ix]-p[jx],dy=p[ix+1]-p[jx+1],dz=p[ix+2]-p[jx+2],d2=dx*dx+dy*dy+dz*dz+.004,d=Math.sqrt(d2);
      let f=Math.min(.02,.0016/d2);const s=S[i*V+j];if(s>.3)f-=.05*(s-.3)*d;fx+=dx/d*f;fy+=dy/d*f;fz+=dz/d*f}
    v[ix]=(v[ix]+fx)*.82;v[ix+1]=(v[ix+1]+fy)*.82;v[ix+2]=(v[ix+2]+fz)*.82}
  for(let k=0;k<V*3;k++){v[k]=clamp(v[k],-.05,.05);p[k]+=v[k]}
}
function fire(i,str){
  if(i<0||!B.act||i>=B.act.length)return;const before=B.act[i];B.act[i]=Math.min(1.6,B.act[i]+str);
  if(str<.16||before>.7)return;
  for(const[j,s]of B.adj[i]){if(B.pulses.length>320)break;if(Math.random()<s*.95)B.pulses.push({i,j,t:0,sp:.0011+Math.random()*.0009,str:str*s*.78,chain:true})}
}
function ask(i,quiet){
  if(i<0)return;B.sel=i;B.act[i]=1.6;fire(i,1.1);
  const p=B.net.forward(i),top=[...p.keys()].filter(j=>j!==i).sort((a,b)=>p[b]-p[a]).slice(0,8),mx=p[top[0]]||1;
  for(const j of top)B.pulses.push({i,j,t:0,sp:.0013+Math.random()*.0006,str:.35+.8*p[j]/mx,chain:false,assoc:true});
  renderAssoc();
  if(!quiet){$$('.bn.flash').forEach(e=>e.classList.remove('flash'));let first=null;$$('.bn').forEach(el=>{if(el._idx&&el._idx.includes(i)){el.classList.add('flash');first=first||el}});if(first&&window.innerWidth>860)first.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'})}
}
/* En móvil, al tocar un concepto, baja lo justo para que se vean sus asociaciones sin perder el cerebro. */
function peekAssoc(){
  if(EMBED||window.innerWidth>860)return;
  const box=$('.col.right');if(!box)return;
  const dy=box.getBoundingClientRect().top-window.innerHeight*.58;
  if(dy>8)window.scrollBy({top:dy,behavior:RM?'auto':'smooth'});
}
const brainCv=$('#brain');ro.observe(brainCv);
function drawBrain(dt){
  const {w,h}=sz(brainCv);if(!w)return;const c=ctx2(brainCv);c.clearRect(0,0,w,h);
  const V=B.vocab.length,hT=$('.hud.top').offsetHeight||0,hB=$('.hud.bot').offsetHeight||0,aTop=Math.min(hT,h*.45),aBot=Math.max(aTop+120,h-hB),cx=w/2,cy=(aTop+aBot)/2;
  if(!V){c.textAlign='center';c.font=`400 26px ${SERIF}`;c.fillStyle=rgba(C.fg,.9);c.fillText('Tu cerebro está vacío.',cx,cy-6);c.font=`400 13px ${SANS}`;c.fillStyle=rgba(C['fg-3'],1);c.fillText('Escribe tu primer recuerdo a la izquierda y nacerán las primeras neuronas.',cx,cy+20);return}
  if(!B.drag){B.yaw+=B.vyaw*dt+(RM?0:dt*.00005);B.vyaw*=.94}
  const CLIP=w<640;if(CLIP){c.save();c.beginPath();c.rect(0,aTop-6,w,aBot-aTop+12);c.clip()}
  B.cx=cx;B.cy=cy;{const ez=Math.min(1,dt*.016);B.zoom+=(B.zt-B.zoom)*ez;B.panX+=(B.ptx-B.panX)*ez;B.panY+=(B.pty-B.panY)*ez}
  const ZR=Math.pow(B.zoom,.45),ZF=Math.min(1.35,Math.pow(B.zoom,.22));
  const cY=Math.cos(B.yaw),sY=Math.sin(B.yaw),cP=Math.cos(B.pitch),sP=Math.sin(B.pitch),p=B.pos;
  let rms=0,mx=0,my=0,mz=0;for(let i=0;i<V;i++){mx+=p[i*3];my+=p[i*3+1];mz+=p[i*3+2]}mx/=V;my/=V;mz/=V;
  for(let i=0;i<V;i++){const a=p[i*3]-mx,b=p[i*3+1]-my,d=p[i*3+2]-mz;rms+=a*a+b*b+d*d}rms=Math.sqrt(rms/V)||1;B.fitR+=(rms-B.fitR)*.06;
  /* En pantallas estrechas y altas (móvil) el cerebro llena el ancho y se estira un poco en vertical. */
  const tall=w<640&&(aBot-aTop)>w*1.15,fr=Math.max(.15,B.fitR)*(tall?1.3:1.75),scale=Math.min(w*.92,aBot-aTop)*.5/fr,F=3.4,YS=tall?Math.min(1.45,(aBot-aTop)/w*.95):1;
  if(!B.px||B.px.length!==V){B.px=new Float32Array(V);B.py=new Float32Array(V);B.pz=new Float32Array(V);B.pp=new Float32Array(V)}
  for(let i=0;i<V;i++){const x=p[i*3]-mx,y=p[i*3+1]-my,z=p[i*3+2]-mz,x1=x*cY-z*sY,z1=x*sY+z*cY,y1=y*cP-z1*sP,z2=y*sP+z1*cP,zn=z2/fr,pp=F/(F+zn*1.4);
    B.px[i]=cx+B.panX+x1*scale*pp*B.zoom;B.py[i]=cy+B.panY-y1*scale*pp*B.zoom*YS;B.pz[i]=zn;B.pp[i]=pp}
  const da=i=>clamp(.75-B.pz[i]*.38,.22,1),act=B.act,foc=B.focusN,hl=B.hover>=0?B.hover:B.sel;
  for(let i=0;i<V;i++)act[i]*=Math.pow(.9965,dt);
  for(const[i,j,s]of B.edges){let al=(s-.4)*1.1*Math.min(da(i),da(j))+(act[i]+act[j])*.14;
    if(hl>=0)al*=(i===hl||j===hl)?2.6:.4;if(foc>=0)al*=(B.emb[i*HN+foc]>.4&&B.emb[j*HN+foc]>.4)?2.2:.2;
    if(al<.015)continue;const gr=c.createLinearGradient(B.px[i],B.py[i],B.px[j],B.py[j]);gr.addColorStop(0,rgba(NC[B.col[i]],Math.min(.9,al)));gr.addColorStop(1,rgba(NC[B.col[j]],Math.min(.9,al)));
    c.strokeStyle=gr;c.lineWidth=(i===hl||j===hl)?1.2:.7;c.beginPath();c.moveTo(B.px[i],B.py[i]);c.lineTo(B.px[j],B.py[j]);c.stroke()}
  c.globalCompositeOperation='lighter';
  for(let q=B.pulses.length-1;q>=0;q--){const u=B.pulses[q];if(u.i>=V||u.j>=V){B.pulses.splice(q,1);continue}u.t+=u.sp*dt;
    if(u.t>=1){B.pulses.splice(q,1);if(u.chain)fire(u.j,u.str);else act[u.j]=Math.min(1.6,act[u.j]+u.str);continue}
    const e=u.t*u.t*(3-2*u.t),x=B.px[u.i]+(B.px[u.j]-B.px[u.i])*e,y=B.py[u.i]+(B.py[u.j]-B.py[u.i])*e,col=u.assoc?C.fg:NC[B.col[u.i]],g=5+u.str*7;
    c.globalAlpha=Math.min(1,.35+u.str*.6);c.drawImage(u.assoc?SPRW:SPR[B.col[u.i]],x-g,y-g,g*2,g*2);c.globalAlpha=1;
    c.fillStyle=rgba(col,.95);c.beginPath();c.arc(x,y,1.1+u.str*.8,0,7);c.fill()}
  const ord=[...Array(V).keys()].sort((a,b)=>B.pz[b]-B.pz[a]);
  for(const i of ord){const pp=B.pp[i],a=da(i),f=B.vocab[i].freq;let boost=act[i];if(foc>=0){const fv=B.emb[i*HN+foc];boost+=fv>0?fv*.9:0}
    const dim=foc>=0&&B.emb[i*HN+foc]<.3?.25:1,r=(1.8+Math.sqrt(f)*1.35)*pp*ZR,g=r*(3+boost*3);
    c.globalAlpha=Math.min(1,(.4+boost*.6)*a*dim);c.drawImage(SPR[B.col[i]],B.px[i]-g,B.py[i]-g,g*2,g*2);
    if(boost>.3){c.globalAlpha=Math.min(1,(boost-.3)*.6)*a;const g3=r*(1.8+boost*1.6);c.drawImage(SPRW,B.px[i]-g3,B.py[i]-g3,g3*2,g3*2)}
    c.globalAlpha=1}
  c.globalCompositeOperation='source-over';
  const lbl=[];
  for(const i of ord){const pp=B.pp[i],a=da(i),f=B.vocab[i].freq,col=NC[B.col[i]],r=(1.8+Math.sqrt(f)*1.35)*pp*ZR,dim=foc>=0&&B.emb[i*HN+foc]<.3?.25:1;
    c.fillStyle=rgba(col,a*dim);c.beginPath();c.arc(B.px[i],B.py[i],r,0,7);c.fill();
    if(act[i]>.35){c.fillStyle=rgba(C.fg,Math.min(1,act[i]-.35)*a);c.beginPath();c.arc(B.px[i],B.py[i],r*.5,0,7);c.fill()}
    if(i===B.sel){c.strokeStyle=rgba(C.red,1);c.lineWidth=1.4;c.beginPath();c.arc(B.px[i],B.py[i],r+5,0,7);c.stroke()}
    lbl.push({i,r,a,dim,f,pp})}
  /* labels: priority + collision avoidance, so names never pile up (few on phones, more as you zoom) */
  const small=w<640,budget=Math.round((small?6:28)*Math.pow(B.zoom,small?1.6:1.3)),prev=B.lblPrev||new Set(),now=new Set(),boxes=[];
  for(const L of lbl){const i=L.i,fv=foc>=0?B.emb[i*HN+foc]:0;
    L.p=(i===B.sel?1e6:0)+(i===B.hover?1e6:0)+(PICKS.has(B.vocab[i].key)?6:0)+Math.sqrt(L.f)*2.2+act[i]*4+(fv>.5?5:0)+(prev.has(i)?1.5:0)-B.pz[i]*1.2}
  lbl.sort((x,y)=>y.p-x.p);c.textAlign='left';let shown=0;
  for(const L of lbl){const i=L.i,big=i===B.sel||i===B.hover;if(!big&&shown>=budget)break;
    const fs=Math.round((big?13:11)*Math.min(1.12,L.pp)*ZF);c.font=`${big?'700':'400'} ${fs}px ${SANS}`;
    const x=B.px[i]+L.r+6,y=B.py[i]+4,tw=c.measureText(B.vocab[i].label).width,bx=[x-L.r*2-8,y-fs,x+tw+4,y+5];
    if(!big&&(x>w-20||y<aTop+6||y>aBot-4))continue;
    if(!big&&boxes.some(o=>bx[0]<o[2]&&bx[2]>o[0]&&bx[1]<o[3]&&bx[3]>o[1]))continue;
    boxes.push(bx);now.add(i);shown++;
    if(big){c.fillStyle='rgba(10,10,10,.75)';c.fillRect(x-3,y-fs+1,tw+6,fs+4)}
    c.fillStyle=big?rgba(C.fg,1):rgba([205,205,201],Math.min(1,(.55+act[i]*.45+(L.f>=3?.15:0))*L.a*L.dim));c.fillText(B.vocab[i].label,x,y)}
  B.lblPrev=now;
  if(CLIP)c.restore();
}
function nearest(mx,my){let best=-1,bd=18*18;if(!B.px)return-1;for(let i=0;i<B.vocab.length;i++){const dx=B.px[i]-mx,dy=B.py[i]-my,d=dx*dx+dy*dy;if(d<bd){bd=d;best=i}}return best}
function zoomAt(sx,sy,k){const z0=B.zt,z1=clamp(z0*k,.5,8);if(Math.abs(z1-z0)<1e-4)return;B.ptx=sx-B.cx-(sx-B.cx-B.ptx)*z1/z0;B.pty=sy-B.cy-(sy-B.cy-B.pty)*z1/z0;B.zt=z1;zoomLabel()}
function zoomReset(){B.zt=1;B.ptx=0;B.pty=0;zoomLabel()}
function zoomLabel(){$('#bZoomVal').textContent=Math.round(B.zt*100)+'%'}
const local=e=>{const r=brainCv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
brainCv.addEventListener('pointerdown',e=>{brainCv.setPointerCapture(e.pointerId);B.armed=true;B.ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(B.ptrs.size===2){const[a,b]=[...B.ptrs.values()];B.pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),mx:(a[0]+b[0])/2,my:(a[1]+b[1])/2};B.drag=null;return}
  B.drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now(),pan:e.shiftKey||e.button===1};brainCv.classList.add('dragging')});
brainCv.addEventListener('pointermove',e=>{const[lx,ly]=local(e);
  if(B.ptrs.has(e.pointerId))B.ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(B.pinch&&B.ptrs.size===2){const[a,b]=[...B.ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,r=brainCv.getBoundingClientRect();
    B.ptx+=mx-B.pinch.mx;B.pty+=my-B.pinch.my;B.panX=B.ptx;B.panY=B.pty;zoomAt(mx-r.left,my-r.top,d/Math.max(1,B.pinch.d));B.pinch={d,mx,my};return}
  if(B.drag){const dx=e.clientX-B.drag.x,dy=e.clientY-B.drag.y,now=performance.now();
    if(B.drag.pan||e.shiftKey){B.ptx+=dx;B.pty+=dy;B.panX=B.ptx;B.panY=B.pty}
    else{B.yaw+=dx*.006;B.pitch=clamp(B.pitch+dy*.005,-1.3,1.3);B.vyaw=dx*.006/Math.max(8,now-B.drag.t)}
    B.drag.x=e.clientX;B.drag.y=e.clientY;B.drag.t=now}
  else{B.hover=nearest(lx,ly);brainCv.style.cursor=B.hover>=0?'pointer':''}});
brainCv.addEventListener('pointerup',e=>{B.ptrs.delete(e.pointerId);if(B.ptrs.size<2)B.pinch=null;const d=B.drag;B.drag=null;brainCv.classList.remove('dragging');if(!d)return;
  if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<(e.pointerType==='touch'?10:5)){const[lx,ly]=local(e),i=nearest(lx,ly);if(i>=0){ask(i);peekAssoc()}else{B.sel=-1;renderAssoc()}}});
// La rueda pulsada mueve el cerebro: sin esto, en Windows el navegador activa su autodesplazamiento
// y, como el cerebro no tiene scroll propio, arrastra la página que lo contiene (portfolio con iframe)
brainCv.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()});
brainCv.addEventListener('auxclick',e=>{if(e.button===1)e.preventDefault()});
brainCv.addEventListener('pointercancel',e=>{B.ptrs.delete(e.pointerId);B.pinch=null;B.drag=null;brainCv.classList.remove('dragging')});
brainCv.addEventListener('pointerleave',()=>{B.hover=-1;if(EMBED)B.armed=false});
brainCv.addEventListener('wheel',e=>{
  if(EMBED&&!B.armed&&!(e.ctrlKey||e.metaKey)){const h=$('#bZoomHint');if(h){h.classList.add('show');clearTimeout(h._t);h._t=setTimeout(()=>h.classList.remove('show'),1600)}return}
  e.preventDefault();const[lx,ly]=local(e);zoomAt(lx,ly,Math.exp(-clamp(e.deltaY,-120,120)*(e.deltaMode===1?.03:.0011)))},{passive:false});
brainCv.addEventListener('dblclick',e=>{const[lx,ly]=local(e);if(nearest(lx,ly)<0)zoomReset()});
$('#bZoomIn').onclick=()=>zoomAt(B.cx,B.cy,1.4);
$('#bZoomOut').onclick=()=>zoomAt(B.cx,B.cy,1/1.4);
$('#bZoomReset').onclick=zoomReset;
document.addEventListener('keydown',e=>{if(active!=='brain'||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))return;
  if(e.key==='+'||e.key==='=')zoomAt(B.cx,B.cy,1.25);else if(e.key==='-')zoomAt(B.cx,B.cy,1/1.25);else if(e.key==='0')zoomReset()});

const ccss=i=>`rgb(${NC[B.col[i]].join(',')})`;
function renderNotes(){
  const box=$('#bList');box.innerHTML='';const own=B.notes.filter(n=>!n.demo).length;
  $('#bCount').textContent=READONLY?`${B.notes.length} recuerdos`:own+(own===1?' nota':' notas')+(B.notes.length>own?` · ${B.notes.length-own} ejemplo`:'');
  if(!B.notes.length){box.innerHTML='<div class="empty" style="padding:18px 22px">Aún no hay recuerdos. Escribe arriba lo que sabes: ideas de tus proyectos, cosas que estás aprendiendo, referencias que te gustan.</div>';return}
  const list=B.notes.map((n,k)=>[n,k]).reverse();
  for(const[n,k]of list){
    const el=document.createElement('div');el.className='bn';el._idx=B.noteIdx[k];
    let html='',last=0;for(const cpt of extract(n.text)){const i=B.idx.get(canon(cpt.key));html+=esc(n.text.slice(last,cpt.start));
      const seg=esc(n.text.slice(cpt.start,cpt.end));html+=i===undefined?seg:`<span class="cp" data-i="${i}" style="--cc:${ccss(i)}">${seg}</span>`;last=cpt.end}
    html+=esc(n.text.slice(last));
    el.innerHTML=html+`<span class="meta">${READONLY?(PRESET.tag||'CV'):n.demo?'ejemplo':new Date(n.t).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'})}</span><button class="del" aria-label="Borrar nota" title="Borrar nota">×</button>`;
    el.querySelectorAll('.cp').forEach(s=>s.onclick=()=>ask(+s.dataset.i));
    el.querySelector('.del').onclick=()=>{B.notes.splice(B.notes.indexOf(n),1);rebuild(false);if(!n.demo)save()};
    box.append(el);
  }
}
function renderVocab(){$('#bVocab').innerHTML=B.vocab.map(v=>`<option value="${esc(v.label)}"></option>`).join('')}
function updateBrainHud(){
  $('#bStats').innerHTML=`${B.vocab.length}<span>/</span>${B.edges.length}`;
  const st=$('#bState');st.classList.toggle('busy',!B.done);st.classList.toggle('done',B.done);
  const L=B.hist.length?B.hist[B.hist.length-1]:null;
  $('#bStateTxt').textContent=!B.vocab.length?'esperando recuerdos':B.done?`memoria consolidada · ${B.ep} épocas`:`consolidando · época ${B.ep}${L!=null?' · error '+L.toFixed(2):''}`;
}
function renderAssoc(){
  const box=$('#bAssoc'),ex=$('#bExcerpts'),i=B.sel,ok=i>=0&&B.net&&i<B.vocab.length;
  $('#bIgnore').hidden=!ok||READONLY;
  if(!ok){$('#bAskWord').textContent='';box.innerHTML='<div class="empty">Haz clic en un concepto del cerebro o escríbelo en «Pregunta a tu cerebro».</div>';ex.innerHTML='';return}
  $('#bAskWord').textContent=B.vocab[i].label;const V=B.vocab.length;
  const p=B.net.forward(i),top=[...p.keys()].filter(j=>j!==i).sort((a,b)=>p[b]-p[a]).slice(0,8),mx=p[top[0]]||1;
  box.innerHTML='';
  for(const j of top){const r=document.createElement('button');r.className='arow';const fresh=!B.co.has(i*V+j);
    r.innerHTML=`<span class="w"><i class="dot" style="background:${ccss(j)}"></i><span>${esc(B.vocab[j].label)}</span>${fresh?'<span class="tag" title="Nunca lo escribiste junto a este concepto">nueva</span>':''}</span><span class="bar"><i style="width:${(p[j]/mx*100).toFixed(0)}%;background:${ccss(j)}"></i></span><span class="v">${(p[j]*100).toFixed(0)}%</span>`;
    r.onclick=()=>ask(j);box.append(r)}
  const notes=B.notes.filter((n,k)=>B.noteIdx[k]&&B.noteIdx[k].includes(i)).slice(-3).reverse();
  ex.innerHTML=notes.length?`<span class="lbl">Aparece en ${B.vocab[i].freq} ${B.vocab[i].freq===1?'nota':'notas'}</span>`+notes.map(n=>`<p>${esc(n.text)}</p>`).join(''):'';
}
function renderHidden(){
  const box=$('#bHidden'),V=B.vocab.length,c=[];
  for(let i=0;i<V;i++)for(let j=i+1;j<V;j++){const s=B.sim[i*V+j];if(s>.52&&!B.co.has(i*V+j))c.push([i,j,s])}
  c.sort((a,b)=>b[2]-a[2]);box.innerHTML='';
  if(!B.done){box.innerHTML='<div class="empty">Aparecerán cuando la memoria se consolide.</div>';return}
  if(!c.length){box.innerHTML='<div class="empty">Ninguna todavía. Con más notas la red empieza a deducir relaciones.</div>';return}
  for(const[i,j,s]of c.slice(0,6)){const r=document.createElement('button');r.className='arow';
    r.innerHTML=`<span class="w"><span>${esc(B.vocab[i].label)} <span style="color:var(--fg-3)">·</span> ${esc(B.vocab[j].label)}</span></span><span class="bar"><i style="width:${(s*100).toFixed(0)}%;background:var(--red)"></i></span><span class="v">${(s*100).toFixed(0)}%</span>`;
    r.title='Similitud entre cómo la red representa los dos conceptos';r.onclick=()=>ask(i);box.append(r)}
}
let neuronSig='';
function renderNeurons(force){
  const V=B.vocab.length,rows=[];
  for(let k=0;k<HN;k++)rows.push([...Array(V).keys()].filter(i=>B.emb[i*HN+k]>.35).sort((a,b)=>B.emb[b*HN+k]-B.emb[a*HN+k]).slice(0,4).map(i=>B.vocab[i].label));
  const sig=JSON.stringify(rows)+B.focusN;if(!force&&sig===neuronSig)return;neuronSig=sig;
  const box=$('#bNeurons');box.innerHTML='';
  rows.forEach((t,k)=>{const r=document.createElement('button');r.className='nrow'+(B.focusN===k?' on':'');r.style.setProperty('--nc',`rgb(${NC[k].join(',')})`);
    r.innerHTML=`<span class="id"><i></i>${String(k+1).padStart(2,'0')}</span><span class="t">${t.length?esc(t.join(' · ')):'<span style="color:var(--fg-3)">sin especializar</span>'}</span>`;
    r.title='Ilumina en el cerebro los conceptos que activan esta neurona';
    r.onclick=()=>{B.focusN=B.focusN===k?-1:k;$('#bNeuronClear').hidden=B.focusN<0;renderNeurons(true)};box.append(r)});
}
$('#bNeuronClear').onclick=()=>{B.focusN=-1;$('#bNeuronClear').hidden=true;renderNeurons(true)};

function addNote(){
  const ta=$('#bInput'),text=ta.value.trim();if(text.length<3){toast('Escribe algo un poco más largo');return}
  const cs=extract(text);if(!cs.length){toast('No encontré conceptos: usa palabras con significado o pon uno entre comillas');return}
  B.notes.push({id:nid(),text,t:Date.now()});ta.value='';rebuild(false);save();
  const ids=[...new Set(cs.map(c=>B.idx.get(canon(c.key))).filter(i=>i!==undefined))];ids.forEach((i,k)=>setTimeout(()=>fire(i,1),k*90));
  toast(`Recuerdo guardado · ${ids.length} ${ids.length===1?'concepto':'conceptos'} conectados`);
}
$('#bAdd').onclick=addNote;
$('#bInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();addNote()}});
$('#bQuery').addEventListener('change',e=>{const q=fold(e.target.value.trim());if(!q)return;let i=B.idx.get(canon(q));
  if(i===undefined)i=B.vocab.findIndex(v=>v.key.startsWith(q)||fold(v.label).includes(q));
  if(i>=0){ask(i);e.target.value='';if(window.innerWidth<=860)e.target.blur();peekAssoc()}else toast('Ese concepto aún no está en tu cerebro')});
$('#bQuery').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.dispatchEvent(new Event('change'))});
$('#bClearDemo').onclick=()=>{B.notes=B.notes.filter(n=>!n.demo);B.sel=-1;B.autoAsked=false;rebuild(true);toast(B.notes.length?'Ejemplo quitado: ahora es solo tu cerebro':'Lienzo en blanco: escribe tu primer recuerdo')};
function syncIgnoreBtn(){const b=$('#bUnignore');b.hidden=!B.ignore.size;b.textContent=`Ignoradas: ${B.ignore.size} · restaurar`}
$('#bIgnore').onclick=()=>{const i=B.sel;if(i<0)return;const v=B.vocab[i];B.ignore.add(v.key);for(const[k,b]of B.alias)if(b===v.key)B.ignore.add(k);B.sel=-1;rebuild(false);save();syncIgnoreBtn();toast(`«${v.label}» ya no cuenta como concepto`)};
$('#bUnignore').onclick=()=>{const n=B.ignore.size;B.ignore.clear();rebuild(false);save();syncIgnoreBtn();toast(`${n} ${n===1?'palabra restaurada':'palabras restauradas'}`)};
$('#bRetrain').onclick=()=>{rebuild(true);toast('Pesos borrados. Mira cómo se vuelve a organizar')};

const store={mode:'none',ref:null,busy:Promise.resolve(),timer:0};
const setSave=t=>$('#bSave').textContent=t;
const ownNotes=()=>B.notes.filter(n=>!n.demo).map(n=>({id:n.id,text:n.text,t:n.t}));
const loadOwn=list=>(Array.isArray(list)?list:[]).filter(n=>n&&typeof n.text==='string'&&n.text.trim()).map(n=>({id:String(n.id||nid()),text:String(n.text).slice(0,2000),t:+n.t||Date.now()}));
function save(){
  clearTimeout(store.timer);
  if(store.mode==='none'){setSave(PRESET?'modo demostración · lo que añadas no se guarda':'sin guardado automático · usa Exportar');return}
  setSave('guardando…');
  store.timer=setTimeout(()=>{const body={notes:ownNotes(),ignore:[...B.ignore],updated:Date.now()};
    store.busy=store.busy.then(async()=>{
      if(store.mode==='db'){try{await store.ref.set(body);setSave('guardado en tu cuenta · privado')}catch(e){setSave(e&&e.code==='quota_exceeded'?'sin espacio: exporta y borra notas':'no se pudo guardar · usa Exportar')}}
      else{try{localStorage.setItem('afr-mind-cerebro',JSON.stringify(body));setSave('guardado en este navegador')}catch(e){setSave('no se pudo guardar · usa Exportar')}}})},700);
}
async function initStore(){
  let loaded=null;const take=d=>{if(!d)return;loaded=d.notes;if(Array.isArray(d.ignore))d.ignore.forEach(k=>B.ignore.add(String(k)))};
  if(window.claude&&typeof window.claude.use==='function'){
    try{const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);const id=user?await user.id():null;
      if(db&&id){store.mode='db';store.ref=db.doc('data/users/'+id+'/cerebro');const s=await store.ref.get();if(s.exists)take(s.data());setSave('guardado en tu cuenta · privado')}
      else setSave('sin guardado automático · usa Exportar')}catch(e){store.mode='none';setSave('sin guardado automático · usa Exportar')}
  }else{try{const raw=localStorage.getItem('afr-mind-cerebro');store.mode='local';if(raw)take(JSON.parse(raw));setSave('guardado en este navegador')}catch(e){store.mode='none';setSave('sin guardado automático · usa Exportar')}}
  const own=loadOwn(loaded);
  if(own.length){B.notes=own;B.sel=-1;B.autoAsked=false;rebuild(true)}else if(B.ignore.size)rebuild(false);
  syncIgnoreBtn();
}
let dl;
async function getDL(){if(dl!==undefined)return dl;if(window.claude&&typeof window.claude.use==='function'){try{dl=await window.claude.use('downloads')}catch(e){dl=null}}else dl='local';return dl}
async function saveFile(name,text){
  const d=await getDL();
  if(d==='local'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.append(a);a.click();a.remove();return}
  if(!d){toast('Las descargas no están disponibles en esta vista');return}
  try{await d.save({filename:name,data:text});toast('Guardado: '+name)}catch(e){if(e&&e.code!=='declined')toast('No se pudo guardar ('+(e&&e.code||'error')+')')}
}
$('#bExport').onclick=()=>{const own=ownNotes();if(!own.length){toast('Todavía no tienes notas propias que exportar');return}
  const out={format:'afr-mind-cerebro',version:1,exported:new Date().toISOString(),notes:own,ignore:[...B.ignore],
    concepts:B.vocab.map((v,i)=>({concept:v.label,notes:v.freq,neurons:Array.from(B.emb.slice(i*HN,i*HN+HN),x=>+x.toFixed(4))})),
    connections:B.edges.map(([i,j,s])=>({a:B.vocab[i].label,b:B.vocab[j].label,similarity:+s.toFixed(3)}))};
  saveFile('mi-cerebro-afr-mind.json',JSON.stringify(out,null,1))};
$('#bImport').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const d=JSON.parse(await f.text());const inc=loadOwn(Array.isArray(d)?d:d.notes);if(!inc.length){toast('Ese archivo no tiene notas');return}
    if(d&&Array.isArray(d.ignore))d.ignore.forEach(k=>B.ignore.add(String(k)));
    const have=new Set(B.notes.map(n=>n.text.trim()));let added=0;for(const n of inc)if(!have.has(n.text.trim())){B.notes.push(n);added++}
    rebuild(false);save();syncIgnoreBtn();toast(`${added} ${added===1?'nota importada':'notas importadas'}`)}catch(err){toast('No pude leer ese archivo JSON')}};
function brainFrame(dt){
  B.frame++;
  if(!B.done){trainSlice(10);if(B.frame%5===0){refreshGeometry();updateBrainHud()}if(B.frame%40===0){renderNeurons(false);if(B.sel>=0)renderAssoc()}}
  layoutStep();
  B.fireT+=dt;if(!RM&&B.fireT>650&&B.vocab.length){B.fireT=0;fire((Math.random()*B.vocab.length)|0,.55+Math.random()*.4)}
  drawBrain(dt);
}

/* ======================================================================
   CÓMO FUNCIONA · plugins
   ====================================================================== */
class MLP{
  constructor(sz,act='tanh'){
    this.sizes=sz.slice();this.act=act;this.L=sz.length-1;this.t=0;
    this.W=[];this.b=[];this.gW=[];this.gb=[];this.mW=[];this.vW=[];this.mb=[];this.vb=[];
    this.A=sz.map(n=>new Float32Array(n));this.D=sz.map(n=>new Float32Array(n));this.mask=sz.map(n=>new Float32Array(n).fill(1));
    for(let l=0;l<this.L;l++){const ni=sz[l],no=sz[l+1],W=new Float32Array(ni*no),sd=act==='relu'?Math.sqrt(2/ni):Math.sqrt(1.4/ni);
      for(let k=0;k<W.length;k++)W[k]=gauss()*sd;
      this.W.push(W);this.b.push(new Float32Array(no).fill(act==='relu'?.05:0));
      this.gW.push(new Float32Array(ni*no));this.gb.push(new Float32Array(no));this.mW.push(new Float32Array(ni*no));this.vW.push(new Float32Array(ni*no));this.mb.push(new Float32Array(no));this.vb.push(new Float32Array(no))}
  }
  forward(x){const A=this.A,L=this.L,act=this.act;A[0].set(x);
    for(let l=0;l<L;l++){const ni=this.sizes[l],no=this.sizes[l+1],W=this.W[l],b=this.b[l],a=A[l],o=A[l+1],last=l===L-1,m=this.mask[l+1];
      for(let j=0;j<no;j++){let s=b[j];const r=j*ni;for(let i=0;i<ni;i++)s+=W[r+i]*a[i];o[j]=last?1/(1+Math.exp(-s)):(act==='tanh'?Math.tanh(s):(s>0?s:0))*m[j]}}
    return A[L]}
  loss(y){const p=clamp(this.A[this.L][0],1e-7,1-1e-7);return y?-Math.log(p):-Math.log(1-p)}
  backward(y){const L=this.L,A=this.A,D=this.D,act=this.act;D[L][0]=A[L][0]-y;
    for(let l=L-1;l>=0;l--){const ni=this.sizes[l],no=this.sizes[l+1],W=this.W[l],gW=this.gW[l],gb=this.gb[l],d=D[l+1],a=A[l];
      for(let j=0;j<no;j++){const dj=d[j];if(dj===0)continue;gb[j]+=dj;const r=j*ni;for(let i=0;i<ni;i++)gW[r+i]+=dj*a[i]}
      if(l>0){const dp=D[l],m=this.mask[l];for(let i=0;i<ni;i++){let s=0;for(let j=0;j<no;j++)s+=W[j*ni+i]*d[j];const ai=a[i];dp[i]=s*(act==='tanh'?1-ai*ai:(ai>0?1:0))*m[i]}}}}
  step(lr,n){this.t++;const b1=.9,b2=.999,c1=1-Math.pow(b1,this.t),c2=1-Math.pow(b2,this.t);
    const up=(P,G,M,V)=>{for(let k=0;k<P.length;k++){const g=G[k]/n;M[k]=b1*M[k]+(1-b1)*g;V[k]=b2*V[k]+(1-b2)*g*g;P[k]-=lr*(M[k]/c1)/(Math.sqrt(V[k]/c2)+1e-8);G[k]=0}};
    for(let l=0;l<this.L;l++){up(this.W[l],this.gW[l],this.mW[l],this.vW[l]);up(this.b[l],this.gb[l],this.mb[l],this.vb[l])}}
  trainEpoch(X,Y,lr,bs){const n=X.length;if(!n)return 0;const idx=shuffle([...Array(n).keys()]);let tot=0;
    for(let s=0;s<n;s+=bs){const e=Math.min(n,s+bs);for(let k=s;k<e;k++){const q=idx[k];this.forward(X[q]);tot+=this.loss(Y[q]);this.backward(Y[q])}this.step(lr,e-s)}return tot/n}
  evalLoss(X,Y){if(!X.length)return 0;let t=0;for(let k=0;k<X.length;k++){this.forward(X[k]);t+=this.loss(Y[k])}return t/X.length}
  predict(x){return this.forward(x)[0]>.5?1:0}
}
const DATA={
  circle(n){const p=[];for(let i=0;i<n;i++){const c=i%2,r=c?Math.random()*.42:.6+Math.random()*.32,a=Math.random()*Math.PI*2;p.push({x:r*Math.cos(a)+gauss()*.05,y:r*Math.sin(a)+gauss()*.05,c})}return p},
  xor(n){const p=[];for(let i=0;i<n;i++){let x=Math.random()*1.8-.9,y=Math.random()*1.8-.9;x+=x>0?.06:-.06;y+=y>0?.06:-.06;p.push({x:x+gauss()*.04,y:y+gauss()*.04,c:x*y>0?1:0})}return p},
  spiral(n){const p=[],h=n/2;for(let i=0;i<h;i++)for(let c=0;c<2;c++){const r=i/h*.92+.04,t=1.75*i/h*2*Math.PI+c*Math.PI;p.push({x:r*Math.sin(t)+gauss()*.02,y:r*Math.cos(t)+gauss()*.02,c})}return p},
  gauss(n){const p=[];for(let i=0;i<n;i++){const c=i%2,m=c?.42:-.42;p.push({x:m+gauss()*.26,y:m+gauss()*.26,c})}return p}
};
const lab={ds:'circle',pts:[],hidden:[4,4],act:'tanh',lr:.03,playing:false,started:false,epoch:0,net:null,hist:[],stride:1,sel:null,hover:null,scan:false,impact:null,trace:null,hoverPt:null,gridDirty:true,frame:0};
const R=40;let maps=[],thumbs=[];const trX=[],trY=[],teX=[],teY=[];
const graphs=[];
function genData(){lab.pts=DATA[lab.ds](240).map(p=>({x:clamp(p.x,-.98,.98),y:clamp(p.y,-.98,.98),c:p.c,test:Math.random()<.2}));
  trX.length=trY.length=teX.length=teY.length=0;for(const p of lab.pts){const v=new Float32Array([p.x,p.y]);(p.test?teX:trX).push(v);(p.test?teY:trY).push(p.c)}lab.gridDirty=true}
function resetNet(){lab.net=new MLP([2,...lab.hidden,1],lab.act);lab.epoch=0;lab.hist=[];lab.stride=1;lab.impact=null;lab.trace=null;maps=[];thumbs=[];
  if(lab.sel&&(lab.sel.l>lab.net.L||lab.sel.j>=lab.net.sizes[lab.sel.l]))lab.sel=null;
  for(const G of graphs){G.layoutDirty=true;for(const n of G.nodes.values()){n.appear=0;n.delay=n.l*90+n.j*25}G.parts.length=0}
  lab.gridDirty=true;computeGrid();lab.gridDirty=false;renderInsp();updateStats()}
function renderLayers(){const box=$('#lyrs');box.innerHTML='';
  if(!lab.hidden.length){const s=document.createElement('span');s.className='mono';s.style.cssText='font-size:12px;color:var(--fg-3)';s.textContent='ninguna';box.append(s)}
  const changed=()=>{renderLayers();resetNet();setPlaying(true)};
  lab.hidden.forEach((n,i)=>{const d=document.createElement('div');d.className='lyr';d.innerHTML=`<button aria-label="Quitar neurona">−</button><span>${n}</span><button aria-label="Añadir neurona">+</button>`;
    const[m,p]=d.querySelectorAll('button');m.onclick=()=>{if(lab.hidden[i]>1)lab.hidden[i]--;else lab.hidden.splice(i,1);changed()};p.onclick=()=>{if(lab.hidden[i]<8){lab.hidden[i]++;changed()}};box.append(d)});
  const add=document.createElement('button');add.className='btn sm';add.textContent='+ capa';add.disabled=lab.hidden.length>=4;add.onclick=()=>{lab.hidden.push(4);changed()};box.append(add);
}
$$('#dsSeg button').forEach(b=>b.onclick=()=>{lab.ds=b.dataset.ds;$$('#dsSeg button').forEach(x=>x.classList.toggle('on',x===b));genData();resetNet();setPlaying(true)});
$$('#actSeg button').forEach(b=>b.onclick=()=>{lab.act=b.dataset.act;$$('#actSeg button').forEach(x=>x.classList.toggle('on',x===b));resetNet();setPlaying(true)});
function setPlaying(v){lab.playing=v;lab.started=true;$('#icPause').style.display=v?'':'none';$('#icPlay').style.display=v?'none':'';$('#btnPlay').setAttribute('aria-label',v?'Pausar':'Entrenar');updateStatus()}
$('#btnPlay').onclick=()=>setPlaying(!lab.playing);
$('#btnReset').onclick=()=>{resetNet();setPlaying(true)};
$('#goLearn').onclick=()=>{resetNet();setPlaying(true);document.getElementById('s2').scrollIntoView({behavior:RM?'auto':'smooth'})};
$('#goBrain').onclick=()=>setTab('brain');
function doEpoch(){const lt=lab.net.trainEpoch(trX,trY,lab.lr,10);lab.epoch++;if(lab.epoch%lab.stride===0){lab.hist.push(lt);if(lab.hist.length>=300){lab.hist=lab.hist.filter((_,i)=>i%2===0);lab.stride*=2}}}
function allAcc(){let c=0;for(const p of lab.pts)if(lab.net.predict([p.x,p.y])===p.c)c++;return lab.pts.length?c/lab.pts.length:0}
function computeImpact(){const net=lab.net,base=allAcc(),imp=[];for(let l=1;l<net.L;l++){imp[l]=[];for(let j=0;j<net.sizes[l];j++){const m=net.mask[l][j];if(!m){imp[l][j]=null;continue}net.mask[l][j]=0;imp[l][j]=Math.max(0,base-allAcc());net.mask[l][j]=m}}lab.impact=imp}
const xin=new Float32Array(2);
function computeGrid(){
  const net=lab.net,L=net.L,s=net.sizes;
  if(maps.length!==L+1||maps.some((m,l)=>m.length!==s[l]*R*R)){maps=s.map(n=>new Float32Array(n*R*R));thumbs=s.map(n=>Array.from({length:n},()=>{const c=document.createElement('canvas');c.width=c.height=R;return c}));inputThumbs()}
  for(let r=0;r<R;r++)for(let c=0;c<R;c++){xin[0]=-1+2*(c+.5)/R;xin[1]=1-2*(r+.5)/R;net.forward(xin);const cell=r*R+c;
    for(let l=1;l<=L;l++){const a=net.A[l],m=maps[l];for(let j=0;j<s[l];j++)m[j*R*R+cell]=a[j]}}
  for(let l=1;l<=L;l++)for(let j=0;j<s[l];j++)paintThumb(l,j);
}
function normVals(l,j){const net=lab.net,m=maps[l],off=j*R*R,out=new Float32Array(R*R);
  if(l===net.L)for(let k=0;k<R*R;k++)out[k]=m[off+k]*2-1;
  else if(net.act==='relu'){let mx=0;for(let k=0;k<R*R;k++)if(m[off+k]>mx)mx=m[off+k];const s=mx>1e-6?1/mx:0;for(let k=0;k<R*R;k++)out[k]=m[off+k]*s*2-1}
  else for(let k=0;k<R*R;k++)out[k]=m[off+k];return out}
function paintThumb(l,j){const v=normVals(l,j),c=thumbs[l][j].getContext('2d'),img=c.createImageData(R,R),d=img.data;
  for(let k=0;k<R*R;k++){const q=li(v[k])*3;d[k*4]=LUT[q];d[k*4+1]=LUT[q+1];d[k*4+2]=LUT[q+2];d[k*4+3]=255}c.putImageData(img,0,0)}
function inputThumbs(){for(let j=0;j<2;j++){const c=thumbs[0][j].getContext('2d'),img=c.createImageData(R,R),d=img.data;
  for(let r=0;r<R;r++)for(let q=0;q<R;q++){const v=j===0?-1+2*(q+.5)/R:1-2*(r+.5)/R,k=r*R+q,i=li(v*.85)*3;d[k*4]=LUT[i];d[k*4+1]=LUT[i+1];d[k*4+2]=LUT[i+2];d[k*4+3]=255}c.putImageData(img,0,0)}}

function makeGraph(cv,interactive){const G={cv,nodes:new Map(),layoutDirty:true,parts:[],interactive};graphs.push(G);ro.observe(cv);io.observe(cv);
  if(interactive){
    cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),n=nodeAt(G,e.clientX-r.left,e.clientY-r.top);lab.hover=n;cv.style.cursor=n?'pointer':''});
    cv.addEventListener('pointerleave',()=>lab.hover=null);
    cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),n=nodeAt(G,e.clientX-r.left,e.clientY-r.top);lab.sel=n?{l:n.l,j:n.j}:null;renderInsp()});
  }return G}
function layoutG(G){const {w,h}=sz(G.cv);if(!w)return;const s=lab.net.sizes,cols=s.length,top=46,bot=26,avail=Math.max(60,h-top-bot),padX=Math.max(34,w*.08);
  const maxN=Math.max(...s),colW=(w-2*padX)/Math.max(1,cols-1);let S=clamp(avail/(maxN*1.32),14,G.interactive?50:40);S=Math.min(S,colW*.5);
  const keep=new Set();
  for(let l=0;l<cols;l++){const n=s[l],out=l===cols-1,ns=out?Math.min(S*1.45,64):S,gap=S*.32,tot=n*ns+(n-1)*gap,y0=top+(avail-tot)/2,x=padX+colW*l;
    for(let j=0;j<n;j++){const k=l+'-'+j;keep.add(k);let nd=G.nodes.get(k);const ty=y0+j*(ns+gap)+ns/2;
      if(!nd){nd={l,j,x,y:ty,s:ns,appear:RM?1:0,delay:RM?0:l*110+j*30};G.nodes.set(k,nd)}nd.tx=x;nd.ty=ty;nd.ts=ns}}
  for(const k of [...G.nodes.keys()])if(!keep.has(k))G.nodes.delete(k);G.layoutDirty=false}
function nodeAt(G,x,y){for(const n of G.nodes.values()){if(n.l===0)continue;const h=n.s/2+3;if(Math.abs(x-n.x)<=h&&Math.abs(y-n.y)<=h)return n}return null}
function bez(p0,p1,p2,p3,t){const u=1-t;return u*u*u*p0+3*u*u*t*p1+3*u*t*t*p2+t*t*t*p3}
function edgePts(a,b){const x0=a.x+a.s/2,x3=b.x-b.s/2,dx=(x3-x0)*.5;return[x0,a.y,x0+dx,a.y,x3-dx,b.y,x3,b.y]}
function drawG(G,dt){
  const {w,h}=sz(G.cv);if(!w||!lab.net)return;if(G.layoutDirty||G.cv._dirty){layoutG(G);G.cv._dirty=false}
  const c=ctx2(G.cv),net=lab.net,L=net.L,get=(l,j)=>G.nodes.get(l+'-'+j);c.clearRect(0,0,w,h);
  const k=Math.min(1,dt*.012);
  for(const n of G.nodes.values()){n.x+=(n.tx-n.x)*k;n.y+=(n.ty-n.y)*k;n.s+=(n.ts-n.s)*k;if(n.delay>0)n.delay-=dt;else n.appear=Math.min(1,n.appear+dt/450)}
  c.font=`500 10.5px ${SANS}`;c.textAlign='center';
  for(let l=0;l<=L;l++){const n=get(l,0);if(!n)continue;c.fillStyle=rgba(C['fg-3'],1);c.fillText(l===0?'ENTRADA':l===L?'SALIDA':'CAPA '+l,n.tx,24)}
  const hov=G.interactive?(lab.hover||lab.sel):null;
  for(let l=0;l<L;l++){const ni=net.sizes[l],no=net.sizes[l+1],W=net.W[l];
    for(let i=0;i<ni;i++){const a=get(l,i);if(!a)continue;const deadA=l>0&&!net.mask[l][i];
      for(let j=0;j<no;j++){const b=get(l+1,j);if(!b)continue;const wv=W[j*ni+i],aw=Math.min(Math.abs(wv),3);
        let al=(.08+Math.min(aw/2,1)*.55)*Math.min(a.appear,b.appear);
        if(hov){const on=(hov.l===l&&hov.j===i)||(hov.l===l+1&&hov.j===j);al*=on?1.6:.2}
        if(deadA||(l+1<L&&!net.mask[l+1][j]))al*=.12;if(al<.01)continue;
        const e=edgePts(a,b);c.strokeStyle=wv>=0?rgba(POS,Math.min(al,1)):rgba(C.red,Math.min(al,1));c.lineWidth=.5+aw*.9;
        c.beginPath();c.moveTo(e[0],e[1]);c.bezierCurveTo(e[2],e[3],e[4],e[5],e[6],e[7]);c.stroke()}}}
  if(!RM&&lab.playing){for(let s=0;s<2;s++){const l=(Math.random()*L)|0,ni=net.sizes[l],no=net.sizes[l+1],i=(Math.random()*ni)|0,j=(Math.random()*no)|0,wv=net.W[l][j*ni+i];if(Math.random()<Math.min(1,Math.abs(wv)/1.8))G.parts.push({l,i,j,t:0,pos:wv>=0})}}
  if(G.parts.length>160)G.parts.splice(0,G.parts.length-160);
  for(let q=G.parts.length-1;q>=0;q--){const p=G.parts[q],a=get(p.l,p.i),b=get(p.l+1,p.j);if(!a||!b){G.parts.splice(q,1);continue}p.t+=dt*.0012;if(p.t>=1){G.parts.splice(q,1);continue}
    const e=edgePts(a,b),x=bez(e[0],e[2],e[4],e[6],p.t),y=bez(e[1],e[3],e[5],e[7],p.t);c.fillStyle=p.pos?rgba(POS,.9):rgba(C.red,1);c.beginPath();c.arc(x,y,1.5,0,7);c.fill()}
  for(const n of G.nodes.values()){const ap=n.appear;if(ap<=0)continue;const e=1-Math.pow(1-ap,3),s=n.s*(.7+.3*e),x=n.x-s/2,y=n.y-s/2;c.globalAlpha=e;
    const th=thumbs[n.l]&&thumbs[n.l][n.j];
    if(th){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(th,x,y,s,s)}else{c.fillStyle=rgba(C.surface,1);c.fillRect(x,y,s,s)}
    const dead=n.l>0&&n.l<L&&!net.mask[n.l][n.j];
    if(dead){c.fillStyle='rgba(10,10,10,.82)';c.fillRect(x,y,s,s);c.strokeStyle=rgba(C.red,1);c.lineWidth=1.4;c.beginPath();c.moveTo(x+4,y+s-4);c.lineTo(x+s-4,y+4);c.stroke()}
    const isSel=G.interactive&&lab.sel&&lab.sel.l===n.l&&lab.sel.j===n.j,isHov=G.interactive&&lab.hover===n;
    c.lineWidth=isSel?2:1;c.strokeStyle=isSel?rgba(C.red,1):isHov?rgba(C.fg,.9):rgba(C['line-2'],1);c.strokeRect(x+.5,y+.5,s-1,s-1);
    if(G.interactive&&lab.scan&&lab.impact&&n.l>0&&n.l<L){const im=lab.impact[n.l]&&lab.impact[n.l][n.j];
      if(im!=null){const g=3,lw=1+Math.min(2.5,im*9);c.strokeStyle=rgba(C.red,.3+Math.min(1,im*4)*.7);c.lineWidth=lw;c.strokeRect(x-g,y-g,s+2*g,s+2*g);
        const txt=im>.005?'−'+Math.round(im*100)+'%':'0%';c.font=`400 11px ${MONO}`;c.textAlign='left';const tw=c.measureText(txt).width,tx=x+s+g+lw+4;
        c.fillStyle='rgba(10,10,10,.92)';c.fillRect(tx-3,n.y-8,tw+6,15);c.fillStyle=im>.005?rgba(C.red,1):rgba(C['fg-3'],1);c.fillText(txt,tx,n.y+4)}}
    if(lab.trace&&!G.interactive){const a=lab.trace[n.l][n.j];let v=n.l===L?a*2-1:n.l>0&&net.act==='relu'?Math.min(1,a)*2-1:a;
      const by=y+s+4,half=s/2,len=Math.abs(v)*half;c.fillStyle=rgba(C.line,1);c.fillRect(x,by,s,2);c.fillStyle=v>=0?rgba(POS,1):rgba(C.red,1);c.fillRect(v>=0?x+half:x+half-len,by,len,2)}
    if(n.l===0){c.font=`400 12px ${MONO}`;c.textAlign='right';c.fillStyle=rgba(C['fg-3'],1);c.fillText(n.j===0?'x':'y',x-8,n.y+4)}
    c.globalAlpha=1}
}
makeGraph($('#ptNet'),false);makeGraph($('#pdNet'),true);

const outCv=$('#ptOut'),lossCv=$('#ptLoss');[outCv,lossCv].forEach(c=>{ro.observe(c);io.observe(c)});
function drawOut(){const {w,h}=sz(outCv);if(!w||!thumbs[lab.net.L])return;const c=ctx2(outCv),L=lab.net.L;
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(thumbs[L][0],0,0,w,h);
  for(const p of lab.pts){const x=(p.x+1)/2*w,y=(1-p.y)/2*h;c.beginPath();c.arc(x,y,p.test?3.2:2.8,0,7);
    if(p.test){c.strokeStyle=p.c?rgba(POS,1):rgba(C.red,1);c.lineWidth=1.4;c.stroke()}else{c.fillStyle=p.c?rgba(POS,1):rgba(C.red,1);c.fill();c.strokeStyle='rgba(10,10,10,.9)';c.lineWidth=1.1;c.stroke()}}
  if(lab.hoverPt){const x=(lab.hoverPt[0]+1)/2*w,y=(1-lab.hoverPt[1])/2*h;c.strokeStyle='rgba(241,241,239,.45)';c.setLineDash([3,3]);c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.setLineDash([])}
  c.strokeStyle=rgba(C['line-2'],1);c.lineWidth=1;c.strokeRect(.5,.5,w-1,h-1)}
outCv.addEventListener('pointermove',e=>{const r=outCv.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width*2-1,-1,1),y=clamp(1-(e.clientY-r.top)/r.height*2,-1,1);
  lab.hoverPt=[x,y];lab.net.forward([x,y]);lab.trace=lab.net.A.map(a=>Float32Array.from(a));const p=lab.trace[lab.net.L][0],t=$('#mapTip');t.hidden=false;
  t.style.left=Math.max(0,Math.min(e.clientX-r.left+12,r.width-160))+'px';t.style.top=e.clientY-r.top+14+'px';t.innerHTML=`blanco ${(p*100).toFixed(0)}% · <span style="color:var(--red)">rojo ${((1-p)*100).toFixed(0)}%</span>`});
outCv.addEventListener('pointerleave',()=>{lab.hoverPt=null;lab.trace=null;$('#mapTip').hidden=true});
function drawLoss(){const {w,h}=sz(lossCv);if(!w)return;const c=ctx2(lossCv);c.clearRect(0,0,w,h);const H=lab.hist;
  c.font=`400 10.5px ${MONO}`;c.fillStyle=rgba(C['fg-3'],1);c.textAlign='left';c.fillText('error',0,10);
  c.strokeStyle=rgba(C.line,1);c.beginPath();c.moveTo(0,h-.5);c.lineTo(w,h-.5);c.stroke();
  if(H.length<2)return;const mx=Math.max(.1,...H)*1.05,X=i=>w*i/(H.length-1),Y=v=>16+(h-20)*(1-Math.min(v,mx)/mx);
  c.beginPath();H.forEach((v,i)=>i?c.lineTo(X(i),Y(v)):c.moveTo(X(i),Y(v)));c.strokeStyle=rgba(C['fg-2'],1);c.lineWidth=1.2;c.stroke();
  c.fillStyle=rgba(C.red,1);c.beginPath();c.arc(X(H.length-1),Y(H[H.length-1]),2.6,0,7);c.fill()}
function updateStats(){if(!lab.net)return;$('#stEp').textContent=lab.epoch;$('#stLoss').textContent=lab.epoch?lab.net.evalLoss(trX,trY).toFixed(3):'–';
  let c=0;for(let k=0;k<teX.length;k++)if(lab.net.predict(teX[k])===teY[k])c++;$('#stAcc').textContent=lab.epoch?Math.round(c/Math.max(1,teX.length)*100)+'%':'–'}

const iMapCv=document.createElement('canvas');iMapCv.id='iMap';ro.observe(iMapCv);
function where(x,y){const h=x>.18?'la derecha':x<-.18?'la izquierda':'',v=y>.18?'arriba':y<-.18?'abajo':'';if(!h&&!v)return'el centro';if(h&&v)return v+' a '+h;return h||v}
function describe(l,j){const net=lab.net,L=net.L;
  if(l===L)return'Es la decisión final. Blanco: la red cree que el punto es blanco. Rojo: que es rojo. Sale de combinar las neuronas de la capa anterior.';
  if(!net.mask[l][j])return'Está apagada. Mira el mapa del plugin 02 para ver qué se ha roto sin ella.';
  const v=normVals(l,j),N=R*R;let pm=0,px=0,py=0,nm=0,nx=0,ny=0,on=0,sv=0,sr=0,svv=0,srr=0,svr=0;
  for(let r=0;r<R;r++)for(let c=0;c<R;c++){const k=r*R+c,x=-1+2*(c+.5)/R,y=1-2*(r+.5)/R,val=v[k],rad=Math.hypot(x,y);if(val>.15)on++;
    if(val>0){pm+=val;px+=val*x;py+=val*y}else{nm-=val;nx-=val*x;ny-=val*y}sv+=val;sr+=rad;svv+=val*val;srr+=rad*rad;svr+=val*rad}
  const corr=(svr/N-(sv/N)*(sr/N))/Math.sqrt(Math.max(1e-9,(svv/N-(sv/N)**2)*(srr/N-(sr/N)**2)));
  let raw=0;const m=maps[l],o=j*N;for(let k=0;k<N;k++)raw=Math.max(raw,Math.abs(m[o+k]));
  let t;
  if(raw<.02)t='Neurona muerta: no reacciona a nada. Con ReLU pasa a menudo, y en modelos grandes los investigadores las buscan para podarlas.';
  else if(on/N>.92)t='Encendida en casi todo el plano. No distingue zonas: empuja a la capa siguiente siempre igual.';
  else if(Math.abs(corr)>.6)t=corr>0?'Detecta lejanía del centro: se enciende en los bordes y se apaga cerca del origen. Un detector de anillos.':'Detecta el centro: se enciende cerca del origen y se apaga hacia los bordes.';
  else t=`Se enciende (blanco) hacia ${where(px/Math.max(pm,1e-9),py/Math.max(pm,1e-9))} y se apaga (rojo) hacia ${where(nx/Math.max(nm,1e-9),ny/Math.max(nm,1e-9))}.`;
  return t+(l===1?' Está en la primera capa, así que solo puede trazar una frontera recta.':' Combina neuronas de la capa anterior; por eso su frontera puede curvarse.')}
function renderInsp(){const box=$('#insp'),s=lab.sel;
  if(!s||!lab.net||!maps[s.l]){box.innerHTML='<span class="lbl">Inspector</span><h4>Elige una neurona</h4><p>Haz clic en cualquier casilla de la red. Verás qué detecta, cuánto pierde la red sin ella y qué escucha de la capa anterior.</p>';return}
  const net=lab.net,L=net.L,{l,j}=s;
  box.innerHTML=`<span class="lbl">${l===L?'Salida':'Capa '+l+' · neurona '+(j+1)}</span><h4>${l===L?'Decisión final':'Neurona '+(j+1)}</h4>`;
  box.append(iMapCv);const p=document.createElement('p');p.id='iDesc';box.append(p);
  if(l<L){const a=document.createElement('div');a.style.cssText='display:grid;gap:10px;padding-top:12px;border-top:1px solid var(--line)';
    a.innerHTML=`<span class="lbl">Si la apagas</span><div class="abl"><span id="iOn">–</span><span class="ar">›</span><span id="iOff">–</span><span class="d" id="iD"></span></div><button class="btn sm" id="iTog" style="justify-self:start"></button>`;box.append(a);
    a.querySelector('#iTog').onclick=()=>{const m=net.mask[l];m[j]=m[j]?0:1;lab.gridDirty=true;if(lab.scan)computeImpact();updateInsp();toast(m[j]?'Neurona encendida de nuevo':'Neurona apagada: mira el mapa del plugin 02')}}
  const wsec=document.createElement('div');wsec.style.cssText='display:grid;gap:8px;padding-top:12px;border-top:1px solid var(--line)';wsec.innerHTML='<span class="lbl">Lo que escucha</span><div class="wl" id="iW"></div>';box.append(wsec);
  updateInsp()}
function updateInsp(){const s=lab.sel;if(!s||!lab.net||!maps[s.l]||!$('#iDesc'))return;const net=lab.net,L=net.L,{l,j}=s;
  $('#iDesc').textContent=describe(l,j);
  const {w}=sz(iMapCv);if(w){const c=ctx2(iMapCv);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(thumbs[l][j],0,0,w,w);
    for(const p of lab.pts){c.fillStyle=p.c?'rgba(236,236,232,.45)':'rgba(229,50,45,.6)';c.beginPath();c.arc((p.x+1)/2*w,(1-p.y)/2*w,1.6,0,7);c.fill()}}
  if(l<L){const m=net.mask[l][j];net.mask[l][j]=1;const on=allAcc();net.mask[l][j]=0;const off=allAcc();net.mask[l][j]=m;
    $('#iOn').textContent=Math.round(on*100)+'%';$('#iOff').textContent=Math.round(off*100)+'%';const d=on-off,dd=$('#iD');dd.textContent=d>.004?'−'+Math.round(d*100)+' pts':'sin efecto';dd.classList.toggle('hit',d>.03);
    const tg=$('#iTog');tg.textContent=m?'Apagar neurona':'Encender neurona';tg.classList.toggle('on',!m)}
  const ni=net.sizes[l-1],W=net.W[l-1];let mx=Math.abs(net.b[l-1][j]);for(let i=0;i<ni;i++)mx=Math.max(mx,Math.abs(W[j*ni+i]));mx=Math.max(mx,1e-6);
  const rows=[];for(let i=0;i<ni;i++)rows.push([l-1===0?(i?'y':'x'):`c${l-1}·n${i+1}`,W[j*ni+i]]);rows.push(['sesgo',net.b[l-1][j]]);
  $('#iW').innerHTML=rows.map(([n,v])=>{const p=Math.abs(v)/mx*50;return`<div class="wr"><span>${n}</span><span class="bar"><i style="left:${v>=0?50:50-p}%;width:${p}%;background:${v>=0?'var(--fg)':'var(--red)'}"></i></span><span class="v">${v>=0?'+':''}${v.toFixed(2)}</span></div>`}).join('')}
$('#btnScan').onclick=()=>{lab.scan=!lab.scan;$('#btnScan').classList.toggle('on',lab.scan);lab.impact=null;if(lab.scan){computeImpact();toast('Marco rojo = cuánto empeora la red sin esa neurona')}};

const wallEl=$('#wall');io.observe(wallEl);
function drawWall(){const net=lab.net,out=[];let n=0;const f=v=>`<span class="${v<0?'n':'p'}">${v>=0?'+':''}${v.toFixed(3)}</span>`;
  for(let l=0;l<net.L;l++){for(const v of net.W[l]){out.push(f(v));n++}for(const v of net.b[l]){out.push(f(v));n++}}
  wallEl.innerHTML=out.join(' ');$('#wallCount').textContent=n+' números'}

const gnCv=$('#gnMap'),gdCv=$('#gdCanvas');[gnCv,gdCv].forEach(c=>{ro.observe(c);io.observe(c)});
const gnOff=document.createElement('canvas');gnOff.width=gnOff.height=60;let gnDirty=true;
['gw1','gw2','gb'].forEach(id=>$('#'+id).oninput=()=>gnDirty=true);
function drawNeuron(){const w1=+$('#gw1').value,w2=+$('#gw2').value,b=+$('#gb').value;
  $('#gw1v').textContent=w1.toFixed(2);$('#gw2v').textContent=w2.toFixed(2);$('#gbv').textContent=b.toFixed(2);
  const sp=v=>`<span class="${v>=0?'w':'r'}">${v>=0?'+':'−'}${Math.abs(v).toFixed(2)}</span>`;
  $('#gFormula').innerHTML=`salida = tanh( ${sp(w1)}·x ${sp(w2)}·y ${sp(b)} )`;
  const c=gnOff.getContext('2d'),img=c.createImageData(60,60),d=img.data;
  for(let r=0;r<60;r++)for(let q=0;q<60;q++){const x=-1+2*(q+.5)/60,y=1-2*(r+.5)/60,v=Math.tanh(w1*x+w2*y+b),k=(r*60+q)*4,i=li(v)*3;d[k]=LUT[i];d[k+1]=LUT[i+1];d[k+2]=LUT[i+2];d[k+3]=255}
  c.putImageData(img,0,0);const {w}=sz(gnCv);if(!w)return;const g=ctx2(gnCv);g.imageSmoothingEnabled=true;g.drawImage(gnOff,0,0,w,w);
  g.strokeStyle='rgba(10,10,10,.9)';g.setLineDash([4,4]);g.lineWidth=1.2;g.beginPath();
  if(Math.abs(w2)>1e-3){const y=x=>-(w1*x+b)/w2;g.moveTo(0,(1-y(-1))/2*w);g.lineTo(w,(1-y(1))/2*w)}else if(Math.abs(w1)>1e-3){const x=-b/w1;g.moveTo((x+1)/2*w,0);g.lineTo((x+1)/2*w,w)}
  g.stroke();g.setLineDash([]);g.strokeStyle=rgba(C['line-2'],1);g.strokeRect(.5,.5,w-1,w-1)}
let gdT=0;
function drawGD(dt){const {w,h}=sz(gdCv);if(!w)return;const c=ctx2(gdCv);c.clearRect(0,0,w,h);
  const f=x=>.55*Math.sin(x*1.3)+.35*x*x+.15*Math.sin(x*4.1),X=x=>24+(x+2.4)/4.8*(w-48),Y=v=>h-28-(v+.7)/3.2*(h-60);
  c.beginPath();for(let px=0;px<=w-48;px+=2){const x=px/(w-48)*4.8-2.4;px?c.lineTo(X(x),Y(f(x))):c.moveTo(X(x),Y(f(x)))}c.strokeStyle=rgba(C['fg-2'],1);c.lineWidth=1.2;c.stroke();
  gdT+=RM?0:dt;const steps=RM?24:Math.floor(gdT/300)%32;let x=2.2;const path=[x];for(let s=0;s<Math.min(steps,24);s++){const gr=(f(x+1e-3)-f(x-1e-3))/2e-3;x-=.18*gr;path.push(x)}
  c.fillStyle=rgba(C['fg-3'],1);path.forEach(px=>{c.beginPath();c.arc(X(px),Y(f(px)),2,0,7);c.fill()});
  c.fillStyle=rgba(C.red,1);c.beginPath();c.arc(X(x),Y(f(x))-6,6,0,7);c.fill();
  c.font=`400 11px ${MONO}`;c.fillStyle=rgba(C['fg-3'],1);c.textAlign='left';c.fillText('error',24,22);c.textAlign='right';c.fillText('valor de un peso',w-24,h-8)}

function guideFrame(dt){
  lab.frame++;
  if(!lab.started&&(vis.has($('#ptNet'))||vis.has(outCv)))setPlaying(true);
  if(lab.playing&&trX.length){doEpoch();lab.gridDirty=true}
  if(lab.gridDirty){computeGrid();lab.gridDirty=false;if(lab.sel&&lab.frame%3===0)updateInsp()}
  if(lab.scan&&(!lab.impact||(lab.playing&&lab.frame%20===0)))computeImpact();
  for(const G of graphs)if(vis.has(G.cv))drawG(G,dt);
  if(vis.has(outCv))drawOut();
  if(vis.has(lossCv)&&lab.frame%3===0)drawLoss();
  if(lab.frame%10===0)updateStats();
  if(vis.has(wallEl)&&lab.frame%15===0)drawWall();
  if(gnDirty||gnCv._dirty){drawNeuron();gnDirty=false;gnCv._dirty=false}
  if(vis.has(gdCv))drawGD(dt);
  if(iMapCv._dirty){iMapCv._dirty=false;updateInsp()}
}

/* ================= boot ================= */
if(PRESET){
  B.notes=PRESET.notes.map((text,k)=>({id:'p'+k,text,t:0,demo:true}));rebuild(true);
  store.mode='none';
  $('#bDemoText').textContent=PRESET.banner||'Cerebro precargado.';$('#bClearDemo').hidden=true;
  if(PRESET.picks){const box=$('#bPicks');box.hidden=false;for(const name of PRESET.picks){const b=document.createElement('button');b.className='pick';b.textContent=name;
    b.onclick=()=>{const i=B.idx.get(canon(fold(name)));if(i!==undefined){ask(i);$$('.pick').forEach(x=>x.classList.toggle('on',x===b))}};box.append(b)}}
  if(EMBED){const a=$('#bOpenFull');a.hidden=false;a.href=location.pathname+(PRESET_KEY===window.AFR_DEFAULT_PRESET?'':'?preset='+encodeURIComponent(PRESET_KEY))}
}else{B.notes=DEMO.map((text,k)=>({id:'demo'+k,text,t:0,demo:true}));rebuild(true);initStore()}
genData();renderLayers();resetNet();drawWall();
const h0=(location.hash||'').slice(1);if(h0==='guia'&&!EMBED)setTab('guia');else updateStatus();
let last=performance.now();
function frame(now){const dt=Math.min(50,now-last);last=now;
  try{if(active==='brain')brainFrame(dt);else guideFrame(dt)}catch(e){console.error(e)}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);
})();
