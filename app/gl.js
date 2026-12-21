/* AFR-MIND · dibujo en WebGL2.
   La CPU sólo sube tres filas de datos por neurona. Curvas, dendritas, pulsos y tejido se calculan en la GPU,
   y cada capa es una única llamada de dibujo. */
window.AFRLienzo = (() => {
'use strict';
const COMUN = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D uN;uniform mat3 uR;uniform vec3 uT;uniform vec3 uCam;uniform vec2 uOff,uPx;uniform float uTime,uOnda;
vec4 proy(vec3 p){vec3 v=uR*(p-uT);float w=max(.05,uCam.z-v.z);return vec4(v.x*uCam.x+uOff.x*w,v.y*uCam.y+uOff.y*w,(w/8.*2.-1.)*w,w);}
vec4 N(float i,int f){return texelFetch(uN,ivec2(int(i),f),0);}
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
vec3 h3(float n){return vec3(h1(n),h1(n+17.3),h1(n+41.9))*2.-1.;}
float niebla(float w){return clamp(1.25-(w-uCam.z+1.1)*.42,.12,1.15);}
`;
const FRAG = c => `#version 300 es
precision highp float;out vec4 o;${c}`;
/* La luz se suma: alfa 0 con mezcla premultiplicada. */
const SAL = 'void sale(vec3 c,float a){a=clamp(a,0.,1.);o=vec4(c*a,0.);}';
const FUENTES = {
  fibra: [COMUN + `in vec4 aE;uniform float uSeg,uCurva,uHaz,uGrosor;out vec3 vC;out float vT,vL,vB;flat out vec4 vF;out float vA;
vec3 A,B,M;vec3 S1;float L;
vec3 cur(float t){float u=1.-t;vec3 p=u*u*A+2.*u*t*M+t*t*B;return p+S1*sin(t*6.2832+aE.w*20.)*L*.03*uCurva*4.*t*u;}
void main(){vec4 a=N(aE.x,0),b=N(aE.y,0),ca=N(aE.x,1),cb=N(aE.y,1),ea=N(aE.x,2),eb=N(aE.y,2);A=a.xyz;B=b.xyz;L=distance(A,B)+1e-4;
 S1=h3(aE.w*91.);M=(A+B)*.5+S1*L*.24*uCurva;M=mix(M,vec3(M.x*.25,.06+S1.y*.06,M.z*.45),uHaz*smoothstep(.35,1.3,L));
 float t=float(gl_VertexID>>1)/uSeg,s=float(gl_VertexID&1)*2.-1.;vec4 p=proy(cur(t)),q=proy(cur(t+.02));
 vec2 d=(q.xy/q.w-p.xy/p.w)*uPx;d=normalize(d+vec2(1e-5,0.));float g=uGrosor*(1.+.9*abs(aE.z))+1.;p.xy+=vec2(-d.y,d.x)*s*g/uPx*p.w;gl_Position=p;
 vB=s*g;vT=t;vL=L;vC=mix(ca.rgb,cb.rgb,t);vA=min(ca.a,cb.a)*niebla(p.w);
 float ha=ea.x,hb=eb.x,dir=ha<=hb?1.:-1.;vF=vec4(min(ha,hb),dir,aE.w,max(ea.y,eb.y)*step(abs(ha-hb),1.));}`,
  FRAG(`in vec3 vC;in float vT,vL,vB,vA;flat in vec4 vF;uniform float uTime,uOnda,uAlfa,uGrosor,uPulsos;${SAL}
void main(){float g=uGrosor+1.,bo=smoothstep(g,g-1.2,abs(vB));float a=.17+vF.w*.4;
 float ph=fract(uTime*(.10+.12*fract(vF.z*7.7))+vF.z*13.),amb=step(fract(vF.z*31.3),.3)*uPulsos;float x=(ph*1.3-.15-vT)*vL*15.;float pu=x>0.?exp(-x*2.2):exp(-x*x*22.);
 float t=vF.y>0.?vT:1.-vT,f=(uOnda-vF.x*.42)/.5,y=(f*1.25-.1-t)*max(vL,.3)*9.;float on=vF.x<4.5?(y>0.?exp(-y*1.1):exp(-y*y*20.))*step(0.,f)*(1.-smoothstep(1.1,1.7,f))*exp(-vF.x*.45):0.;
 vec3 c=mix(vC,vec3(1.),clamp(on*.75+pu*amb*.45,0.,.85));sale(c,bo*vA*uAlfa*(a+pu*amb*.7+on*1.5));}`)],
  dendrita: [COMUN + `in vec4 aE;uniform float uSeg;out vec3 vC;out float vA,vB;
vec3 rama(vec3 o,vec3 d,float l,float t,float s){vec3 k=h3(s*3.1);return o+d*l*t+k*l*.42*t*t+h3(s*5.7)*l*.08*sin(t*9.+s+uTime*.5)*t;}
vec3 cur(float t,vec4 n){float r=n.w;vec3 d=normalize(h3(aE.y)+1e-3);float l=r*(3.2+4.*h1(aE.y+2.));if(aE.z<.5)return rama(n.xyz,d,l,t,aE.y);
 vec3 o=rama(n.xyz,normalize(h3(aE.w)+1e-3),r*(3.2+4.*h1(aE.w+2.)),.5,aE.w);return rama(o,normalize(d+normalize(h3(aE.w)+1e-3)*1.3),l*.5,t,aE.y);}
void main(){vec4 n=N(aE.x,0),c=N(aE.x,1),e=N(aE.x,2);float t=float(gl_VertexID>>1)/uSeg,s=float(gl_VertexID&1)*2.-1.;vec4 p=proy(cur(t,n)),q=proy(cur(t+.05,n));
 float px=n.w*uCam.y*uPx.y*.5/p.w;vec2 d=normalize((q.xy/q.w-p.xy/p.w)*uPx+vec2(1e-5,0.));float g=mix(px*.42,.35,sqrt(t))*(aE.z<.5?1.:.6)+.8;p.xy+=vec2(-d.y,d.x)*s*g/uPx*p.w;gl_Position=p;
 vB=s*g;vC=c.rgb;vA=(1.-t*.8)*c.a*niebla(p.w)*smoothstep(1.4,4.5,px)*(.42+e.y*.5);}`,
  FRAG(`in vec3 vC;in float vA,vB;${SAL}void main(){sale(vC,vA*(1.-smoothstep(.3,1.,abs(vB)/3.)*.4));}`)],
  halo: [COMUN + `in float aI;out vec3 vC;out float vA;void main(){vec4 n=N(aI,0),c=N(aI,1),e=N(aI,2);gl_Position=proy(n.xyz);float w=gl_Position.w,px=n.w*uCam.y*uPx.y*.5/w;
 float f=uOnda-e.x*.42,on=e.x<4.5&&f>0.?exp(-f*1.6)*exp(-e.x*.4):0.;gl_PointSize=clamp(px*(9.+on*9.+e.y*4.),2.,260.);vC=c.rgb;vA=c.a*niebla(w)*(.20+on*.75+e.y*.28);}`,
  FRAG(`in vec3 vC;in float vA;${SAL}void main(){float d=length(gl_PointCoord-.5)*2.;sale(vC,vA*pow(max(0.,1.-d),2.6));}`)],
  soma: [COMUN + `in float aI;uniform float uDpr;out vec3 vC;out float vA,vP,vS,vO;void main(){vec4 n=N(aI,0),c=N(aI,1),e=N(aI,2);gl_Position=proy(n.xyz);float w=gl_Position.w,px=n.w*uCam.y*uPx.y*.5/w;
 float f=uOnda-e.x*.42;vO=e.x<4.5&&f>0.?exp(-f*2.)*exp(-e.x*.3):0.;vS=e.z;vP=max(px,1.1*uDpr)*(1.+vO*.35)*2.+2.+vS*14.*uDpr;gl_PointSize=min(vP,220.);vP=gl_PointSize;vC=c.rgb;vA=c.a*clamp(niebla(w)+.15,0.,1.);if(c.a<.01||n.w<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
  FRAG(`in vec3 vC;in float vA,vP,vS,vO;uniform vec3 uFondo,uAcento;uniform float uDpr;void main(){vec2 q=(gl_PointCoord-.5)*vP;float d=length(q),R=vP*.5-1.-vS*7.*uDpr,a=smoothstep(R+.7,R-.7,d);
 vec2 s=q/max(R,.1);float z=sqrt(max(0.,1.-dot(s,s))),l=.5+.5*max(0.,dot(vec3(s.x,-s.y,z),normalize(vec3(-.45,.6,.75))));vec3 c=mix(uFondo,vC,mix(1.,l,.75))+vec3(.5)*pow(l,14.);c=mix(c,vec3(1.),clamp(vO,0.,1.)*.7);
 c=mix(uFondo,c,vA);float an=vS*smoothstep(1.6*uDpr,.6*uDpr,abs(d-R-5.*uDpr));if(a+an<.01)discard;o=vec4(mix(c,uAcento,an*(1.-a))*max(a,an),max(a,an));}`)],
  tejido: [COMUN + `in vec4 aP,aM;uniform vec4 uAr[12];uniform float uAlfa,uDpr,uDisp;uniform vec3 uTin;out vec4 vC;void main(){vec3 p=aP.xyz+h3(aP.x*37.+aP.z*91.)*uDisp*(1.2+h1(aP.y*77.));gl_Position=proy(p);float w=gl_Position.w;vec3 m=uR*aM.xyz;
 float bo=pow(1.-abs(m.z),2.2),fr=smoothstep(-.5,.6,m.z);vec4 ar=uAr[int(aM.w)];float a=(.62+.34*bo)*(.1+.9*fr)*(.12+.88*aP.w);a=a*(1.+ar.a*.9);vC=vec4(mix(uTin,ar.rgb,.32+.5*ar.a),a*uAlfa*niebla(w));gl_PointSize=(1.1+aP.w*.95)*uDpr*clamp(uCam.z/w,.6,2.6);}`,
  FRAG(`in vec4 vC;${SAL}void main(){float d=length(gl_PointCoord-.5)*2.;sale(vC.rgb,vC.a*smoothstep(1.,.35,d));}`)]
};
function crear(cv, op = {}) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  const P = {}, ramas = 11; let M = 0, tex, datos, bufs = {}, vaos = {}, nTej = 0, nSoma = 0;
  const compila = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  for (const [n, [v, f]] of Object.entries(FUENTES)) {
    const p = gl.createProgram(), a = compila(gl.VERTEX_SHADER, v), b = compila(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(n, gl.getShaderInfoLog(a), gl.getShaderInfoLog(b), gl.getProgramInfoLog(p)); return null; }
    const u = {}; for (let i = 0, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < c; i++) { const k = gl.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = gl.getUniformLocation(p, k); }
    P[n] = { p, u };
  }
  const sube = (n, d, uso) => { bufs[n] ||= gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[n]); gl.bufferData(gl.ARRAY_BUFFER, d, uso || gl.STATIC_DRAW); };
  const ata = (n, prog, atr) => { vaos[n] ||= gl.createVertexArray(); gl.bindVertexArray(vaos[n]); for (const [k, buf, tam, div] of atr) { const l = gl.getAttribLocation(P[prog].p, k); if (l < 0) continue; gl.bindBuffer(gl.ARRAY_BUFFER, bufs[buf]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(l, div || 0); } gl.bindVertexArray(null); };
  const nFib = {};
  return {
    gl,
    /* V conceptos + ocultas + salidas. Sólo los conceptos tienen dendritas. */
    nodos(total, V) {
      M = total; datos = new Float32Array(M * 12); if (tex) gl.deleteTexture(tex); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, M, 3, 0, gl.RGBA, gl.FLOAT, datos);
      for (const p of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${p}_FILTER`], gl.NEAREST); for (const p of ['S', 'T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_WRAP_' + p], gl.CLAMP_TO_EDGE);
      sube('ids', Float32Array.from({ length: M }, (_, i) => i)); ata('halo', 'halo', [['aI', 'ids', 1]]); ata('soma', 'soma', [['aI', 'ids', 1]]); nSoma = M;
      const d = new Float32Array(V * ramas * 4); for (let i = 0; i < V; i++) for (let k = 0; k < ramas; k++) { const s = i * 13.7 + k * 3.3 + 1, m = k >= 6; d.set([i, s, m ? 1 : 0, m ? i * 13.7 + (k - 6) * 3.3 + 1 : 0], (i * ramas + k) * 4); }
      sube('den', d); ata('den', 'dendrita', [['aE', 'den', 4, 1]]); nFib.den = V * ramas; return datos;
    },
    fibras(n, pares, pesos, hebras) { const c = pesos.length, d = new Float32Array(c * hebras * 4); let o = 0; for (let e = 0; e < c; e++) for (let h = 0; h < hebras; h++) { d[o++] = pares[2 * e]; d[o++] = pares[2 * e + 1]; d[o++] = pesos[e]; d[o++] = ((pares[2 * e] * 0.618 + pares[2 * e + 1] * 0.381 + h * 0.271) % 1) + 0.001; } sube(n, d, gl.DYNAMIC_DRAW); ata(n, 'fibra', [['aE', n, 4, 1]]); nFib[n] = c * hebras; },
    tejido(pos, nor) { sube('tp', pos); sube('tn', nor); ata('tej', 'tejido', [['aP', 'tp', 4], ['aM', 'tn', 4]]); nTej = pos.length / 4; },
    medir(w, h, dpr) { const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } },
    pintar(e) {
      if (!M || gl.isContextLost()) return; const W = cv.width, H = cv.height;
      gl.viewport(0, 0, W, H); gl.clearColor(...e.fondo, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, M, 3, gl.RGBA, gl.FLOAT, datos);
      const usa = (n, x = {}) => { const { p, u } = P[n]; gl.useProgram(p); gl.uniformMatrix3fv(u.uR, true, e.R); gl.uniform3fv(u.uT, e.T); gl.uniform3fv(u.uCam, e.cam); gl.uniform2fv(u.uOff, e.off); gl.uniform2f(u.uPx, W * 0.5, H * 0.5); gl.uniform1f(u.uTime, e.t); gl.uniform1f(u.uOnda, e.onda); if (u.uDpr) gl.uniform1f(u.uDpr, e.dpr); for (const k in x) if (u[k] !== undefined) { const v = x[k]; if (typeof v === 'number') gl.uniform1f(u[k], v); else gl.uniform3fv(u[k], v); } return u; };
      const tira = (vao, n, seg) => { gl.bindVertexArray(vaos[vao]); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (seg + 1) * 2, n); };
      if (nTej && e.tejido > 0.004) { const u = usa('tejido', { uAlfa: e.tejido, uDisp: e.disperso, uTin: e.tinte }); gl.uniform4fv(u.uAr, e.areas); gl.bindVertexArray(vaos.tej); gl.drawArrays(gl.POINTS, 0, nTej); }
      for (const f of e.fibras) if (nFib[f.n] && f.alfa > 0.004) { usa('fibra', { uSeg: f.seg, uCurva: f.curva, uHaz: f.haz, uGrosor: f.grosor * e.dpr, uAlfa: f.alfa, uPulsos: f.pulsos }); tira(f.n, nFib[f.n], f.seg); }
      if (e.dendritas) { usa('dendrita', { uSeg: 9 }); tira('den', nFib.den, 9); }
      usa('halo'); gl.bindVertexArray(vaos.halo); gl.drawArrays(gl.POINTS, 0, nSoma);
      gl.enable(gl.DEPTH_TEST); usa('soma', { uFondo: e.fondo, uAcento: e.acento }); gl.bindVertexArray(vaos.soma); gl.drawArrays(gl.POINTS, 0, nSoma); gl.bindVertexArray(null);
    }
  };
}
return { crear };
})();
