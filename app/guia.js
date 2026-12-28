/* AFR-MIND · manual «Cómo funciona». Se descarga al abrir la pestaña; el cerebro no lo necesita. */
window.AFRGuia=(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,DPR=()=>Math.min(window.devicePixelRatio||1,2),clamp=(v,a,b)=>v<a?a:v>b?b:v;
function gauss(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;const t=a[i];a[i]=a[j];a[j]=t}return a}
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function hex(h){h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
const C={};['bg','surface','line','line-2','fg','fg-2','fg-3','red'].forEach(k=>C[k]=hex(cssv('--'+k)));
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`,SANS=cssv('--sans'),MONO=SANS;
const LUT=new Uint8ClampedArray(256*3),BASE=[20,20,20],POS=[236,236,232];
for(let i=0;i<256;i++){const v=i/255*2-1,t=Math.pow(Math.abs(v),.85),c=v>=0?POS:C.red;for(let k=0;k<3;k++)LUT[i*3+k]=BASE[k]+(c[k]-BASE[k])*t}
const li=v=>((clamp(v,-1,1)+1)*127.5)|0,toast=m=>window.AFRAviso(m);
const sizes=new Map(),ro=new ResizeObserver(es=>{for(const e of es){const cv=e.target,d=DPR(),w=e.contentRect.width,h=e.contentRect.height;sizes.set(cv,{w,h});cv.width=Math.max(1,Math.round(w*d));cv.height=Math.max(1,Math.round(h*d));cv._dirty=true}});
const sz=cv=>sizes.get(cv)||{w:0,h:0};
function ctx2(cv){const c=cv.getContext('2d'),d=DPR();c.setTransform(d,0,0,d,0,0);return c}
const vis=new Set(),io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting)vis.add(e.target);else vis.delete(e.target)}},{rootMargin:'120px'});
let viva=false;const avisa=()=>{};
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
function setPlaying(v){lab.playing=v;lab.started=true;$('#icPause').style.display=v?'':'none';$('#icPlay').style.display=v?'none':'';$('#btnPlay').setAttribute('aria-label',v?'Pausar':'Entrenar');avisa()}
$('#btnPlay').onclick=()=>setPlaying(!lab.playing);
$('#btnReset').onclick=()=>{resetNet();setPlaying(true)};
$('#goLearn').onclick=()=>{resetNet();setPlaying(true);document.getElementById('s2').scrollIntoView({behavior:RM?'auto':'smooth'})};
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
genData();renderLayers();resetNet();drawWall();
let last=0;
function frame(now){if(!viva)return;const dt=last<0?16:Math.max(0,Math.min(50,now-last));last=now;try{guideFrame(dt)}catch(e){console.error(e)}requestAnimationFrame(frame)}
return{activar(){if(viva)return;viva=true;last=-1;requestAnimationFrame(frame)},parar(){viva=false}};
})();
