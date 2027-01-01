// キャンパスを自由に飛び回るビューア(全大学共通)。<section class="campus" data-map="ID" data-base="データの場所/"> を見つけて動かす。
// 読むもの: map.json(ページに埋め込み。視点・区域・出典)、campus.json(建物と地面の配置)、town.json(構外の街。無くてもよい)、
// ground.jpg(草と土の分布)、model.js(その大学だけの造形。window.CAMPUS_MODEL[ID])。書き方は README.md。
// three は 0.128 のまま使う。上げると光の計算が変わり、見た目がずれる。
import * as T from 'three128';

function start(EL){
const $=i=>EL.querySelector('.c-'+i),box=$('v'),msg=$('msg'),ID=EL.dataset.map,base=EL.dataset.base;
const INFO=JSON.parse(document.getElementById('map-'+ID).textContent),MD=(window.CAMPUS_MODEL||{})[ID]||{},has=(id,k)=>((MD.flag||{})[id]||[]).includes(k);
const BD=INFO.bound,HR=INFO.haze;let seenNow=true;new IntersectionObserver(es=>{seenNow=es[es.length-1].isIntersecting}).observe(box);
const fail=e=>{console.error(e);(msg.isConnected?msg:$('d')).textContent='3Dを表示できませんでした。建物の紹介は下の一覧で読めます。'};
(async()=>{
const J=await fetch(base+'campus.json'+EL.dataset.v).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
// ---- 土地の高さ: campus.json の hgt(構内)と hgt2(構外)。無ければ平ら(hy はいつも0) ----
const TER=!!J.hgt,HG=TER&&(()=>{const mk=g=>({...g,v:g.v.map(a=>a/100),x1:g.x0+(g.nx-1)*g.s,z1:g.z0+(g.nz-1)*g.s}),val=(g,x,z)=>{const u=Math.max(0,Math.min(g.nx-1,(x-g.x0)/g.s)),w=Math.max(0,Math.min(g.nz-1,(z-g.z0)/g.s)),i=Math.min(g.nx-2,Math.floor(u)),j=Math.min(g.nz-2,Math.floor(w)),p=u-i,q=w-j,k=j*g.nx+i,a=g.v[k],b=g.v[k+1],c=g.v[k+g.nx],d=g.v[k+g.nx+1];return p+q<=1?a+(b-a)*p+(c-a)*q:d+(c-d)*(1-p)+(b-d)*(1-q)};
 const A=mk(J.hgt),B=J.hgt2&&mk(J.hgt2);for(const g of[A,B])if(g&&g.v.length!=g.nx*g.nz)throw Error('hgt の点の数が合いません');
 // 構内の格子の外側3点ぶんで、構外の格子になじませる
 if(B)for(let j=0;j<A.nz;j++)for(let i=0;i<A.nx;i++){const e=Math.min(i,j,A.nx-1-i,A.nz-1-j);if(e<3){const k=j*A.nx+i,o=val(B,A.x0+i*A.s,A.z0+j*A.s);A.v[k]=o+(A.v[k]-o)*e/3}}
 const inA=(x,z)=>!B||x>=A.x0&&x<=A.x1&&z>=A.z0&&z<=A.z1;return{A,B,h:(x,z)=>val(inA(x,z)?A:B,x,z),low:[A,B].reduce((m,g)=>g?g.v.reduce((a,b)=>Math.min(a,b),m):m,1e9)}})(),LOW=TER?HG.low:0;
const hy=TER?HG.h:()=>0,UPV=new T.Vector3(0,1,0),nrm=(x,z,d=6)=>new T.Vector3(hy(x-d,z)-hy(x+d,z),2*d,hy(x,z-d)-hy(x,z+d)).normalize();
// 物を地面に置く: 高さを足し、地面の傾きに合わせて傾ける
const seat=o=>{if(TER){const p=o.position;p.y+=hy(p.x,p.z);o.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(UPV,nrm(p.x,p.z,2)))}return o};
// 平らに作った形を地面にかぶせる。三角形を格子の線と斜めの線で切ってから持ち上げるので、重ねた層(芝、道、線)どうしが交わらない
const GQ=[];let gnd=TER;
const drape=g=>{const at=g.attributes,uv=at.uv,n=uv?8:6,P=[],N=[],U=[],pt=i=>{const a=[at.position.getX(i),at.position.getY(i),at.position.getZ(i),at.normal.getX(i),at.normal.getY(i),at.normal.getZ(i)];if(uv)a.push(uv.getX(i),uv.getY(i));return a};
 const cut=(p,f)=>{const a=[],b=[],d=p.map(f);for(let i=0;i<p.length;i++){const j=(i+1)%p.length,x=d[i],y=d[j];if(x<=1e-7)a.push(p[i]);if(x>=-1e-7)b.push(p[i]);if(x<-1e-7&&y>1e-7||x>1e-7&&y<-1e-7){const t=x/(x-y),m=p[i].map((v,k)=>v+(p[j][k]-v)*t);a.push(m);b.push(m)}}return[a.length>2?a:null,b.length>2?b:null]};
 const strip=(p,k,o,s,m)=>{const v=p.map(q=>q[k]),a=Math.max(0,Math.ceil((Math.min(...v)-o)/s-1e-6)),b=Math.min(m,Math.floor((Math.max(...v)-o)/s+1e-6)),R=[];for(let i=a;i<=b&&p;i++){const[c,d]=cut(p,q=>q[k]-(o+i*s));if(c)R.push(c);p=d}if(p)R.push(p);return R};
 const emit=p=>{for(let i=1;i<p.length-1;i++){const t=[p[0],p[i],p[i+1]];for(const q of t){P.push(q[0],q[1]+hy(q[0],q[2]),q[2]);if(q[4]>.9){const v=nrm(q[0],q[2]);N.push(v.x,v.y,v.z)}else N.push(q[3],q[4],q[5]);if(uv)U.push(q[6],q[7])}}};
 const cells=(p,G)=>{for(const a of strip(p,0,G.x0,G.s,G.nx-1))for(const b of strip(a,2,G.z0,G.s,G.nz-1)){let x=0,z=0;b.forEach(q=>{x+=q[0]/b.length;z+=q[2]/b.length});const i=Math.floor((x-G.x0)/G.s),j=Math.floor((z-G.z0)/G.s);if(i<0||j<0||i>G.nx-2||j>G.nz-2){emit(b);continue}cut(b,q=>(q[0]-G.x0)/G.s-i+(q[2]-G.z0)/G.s-j-1).forEach(c=>c&&emit(c))}};
 const{A,B}=HG;for(let i=0;i<at.position.count;i+=3){let p=[pt(i),pt(i+1),pt(i+2)];if(!B){cells(p,A);continue}
  for(const[k,v,s]of[[0,A.x0,1],[0,A.x1,-1],[2,A.z0,1],[2,A.z1,-1]]){if(!p)break;const[o,q]=cut(p,a=>(a[k]-v)*s);if(o)cells(o,B);p=q}if(p)cells(p,A)}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));if(uv)o.setAttribute('uv',new T.Float32BufferAttribute(U,2));return o};
const lay=()=>{for(const o of GQ.splice(0)){o.updateMatrixWorld();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);o.geometry=drape(g);o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1)}};
// 地面に置く箱: 長いものは短く切り、1つずつ傾ける
const onG=L=>L.flatMap(a=>{const[x,y,z,w,h,d,ry=0,rx=0]=a,l=Math.max(w,d),sh=Math.min(w,d);if(rx||l<=2.4||sh>1.5&&h>1){const b=a.slice();b[1]+=hy(x,z);return[b]}
 const n=Math.ceil(l/2.4),r=w>d?ry+Math.PI/2:ry,s=Math.sin(r),c=Math.cos(r),R=[];for(let i=0;i<n;i++){const t0=-l/2+l*i/n,t1=t0+l/n,a0=hy(x+s*t0,z+c*t0),a1=hy(x+s*t1,z+c*t1),t=(t0+t1)/2;R.push([x+s*t,y+(a0+a1)/2,z+c*t,sh,h,Math.hypot(l/n,a1-a0),r,-Math.atan2(a1-a0,l/n)])}return R});
const lift=L=>L.map(a=>{a=a.slice();a[1]+=hy(a[0],a[2]);return a});
// 建物の1階の床の高さ。b.y か、部分ごとの q.y。無ければ、外形の角でいちばん高い地面
let BY=0,FT=0,MT=0;J.b.forEach(b=>{const c=b.parts.flatMap(q=>{const p=q.p[0],r=[];for(let i=0;i<p.length;i+=2)r.push(hy(p[i],p[i+1]));return r});b.base=!TER?0:b.y==null?Math.max(...c):b.y;b.parts.forEach(q=>{q.y=!TER?0:q.y==null?b.base:q.y;MT=Math.max(MT,q.y+q.h+1)})});
let F0=0,FH=3.8,dirty=true,sel=null,names=true,ctl;const O={},PICK=[],GRP=[];
const wait=()=>new Promise(r=>setTimeout(r,0)),W=p=>p;
const col=c=>new T.Color(c).convertSRGBToLinear(),BX=new T.BoxGeometry(1,1,1),lerp=(a,b,t)=>a+(b-a)*t;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
// 大学ごとの model.js に渡す部品。使う時に読むので、まだ作っていないものも並べてよい
const KIT={get T(){return T},get J(){return J},get INFO(){return INFO},get mat(){return mat},get col(){return col},get sk(){return sk},get tl(){return tl},get SK(){return SK},get C0(){return C0},get G(){return G},get GM(){return GM},get rcm(){return rcm},get PAT(){return PAT},get TINT(){return TINT},get PICK(){return PICK},get BX(){return BX},get DRUM(){return DRUM},get HALF(){return HALF},get Bld(){return Bld},get inst(){return inst},get mesh(){return mesh},get slab(){return slab},get slabR(){return slabR},get flatR(){return flatR},get fuse(){return fuse},get shp(){return shp},get pts(){return pts},get edges(){return edges},get inR(){return inR},get inside(){return inside},get blocked(){return blocked},get at(){return at},get ep(){return ep},get fe(){return fe},get win(){return win},get fac(){return fac},get fan(){return fan},get rail(){return rail},get diag(){return diag},get entrance(){return entrance},get tube(){return tube},get libU(){return libU},get tray(){return tray},get steps(){return steps},get arcE(){return arcE},get gcyl(){return gcyl},get lerp(){return lerp},get rnd(){return rnd},get scene(){return scene},get X(){return X},get X_(){return X_},get HEDGE(){return HEDGE},get WL(){return WL},get sheet(){return sheet},get run(){return run},get beam(){return beam},get NL(){return NL},get grp(){return grp},get hy(){return hy},base:id=>J.b.find(b=>b.id==id).base,get reg(){return reg}};
// ---- 材質: 位置から計算するざらつき・雨だれ・タイル目地など ----
const NOISE=`
float h21(vec2 p){p=floor(p+.5);p=fract(p*vec2(123.34,456.21));p+=dot(p,p+${/[?&]dbg.*cold/.test(location.search)?(45.32+Math.random()*1e-4).toFixed(9):'45.32'});return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
`;
const PAT={
conc:`float n=fbm(q*.55),g=vn(q*9.);c*=mix(1.,.80+.34*n,amt)*(1.-.05*amt*g);if(vert){float s=smoothstep(.52,.95,vn(vec2(q.x*2.6,q.y*.16)))*vn(vec2(q.x*7.,q.y*.5+3.));c*=1.-.5*amt*s;c*=1.-.16*amt*smoothstep(1.4,0.,q.y);}else c*=1.-.12*amt*n;`,
tileL:`vec2 b=q/vec2(.235,.075);b.x+=.5*mod(floor(b.y),2.);float fd=1.-smoothstep(.35,.9,max(fwidth(b.x),fwidth(b.y)));vec2 e=abs(fract(b)-.5);float gr=max(smoothstep(.44,.49,e.x),smoothstep(.38,.47,e.y));c*=mix(1.,.9+.18*h21(floor(b)),fd)*(.86+.22*fbm(q*.35));c*=1.-.22*gr*fd;vec2 pj=abs(fract(q/vec2(3.6,3.8))-.5);float w=max(fwidth(q.x)/3.6,.0035);c*=1.-.2*max(smoothstep(.5-w*1.3,.5-w*.4,pj.x),smoothstep(.5-w*1.3,.5-w*.4,pj.y));`,
tile:`vec2 b=q/vec2(.235,.075);b.x+=.5*mod(floor(b.y),2.);float fd=1.-smoothstep(.35,.9,max(fwidth(b.x),fwidth(b.y)));vec2 e=abs(fract(b)-.5);float gr=max(smoothstep(.44,.49,e.x),smoothstep(.38,.47,e.y));float t=h21(floor(b));c*=mix(1.,.86+.26*t,fd)*(.88+.22*fbm(q*.35));c=mix(c,vec3(.36,.27,.25),gr*fd*.55);vec2 pj=abs(fract(q/vec2(3.6,3.8))-.5);float w=max(fwidth(q.x)/3.6,.0035);c=mix(c,c*1.7+.035,.42*max(smoothstep(.5-w*1.3,.5-w*.4,pj.x),smoothstep(.5-w*1.3,.5-w*.4,pj.y)));`,
asph:`float n=fbm(q*.22),g=h21(floor(q*22.));float fd=1.-smoothstep(.2,1.,fwidth(q.x)*22.);c*=.82+.3*n;c*=1.+.16*(g-.5)*fd;c*=1.-.12*smoothstep(.62,.7,fbm(q*.09+4.));`,
grass:`float n=fbm(q*.13),m=fbm(q*1.1),g=vn(q*vec2(14.,14.));c=mix(c*.72,c*vec3(1.25,1.16,.9),n);c*=.82+.34*m;c*=mix(1.,.75+.5*g,1.-smoothstep(.1,.6,fwidth(q.x)*7.));`,
soil:`float n=fbm(q*.12),m=fbm(q*.9);c*=.78+.4*n;c*=.88+.22*m;c=mix(c,vec3(.17,.19,.07),smoothstep(.6,.8,fbm(q*.06+9.))*.55);`,
field:`float r=fract(q.x/1.7);float fd=1.-smoothstep(.2,.8,fwidth(q.x)/1.7);c*=mix(1.,.72+.5*smoothstep(.15,.5,abs(r-.5)),fd)*(.8+.38*fbm(q*vec2(.35,.05)));`,
paver:`vec2 b=q/vec2(.3,.15);b.x+=.5*mod(floor(b.y),2.);float fd=1.-smoothstep(.3,.9,fwidth(b.y));vec2 e=abs(fract(b)-.5);c*=mix(1.,.87+.24*h21(floor(b)),fd)*(.86+.24*fbm(q*.3));c*=1.-.32*fd*max(smoothstep(.43,.49,e.x),smoothstep(.40,.48,e.y));vec2 L=abs(fract(q/4.5)-.5);float w=max(fwidth(q.x)/4.5,.004);c*=1.-.2*max(smoothstep(.5-w*2.5,.5-w,L.x),smoothstep(.5-w*2.5,.5-w,L.y));`,
roof:`float n=fbm(q*.25);c*=.74+.42*n;float w=max(fwidth(q.x),.02);c*=1.-.16*smoothstep(.5-w*2.,.5-w*.5,abs(fract(q.x)-.5))*(1.-smoothstep(.2,.7,fwidth(q.x)));c=mix(c,c*.6,smoothstep(.63,.74,fbm(q*.16+5.))*amt);`,
seam:`float r=abs(fract(q.x/.5)-.5);float fd=1.-smoothstep(.25,.9,fwidth(q.x)/.5);c*=mix(1.,.8+.45*smoothstep(.0,.42,r),fd)*(.9+.2*fbm(q*.2));`,
forest:`float n=fbm(q*.03),m=vn(q*.35);c*=.55+.6*n;c*=.65+.6*m;c=mix(c,c*vec3(1.35,1.05,.6),smoothstep(.5,.75,fbm(q*.012+3.)));`,
stone:`vec2 b=q/vec2(.78,.40);b.x+=.37*mod(floor(b.y),2.)+.2*h21(vec2(floor(b.y),3.));float fd=1.-smoothstep(.3,.9,fwidth(b.y));vec2 e=abs(fract(b)-.5);float t=h21(floor(b));c*=mix(1.,.72+.5*t,fd)*(.7+.55*fbm(q*2.3));if(vert)c*=1.-.35*smoothstep(.45,.8,fbm(vec2(q.x*1.7,q.y*.5)+7.));c*=1.-.5*fd*max(smoothstep(.45,.49,e.x),smoothstep(.41,.48,e.y));`,
siding:`float r=abs(fract(q.y/.45)-.5),w=max(fwidth(q.y)/.45,.02);c*=.95+.1*fbm(q*.3);if(vert)c*=1.-.28*smoothstep(.5-w*1.6,.5-w*.4,r);`,
wood:`float r=fract(q.x/.12);c*=.85+.3*h21(vec2(floor(q.x/.12),1.));c*=.9+.2*fbm(vec2(q.x*8.,q.y*.6));`};
const mat=(c,o={})=>{const {p,amt=1,env,...k}=o,m=new T.MeshStandardMaterial({color:col(c),roughness:.86,metalness:0,envMapIntensity:env==null?.55:env,...k});
 if(p){m.onBeforeCompile=s=>{s.uniforms.uAmt={value:amt};s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wp4=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp4=instanceMatrix*wp4;\n#endif\nvWP=(modelMatrix*wp4).xyz;');
  s.fragmentShader='uniform float uAmt;varying vec3 vWP;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 N0=normalize(cross(dFdx(vWP),dFdy(vWP)));bool vert=abs(N0.y)<.6;vec2 tn=normalize(vec2(-N0.z,N0.x)+1e-5);vec2 q=vert?vec2(dot(vWP.xz,tn),vWP.y):vWP.xz;float amt=uAmt;vec3 c=diffuseColor.rgb;${PAT[p]||''}diffuseColor.rgb=c;}`)};m.customProgramCacheKey=()=>p}return m};
// 窓ガラス: 1枚ごとに色と、夜の明かりを持つ。aLit は 0=消灯、1台=電球色、2台=白。小数は明るさ
const NIGHT={value:0};const glassMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.09,metalness:.35,envMapIntensity:1.35});
glassMat.onBeforeCompile=s=>{s.uniforms.uNight=NIGHT;s.vertexShader='attribute float aLit;varying float vLit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLit=aLit;');s.fragmentShader='uniform float uNight;varying float vLit;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uNight*step(.5,vLit)*mix(vec3(1.,.66,.33),vec3(.95,.93,.84),step(1.95,vLit))*(.3+.3*fract(vLit));')};
// 色と仕上げ
const C0={frame:mat(0xb9bdbb,{roughness:.45,metalness:.5}),frameD:mat(0x3b4246,{roughness:.45,metalness:.5}),pipe:mat(0xcfccc0,{p:'conc',amt:.5}),dark:mat(0x2b3033),metal:mat(0xaab0b2,{roughness:.42,metalness:.65}),ac:mat(0xd8d8d0,{p:'conc',amt:.35}),pv:mat(0x12233f,{roughness:.18,metalness:.5,env:1.2}),curb:mat(0xb7b3a8,{p:'conc',amt:.6}),white:mat(0xe9eae8),steel:mat(0x7d8587,{roughness:.5,metalness:.6}),step:mat(0xa7a297,{p:'conc'}),line:mat(0xe6e6e0,{roughness:.9}),red:mat(0xa3312a),wood:mat(0xa87542,{p:'wood'}),lampG:new T.MeshStandardMaterial({color:0xf3f1e8,emissive:0xffd9a0,emissiveIntensity:0,roughness:.4})};
const SK={
 old:{...C0,wall:mat(0xcfcaba,{p:'conc'}),band:mat(0xd3cebf,{p:'conc'}),plain:mat(0xb9b5a9,{p:'conc'}),tile:mat(0x6b2f30,{p:'tile'}),gray:mat(0x9b9893,{p:'conc'}),spand:mat(0x87919a,{p:'conc',amt:.5}),roof:mat(0x77736a,{p:'roof'}),roof2:mat(0xbdbab0,{p:'roof'}),fr:'frame'},
 r:{...C0,wall:mat(0xf0eee6,{p:'conc',amt:.22}),band:mat(0xf3f1ea,{p:'conc',amt:.22}),plain:mat(0xe9e7df,{p:'conc',amt:.25}),tile:mat(0x86393a,{p:'tile'}),gray:mat(0xb5b3ae,{p:'conc',amt:.3}),spand:mat(0x98a2aa,{p:'conc',amt:.2}),roof:mat(0xa5a297,{p:'roof',amt:.4}),roof2:mat(0xcfcdc4,{p:'roof',amt:.4}),fr:'frameD'}};
// ---- 部品づくり ----
const NOSH=new Set(['frame','frameD','line','vent']);
const DET=new Set([C0.frame,C0.frameD,C0.metal,C0.pipe,C0.red]);
const PL=new T.PlaneGeometry(1,1).translate(0,0,.5),B5=(()=>{const g=BX.clone();g.setIndex(Array.from(BX.index.array).slice(0,30));return g})();
const BK={},bucket=(c,geo,m,L,gl)=>{const k=geo.uuid+m.uuid,C=BK[c]=BK[c]||{};(C[k]=C[k]||{geo,m,gl,L:[]}).L.push(...[]);for(const a of L)C[k].L.push(a)};
const DRUM=new T.CylinderGeometry(.5,.5,1,14),HALF=new T.CylinderGeometry(.5,.5,1,14,1,false,Math.PI/2,Math.PI);
class Bld{constructor(S){this.S=S;this.L={};this.G=[];this.Y={};this.F={};this.P1=[];this.A={}}
 half(k,x,y,z,r,h,ry){(this.A[k]=this.A[k]||[]).push([x,y,z,2*r,h,2*r,ry,Math.PI/2])}
 box(k,x,y,z,w,h,d,ry=0,rx=0){(this.L[k]=this.L[k]||[]).push([x,y,z,w,h,d,ry,rx])}
 cyl(k,x,y,z,r,h,rx=0,ry=0){(this.Y[k]=this.Y[k]||[]).push([x,y,z,2*r,h,2*r,ry,rx])}
 // 辺eに沿って d0..d1、高さy0..y1、壁から外へ o0..o1 の箱
 e(k,e,d0,d1,y0,y1,o0,o1){const L0=this.L;this.L=this.F;const d=(d0+d1)/2,o=(o0+o1)/2;this.box(k,e.p[0]+e.ux*d+e.nx*o,(y0+y1)/2,e.p[1]+e.uz*d+e.nz*o,Math.abs(d1-d0),y1-y0,Math.abs(o1-o0),e.ry);this.L=L0}
 glass(x,y,z,w,h,d,ry,tint){this.G.push([x,y,z,w,h,d,ry,0,tint])}
 pane(x,y,z,w,h,ry,tint){this.P1.push([x,y,z,w,h,.03,ry,0,tint])}
 add(par,bid){const c=par.userData.cell,S=this.S,up=par.userData.y||0;rooms(this.G,this.P1);if(TER&&this===X){for(const M of[this.L,this.F])for(const k in M)M[k]=onG(M[k]);for(const M of[this.Y,this.A])for(const k in M)M[k]=lift(M[k]);this.G=lift(this.G);this.P1=lift(this.P1)}
  const put=(L,geo,m,gl)=>(up&&(L=L.map(a=>{a=a.slice();a[1]+=up;return a})),L.length)&&(c?bucket(c,geo,m,L,gl):inst(L,geo,m,par,gl));
  for(const k in this.L)put(this.L[k],BX,S[k]||C0[k]);for(const k in this.F)put(this.F[k],B5,S[k]||C0[k]);for(const k in this.Y)put(this.Y[k],DRUM,S[k]||C0[k]);for(const k in this.A)put(this.A[k],HALF,S[k]||C0[k]);put(this.G,BX,glassMat,1);put(this.P1,PL,glassMat,1);return this}}
// 夜の明かりは部屋ごとに決める。同じ壁の、つながったガラスを1つの窓とみなし、階と横7.5mごとに1部屋とする。
// 床から天井まであるガラス、何階分も続くガラス、出入口のガラスは、ひとつづきで点ける
const rooms=(G,P)=>{const A=[...G.map(a=>[a,1]),...P.map(a=>[a,0])].map(([a,door])=>{const c=Math.cos(a[6]),n=Math.sin(a[6]),u=a[0]*c-a[2]*n;return{a,door,r:Math.round(a[6]*50),o:a[0]*n+a[2]*c,u,y:a[1],u0:u-a[3]/2,u1:u+a[3]/2,y0:a[1]-a[4]/2,y1:a[1]+a[4]/2}});if(!A.length)return;
 const q=(...v)=>Math.abs(Math.sin(v.reduce((s,x,i)=>s+x*[12.9,78.2,37.7,51.3,94.7][i],1))*43758.5)%1,sd0=Math.round(A[0].a[0]),sd1=Math.round(A[0].a[2]),tone=q(sd0,sd1)<.25?1:2;
 A.sort((a,b)=>a.r-b.r||a.o-b.o);let pl=0;A.forEach((a,i)=>{const b=A[i-1];if(b&&(a.r!=b.r||a.o-b.o>.3))pl++;a.pl=pl});
 for(let i=0,j;i<A.length;i=j){for(j=i;j<A.length&&A[j].pl==A[i].pl;)j++;const L=A.slice(i,j).sort((a,b)=>a.u0-b.u0),F=L.map((_,k)=>k),f=k=>F[k]==k?k:F[k]=f(F[k]),W=Math.max(...L.map(a=>a.u1-a.u0)),C={};
  for(let m=0;m<L.length;m++)for(let k=m+1;k<L.length&&L[k].u0<L[m].u0+W+.3;k++)if(L[k].u0-L[m].u1<.3&&Math.max(L[k].y0-L[m].y1,L[m].y0-L[k].y1)<.3)F[f(k)]=f(m);
  L.forEach((a,k)=>(C[f(k)]=C[f(k)]||[]).push(a));
  for(const k in C){const c=C[k],u0=Math.min(...c.map(a=>a.u0)),u1=Math.max(...c.map(a=>a.u1)),y0=Math.min(...c.map(a=>a.y0)),y1=Math.max(...c.map(a=>a.y1)),big=y1-y0>4.6||c.some(a=>a.door),hall=big||y1-y0>2.5,fl=Math.round((y0+y1)/5),O=Math.round(c[0].o);
   c.forEach(a=>{const rm=hall?[fl,Math.round(u0)]:[fl,Math.floor((u1-u0>9?a.u:(u0+u1)/2)/7.5)],z=[a.r,O,...rm,sd0%97];a.a[9]=q(...z)<(big?.88:hall?.7:.45)?(q(...z.slice(1),3)<.15?3-tone:tone)+.05+.85*q(...z.slice(2),7,1):0})}}};
const NOS=new Set([C0.frame,C0.frameD,C0.line]);
function inst(L,geo,m,par,gl){const o3=new T.Object3D(),g=gl?geo.clone():geo,I=new T.InstancedMesh(g,m,L.length),lit=gl&&new Float32Array(L.length);L.forEach((a,i)=>{o3.position.set(a[0],a[1],a[2]);o3.scale.set(a[3],a[4],a[5]);o3.rotation.set(a[7]||0,a[6]||0,0,'YXZ');o3.updateMatrix();I.setMatrixAt(i,o3.matrix);if(gl){I.setColorAt(i,col(a[8]));lit[i]=a[9]||0}});if(gl)g.setAttribute('aLit',new T.InstancedBufferAttribute(lit,1));I.castShadow=!gl&&!NOS.has(m);I.receiveShadow=true;I.frustumCulled=false;I.matrixAutoUpdate=false;if(DET.has(m))I.det=1;par.add(I);return I}
// 同じ材質の形を1つにまとめる
const fuse=(L,m,par)=>{const P=[],N=[],U=m.map&&[],v=new T.Vector3();for(const o of L){o.updateMatrixWorld();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,q=new T.Matrix3().getNormalMatrix(o.matrixWorld);for(let i=0;i<p.count;i++){if(U)U.push(u?u.getX(i):0,u?u.getY(i):0);v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(q).normalize();N.push(v.x,v.y,v.z)}}const g=new T.BufferGeometry();if(U)g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return mesh(g,m,par)};
const mesh=(g,m,par,sh=true)=>{const o=new T.Mesh(g,m);o.castShadow=sh;o.receiveShadow=true;par.add(o);if(gnd&&(par===scene||par===X_))GQ.push(o);return o};
const slab=(poly,h,y,m,par,sh)=>{const g=new T.ExtrudeGeometry(new T.Shape(poly.map(p=>new T.Vector2(p[0],-p[1]))),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const o=mesh(g,m,par,sh);o.position.y=y;return o};
const edges=(poly,hole)=>{let A=0;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];A+=p[0]*q[1]-q[0]*p[1]});const s=hole?-Math.sign(A):Math.sign(A);return poly.map((p,i)=>{const q=poly[(i+1)%poly.length],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz),nx=s*dz/L,nz=-s*dx/L;return{p,L,ux:dx/L,uz:dz/L,nx,nz,ry:Math.atan2(nx,nz)}})};
const inside=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>y!=p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
const scene=new T.Scene();
// ---- 外装の種類 ----
const sk=(w,b,o={})=>({...SK.old,wall:mat(w,{p:'conc',amt:.35}),band:mat(b,{p:'conc',amt:.3}),plain:mat(w,{p:'conc',amt:.35}),spand:mat(0x9aa2a6,{p:'conc',amt:.3}),...o});
Object.assign(SK,{wht:sk(0xe2dfd6,0xe9e6de),gry:sk(0xb3b5b3,0xc9cac6),crm:sk(0xddd0b4,0xe6dcc6),new:sk(0xeeeeea,0xf4f4f0,{fr:'frameD',spand:mat(0x6f787d,{p:'conc',amt:.2})}),conc:sk(0xa8a49a,0xb4b0a6,{wall:mat(0xa8a49a,{p:'conc'}),spand:mat(0x8f8c84,{p:'conc'})}),dark:sk(0x596066,0x6b7277),
 ltile:sk(0xd6d2c7,0xe3e0d8,{wall:mat(0xd6d2c7,{p:'tileL'}),spand:mat(0xb7b4ab,{p:'conc',amt:.4})}),tan:sk(0xb99a74,0xd8cdb9,{wall:mat(0xb99a74,{p:'tileL'}),tile:mat(0xa88560,{p:'tileL'}),spand:mat(0x8a7357,{p:'conc',amt:.4})}),brick:sk(0x7a382f,0xddd5c8,{wall:mat(0x7a382f,{p:'tile'})})});
const tl=(w,b,sp,o={})=>sk(w,b,{wall:mat(w,{p:'tileL'}),plain:mat(w,{p:'tileL'}),tile:mat(b,{p:'tileL'}),spand:mat(sp,{p:'conc',amt:.35}),...o});
MD.skins&&MD.skins(KIT);
const RCM={},rcm=(c,p='roof')=>RCM[c+p]=RCM[c+p]||mat(c,p=='seam'?{p,roughness:.5,metalness:.25}:{p});
// ---- 建物の形: 外周と中庭。どちらも外向きの辺を返す ----
const pts=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push([a[i],a[i+1]]);return r};
const shp=R=>{const s=new T.Shape(R[0].map(p=>new T.Vector2(p[0],-p[1])));for(const h of R.slice(1))s.holes.push(new T.Path(h.map(p=>new T.Vector2(p[0],-p[1]))));return s};
const slabR=(R,h,y,m,par,sh)=>{const g=new T.ExtrudeGeometry(shp(R),{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const o=mesh(g,m,par,sh);o.position.y=y;return o};
const flatR=(L,m,y,par=scene)=>{const g=new T.ShapeGeometry(L.map(p=>shp(p.map(pts))));g.rotateX(-Math.PI/2);const o=mesh(g,m,par,false);o.position.y=y;return o};
const inR=(x,z,R)=>inside(x,z,R[0])&&!R.slice(1).some(h=>inside(x,z,h));
const all=[];J.b.forEach(b=>b.parts.forEach(q=>{q.R=q.p.map(pts);q.ri=pts(q.ri);const xs=q.R[0].map(p=>p[0]),zs=q.R[0].map(p=>p[1]);q.bb=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];if(q.t!='porch'&&q.t!='x')all.push(q)}));
const blocked=(x,z,id,y=0)=>all.some(a=>a.h+a.y>y+1+BY&&x>a.bb[0]&&x<a.bb[1]&&z>a.bb[2]&&z<a.bb[3]&&inR(x,z,a.R));
const at=(e,d,o)=>[e.p[0]+e.ux*d+e.nx*o,e.p[1]+e.uz*d+e.nz*o];
const TINT={old:['#2f3d41','#38494d','#2a363b','#6f8a80','#435a58','#8d9c90','#31434a'],r:['#26343b','#2d3e46','#22303a','#a9aba2','#33464e'],a:['#3c5a67','#466a79','#35525f','#507585'],b:['#3f6676','#4b7688','#375a69','#5b8798'],c:['#33454c','#3b5058','#8b8f87','#2c3c43']};
// 窓1か所: ガラスを割り、枠・方立・無目・水切りを付ける
function win(B,k,e,d0,d1,y0,y1,n,tr,o=.05,sill=1){const fr=B.S.fr,tn=TINT[k]||TINT.old,w=(d1-d0)/n,yt=tr?y1-(y1-y0)*tr:y1;for(let i=0;i<n;i++){const d=d0+w*(i+.5),p=at(e,d,o),t=tn[Math.floor(rnd()*tn.length)];B.pane(p[0],(y0+yt)/2,p[1],w,yt-y0,e.ry,t);if(tr)B.pane(p[0],(yt+y1)/2,p[1],w,y1-yt,e.ry,tn[Math.floor(rnd()*3)]);if(i)B.e(fr,e,d0+w*i-.035,d0+w*i+.035,y0,y1,o,o+.07)}
 B.e(fr,e,d0,d0+.07,y0,y1,o,o+.09);B.e(fr,e,d1-.07,d1,y0,y1,o,o+.09);B.e(fr,e,d0,d1,y1-.07,y1,o,o+.09);B.e(fr,e,d0,d1,y0,y0+.07,o,o+.09);if(tr)B.e(fr,e,d0,d1,yt-.035,yt+.035,o,o+.08);if(sill)B.e('metal',e,d0-.03,d1+.03,y0-.05,y0,o,o+.36)}
// 窓のある壁面: 柱と腰壁を前に出して、窓を奥まらせる
function fac(B,k,id,e,F,o){const n=Math.max(1,Math.round(e.L/o.bay)),bw=e.L/n,dep=o.dep||.3,pw=o.pw||.6,H=F*FH,sp=o.sp||'wall',YB=F0*FH;
 for(let f=F0;f<=F;f++){const y0=f>F0?((f-1)*FH+o.head):YB,y1=f<F?f*FH+o.sill:H;if(y1>y0)B.e(typeof sp=='function'?sp(f):sp,e,-dep,e.L+dep,y0,y1,0,dep)}
 for(let i=0;i<=n;i++){const d=i*bw,a=Math.max(-dep,d-pw/2),b=Math.min(e.L+dep,d+pw/2);B.e(o.pier||'wall',e,a,b,YB,H,0,dep+(o.colx||0))}
 for(let i=0;i<n;i++){const m=at(e,(i+.5)*bw,1.3);for(let f=F0;f<F;f++){const bl=blocked(m[0],m[1],id,f*FH),a=i*bw+pw/2,b=(i+1)*bw-pw/2,s=f*FH+o.sill,h=f*FH+o.head;if(bl||(o.skip&&o.skip(i,f,n))){B.e('wall',e,a,b,s,h,0,dep-.02);continue}win(B,k,e,a,b,s,h,o.panes,o.tr)}}return{n,bw}}
const fan=(B,x,y,z,ry)=>{B.box('ac',x,y,z,.82,.62,.32,ry);B.cyl('dark',x+Math.sin(ry)*.165,y,z+Math.cos(ry)*.165,.235,.02,Math.PI/2,ry);B.cyl('metal',x+Math.sin(ry)*.18,y,z+Math.cos(ry)*.18,.06,.02,Math.PI/2,ry)};
const rail=(B,k,a,b,y,h=1.1)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;[h,h*.55].forEach(t=>B.box(k,x,y+t,z,L,.05,.05,ry));const n=Math.max(1,Math.round(L/1.9));for(let i=0;i<=n;i++)B.box(k,lerp(a[0],b[0],i/n),y+h/2,lerp(a[1],b[1],i/n),.05,h,.05,ry)};
// 斜めの部材: 面eの上で (d0,y0) から (d1,y1) へ
const diag=(B,k,e,d0,y0,d1,y1,o,w,t)=>{const p=at(e,(d0+d1)/2,o);B.box(k,p[0],(y0+y1)/2,p[1],t,w,Math.hypot(d1-d0,y1-y0),Math.atan2(e.ux,e.uz),-Math.atan2(y1-y0,d1-d0))};
// 右手側(地図で見て)を外とする面
const ep=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;return{p:a,L,ux:dx/L,uz:dz/L,nx,nz,ry:Math.atan2(nx,nz)}};
// 玄関。建物ごとの違いは ENT に書く: st 段数 cd 奥行き ct 厚み ck ひさしの材質 sq 角柱の太さ ramp スロープの向き fr 枠 x 横へのずれ
const entrance=(B,k,id,e,d,w=5)=>{const o=(MD.ent||{})[id]||{},st=o.st||0,y=st*.16,fr=o.fr||B.S.fr,cd=o.cd==null?2.9:o.cd,ct=o.ct||.28,pk=o.pk||'step',cy=y+2.95;w=o.w||w;d=Math.min(e.L-w/2-.6,Math.max(w/2+.6,d+(o.x||0)));
 B.e('dark',e,d-w/2,d+w/2,y,y+2.9,.3,.36);const n=4;for(let i=0;i<n;i++){const p=at(e,d-w/2+.1+(i+.5)*(w-.2)/n,.42);B.glass(p[0],y+1.1,p[1],(w-.2)/n-.08,2.1,.04,e.ry,'#5d7276');B.glass(p[0],y+2.5,p[1],(w-.2)/n-.08,.55,.04,e.ry,'#43565c')}
 for(let i=0;i<=n;i++){const a=d-w/2+i*w/n;B.e(fr,e,a-.05,a+.05,y,y+2.85,.36,.5)}[.06,1,2.2,2.8].forEach(t=>B.e(fr,e,d-w/2,d+w/2,y+t-.04,y+t+.04,.38,.49));[-.12,.12].forEach(t=>B.e('metal',e,d+t-.02,d+t+.02,y+.8,y+1.4,.5,.56));
 B.e('white',e,d+w/4+.2,d+w/2-.2,y+1.2,y+2,.45,.47);B.e('dpan',e,d+w/4+.24,d+w/2-.24,y+1.62,y+1.96,.465,.48);
 if(cd){B.e(o.ck||'band',e,d-w/2-1,d+w/2+1,cy,cy+ct,.2,cd+.2);B.e('metal',e,d-w/2-1.03,d+w/2+1.03,cy+ct,cy+ct+.06,.2,cd+.25);B.e('soff',e,d-w/2-.8,d+w/2+.8,cy-.03,cy,.3,cd);[-1,1].forEach(s=>{const c=o.sq||.16,p=at(e,d+s*(w/2+.75-c/4),cd-.15-c/2);if(o.sq)B.box(o.ck=='silv'||o.ck=='band'||o.ck=='wall'?o.ck:o.ck=='brn'?'wall':'band',p[0],cy/2,p[1],c,cy,c,e.ry);else B.cyl('steel',p[0],cy/2,p[1],.08,cy)})}
 const D=Math.max(1.6,cd);B.e(pk,e,d-w/2-1.1,d+w/2+1.1,-FT,Math.max(.1,y),.3,D+.3);for(let i=1;i<st;i++)B.e(pk,e,d-w/2-1.1,d+w/2+1.1,-FT,y-i*.16,D+.3+(i-1)*.34,D+.3+i*.34);if(!st)B.e(pk,e,d-w/2-1.4,d+w/2+1.4,-FT,.05,.3,D+.7);
 {const p=at(e,d,D-.5);B.box('tact',p[0],Math.max(.1,y)+.012,p[1],.3,.02,1.6,e.ry)}
 if(st>2)[-1,1].forEach(s=>{const t=d+s*(w/2+1.02);if(o.ramp!=s){const a=at(e,t,.5),b=at(e,t,D+.25);rail(B,'metal',a,b,y,.95)}});
 if(o.ramp){const s=o.ramp,a=d+s*(w/2+1.1),L=Math.min(y/.085,s>0?e.L-a+3:a+3);if(L>3){const c=a+s*L/2,O=D-.75,p=at(e,c,O),ry=Math.atan2(s*e.ux,s*e.uz),rx=Math.atan2(y,L),l=Math.hypot(L,y);B.box(o.rk||pk,p[0],y/2-.14,p[1],1.5,.3,l,ry,rx);[-.8,.8].forEach(t=>{const q=at(e,c,O+t);B.box(o.rk||'step',q[0],y/2+.02,q[1],.14,.42,l,ry,rx);B.box('metal',q[0],y/2+.98,q[1],.05,.05,l,ry,rx);B.box('metal',q[0],y/2+.6,q[1],.04,.04,l,ry,rx);const m=Math.round(L/1.8);for(let i=0;i<=m;i++){const v=at(e,a+s*L*i/m,O+t);B.box('metal',v[0],y*(1-i/m)+.5,v[1],.045,.95,.045,e.ry)}})}}};
const roofKit=(B,poly,h,id,dense)=>{const xs=poly[0].map(p=>p[0]),zs=poly[0].map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),N=dense||Math.round((x1-x0)*(z1-z0)/110);let c=0;for(let t=0;t<N*6&&c<N;t++){const x=lerp(x0+3,x1-3,rnd()),z=lerp(z0+3,z1-3,rnd());if(![[-2,-1.6],[2,1.6],[-2,1.6],[2,-1.6]].every(a=>inR(x+a[0],z+a[1],poly)))continue;c++;const u=rnd();if(dense||u<.35){B.box('steel',x,h+.15,z,2.1,.2,1.1);B.box('ac',x,h+1.05,z,1.9,1.6,.95);[-.45,.45].forEach(d=>{B.cyl('dark',x+d,h+1.86,z,.34,.05);B.cyl('metal',x+d,h+1.89,z,.09,.04)});B.box('dark',x,h+.95,z+.48,1.6,1.1,.02)}else if(u<.65){B.cyl('metal',x,h+.55,z,.18,1.1);B.cyl('metal',x,h+1.15,z,.34,.16)}else{B.box('curb',x,h+.3,z,1.1,.6,1.1);B.box('metal',x,h+.65,z,1.2,.08,1.2)}}};
const aerial=(B,x,y,z,h)=>{B.cyl('steel',x,y+h/2,z,.045,h);[.72,.84,.95].forEach((t,i)=>B.box('steel',x,y+h*t,z,1.7-i*.4,.03,.03,i*.6))};
// 写真で窓の無い面。ここは無地にして、EX で手作りの部品を付ける
// ---- 棟の作りごとの組み立て ----
function part(id,q,g){if(has(id,'own')||q.t=='x')return;// 黒田講堂は EX.a1 で丸ごと作る
 const k=q.k,S=SK[k],B=new Bld(S),R=q.R,poly=R[0],F=q.f||1,H=q.h,t=q.t,bid=id;FH=H/F;const old=true,[x0,x1,z0,z1]=q.bb;
 const E=[...edges(poly),...R.slice(1).flatMap(h=>edges(h,true))];
 if(t=='pool'){{const o=slabR(R,H,0,S.band,g);o.bid=bid;PICK.push(o)}const c=[(x0+x1)/2,(z0+z1)/2],w=(x1-x0)*.7,d=(z1-z0)*.62,m=mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({color:col(0x3fa9c4),roughness:.08,metalness:.1,envMapIntensity:1}),g,false);m.rotation.x=-Math.PI/2;m.position.set(c[0],H+.03,c[1]);for(let i=1;i<7;i++)B.box('line',c[0],H+.05,c[1]-d/2+i*d/7,w-1.5,.02,.12);for(let i=0;i<7;i++)B.box('white',c[0]-w/2-.7,H+.3,c[1]-d/2+(i+.5)*d/7,.6,.6,.6);R[0].forEach((a,i)=>rail(B,'steel',a,R[0][(i+1)%R[0].length],H,1.6));B.add(g,bid);return}
 if(t=='porch'){const s=slabR(R,.7,H-.7,S.band,g);s.bid=bid;PICK.push(s);const c=[(x0+x1)/2,(z0+z1)/2];for(let z=z0+2;z<z1;z+=6)[x0+2.2,x1-2.2].forEach(x=>{if(inR(x,z,R))B.cyl('white',x,(H-.7-FT)/2,z,.32,H-.7+FT)});B.add(g,bid);return}
 const wm=S[t=='tower'?'plain':'wall'],vR=q.lo&&pts(q.void);if(q.lo)q.lo.forEach(p=>{const s=slabR(p.map(pts),q.vh,0,wm,g);s.bid=bid;PICK.push(s)});PICK.push(slabR(R,H-.02-(q.lo?q.vh:0),q.lo?q.vh:0,wm,g));PICK[PICK.length-1].bid=bid;
 slabR(R,.14,H-.02,q.gb?S.roof:rcm(q.rc),g).castShadow=false;
 // 玄関は、いちばん長くて前が開いている面に1つ
 let main=-1,bl=0;if(q===q.first&&q.ent!==0)E.forEach((e,i)=>{const m=[.3,.5,.7].every(u=>{const p=at(e,e.L*u,3);return!blocked(p[0],p[1],id)});const s=e.L*(RD(at(e,e.L/2,7))?1.5:1);if(m&&e.L>9&&s>bl){bl=s;main=i}});
 E.forEach((e,ei)=>{const mid=at(e,e.L/2,1.6),open=!blocked(mid[0],mid[1],id),redE=t=='tower'&&e.nx*q.red>.9,long=t=='tower'&&Math.abs(e.nz)>.9&&e.L>12;
  F0=0;if(vR){const m=at(e,e.L/2,-.5);F0=inside(m[0],m[1],vR)?1:0}
  if(MD.cus&&MD.cus[id]&&MD.cus[id](e,q,at)){B.e('wall',e,-.1,e.L+.1,0,H+(t=='spine'?.9:1),-.15,.1);B.e('metal',e,-.14,e.L+.14,H+(t=='spine'?.9:1),H+1.07,-.2,.16);return}
  if(e.L<1.9&&!['ring','drum','glass','atrium','canopy','lib','cafe','slit','hall2'].includes(t)){B.e(t=='tower'?'plain':t=='band'?'tile':'wall',e,-.2,e.L+.2,0,H+.9,-.1,.3);return}
  if(t=='tower'){
   if(long){const r=fac(B,k,id,e,F,{bay:7.2,sill:1.0,head:3.12,panes:6,tr:.28,pw:.75,dep:.28,colx:.12});
    for(let f=1;f<F;f++){const y=f*FH;B.e('band',e,0,e.L,y-.18,y,.28,1.42);B.e('band',e,-.02,e.L+.02,y-.34,y+.92,1.3,1.44);B.e('metal',e,-.02,e.L+.02,y+.92,y+.96,1.28,1.47);[0,e.L].forEach(d=>B.e('band',e,d-.07,d+.07,y-.18,y+.92,.28,1.42));
     for(let i=0;i<r.n*2;i++){if(rnd()<.36)continue;const d=(i+.28+rnd()*.4)*r.bw/2,p=at(e,d,.92);B.box('steel',p[0],y+.45,p[1],.7,.9,.3,e.ry);fan(B,p[0],y+1.2,p[1],e.ry)}}
    B.e('band',e,-.3,e.L+.3,H-.16,H+.1,0,1.62);B.e('band',e,-.32,e.L+.32,H-.22,H+.98,1.48,1.64);B.e('metal',e,-.34,e.L+.34,H+.98,H+1.03,1.44,1.68);
    for(let i=1;i<r.n;i+=2){const p=at(e,i*r.bw+.55,.42);B.cyl('pipe',p[0],H/2,p[1],.07,H)}}
   else if(redE){B.e('tile',e,-.28,e.L+.28,0,H+.95,0,.16);B.e('metal',e,-.3,e.L+.3,H+.95,H+1.01,-.2,.2);const dd=E.length>4?.64:(e.uz>0?.62:.38);for(let f=1;f<F;f++){const d=e.L*dd,y=f*FH;B.e('dark',e,d-1,d+1,y+1.05,y+2.5,.1,.17);win(B,k,e,d-.9,d+.9,y+1.12,y+2.42,2,0,.17,0);B.e('tile',e,d-1.12,d+1.12,y+2.5,y+2.62,.1,.34);if(e.L>10)[.2,.33].forEach(u=>{const v=e.L*(dd>.5?u:1-u);B.e('dark',e,v-.2,v+.2,y+1,y+2.4,.1,.175)})}}
   else{B.e('plain',e,-.28,e.L+.28,0,H+.95,0,.12);B.e('metal',e,-.3,e.L+.3,H+.95,H+1.01,-.2,.16);for(let f=1;f<F;f++)B.e('dark',e,-.28,e.L+.28,f*FH-.02,f*FH+.015,.1,.128);if(e.L>9&&open)for(let f=0;f<F;f++){const d=e.L*.42,c=e.uz>0?e.L-2.1:2.1;win(B,k,e,d-.55,d+.55,f*FH+1.1,f*FH+2.9,1,.3,.12);B.e('dark',e,c-1.5,c+1.5,f*FH+(f?1:.1),(f+1)*FH-.45,.08,.135);if(f){B.e('band',e,c-1.7,c+1.7,f*FH-.15,f*FH+1,.1,.75);B.e('metal',e,c-1.7,c+1.7,f*FH+1,f*FH+1.04,.6,.78)}}}}
  else if(t=='spine'&&q.ends&&e.L<20&&e.L>9){B.e('plain',e,-.3,e.L+.3,0,H+.9,0,.34);B.e('metal',e,-.34,e.L+.34,H+.9,H+.96,-.2,.4);if(open){const u=(t,w)=>[e.L*t-w/2,e.L*t+w/2],nw=(t,w,f)=>{const a=u(t,w);B.e('dark',e,a[0]-.12,a[1]+.12,f*FH+.95,f*FH+3.1,.3,.345);win(B,'b',e,a[0],a[1],f*FH+1,f*FH+2.7,Math.round(w/1.1),0,.35)};if(e.nx>0&&has(id,'slimEnd'))nw(.55,1.3,1);else if(e.nx>0){nw(.72,6,3);nw(.3,1.3,1)}else for(let f=0;f<F;f++)nw(.5,1.6,f)}}
  else if(t=='frame'){const r=fac(B,k,id,e,F,q.led?{bay:q.bay,sill:1.5,head:4.5,panes:2,tr:.3,pw:1.05,dep:.14,colx:.5,sp:'spand',pier:'band'}:{bay:q.bay||5.4,sill:1.05,head:Math.min(3.05,FH-.6),panes:q.bay?3:4,tr:.3,pw:q.bay?.95:.7,dep:.14,colx:q.colx||.42,sp:'spand',pier:'band'});for(let f=0;f<=F;f++)B.e('band',e,-.4,e.L+.4,Math.max(0,f*FH-.34),f?f*FH+(f<F?.16:1):.5,.1,.56);B.e('metal',e,-.42,e.L+.42,H+1,H+1.06,-.1,.62);if(q.led&&e.nz>.5)B.e('band',e,-.4,e.L+.4,FH-.3,FH+.02,.3,.64+q.led);if(open&&ei==main&&q.ent!==0){entrance(B,k,id,e,(Math.floor(r.n/2)+.5)*r.bw,4.4)}}
  else if(t=='punch'){const D=q.dp||.24,deep=!!q.dp,pw=deep?1.3:1.55,r=fac(B,k,id,e,F,{bay:3.7,sill:.95,head:Math.min(2.85,FH-.7),panes:2,tr:0,pw,dep:D,skip:(i,f,n)=>e.L<7&&n<2&&f==0});B.e('wall',e,-D,e.L+D,H,H+(q.crown?.35:1),-.2,D);
   if(q.crown){B.e('dark',e,-D+.1,e.L+D-.1,H+.35,H+.6,-.2,D-.12);B.e('wall',e,-D,e.L+D,H+.6,H+2.3,-.25,D);B.e('metal',e,-D-.04,e.L+D+.04,H+2.3,H+2.37,-.3,D+.06)}else B.e('metal',e,-D-.04,e.L+D+.04,H+1,H+1.07,-.24,D+.08);B.e('spand',e,-D-.03,e.L+D+.03,0,.5,D-.04,D+.06);
   for(let f=1;f<=F;f++)B.e('spand',e,-D,e.L+D,f*FH-.03,f*FH+.01,D-.02,D+.008);
   if(!deep)for(let i=0;i<r.n;i++)for(let f=0;f<F;f++){const m=at(e,(i+.5)*r.bw,1.3);if(blocked(m[0],m[1],id,f*FH))continue;const w=(r.bw-1.55)/2;B.e('band',e,(i+.5)*r.bw-w-.1,(i+.5)*r.bw+w+.1,f*FH+.83,f*FH+.95,.2,.36)}
   if(open&&ei==main)entrance(B,k,id,e,(Math.floor(r.n/2)+.5)*r.bw,4.4)}
  // 人文学部: 広い窓の列。いちばん上の階は、上が弓なりの壁
  else if(t=='arch'){const D=.16,r=fac(B,'old',id,e,F,{bay:q.bay,sill:1.0,head:FH-.85,panes:q.bay>7?6:5,tr:0,pw:.8,dep:D,colx:.24});for(let f=1;f<=F;f++)B.e('dark',e,-D,e.L+D,f*FH-.52,f*FH-.5,D-.02,D+.008);
   B.e('wall',e,-.4,e.L+.4,H-.05,H+1,-.2,.4);B.e('metal',e,-.44,e.L+.44,H+1,H+1.07,-.24,.44);
   for(let i=0;i<r.n;i++){const m=at(e,(i+.5)*r.bw,1.3);if(blocked(m[0],m[1],id,H-3))continue;const w=r.bw-.8,yb=H-FH+1.75,yc=H-.42,s=new T.Shape([[-w/2,yb],[-w/2,H-.05],[w/2,H-.05],[w/2,yb]].map(p=>new T.Vector2(...p)));for(let j=1;j<12;j++){const u=1-j/6;s.lineTo(u*w/2,yb+(yc-yb)*Math.sqrt(1-u*u*.96)*.98)}
    const G=new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false}),o=mesh(G,S.wall,g),p=at(e,(i+.5)*r.bw,.17);o.position.set(p[0],0,p[1]);o.rotation.y=e.ry;B.e('gld',e,i*r.bw+.42,(i+1)*r.bw-.42,H-FH+FH-.87,H-.1,D-.02,D+.004)}}
  // 災害対策プラザ: 上下2段の横長の窓と、広く張り出した屋根
  else if(t=='plaza'){const n=Math.max(1,Math.round(e.L/7.4)),w=e.L/n;if(!F0)for(let i=0;i<n;i++){const m=at(e,(i+.5)*w,1.2);if(e.L>20&&(i==0||i==n-1)&&has(id,'noWin')&&MD.noWin(id,at(e,(i+.5)*w,0)))continue;if(e.L>20){win(B,'b',e,i*w+.35,(i+1)*w-.35,2.75,4.5,5,0,.05);win(B,'b',e,i*w+.35,(i+1)*w-.35,.95,2.1,5,0,.05)}else if(e.nz<0)win(B,'b',e,w*.2,w*.8,1,2.6,3,0,.05)}for(let i=0;i<=n;i++)if(!F0&&e.L>20)B.e('band',e,Math.max(0,i*w-.2),Math.min(e.L,i*w+.2),0,H-.4,0,.3);B.e('spand',e,0,e.L,0,F0?0:.5,0,.08);B.e('band',e,-1.1,e.L+1.1,H-.45,H+.25,-.3,1.1);B.e('metal',e,-1.14,e.L+1.14,H+.25,H+.32,-.3,1.15)}
  // 経済学部講義棟: 外付けの補強材がV字に並ぶ
  else if(t=='brace'){const r=fac(B,k,id,e,F,{bay:5.6,sill:1.05,head:3.05,panes:4,tr:.3,pw:.9,dep:.2,skip:(i,f)=>e.nz>.7});B.e('wall',e,-.9,e.L+.9,H-.1,H+.75,-.3,.95);B.e('metal',e,-.94,e.L+.94,H+.75,H+.82,-.3,1);
   if(e.nx>.7&&e.L>20){for(let f=0;f<=3;f++)B.e('band',e,0,e.L,f?f*FH-.28:0,f?f*FH+.28:.3,.5,1.05);for(let i=0;i<=r.n;i++)B.e('band',e,Math.max(0,i*r.bw-.3),Math.min(e.L,i*r.bw+.3),0,3*FH+.28,.2,1.05);for(let i=0;i<r.n;i++)for(let f=0;f<3;f++){const a=i*r.bw+.35,c=(i+.5)*r.bw,y0=f*FH+.3,y1=(f+1)*FH-.28;diag(B,'band',e,a,y1,c-.2,y0,.78,.42,.4);diag(B,'band',e,c+.2,y0,(i+1)*r.bw-.35,y1,.78,.42,.4)}}
   if(e.nz>.7&&e.L>8){for(let f=0;f<F;f++){const c=e.ux>0?2:e.L-2;B.e('dark',e,c-1.5,c+1.5,f*FH+(f?1:.1),(f+1)*FH-.5,.1,.23);if(f)B.e('band',e,c-1.7,c+1.7,f*FH-.1,f*FH+1,.2,1)}for(let i=0;i<4;i++)B.e('metal',e,4.4+i*1.8,4.55+i*1.8,H-1.2,H-1.05,.2,.4)}
   if(open&&ei==main)entrance(B,k,id,e,r.bw*.5,3.6)}
  // 工学部の食堂: れんが色のタイル、横長の窓、黒く厚い軒
  else if(t=='din'){const n=Math.max(1,Math.round(e.L/3.4)),w=e.L/n,hi=F>1;for(let i=0;i<n;i++){const m=at(e,(i+.5)*w,1.3);if(!blocked(m[0],m[1],id,1))win(B,'c',e,i*w+.12,(i+1)*w-.12,2.15,3,2,0,.04,0);if(hi&&!blocked(m[0],m[1],id,5.6))win(B,'cur',e,i*w+.08,(i+1)*w-.08,5.35,H-.35,2,0,.04,0)}if(open)B.e('band',e,0,e.L,3,3.06,0,.1);const o=hi?1.5:1.1;B.e('soff',e,-o,e.L+o,H-.35,H-.25,-.3,o);B.e('eavD',e,-o,e.L+o,H-.25,H+.3,-.3,o);B.e('eavD',e,-o+.18,e.L+o-.18,H+.3,H+.5,-.3,o-.18)}
  else if(t=='balc'){if(e.L<=20){B.e('wall',e,-.2,e.L+.2,0,H+.1,0,.2);if(open&&e.L>5)for(let f=0;f<F;f++){B.e('dark',e,e.L*.78-.5,e.L*.78+.5,f*FH+1.1,f*FH+2.3,.18,.215);if(e.nx>.5)B.e('dark',e,e.L*.3-.35,e.L*.3+.35,f*FH+1.1,f*FH+2.3,.18,.215)}}
   else if(e.nz>.5){const r=fac(B,'cur',id,e,F,{bay:3.6,sill:.85,head:2.55,panes:4,tr:0,pw:.75,dep:.3,colx:.12});for(let f=1;f<F;f++){B.e('band',e,-.2,e.L+.2,f*FH-.2,f*FH,.2,1.6);B.e('band',e,-.25,e.L+.25,f*FH-.24,f*FH+.82,1.5,1.66);[.98,1.1].forEach(t=>B.e('steel',e,-.2,e.L+.2,f*FH+t,f*FH+t+.035,1.56,1.6))}for(let i=0;i<=r.n;i+=2){const p=at(e,Math.min(e.L-.2,Math.max(.3,i*r.bw+.55)),.5);B.cyl('pipe',p[0],H/2,p[1],.06,H)}}
   else{const r=fac(B,'old',id,e,F,{bay:3.6,sill:1,head:2.6,panes:4,tr:0,pw:.9,dep:.18,skip:(i,f)=>i%4==3});for(let i=3;i<r.n;i+=4)for(let f=0;f<F;f++)[.35,.65].forEach(u=>B.e('dark',e,(i+u)*r.bw-.22,(i+u)*r.bw+.22,f*FH+1.2,f*FH+2.4,.15,.2))}
   const o=e.nz>.5?2:.7;B.e('band',e,-.9,e.L+.9,H-.12,H+.75,-.3,o);B.e('metal',e,-.94,e.L+.94,H+.75,H+.82,-.3,o+.05)}
  else if(t=='fins'){const r=fac(B,k,id,e,F,{bay:2.9,sill:.75,head:FH-.55,panes:1,tr:.26,pw:.62,dep:.16,colx:.5});for(let f=1;f<F;f++)B.e('band',e,-.3,e.L+.3,f*FH-.5,f*FH+.55,.14,.34);if(F>5)B.e('wall',e,-.8,e.L+.8,FH*2-.5,FH*2+.1,0,.95);B.e('wall',e,-.7,e.L+.7,H-.2,H+1.1,-.2,.8);B.e('metal',e,-.74,e.L+.74,H+1.1,H+1.17,-.24,.86);if(open&&ei==main)entrance(B,k,id,e,(Math.floor(r.n/2)+.5)*r.bw,5)}
  else if(t=='blank'){const n=Math.max(1,Math.round(e.L/8));B.e('wall',e,-.1,e.L+.1,0,H+.8,0,.1);for(let i=0;i<=n;i++)B.e('band',e,Math.max(-.45,i*e.L/n-.45),Math.min(e.L+.45,i*e.L/n+.45),0,H+.8,.1,.5);B.e('band',e,-.45,e.L+.45,H-.5,H+.85,.05,.52);B.e('metal',e,-.5,e.L+.5,H+.85,H+.92,-.2,.58)}
  else if(t=='atrium'||t=='canopy'){const r=fac(B,'a',id,e,F,{bay:2.4,sill:.12,head:FH-.3,panes:1,tr:.3,pw:.12,dep:.12,sp:'metal',pier:'metal'});if(t=='atrium'){B.e('band',e,-1.6,e.L+1.6,H+.5,H+.9,-1.6,2.2);for(let i=0;i<=r.n;i+=3){const p=at(e,Math.min(e.L-.2,Math.max(.2,i*r.bw)),1.8);if(!blocked(p[0],p[1],id))B.cyl('white',p[0],H/2+.25,p[1],.13,H+.5)}}if(open&&ei==main)entrance(B,k,id,e,(Math.floor(r.n/2)+.5)*r.bw,3.4)}
  else if(t=='spine'){const r=fac(B,k,id,e,F,{bay:4.7,sill:1.0,head:2.92,panes:4,tr:.3,pw:.62,dep:.34,colx:.16,skip:(i,f,n)=>0});
   for(let f=F0;f<F;f++)B.e('dark',e,0,e.L,f*FH+.42,f*FH+.445,.32,.347);
   for(let i=0;i<r.n;i++){const m=at(e,(i+.5)*r.bw,1.3);if(blocked(m[0],m[1],id))continue;for(let f=F0;f<F;f++)[.26,.36,.64,.74].forEach(u=>{const p=at(e,(i+u)*r.bw,.42);B.box('band',p[0],f*FH+.66,p[1],.17,.2,.18,e.ry);B.box('dark',p[0],f*FH+.575,p[1],.13,.03,.14,e.ry)})}
   for(let i=0;i<=r.n;i+=2){const p=at(e,Math.min(e.L-.1,Math.max(.1,i*r.bw+.42)),.52),m=at(e,Math.min(e.L-.1,Math.max(.1,i*r.bw)),1.6);if(!blocked(m[0],m[1],id))B.cyl('pipe',p[0],(H+F0*FH)/2-.2,p[1],.06,H-F0*FH-.4)}
   B.e('band',e,-1,e.L+1,H-.42,H-.2,0,1.05);B.e('band',e,-1.02,e.L+1.02,H-.5,H+.92,.9,1.06);B.e('metal',e,-1.04,e.L+1.04,H+.92,H+.97,.86,1.1);B.e('dark',e,-1,e.L+1,H-.12,H-.08,1.05,1.075);
   if(open&&e.L>13&&ei==main&&!has(id,'noEnt'))entrance(B,k,id,e,(Math.floor(r.n/2)+.5)*r.bw,3.9);if(has(id,'shutter')&&open&&e.L>14)B.e('steel',e,e.L*.3,e.L*.3+3.4,0,3.4,.3,.55)}
  else if(t=='band'){const r=fac(B,k,id,e,F,{bay:4.3,sill:1.05,head:2.95,panes:4,tr:.3,pw:.4,dep:.3,colx:.1,pier:'tile',sp:f=>f==0?'wall':'tile'});B.e('tile',e,-.8,e.L+.8,H-.35,H+.95,.7,.86);B.e('band',e,-.8,e.L+.8,H-.38,H-.2,0,.8);B.e('metal',e,-.82,e.L+.82,H+.95,H+1,.66,.9);B.e('tile',e,-.5,e.L+.5,FH-.35,FH+.85,.3,.55);if(open&&ei==main)entrance(B,k,id,e,(Math.floor(r.n/2)+.5)*r.bw,4)}
  else if(t=='modern'){const r=fac(B,k,id,e,F,{bay:4.4,sill:1.0,head:2.85,panes:4,tr:.26,pw:.42,dep:.24,sp:'wall'});for(let f=0;f<=F;f++)B.e('spand',e,-.26,e.L+.26,Math.max(0,f*FH-.12),Math.min(H,f*FH+.42),.24,.3);B.e('band',e,-.28,e.L+.28,H,H+1.05,-.2,.28);B.e('metal',e,-.32,e.L+.32,H+1.05,H+1.11,-.24,.34);for(let i=2;i<r.n;i+=4){const p=at(e,i*r.bw,.32);B.cyl('pipe',p[0],H/2,p[1],.055,H)}if(open&&ei==main&&q.ent!==0)entrance(B,k,id,e,(Math.floor(r.n/2)+.5)*r.bw,4.4)}
  else if(t=='hall'){B.e('tile',e,-.2,e.L+.2,0,H+.7,0,.2);B.e('metal',e,-.24,e.L+.24,H+.7,H+.76,-.2,.26);for(let d=4.2;d<e.L-1;d+=4.4)B.e('tile',e,d-.22,d+.22,0,H+.68,.2,.38);if(open&&e.L>12){B.e('white',e,e.L*.28,e.L*.28+1.1,.05,2.3,.2,.27);B.e('ac',e,e.L*.62,e.L*.62+2.6,.05,2.8,.2,.28);[[.45,1.5],[.8,1.1]].forEach(a=>{const p=at(e,e.L*a[0],1.1);B.box('ac',p[0],.85,p[1],a[1],1.5,.8,e.ry);B.box('dark',p[0]+e.nx*.41,.85,p[1]+e.nz*.41,a[1]*.8,1.1,.02,e.ry)})}}
  else if(t=='gym'){const s=H*.6,h=H*.86,r=fac(B,k,id,e,1,{bay:5.2,sill:s,head:h,panes:4,tr:0,pw:.9,dep:.3,colx:.18,sp:f=>f?'wall':'wall'});B.e('spand',e,-.32,e.L+.32,0,.7,.28,.36);B.e('band',e,-.35,e.L+.35,H-.3,H+.05,.2,.55);B.e('metal',e,-.5,e.L+.5,H+.02,H+.2,.45,.7);if(open)for(let i=0;i<r.n;i+=2)win(B,k,e,i*r.bw+1.2,(i+1)*r.bw-1.2,.9,1.7,3,0,.32);if(open&&ei==main)entrance(B,k,id,e,(Math.floor(r.n/2)+.5)*r.bw,4.4)}
  else if(t=='glass'){const r=fac(B,k,id,e,F,{bay:2.5,sill:.16,head:FH-.5,panes:1,tr:.24,pw:.16,dep:.16,sp:'band',pier:'metal'});B.e('band',e,-1,e.L+1,H-.12,H+.25,-.2,1.15);B.e('metal',e,-1.02,e.L+1.02,H+.25,H+.31,-.2,1.2);for(let i=0;i<=r.n;i+=2){const p=at(e,Math.min(e.L-.1,Math.max(.1,i*r.bw)),.98);if(!blocked(p[0],p[1],id))B.cyl('steel',p[0],H/2,p[1],.09,H-.1)}if(open&&ei==main)entrance(B,k,id,e,(Math.floor(r.n/2)+.5)*r.bw,3.4)}
  else if(t=='eave'){B.e('spand',e,-.1,e.L+.1,0,.6,0,.08);if(e.nz<.5&&open){const n=Math.round(e.L/5);for(let i=0;i<n;i++)win(B,k,e,(i+.5)*e.L/n-1.1,(i+.5)*e.L/n+1.1,FH+1.1,FH+2.5,2,0,.03)}else if(open)B.e('steel',e,e.L*.62,e.L*.62+3.4,0,2.7,0,.07);B.e('band',e,-1.5,e.L+1.5,H-.35,H+.75,-.3,1.5);B.e('metal',e,-1.55,e.L+1.55,H+.75,H+.81,-.3,1.56)}
  else if(t=='hall2'){fac(B,'a',id,e,F,{bay:1.95,sill:.14,head:FH-.12,panes:1,tr:.34,pw:.1,dep:.1,sp:'metal',pier:'metal'});B.e('band',e,-.3,e.L+.3,H-.25,H+.75,-.2,.3)}
  else if(t=='ribbon'){const n=Math.max(1,Math.round(e.L/3.7)),bw=e.L/n;for(let i=0;i<n;i++){const m=at(e,(i+.5)*bw,1.3);if(blocked(m[0],m[1],id,1))continue;if(!(e.nz>.5&&i<3))win(B,'c',e,(i+.5)*bw-.95,(i+.5)*bw+.95,1.1,2.5,2,0,.03);win(B,'a',e,i*bw+.02,(i+1)*bw-.02,FH+.75,H-.55,3,.36,.05)}B.e('band',e,-.1,e.L+.1,FH+.45,FH+.72,0,.16);B.e('band',e,-.3,e.L+.3,H-.5,H+.6,-.2,.3)}
  else if(t=='slit'){if(open&&e.L>8)win(B,'c',e,e.L*(e.nx>.5?.2:.3),e.L*(e.nx>.5?.85:.92),FH+1.55,FH+2.95,Math.round(e.L*.6/1.3),.4,.04);B.e('band',e,-.1,e.L+.1,H-.1,H+.5,-.2,.1)}
  else if(t=='cafe'){const n=Math.max(1,Math.round(e.L/1.75)),w=e.L/n;if(e.nz>.5||e.nx>.5)for(let i=0;i<n;i++){const m=at(e,(i+.5)*w,.8);if(blocked(m[0],m[1],id,1))continue;win(B,'c',e,i*w,(i+1)*w,.95,3.65,1,.24,.02,0)}else if(e.nx<-.5)for(let i=0;i<4;i++)win(B,'c',e,2+i*3,2.55+i*3,1.2,3.3,1,0,.02);B.e('band',e,-.12,e.L+.12,3.65,5.75,-.2,.12);B.e('metal',e,-.15,e.L+.15,5.75,5.81,-.24,.16)}
  else if(t=='lib'){if(e.nx>.9||e.L<4)return;const n=Math.max(1,Math.round(e.L/5.4)),w=e.L/n;for(let i=0;i<n;i++){const m=at(e,(i+.5)*w,1.6);if(blocked(m[0],m[1],id,1))continue;libU(B,e,i*w,(i+1)*w,9.4,12.2,5.7,1.35);win(B,'c',e,i*w+1.5,(i+1)*w-1.5,6.3,8.9,2,.3,.05);win(B,'c',e,i*w+1.5,(i+1)*w-1.5,2,4.4,2,.3,.05)}}
  else if(t=='libt'){const n=Math.max(1,Math.round(e.L/5.4)),w=e.L/n;for(let i=0;i<n;i++){const m=at(e,(i+.5)*w,1.6),wd=e.L<14||i<n*.34||i>=n*.66,c=(i+.5)*w;if(!blocked(m[0],m[1],id,H-4))libU(B,e,i*w,(i+1)*w,H-1.9,H+1.1,H-6.4,1.15);for(let f=0;f<F;f++){if(blocked(m[0],m[1],id,f*FH))continue;const y=f*FH+1.1;if(wd)win(B,'c',e,c-1.9,c+1.9,y,y+1.45,3,0,.05);else[-1.3,1.3].forEach(s=>win(B,'c',e,c+s-.3,c+s+.3,y,y+1.45,1,0,.05))}}}
  else if(t=='low'){const hh=Math.min(H-.9,2.9),s=Math.min(1.1,hh-1);fac(B,k,id,e,F,{bay:5.6,sill:s,head:hh,panes:4,tr:.28,pw:2,dep:.2,sp:'wall',skip:(i,f)=>(i*5+ei*3+f)%4==1});B.e('band',e,-.3,e.L+.3,H-.05,H+.6,-.2,.4);B.e('metal',e,-.34,e.L+.34,H+.6,H+.65,-.24,.44);if(open&&e.L>15&&!has(id,'noShutter')){B.e('steel',e,e.L*.5-2,e.L*.5+2,0,3,.18,.26);for(let y=.2;y<3;y+=.2)B.e('dark',e,e.L*.5-1.95,e.L*.5+1.95,y,y+.015,.25,.268)}}});
 // 階段塔(工学部の大きい研究棟と大学院棟)
 if(q.red||q.gt){const rt=q.red>0,xa=q.gt?x0+.3:rt?x1-8.6:x0-.18,xb=q.gt?x0+9:rt?x1+.18:x0+8.6,nz=q.gt?z1-9:Math.min(...poly.filter(p=>rt?p[0]>x1-6:p[0]<x0+6).map(p=>p[1]))-1.5,zb=q.gt?z1+.6:nz+7.4,ph=q.gt?6:4.6,SH=H+ph,pp=[[xa,nz],[xb,nz],[xb,zb],[xa,zb]],m=q.gt?'gray':'tile';
  const s=slab(pp,SH,0,S[m],g);s.bid=bid;PICK.push(s);slab([[xa+.3,nz+.3],[xb-.3,nz+.3],[xb-.3,zb-.3],[xa+.3,zb-.3]],.1,SH,S.roof,g);
  edges(pp).forEach(e=>{B.e(m,e,0,e.L,SH,SH+.6,-.3,0);B.e('metal',e,-.04,e.L+.04,SH+.6,SH+.66,-.34,.04);if(q.gt?e.nz>.9||e.nx<-.9:e.nz<-.9)for(let f=1;f<=F;f++)win(B,k,e,e.L*.5-.55,e.L*.5+.55,f*FH+.9,f*FH+2.3,1,0,.03)});
  const c=[(xa+xb)/2,(nz+zb)/2];B.box('ac',c[0]-.8,SH+.9,c[1],2.4,1.5,1.6);B.cyl('dark',c[0]-1.3,SH+1.68,c[1],.45,.06);B.cyl('dark',c[0]-.3,SH+1.68,c[1],.45,.06);B.cyl('metal',c[0]+1.9,SH+.8,c[1]+.7,.55,1.4);aerial(B,c[0]+1.6,SH,c[1]-1,7)}
 if(q.gb){// 切妻の大屋根
  let r=pts(q.rr);if(Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1])<Math.hypot(r[2][0]-r[1][0],r[2][1]-r[1][1]))r=[r[1],r[2],r[3],r[0]];
  const c=[(r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2],L=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1])+1.4,w=Math.hypot(r[2][0]-r[1][0],r[2][1]-r[1][1])+1.6,ry=Math.atan2(-(r[1][1]-r[0][1]),r[1][0]-r[0][0]),rise=w*(q.rk||.13);
  const sh=new T.Shape([[-w/2,0],[w/2,0],[w/2,.25],[0,rise+.25],[-w/2,.25]].map(p=>new T.Vector2(...p))),ge=new T.ExtrudeGeometry(sh,{depth:L,bevelEnabled:false});ge.translate(0,0,-L/2);const m=mesh(ge,rcm(q.gb,'seam'),g);m.position.set(c[0],H+.1,c[1]);m.rotation.y=ry+Math.PI/2;m.bid=bid;PICK.push(m);
  const ux=Math.cos(ry),uz=-Math.sin(ry);for(let i=-1;i<=1;i++)B.cyl('metal',c[0]+ux*i*L*.28,H+rise+.6,c[1]+uz*i*L*.28,.45,.8);
  B.add(g,bid);return}
 if(t=='tower'||has(id,'roofRail'))q.ri.forEach((a,i,A)=>rail(B,'steel',a,A[(i+1)%A.length],H+.1));
 if(t=='tower'){const cx=x0+(x1-x0)*(q.red>0?.4:.6),cz=(z0+z1)/2;B.box('band',cx,H+.9,cz,3.4,1.8,5.4);B.box('dark',cx,H+1.82,cz,2.5,.04,4.4)}
 const area=(x1-x0)*(z1-z0);
 if(!['drum','ring','atrium','canopy','lib','slit','cafe','hall2','ribbon'].includes(t)&&!has(id,'noKit')&&t!='din')roofKit(B,R,H+.1,id,t=='modern'||t=='punch'?Math.min(14,Math.round(area/75)):0);
 if(t=='canopy'){let c=pts(q.p[0]),r=J.b.find(b=>b.id==id).parts.indexOf(q);const xa=x0-1.5,xb=x1+1.5,za=z0-1,zb=z1+3.2,w=xb-xa,d=zb-za,y=H+1.9;const m=mesh(new T.BoxGeometry(w,.34,d),S.band,g);m.position.set((xa+xb)/2,y,(za+zb)/2);m.rotation.x=.075;const m2=mesh(new T.BoxGeometry(w+.1,.08,d+.1),C0.white,g);m2.position.set((xa+xb)/2,y+.2,(za+zb)/2);m2.rotation.x=.075;const n=Math.round(w/5);for(let i=0;i<=n;i++)[za+1,zb-.8].forEach(z=>{const h=y-.15-(z-(za+zb)/2)*.075;B.cyl('white',xa+.8+(w-1.6)*i/n,h/2,z,.1,h)})}
 B.add(g,bid)}
const RDP=J.lay.road.concat(J.lay.foot).map(p=>p.map(pts)),RD=p=>RDP.some(R=>inR(p[0],p[1],R));
function grp(id,g){reg(g,new T.Box3().setFromObject(g).getBoundingSphere(new T.Sphere()))}
const gcyl=new T.MeshStandardMaterial({color:col(0x41707c),roughness:.07,metalness:.45,envMapIntensity:1.5});C0.gld=mat(0x33474f,{roughness:.12,metalness:.35,env:1.3});C0.tact=mat(0xc9a53c,{p:'conc',amt:.3});C0.stone=mat(0x9b9d99,{p:'stone'});
const tube=(g,B,id,x,z,r,h,F,cap,fk='frame')=>{const c=mesh(new T.CylinderGeometry(r,r,h,40).translate(0,h/2,0),gcyl,g);c.position.set(x,0,z);c.bid=id;PICK.push(c);const n=Math.round(r*4.4);for(let i=0;i<n;i++){const a=i/n*6.2832;B.box(fk,x+Math.sin(a)*r,h/2,z+Math.cos(a)*r,.09,h,.12,a)}for(let f=1;f<=F;f++){const y=f*h/F;[y-.32,y-1.5].forEach((q,i)=>{const m=mesh(new T.CylinderGeometry(r+.06,r+.06,i?.09:fk=='frame'?.34:.12,40),C0[fk],g);m.position.set(x,q,z)})}const t=mesh(new T.CylinderGeometry(r+.25,r+.25,.9,40),B.S.band,g);t.position.set(x,h+.3,z);if(cap){const m=mesh(new T.CylinderGeometry(cap,cap,.35,44),B.S.band,g);m.position.set(x,3.6,z);for(let i=0;i<10;i++){const a=i/10*6.2832;B.cyl('white',x+Math.sin(a)*(cap-.5),1.75,z+Math.cos(a)*(cap-.5),.12,3.5)}}};
// 図書館の外壁: 上から下がる「コ」の字の張り出し
const libU=(B,e,a,b,y0,y1,yl,o,k='tile')=>{B.e(k,e,a+.2,b-.2,y0,y1,-.3,o);B.e('metal',e,a+.18,b-.18,y1,y1+.05,-.3,o+.03);B.e(k,e,a+.2,a+.5,yl,y0,0,o);B.e(k,e,b-.5,b-.2,yl,y0,0,o)};
// 大きなひさし: 上が広く下がすぼまる板。ins は辺ごとの、下面の引っこみ
const tray=(g,id,P,ins,yT,yB,m)=>{const E=edges(P),n=P.length,Q=P.map((p,i)=>{const a=E[(i+n-1)%n],b=E[i],A=[p[0]-a.nx*ins[(i+n-1)%n],p[1]-a.nz*ins[(i+n-1)%n]],C=[p[0]-b.nx*ins[i],p[1]-b.nz*ins[i]],d=a.ux*b.uz-a.uz*b.ux,t=((C[0]-A[0])*b.uz-(C[1]-A[1])*b.ux)/d;return[A[0]+a.ux*t,A[1]+a.uz*t]}),v=[],yl=yT-.22,tri=(...t)=>v.push(...t.flat()),qd=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)},w=(p,y)=>[p[0],y,p[1]];
 for(let i=0;i<n;i++){const j=(i+1)%n;qd(w(P[i],yl),w(P[j],yl),w(P[j],yT),w(P[i],yT));qd(w(Q[i],yB),w(Q[j],yB),w(P[j],yl),w(P[i],yl))}
 const V2=a=>a.map(p=>new T.Vector2(p[0],p[1]));T.ShapeUtils.triangulateShape(V2(P),[]).forEach(t=>{tri(...t.map(i=>w(P[i],yT)));tri(...t.map(i=>w(Q[i],yB)))});
 // 向きをそろえる
 const c=new T.Vector3(),cx=(Math.min(...P.map(p=>p[0]))+Math.max(...P.map(p=>p[0])))/2;for(let i=0;i<v.length;i+=9){const a=new T.Vector3(...v.slice(i,i+3)),b=new T.Vector3(...v.slice(i+3,i+6)),d=new T.Vector3(...v.slice(i+6,i+9)),N=b.clone().sub(a).cross(d.clone().sub(a));const k=i/9;let want;if(k<n*4){const e=E[Math.floor(k/4)];want=N.x*e.nx+N.z*e.nz>0}else want=(k-n*4)%2?N.y<0:N.y>0;if(!want)for(let j=0;j<3;j++){const t=v[i+3+j];v[i+3+j]=v[i+6+j];v[i+6+j]=t}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(v,3));G.computeVertexNormals();const o=mesh(G,m,g);o.bid=id;PICK.push(o);return o};
const fe=(x,z,L,d)=>d=='s'?{p:[x,z],L,ux:1,uz:0,nx:0,nz:1,ry:0}:{p:[x,z],L,ux:0,uz:1,nx:1,nz:0,ry:Math.PI/2};// 南向き・東向きの面
TINT.ent=['#4a5f66','#536970','#43575e'];TINT.cur=['#b4bfc3','#a3b0b5','#c3cbcd','#96a5ab'];
TINT.slit=['#1d2529','#242d31','#1a2125'];Object.assign(C0,{colS:mat(0xc6c5c0,{p:'conc',amt:.3}),louv:mat(0xa3a28f,{roughness:.55,metalness:.15}),whl:mat(0xe4e7e8,{p:'siding'}),wtile:mat(0xd9d5c8,{p:'tileL'}),gran:mat(0xaaa091,{p:'conc'}),red2:mat(0x9a6a56,{p:'paver'}),soff:mat(0xd9dcdc,{p:'conc',amt:.12}),pan:mat(0xb9bcbc,{p:'conc',amt:.3}),creamP:mat(0xd8c6a4,{p:'conc',amt:.2}),scr:mat(0x3d4a45,{p:'siding'}),dpan:mat(0x4c5256,{p:'tileL'}),silv:mat(0xb4b9bb,{roughness:.45,metalness:.45}),bronze:mat(0x5a4a3c,{roughness:.5,metalness:.4}),brn:mat(0x493b35,{p:'siding'}),tanS:mat(0xb98f62,{p:'tileL'}),conw:mat(0xcfc9ba,{p:'conc',amt:.6}),eavD:mat(0x35302f,{p:'seam',roughness:.6}),hedge:mat(0x33491f,{p:'forest'}),greenG:mat(0x2f8a4c)});
const steps=(B,k,x0,x1,z0,z1,h,n,dir)=>{for(let i=0;i<n;i++){const y=h*(1-(i+1)/(n+1)),t=.38*(i+1);if(dir=='e')B.box(k,(x0+x1+t)/2,y/2,(z0+z1)/2,x1+t-x0,y,z1-z0);else B.box(k,(x0+x1)/2,y/2,(z0+z1+t)/2,x1-x0,y,z1+t-z0)}};
// だ円の上の点。t=0 が南の正面で、東まわり。弧の長さがそろうように取る
const arcE=([cx,cz,a,b],o,t0,t1,n)=>{const f=t=>[cx+(a+o)*Math.sin(t),cz+(b+o)*Math.cos(t)],N=800,D=[0];let p=f(t0);for(let i=1;i<=N;i++){const q=f(t0+(t1-t0)*i/N);D.push(D[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]));p=q}const r=[];let j=0;for(let i=0;i<=n;i++){const d=D[N]*i/n;while(j<N&&D[j]<d)j++;r.push(f(t0+(t1-t0)*j/N))}return r};
const EX=MD.ex?MD.ex(KIT):{};
const FB1=SK.f1b.wall.clone();FB1.side=2;
function building(b){sd=b.id.split('').reduce((a,c)=>a*31+c.charCodeAt(0),7)%99991+1;const g=new T.Group();g.position.y=g.userData.y=b.base;g.userData.cell=Math.floor(b.at[0]/130)+','+Math.floor(b.at[2]/130);const big=b.parts.slice().sort((x,y)=>(y.bb[1]-y.bb[0])*(y.bb[3]-y.bb[2])-(x.bb[1]-x.bb[0])*(x.bb[3]-x.bb[2]))[0];{const f=has(b.id,'own')?b.parts[0]:big;f.first=f}
 // 部分ごとに床の高さを変えられる。地面が低い側は、足元の壁を下へ延ばす
 const sub=y=>{const s=new T.Group();s.position.y=y-b.base;s.userData={cell:g.userData.cell,y};g.add(s);return s};
 b.parts.forEach(q=>{const s=sub(q.y);BY=q.y;FT=0;if(TER){let m=1e9;const p=q.R[0];p.forEach((a,i)=>{const c=p[(i+1)%p.length],n=Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/5);for(let k=0;k<n;k++)m=Math.min(m,hy(lerp(a[0],c[0],k/n),lerp(a[1],c[1],k/n)))});FT=Math.max(0,q.y-m);if(FT)FT+=.4;if(FT&&q.t!='porch'&&q.t!='x'){const o=slabR(q.R,FT,-FT,SK[q.k].plain,s);o.bid=b.id;PICK.push(o)}}part(b.id,q,s)});BY=b.base;FT=0;
 if(b.kit.length){const q=big;{const g=sub(q.y),B=new Bld(SK[q.k]);b.kit.forEach(([r,y,h])=>{const p=pts(r);slab(p,h,y,SK[q.k].plain,g);slab(p,.12,y+h,SK.old.roof2,g);edges(p).forEach((e,i)=>{B.e('metal',e,-.05,e.L+.05,y+h+.1,y+h+.2,-.15,.06);if(h>2.5&&i==0&&e.L>3)B.e('white',e,e.L*.4,e.L*.4+.95,y+.1,y+2.1,0,.06)})});B.add(g,b.id)}}
 if(EX[b.id]){const B=new Bld(SK[big.k]);EX[b.id](g,B);B.add(g,b.id)}
 const c=g.userData.cell;(CELL[c]=CELL[c]||{m:new Map(),b:[]}).b.push(...b.parts.flatMap(q=>[new T.Vector3(q.bb[0],q.y,q.bb[2]),new T.Vector3(q.bb[1],q.y+q.h+8,q.bb[3])]));g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh){const M=CELL[c].m;M.has(o.material)||M.set(o.material,[]);M.get(o.material).push(o)}})}
const CELL={};
function flush(){for(const c in CELL){const g=new T.Group(),C=CELL[c];C.m.forEach((L,m)=>fuse(L,m,g));for(const k in BK[c]){const b=BK[c][k];inst(b.L,b.geo,b.m,g,b.gl)}scene.add(g);const s=new T.Box3().setFromPoints(C.b).getBoundingSphere(new T.Sphere());s.radius+=3;reg(g,s)}}
const reg=(g,s,dn=170)=>{const det=[];g.traverse(o=>{if(o.det)det.push(o)});GRP.push({g,s,det,dn})};
const SHD=[];
// 影は、見ている範囲に合わせて付け直す。ずらす量は影の1マス(px)に合わせる（大きいと影が足もとから離れ、小さいと縞が出る）
function shade(force){const t=ctl?ctl.target:new T.Vector3(),d=ctl?cam.position.distanceTo(t):600,r=Math.max(70,Math.min(470,d*.95)),c=new T.Vector3(t.x*(r>400?.35:1),0,t.z*(r>400?.35:1));c.y=hy(c.x,c.z);const k=[Math.round(c.x/8),Math.round(c.z/8),Math.round(r/20)].join();if(!force&&k==shade.k)return;shade.k=k;
 const o=sun.shadow.camera;o.left=o.bottom=-r;o.right=o.top=r;o.updateProjectionMatrix();const px=2*r/SM;sun.shadow.normalBias=Math.max(.05,px*1.6);sun.shadow.bias=-(.03+px*.4)/(o.far-o.near);sun.target.position.copy(c);sun.target.updateMatrixWorld();sun.position.copy(c).addScaledVector(sdir,900);R.shadowMap.needsUpdate=true;dirty=true;shade.on=1}
const ALT=()=>cam.position.y-hy(cam.position.x,cam.position.z);
const FR=new T.Frustum(),PM=new T.Matrix4();
function cull(sh){FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const c=sun.target.position,r=sun.shadow.camera.right*1.42,vis=s=>FR.intersectsSphere(s)||sh&&Math.hypot(s.center.x-c.x,s.center.z-c.z)<r+s.radius+30,z=38/cam.fov;
 for(const q of GRP){const d=(cam.position.distanceTo(q.s.center)-q.s.radius)/z;q.g.visible=vis(q.s);q.det.forEach(m=>m.visible=d<q.dn)}
 for(const c of TC){const d=cam.position.distanceTo(c.s.center)-c.s.radius,v=vis(c.s),n=d<75;c.hi.forEach(m=>m.visible=v&&n);c.lo.forEach(m=>m.visible=v&&!n);if(c.both)c.both.forEach(m=>m.visible=v)}
 X_.visible=ALT()<260}
// ---- 描画の準備 ----
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
scene.fog=new T.Fog(0xffffff,500,5200);const cam=new T.PerspectiveCamera(38,1,1.2,7000);
const hemi=new T.HemisphereLight(0xffffff,0x8d8468,.3);scene.add(hemi);const sun=new T.DirectionalLight(0xffffff,2);sun.castShadow=true;const SM=Math.min(matchMedia('(pointer:coarse)').matches?2048:4096,R.capabilities.maxTextureSize);sun.shadow.mapSize.set(SM,SM);Object.assign(sun.shadow.camera,{left:-300,right:300,top:300,bottom:-300,near:1,far:2400});sun.shadow.bias=-.0004;sun.shadow.normalBias=.18;scene.add(sun,sun.target);
// 空
const skyU={top:{value:new T.Color()},hor:{value:new T.Color()},gnd:{value:new T.Color()},sd:{value:new T.Vector3()},sc:{value:new T.Color()},cl:{value:1},st:{value:0}};
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec3 d;uniform vec3 top,hor,gnd,sd,sc;uniform float cl,st;void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(hor,top,pow(clamp(y,0.,1.),.5));c=mix(c,gnd,smoothstep(0.,-.06,y));float s=max(dot(v,sd),0.);c+=sc*(pow(s,900.)*6.+pow(s,24.)*.22+pow(s,5.)*.08);if(y>.015){vec2 p=v.xz/(y+.16)*1.15;float n=fbm(p+vec2(3.1,7.7)),m=fbm(p*2.7+n);float k=smoothstep(.5,.78,n*.72+m*.34)*smoothstep(.015,.2,y);vec3 w=mix(vec3(1.),sc*1.2+.12,.35)*mix(.72,1.12,m);c=mix(c,w*mix(.09,1.02,cl),k*.8);}if(st>0.){vec2 g=floor(v.xz/(abs(y)+.4)*170.);c+=st*step(.9972,h21(g))*smoothstep(.05,.3,y)*vec3(.8,.85,1.);}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
const sky=new T.Mesh(new T.SphereGeometry(6000,40,24),skyM);sky.frustumCulled=false;scene.add(sky);
const pm=new T.PMREMGenerator(R);let envRT=null;
const HZ={value:new T.Color()};// 遠くの霞の色。画面に出た地平線の空の色を測って合わせた
const TIME=[{n:'昼',hz:0xadc0d0,d:[-.42,.80,.62],s:0xfff0d8,i:2.7,h:.42,top:0x1d62b4,hor:0xb4d3ea,g:0xa9bcc6,sc:0xfff2dc,cl:1,e:.86,n8:0,f:0xc3d6e0},{n:'夕方',hz:0xb8aeb7,d:[-.80,.27,.52],s:0xffb271,i:2.9,h:.34,top:0x34599c,hor:0xc3b2b4,g:0xa08f8c,sc:0xff9a4a,cl:.9,e:.92,n8:.9,f:0xc5b0ac},{n:'夜',hz:0x08214d,d:[-.35,.7,.4],s:0x9dbaf0,i:.6,h:.2,top:0x050b20,hor:0x1f3358,g:0x0c1526,sc:0x33415f,cl:.05,e:1.2,n8:1.5,f:0x122036}];let tm=0;const sdir=new T.Vector3();
function setTime(i){tm=i;HZ.value.set(TIME[i].hz);const t=TIME[i],v=new T.Vector3(...t.d).normalize();sun.position.copy(v).multiplyScalar(1);sun.color=col(t.s);sun.intensity=t.i;hemi.intensity=t.h;hemi.color=col(t.hor);skyU.top.value=col(t.top);skyU.hor.value=col(t.hor);skyU.gnd.value=col(t.g);skyU.sc.value=col(t.sc);skyU.sd.value.copy(v);skyU.cl.value=t.cl;skyU.st.value=i==2?1:0;scene.fog.color=col(t.f);R.toneMappingExposure=t.e;NIGHT.value=t.n8;C0.lampG.emissiveIntensity=i==2?4:i==1?1.4:0;NL.forEach(a=>a[0].emissiveIntensity=(i==2?1:i==1?.3:0)*a[1]);pool.opacity=i==2?.62:i==1?.12:0;pool.visible=i>0;
 const s2=new T.Scene(),m=new T.Mesh(sky.geometry,skyM);s2.add(m);const old=envRT;envRT=pm.fromScene(s2,0,1,9000);scene.environment=envRT.texture;if(old)old.dispose();$('tm').value=i;sdir.copy(v);shade(true)}
const NL=[],pool=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false,map:(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(255,205,140,.85)');q.addColorStop(.35,'rgba(255,180,105,.35)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})()});
const G={as:mat(0x6b6d6e,{p:'asph'}),as2:mat(0x7f807d,{p:'asph'}),con:mat(0xaeaa9e,{p:'conc'}),gr:mat(0x52692f,{p:'grass'}),gr2:mat(0x68753f,{p:'grass'}),soil:mat(0x967857,{p:'soil'}),pav:mat(0xb59b89,{p:'paver'}),f1:mat(0x75743f,{p:'field'}),f2:mat(0x84704d,{p:'field'}),f3:mat(0x5a7233,{p:'field'}),wat:new T.MeshStandardMaterial({color:col(0x3b5a55),roughness:.12,metalness:.25,envMapIntensity:1.1})};
// ---- 地面 ----
// 草・砂・舗装の広がりは、航空写真から作った下絵(ground.jpg)で塗り分ける
const maskT=await fetch(base+'ground.jpg'+EL.dataset.v).then(r=>{if(!r.ok)throw Error(r.status);return r.blob()}).then(createImageBitmap).then(b=>{const c=document.createElement('canvas');c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b,0,0);const t=new T.CanvasTexture(c);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return t});
const landM=(()=>{const m=mat(0xa49d90,{p:'conc',amt:.7}),old=m.onBeforeCompile,[x0,x1,z0,z1]=J.gr;m.onBeforeCompile=s=>{old(s);s.uniforms.uG={value:maskT};s.fragmentShader='uniform sampler2D uG;\n'+s.fragmentShader.replace('diffuseColor.rgb=c;}',`vec4 gk=texture2D(uG,(vWP.xz-vec2(${x0}.,${z0}.))/vec2(${x1-x0}.,${z1-z0}.));float n1=fbm(q*.8),n2=vn(q*5.),n3=vn(q*vec2(17.,17.)),nr=1.-smoothstep(.1,.6,fwidth(q.x)*7.);
 float gw=smoothstep(.34,.62,gk.r+(n1-.5)*.1+(n2-.5)*.08*nr),sw=smoothstep(.12,.42,gk.g+(n1-.5)*.16);float br=mix(.72,1.22,smoothstep(.3,.95,gk.b));
 vec3 gc=mix(vec3(.058,.094,.024),vec3(.128,.162,.052),clamp(n1*.75+gk.b*.4-.12,0.,1.));gc*=mix(1.,.66+.68*n3,nr)*(.88+.24*n2);
 vec3 sc=vec3(.50,.385,.245)*(.80+.30*n1)*mix(1.,.90+.2*n3,nr)*mix(.62,1.18,smoothstep(.45,.95,gk.b));sc*=1.-.10*nr*smoothstep(.55,.8,vn(q*vec2(1.3,1.9)));
 c*=br;c=mix(c,sc,sw);c=mix(c,gc,gw*(1.-sw*.72));diffuseColor.rgb=c;}`)};m.customProgramCacheKey=()=>'land';return m})();
const X=new Bld(C0),X_=new T.Group(),TC=[];scene.add(X_);
C0.tile2=mat(0x7d3932,{p:'tile'});C0.teal=mat(0x4d9c94,{p:'seam',roughness:.5});C0.net=new T.MeshStandardMaterial({color:col(0x2f8f7d),transparent:true,opacity:.3,side:2,depthWrite:false,roughness:1});
const GM={...G,urb:mat(0x7f8069,{p:'soil'}),pave:mat(0xa49d90,{p:'conc',amt:.8}),court:mat(0x9fa67c,{p:'soil'}),courtG:mat(0x7f9a66,{p:'conc',amt:.5}),bank:mat(0x5c7034,{p:'grass'}),wat:new T.MeshStandardMaterial({color:col(0x35564f),roughness:.1,metalness:.25,envMapIntensity:1.1})};
{
 const L=J.lay;flatR(L.road,GM.as,.02);flatR(L.foot,GM.pav,.05);flatR(L.plate,landM,.03);flatR(L.park,GM.as2,.03);flatR(L.earth,landM,.03);flatR(L.pitch,GM.court,.05);flatR(L.grass,landM,.03);if(L.water)flatR(L.water,GM.wat,.04);
 flatR(J.b.flatMap(b=>b.parts.map(q=>q.p)),GM.pave,.01);
 const cg=new T.ExtrudeGeometry(J.curb.map(p=>shp(p.map(pts))),{depth:.14,bevelEnabled:false});cg.rotateX(-Math.PI/2);mesh(cg,C0.curb,X_,false);
 // 植え込みの縁石と、舗装の中の木の植えます
 {const g=new T.ExtrudeGeometry(J.bedc.map(p=>shp(p.map(pts))),{depth:.13,bevelEnabled:false});g.rotateX(-Math.PI/2);mesh(g,C0.curb,X_,false);C0.earth=mat(0x5d4a37,{p:'conc'});J.pits.forEach(([x,z])=>{X.box('curb',x,.06,z,1.5,.1,1.5);X.box('earth',x,.08,z,1.24,.1,1.24)})}
 // 土台のふち
 {const k=J.skirt,p=[],ix=[];for(let i=0;i<k.length;i+=3)p.push(k[i],k[i+2],k[i+1],k[i],k[i+2]-.8,k[i+1]);for(let i=0;i<p.length/3-2;i+=2)ix.push(i,i+1,i+2,i+1,i+3,i+2);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=mat(0x8a8d8a);m.side=2;mesh(g,m,scene)}
 // 川: 土手を下げて水面を見せる
 flatR(J.water,GM.wat,-2.95);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(J.bank[0],3));g.setIndex(J.bank[1]);g.computeVertexNormals();GM.bank.side=2;mesh(g,GM.bank,scene,false);
 const bg=new T.ExtrudeGeometry(J.bridge.map(p=>shp(p.map(pts))),{depth:.75,bevelEnabled:false});bg.rotateX(-Math.PI/2);mesh(bg,GM.as,scene).position.y=-.73;
 J.rails.forEach(a=>{a=pts(a);for(let i=0;i<a.length-1;i++)rail(X,'metal',a[i],a[i+1],0,1.05)});J.fence.forEach(a=>{a=pts(a);for(let i=0;i<a.length-1;i++)rail(X,'steel',a[i],a[i+1],0,1.15)});
 J.dash.forEach(([x,z,a])=>X.box('line',x,.045,z,.15,.012,5,a));
}
// テニスコート6面: 線、ネット、まわりのフェンス
if(J.tennis){let c=J.tennis;if(Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1])<Math.hypot(c[2][0]-c[1][0],c[2][1]-c[1][1]))c=[c[1],c[2],c[3],c[0]];const v=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l,l]},a=v(c[0],c[1]),b=v(c[0],c[3]),ry=Math.atan2(-a[1],a[0]);
 for(let j=0;j<6;j++){const ox=c[0][0]+a[0]*a[2]*(j+.5)/6+b[0]*b[2]/2,oz=c[0][1]+a[1]*a[2]*(j+.5)/6+b[1]*b[2]/2,P=(u,w)=>[ox+a[0]*u+b[0]*w,oz+a[1]*u+b[1]*w],bar=(u,w,l,d)=>{const p=P(u,w);X.box('line',p[0],.07,p[1],l,.012,d,ry)};
  {const p=P(0,0);TER?flatR([[[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(a=>P(a[0]*5.485,a[1]*11.9))]],GM.courtG,.06):X.box('courtG',p[0],.055,p[1],10.97,.012,23.8,ry)}[-11.9,11.9].forEach(w=>bar(0,w,11,.1));[-5.5,-4.1,4.1,5.5].forEach(u=>bar(u,0,.08,23.8));[-6.4,6.4].forEach(w=>bar(0,w,8.2,.08));bar(0,0,.08,12.8);const n=P(0,0);X.box('dark',n[0],.55,n[1],12.4,.95,.03,ry);X.box('white',n[0],1.03,n[1],12.4,.07,.05,ry);[-6.2,6.2].forEach(u=>{const p=P(u,0);X.cyl('steel',p[0],.55,p[1],.05,1.1)})}
 c.forEach((p,i)=>{const q=c[(i+1)%4],l=Math.hypot(q[0]-p[0],q[1]-p[1]),r=Math.atan2(-(q[1]-p[1]),q[0]-p[0]),n=Math.round(l/4);for(let k=0;k<n;k++)X.cyl('steel',lerp(p[0],q[0],k/n),1.6,lerp(p[1],q[1],k/n),.05,3.2);const m=mesh(new T.PlaneGeometry(l,3),C0.net,scene,false);m.position.set((p[0]+q[0])/2,1.6,(p[1]+q[1])/2);m.rotation.y=r;m.receiveShadow=false});
 for(let j=0;j<=6;j++)[-.5,0,.5].forEach(t=>{if(!t&&(j==0||j==6))return;const w=t*(b[2]-1.6),x=c[0][0]+a[0]*(a[2]*j/6+(j==0?.8:j==6?-.8:0))+b[0]*(b[2]/2+w),z=c[0][1]+a[1]*(a[2]*j/6+(j==0?.8:j==6?-.8:0))+b[1]*(b[2]/2+w);X.cyl('steel',x,4.6,z,.09,9.2);[8.3,9.1].forEach(y=>X.box('steel',x,y,z,2.4,.07,.07,ry));[-1,-.35,.35,1].forEach(u=>[8.45,9.25].forEach(y=>X.box('lampG',x+a[0]*u,y,z+a[1]*u,.4,.3,.22,ry,.4)))})}
C0.courtG=GM.courtG;
// 外灯
J.lamp.forEach(([x,z,a])=>{X.cyl('steel',x,2.6,z,.06,5.2);X.box('steel',x+Math.sin(a)*.4,5.15,z+Math.cos(a)*.4,.1,.08,.9,a);X.cyl('lampG',x+Math.sin(a)*.75,5.02,z+Math.cos(a)*.75,.2,.16)});
{const I=new T.InstancedMesh(new T.PlaneGeometry(19,19).rotateX(-Math.PI/2),pool,J.lamp.length),o=new T.Object3D();J.lamp.forEach(([x,z,a],i)=>{o.position.set(x+Math.sin(a)*.75,.24,z+Math.cos(a)*.75);o.rotation.set(0,0,0);seat(o);o.updateMatrix();I.setMatrixAt(i,o.matrix)});I.frustumCulled=false;I.renderOrder=2;scene.add(I)}
// ---- 外周: 石積みの門、生垣、柵、金網 ----
const HEDGE=J.hedge.map(h=>[h[0],h[1],1,.85,4,0,h[2]]);C0.bar=mat(0xb9ad97,{roughness:.55,metalness:.3});C0.green=mat(0x3f6f58,{roughness:.6,metalness:.2});C0.gwhite=mat(0xe8e9e6,{roughness:.5});
const cvT=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
const thin=(t,c)=>new T.MeshStandardMaterial({map:t,color:col(c),transparent:true,side:2,depthWrite:false,roughness:.7,envMapIntensity:.5});
const barT=cvT(64,8,g=>{g.fillStyle='#fff';[4,20,36,52].forEach(x=>g.fillRect(x,0,6,8))}),netT=cvT(64,64,g=>{g.strokeStyle='#fff';g.lineWidth=5;for(let i=-64;i<=64;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.moveTo(i+64,0);g.lineTo(i,64);g.stroke()}}),
 FM={bar:[thin(barT,0xb9ad97),.5,1],gwhite:[thin(barT,0xf0f1ee),.6,1],mesh:[thin(netT,0x4f8a6c),.12,.12],net:[thin(netT,0x3a8a76),.5,.5]},FS={bar:[],gwhite:[],mesh:[],net:[]};
const sheet=(k,a,b,y0,y1)=>FS[k].push([a,b,y0,y1]);
const run=(a,b,st,f)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/st));for(let i=0;i<=n;i++)f(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n),i,n)};
const beam=(k,a,b,y,h,w)=>X.box(k,(a[0]+b[0])/2,y+h/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1]),h,w,Math.atan2(-(b[1]-a[1]),b[0]-a[0]));
const WL={hedge(a,b){beam('stone',a,b,0,.42,.42);beam('curb',a,b,.42,.07,.5);const ry=Math.atan2(b[0]-a[0],b[1]-a[1]),nx=Math.cos(ry),nz=-Math.sin(ry),l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=inR(a[0]+nx*4-5*0,a[1]+nz*4,PLT)&&Math.hypot((a[0]+b[0])/2+nx,(a[1]+b[1])/2+nz)<Math.hypot((a[0]+b[0])/2,(a[1]+b[1])/2)?1:-1;run(a,b,1.8,(x,z,i,n)=>{if(i<n)HEDGE.push([x+(b[0]-a[0])/n/2+nx*.75*s,z+(b[1]-a[1])/n/2+nz*.75*s,1,1.55,4,0,ry])})},
 bar(a,b){beam('stone',a,b,0,.5,.36);beam('curb',a,b,.5,.08,.44);run(a,b,2.2,(x,z)=>{X.box('bar',x,1.22,z,.07,1.32,.07,Math.atan2(-(b[1]-a[1]),b[0]-a[0]))});beam('bar',a,b,.72,.05,.05);beam('bar',a,b,1.76,.06,.06);sheet('bar',a,b,.62,1.86)},
 mesh(a,b){beam('curb',a,b,0,.28,.2);run(a,b,2,(x,z)=>X.cyl('green',x,.95,z,.035,1.75));beam('green',a,b,1.76,.05,.05);beam('green',a,b,.36,.04,.04);sheet('mesh',a,b,.34,1.78)}};
const PLT=J.plate.map(pts);J.wall.forEach(w=>WL[w[0]]([w[1],w[2]],[w[3],w[4]]));
if(MD.ground)MD.ground(KIT);
for(const k in FS){const p=[],u=[],nn=[],[m,ux,uy]=FM[k];FS[k].forEach(([a,b,y0,y1])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,0,(b[0]-a[0])/l],U=l/ux,V=(y1-y0)/uy,q=[[a[0],y0,a[1],0,0],[b[0],y0,b[1],U,0],[b[0],y1,b[1],U,V],[a[0],y1,a[1],0,V]];[0,1,2,0,2,3].forEach(i=>{p.push(q[i][0],q[i][1],q[i][2]);u.push(q[i][3],q[i][4]);nn.push(...n)})});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));const o=mesh(g,m,X_,false);o.receiveShadow=false;o.renderOrder=3}
lay();gnd=false;// ここまでの地面の形を、土地の高さにかぶせる
// 駐車場の線
J.stall.forEach(([x,z,a])=>[-1.28,1.28].forEach(s=>X.box('line',x+Math.cos(a)*s,.05,z-Math.sin(a)*s,.1,.012,4.8,a)));
// 駐輪場: 屋根と自転車
{const pos=[];sd=31;if(MD.racks)for(let r=0;r<MD.racks.rows;r++)for(let i=0;i<MD.racks.cols;i++)if(rnd()<.62)[-.95,.95].forEach(v=>rnd()<.7&&pos.push([...MD.racks.at(r,i,v),(v>0?0:Math.PI)+(rnd()-.5)*.14]));J.bike.forEach(r=>{let c=pts(r);if(Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1])<Math.hypot(c[2][0]-c[1][0],c[2][1]-c[1][1]))c=[c[1],c[2],c[3],c[0]];const l=Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1]),d=Math.hypot(c[2][0]-c[1][0],c[2][1]-c[1][1]),ux=(c[1][0]-c[0][0])/l,uz=(c[1][1]-c[0][1])/l,vx=(c[3][0]-c[0][0])/d,vz=(c[3][1]-c[0][1])/d,a=Math.atan2(vx,vz),R=Math.max(1,Math.floor(d/2.3));for(let k=0;k<R;k++)for(let x=.5;x<l-.3;x+=.62)if(rnd()<.72){const w=(k+.5)*d/R;pos.push([c[0][0]+ux*x+vx*w,c[0][1]+uz*x+vz*w,a+(rnd()-.5)*.12])}
  const cx=(c[0][0]+c[2][0])/2,cz=(c[0][1]+c[2][1])/2;if(d<5){X.box('metal',cx,2.35,cz,l,.07,d+.4,Math.atan2(-uz,ux),.05);const n=Math.max(1,Math.round(l/4));for(let i=0;i<=n;i++)X.cyl('steel',c[3][0]+ux*l*i/n,1.15,c[3][1]+uz*l*i/n,.05,2.3)}});
 const w=new T.InstancedMesh(new T.TorusGeometry(.33,.022,5,14),C0.dark,pos.length*2),o=new T.Object3D();pos.forEach(([x,z,a],i)=>{const s=Math.sin(a),c=Math.cos(a);[-.52,.52].forEach((d,j)=>{o.position.set(x+s*d,.36+hy(x+s*d,z+c*d),z+c*d);o.rotation.set(0,a+Math.PI/2,0);o.updateMatrix();w.setMatrixAt(i*2+j,o.matrix)});const k=['steel','red','metal','white'][Math.floor(rnd()*4)];X.box(k,x,.58,z,.035,.035,.62,a,.25);X.box(k,x+s*.12,.52,z+c*.12,.03,.4,.03,a);X.box('dark',x-s*.2,.85,z-c*.2,.13,.05,.24,a);X.box('metal',x+s*.42,.89,z+c*.42,.52,.03,.03,a)});w.castShadow=true;w.frustumCulled=false;X_.add(w)}
const leafT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(let i=0;i<430;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;g.save();g.translate(x,y);g.rotate(rnd()*6.28);const v=135+rnd()*110;g.fillStyle=`rgb(${v*.86|0},${v|0},${v*.62|0})`;g.beginPath();g.ellipse(0,0,5+rnd()*4.5,2.8+rnd()*2.4,0,0,7);g.fill();g.restore()}const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t})();
const leafM=new T.MeshStandardMaterial({map:leafT,alphaTest:.42,side:2,roughness:.95,envMapIntensity:.45});leafM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace(/normal = normal \* faceDirection;/g,''))};
const leafD=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leafT,alphaTest:.42,side:2});
const bark=mat(0x5d4a38,{p:'conc'});
const merge=L=>{let n=0;const P=[],N=[],U=[];L.forEach(g=>{const q=g.index?g.toNonIndexed():g;P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);if(q.attributes.uv)U.push(...q.attributes.uv.array)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));if(U.length)g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g};
const crown=(n,rx,ry,cy,sz,cone)=>{const L=[],e=new T.Euler(),m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3();const bl=cone?[[0,0,0,1]]:[[0,0,0,1],[.5,-.2,.3,.62],[-.5,-.12,-.3,.64],[.1,.42,-.42,.55],[-.28,-.28,.52,.58]];for(let i=0;i<n;i++){const b=bl[i%bl.length],a=rnd()*6.283,u=rnd()*2-1,s=Math.sqrt(1-u*u),r=.72+.28*rnd();v.set(Math.cos(a)*s*r*b[3],u*r*b[3],Math.sin(a)*s*r*b[3]);if(cone){const t=rnd();v.set(Math.cos(a)*(1-t)*.95,t*2-1,Math.sin(a)*(1-t)*.95)}v.x+=b[0]*.62;v.y+=b[1];v.z+=b[2]*.62;const g=new T.PlaneGeometry(sz*(.75+rnd()*.5),sz*(.75+rnd()*.5));e.set(rnd()*6,rnd()*6,rnd()*6);q.setFromEuler(e);m.compose(new T.Vector3(v.x*rx,cy+v.y*ry,v.z*rx),q,new T.Vector3(1,1,1));g.applyMatrix4(m);const nn=v.clone().multiplyScalar(1).add(new T.Vector3(0,.35,0)).normalize(),A=g.attributes.normal;for(let j=0;j<A.count;j++)A.setXYZ(j,nn.x,nn.y,nn.z);L.push(g)}return merge(L)};
const trunk=(h,r,br)=>{const L=[new T.CylinderGeometry(r*.55,r,h,8).translate(0,h/2,0)];for(let i=0;i<br;i++){const a=i*2.4+rnd(),bl=Math.min(h*.7,2.6),g=new T.CylinderGeometry(r*.18,r*.42,bl,5);g.translate(0,bl/2,0);g.rotateZ(.62+rnd()*.3);g.rotateY(a);g.translate(0,h*(.62+rnd()*.25),0);L.push(g)}return merge(L)};
{const sh=(pts,d)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.06,bevelThickness:.09,bevelSegments:2});g.translate(0,0,-d/2);g.rotateY(-Math.PI/2);return g};
 const V=[{b:sh([[-2.05,.32],[-2.1,.72],[-1.95,.95],[-1.1,1.02],[1.15,1.0],[2.0,.82],[2.1,.6],[2.05,.32]],1.5),g:sh([[-1.75,.98],[-1.35,1.42],[.35,1.44],[1.15,.98]],1.26),r:sh([[-1.4,1.40],[-1.25,1.49],[.3,1.5],[.5,1.41]],1.2),w:1.28},{b:sh([[-1.65,.32],[-1.68,.95],[-1.6,1.05],[1.15,1.05],[1.6,.9],[1.65,.32]],1.32),g:sh([[-1.6,1.03],[-1.5,1.66],[.65,1.68],[1.2,1.03]],1.12),r:sh([[-1.55,1.64],[-1.45,1.74],[.6,1.75],[.75,1.65]],1.08),w:1.05}];
 const bodyM=new T.MeshStandardMaterial({color:0xffffff,roughness:.28,metalness:.35,envMapIntensity:1.1}),gM=new T.MeshStandardMaterial({color:col(0x1b2529),roughness:.08,metalness:.4,envMapIntensity:1.3}),wh=new T.CylinderGeometry(.31,.31,.2,16).rotateZ(Math.PI/2);
 const cars=J.stall.map(a=>[a[0],a[1],a[2]]);J.dash.forEach((d,i)=>{if(i%17==5)cars.push([d[0]+Math.cos(d[2])*2.2*(i%2?1:-1),d[1]-Math.sin(d[2])*2.2*(i%2?1:-1),d[2]])});
 const cs=cars.filter(()=>rnd()<.62),o=new T.Object3D(),X1=[0xf0f0ee,0xe6e6e4,0x1d2023,0xaeb2b5,0x7a2422,0x26415e,0xdcd7cb,0x55595c,0x6b7d4c];
 V.forEach((v,k)=>{const l=cs.filter((_,i)=>i%2==k),p=W(l),ms=[[v.b,bodyM],[v.g,gM],[v.r,bodyM]].map(a=>new T.InstancedMesh(a[0],a[1],l.length)),w=new T.InstancedMesh(wh,C0.dark,l.length*4),hub=new T.InstancedMesh(new T.CylinderGeometry(.17,.17,.215,10).rotateZ(Math.PI/2),C0.metal,l.length*4);p.forEach(([x,z],i)=>{const a=l[i][2]+(rnd()<.35?Math.PI:0)+(rnd()-.5)*.05;o.position.set(x,-.02,z);o.rotation.set(0,a,0);o.scale.set(1,1,1);seat(o);o.updateMatrix();const c=col(X1[Math.floor(rnd()*X1.length)]);ms.forEach((m,j)=>{m.setMatrixAt(i,o.matrix);if(j!=1)m.setColorAt(i,c)});const M=o.matrix.clone();[[-.72,1],[.72,1],[-.72,-1],[.72,-1]].forEach((q,j)=>{const t=new T.Matrix4().makeTranslation(q[0]*(k?.92:1),.31,q[1]*v.w).premultiply(M);w.setMatrixAt(i*4+j,t);hub.setMatrixAt(i*4+j,t)});const s=Math.sin(a),cc=Math.cos(a),fl=k?1.7:2.12;[-.5,.5].forEach(d=>{X.box('white',x+s*fl+cc*d,.65,z+cc*fl-s*d,.3,.14,.06,a);X.box('red',x-s*fl+cc*d,.74,z-cc*fl-s*d,.26,.14,.06,a)});X.box('dark',x+s*fl,.34,z+cc*fl,1.1,.16,.06,a);X.box('white',x+s*(fl+.02),.38,z+cc*(fl+.02),.33,.15,.07,a)});[...ms,w,hub].forEach(m=>{m.castShadow=m.receiveShadow=true;m.frustumCulled=false;X_.add(m)})});
 // 人
 const P=J.ppl,q=W(P),leg=new T.InstancedMesh(new T.CylinderGeometry(.13,.1,.82,8).translate(0,.41,0),mat(0x2b3140),P.length),tor=new T.InstancedMesh(new T.CylinderGeometry(.17,.2,.66,10).translate(0,1.12,0),mat(0xffffff),P.length),hd=new T.InstancedMesh(new T.SphereGeometry(.125,12,10).translate(0,1.6,0),mat(0xc99a78),P.length),hr=new T.InstancedMesh(new T.SphereGeometry(.137,12,8,0,7,0,1.7).translate(0,1.62,-.012),mat(0x1f1a17),P.length);
 q.forEach(([x,z],i)=>{o.position.set(x,.05+hy(x,z),z);o.rotation.set(0,rnd()*6,0);const s=.94+rnd()*.12;o.scale.set(s,s,s);o.updateMatrix();[leg,tor,hd,hr].forEach(m=>m.setMatrixAt(i,o.matrix));tor.setColorAt(i,col([0xe9e6df,0x33475f,0x7e3a34,0x5b6b4a,0x222428,0xc7a65a][i%6]))});[leg,tor,hd,hr].forEach(m=>{m.castShadow=true;m.frustumCulled=false;X_.add(m)})}
// ---- 番号のない小さな建物 ----
{const M={},cm=(k,o)=>M[k]=M[k]||mat(+('0x'+k.slice(1)),o),walls=[],g=new T.Group(),Q=new Bld({...SK.old,wall:mat(0xcdc9bd,{p:'conc',amt:.6})});
 J.ctx.forEach(([r,h,kd,cl])=>{const p=pts(r),G=p.map(q=>hy(q[0],q[1])),yb=kd==1?hy((p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2):Math.max(...G),dn=TER?yb-Math.min(...G)+.3:0;
  if(kd==1){slab(p,.16,h-.16+yb,cm(cl,{p:'seam',roughness:.55}),scene,1);const e=[[0,1],[1,2],[2,3],[3,0]].map(([i,j])=>[p[i],p[j],Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])]).sort((a,b)=>b[2]-a[2]);
   e.slice(0,2).forEach(([a,b,l])=>{const n=Math.max(1,Math.round(l/4));for(let i=0;i<=n;i++){const t=lerp(.03,.97,i/n),cx=(p[0][0]+p[2][0])/2,cz=(p[0][1]+p[2][1])/2,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);X.cyl('steel',x+(cx-x)*.05,h/2-.1,z+(cz-z)*.05,.055,h-.2)}});return}
  walls.push(new T.Mesh(new T.ExtrudeGeometry(shp([p]),{depth:h+dn,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,yb-dn,0)));
  edges(p).forEach(e=>{if(e.L<3)return;const n=Math.max(1,Math.round(e.L/4.5));for(let j=0;j<n;j++){const q=at(e,(j+.5)*e.L/n,.05);Q.pane(q[0],Math.min(h*.6,2)+yb,q[1],Math.min(2.2,e.L/n-1),Math.min(1.1,h*.32),e.ry,'#4a5d63')}});
  const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  if(kd==2){const w=z1-z0+1,L=x1-x0+1,rise=w*.13,G=new T.ExtrudeGeometry(new T.Shape([[-w/2,0],[w/2,0],[w/2,.2],[0,rise+.2],[-w/2,.2]].map(q=>new T.Vector2(...q))),{depth:L,bevelEnabled:false});G.translate(0,0,-L/2);const m=mesh(G,cm(cl,{p:'seam',roughness:.55}),scene,1);m.position.set((x0+x1)/2,h+yb,(z0+z1)/2);m.rotation.y=Math.PI/2}
  else{slab(p,.12,h+yb,cm(cl,{p:'conc',amt:.5}),scene,1);edges(p).forEach(e=>Q.e('band',e,-.1,e.L+.1,h-.1+yb,h+.3+yb,-.2,.1))}});
 fuse(walls,Q.S.wall,g);Q.add(g);scene.add(g)}
X.add(X_,null);
// ---- 木: 220mごとに分け、遠くは葉の少ない形にする ----
// [樹冠, 幹, 元の半径, 元の高さ] 0:広がる木 1:背の高い並木 2:卵形 3:針葉樹 4:生垣
{sd=5;const hedgeG=(n,sz)=>{const L=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();for(let i=0;i<n;i++){const t=rnd(),x=(rnd()-.5)*.8,z=(rnd()-.5)*2,top=t<.4,s=rnd()<.5?-1:1,p=top?[x,.93+rnd()*.05,z]:[s*(.36+rnd()*.06),rnd()*.9+.03,z],g=new T.PlaneGeometry(sz,sz*.8);e.set(rnd()*6,rnd()*6,rnd()*6);q.setFromEuler(e);m.compose(new T.Vector3(...p),q,new T.Vector3(1,1,1));g.applyMatrix4(m);const A=g.attributes.normal,nn=new T.Vector3(top?0:s,top?1:.35,0).normalize();for(let j=0;j<A.count;j++)A.setXYZ(j,nn.x,nn.y,nn.z);L.push(g)}return merge(L)};
 const K=[[3.2,3.5,7.4,2.0,0,6.2,.26,6,3.5,11.6],[2.0,6.0,10.6,1.7,0,10.5,.24,7,2.3,17.4],[2.6,3.9,7.0,1.8,0,6,.21,6,2.9,11.6],[2.3,5.2,7.0,1.4,1,7,.2,0,2.3,12.4]],kit=(n,z)=>K.map(k=>crown(n,k[0],k[1],k[2],k[3]*z,k[4])),HI=[...kit(170,1),hedgeG(90,.42)],LO=[...kit(34,1.95),hedgeG(22,.95)],TR=K.map(k=>trunk(k[5],k[6],k[7])),TL=K.map(k=>trunk(k[5],k[6],0)),core=new T.BoxGeometry(.68,.9,2).translate(0,.45,0),coreM=mat(0x5d7733,{p:'grass'}),cell={};K.push([0,0,0,0,0,0,0,0,1,1]);
 [...J.trees,...HEDGE].forEach(t=>{const k=Math.floor(t[0]/130)+','+Math.floor(t[1]/130);(cell[k]=cell[k]||[]).push(t)});const o=new T.Object3D(),C=[[0x86a04e,0x748f45,0x678543,0x7d9649],[0x93a957,0x829b4d,0x9fae58,0x76904a],[0x7b9448,0x6b8a45,0x8a9c4e,0xa3a254],[0x4f6d3c,0x587643,0x476536,0x4f6d3c],[0x8fae58,0x9ab65e,0x86a552,0x94ad5a]].map(a=>a.map(col));
 for(const k in cell){const s=new T.Sphere().setFromPoints(cell[k].map(t=>new T.Vector3(t[0],8+hy(t[0],t[1]),t[1])));s.radius+=8;const c={s,hi:[],lo:[]},by=[[],[],[],[],[]];cell[k].forEach(t=>by[t[4]].push(t));
  const put=(g,m,M,...L)=>{if(!M.length)return;const I=new T.InstancedMesh(g,m,M.length);M.forEach((a,i)=>{I.setMatrixAt(i,a[0]);if(m==leafM)I.setColorAt(i,a[1])});if(m==leafM)I.customDepthMaterial=leafD;I.castShadow=I.receiveShadow=true;I.frustumCulled=false;I.matrixAutoUpdate=false;scene.add(I);L.forEach(l=>l.push(I))};
  by.forEach((l,j)=>{const M=l.map(t=>{const hd=j==4,s=t[2]/K[j][8],h=t[3]/K[j][9];o.position.set(t[0],(t[5]||0)+hy(t[0],t[1]),t[1]);o.rotation.y=hd?t[6]:rnd()*6.3;o.scale.set(s,h,hd?1:s);o.updateMatrix();return[o.matrix.clone(),C[j][Math.floor(rnd()*4)]]});put(HI[j],leafM,M,c.hi);put(LO[j],leafM,M,c.lo);if(j<4){put(TR[j],bark,M,c.hi);put(TL[j],bark,M,c.lo)}else{put(core,coreM,M,c.both=[])}});
  TC.push(c)}}
// ---- 大学の外の街: 地図の輪郭を持ち上げただけの、窓のないブロック。遠くは霞に溶かす ----
const haze=(m,all)=>{const old=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=s=>{if(old)old(s);s.uniforms.uHz=HZ;if(!s.vertexShader.includes('vWP=')){s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vWP;\n'+s.fragmentShader}
 s.fragmentShader='uniform vec3 uHz;\n'+s.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,uHz,'+(all?'1.':'smoothstep('+HR[0].toFixed(1)+','+HR[1].toFixed(1)+',length(vWP.xz))')+');')};m.customProgramCacheKey=()=>'haze'+(all?1:0)+key;return m};
const town=J=>{gnd=TER;const h2=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push([a[i]/2,a[i+1]/2]);return r},fl=(L,m,y)=>{const g=new T.ShapeGeometry(L.map(p=>shp(p.map(h2))));g.rotateX(-Math.PI/2);const o=mesh(g,m,scene,false);o.position.y=y;return o},hz=(c,o)=>haze(mat(c,o));
 const far=mesh(new T.CircleGeometry(5900,64).rotateX(-Math.PI/2),haze(new T.MeshBasicMaterial({color:0xffffff}),1),scene,false);far.position.y=LOW-6;GQ.length=0;
 fl([[[-2400,-2400,2400,-2400,2400,2400,-2400,2400]]],haze(new T.MeshStandardMaterial({color:col(0x5d7c80),roughness:.25,metalness:.1,envMapIntensity:.8})),-3.1);
 {const g=new T.ExtrudeGeometry(J.land.map(p=>shp(p.map(h2))),{depth:3.2,bevelEnabled:false});g.rotateX(-Math.PI/2);mesh(g,hz(0x8f9a78,{p:'soil'}),scene,false).position.y=-3.45}
 fl(J.urb,hz(0xaaa89f,{}),-.17);fl(J.road,hz(0x8b8e8e,{}),-.08);
 lay();gnd=false;
 // 400m ごとに1つの形にまとめる
 const WC=[0xd3d1ca,0xc9c8c3,0xdad6cb,0xc2c4c4,0xcfc8bb].map(col),RC=[0xa3a5a5,0x94989a,0xb0aba1,0x9d958c,0xb5b6b3].map(col),C={},b8=v=>Math.round(Math.min(1,v)*255);
 J.b.forEach((a,i)=>{const p=h2(a.slice(1)),k=Math.floor(p[0][0]/400)+','+Math.floor(p[0][1]/400),c=C[k]=C[k]||{P:[],N:[],K:[]},G=p.map(q=>hy(q[0],q[1])),H=a[0]/2+(Math.min(...G)+Math.max(...G))/2,w=WC[i*7%5],r=RC[i*11%5],y0=Math.min(...G)-.3,S=p.map(q=>q[0]),U=p.map(q=>q[1]),put=(x,y,z,n,q,s)=>{c.P.push(x,y,z);c.N.push(n[0]*127,n[1]*127,n[2]*127,0);c.K.push(b8(q.r*s),b8(q.g*s),b8(q.b*s),255)};
  for(let x=Math.floor((Math.min(...S)-1.2)/40);x<=Math.floor((Math.max(...S)+1.2)/40);x++)for(let z=Math.floor((Math.min(...U)-1.2)/40);z<=Math.floor((Math.max(...U)+1.2)/40);z++)(TG[x+','+z]=TG[x+','+z]||[]).push({h:H,p:p.map(q=>{const cx=(Math.min(...S)+Math.max(...S))/2,cz=(Math.min(...U)+Math.max(...U))/2;return[q[0]+Math.sign(q[0]-cx)*1.2,q[1]+Math.sign(q[1]-cz)*1.2]})});
  edges(p).forEach(e=>{if(!e.L)return;const A=e.p,Q=[A[0]+e.ux*e.L,A[1]+e.uz*e.L],n=[e.nx,0,e.nz],f=(e.uz*e.nx-e.ux*e.nz)>0,v=(s,t)=>put(s[0],t?H:y0,s[1],n,w,t?1:.72),[s,t]=f?[Q,A]:[A,Q];v(s,0);v(t,0);v(t,1);v(s,0);v(t,1);v(s,1)});
  T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(q[0],-q[1])),[]).forEach(t=>{const [a,b,d]=t.map(j=>p[j]),up=(b[0]-a[0])*-(d[1]-a[1])+(b[1]-a[1])*(d[0]-a[0])>0;(up?[a,b,d]:[a,d,b]).forEach(q=>put(q[0],H,q[1],[0,1,0],r,1))})});
 const m=haze(new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,envMapIntensity:.55}));
 for(const k in C){const c=C[k],g=new T.BufferGeometry(),G=new T.Group();g.setAttribute('position',new T.Float32BufferAttribute(c.P,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(c.N),4,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(c.K),4,true));g.computeBoundingSphere();const o=mesh(g,m,G);o.frustumCulled=false;scene.add(G);TOWN.push(o);reg(G,g.boundingSphere.clone())}};
const TOWN=[],TG={};
await fetch(base+'town.json'+EL.dataset.v).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(town).catch(e=>console.warn('town',e));
for(let i=0;i<J.b.length;i++){if(MD.custom&&MD.custom[J.b[i].id])continue;building(J.b[i]);if(i%4==3){msg.textContent='建物を組み立て中 '+(i+1)+' / '+J.b.length;await wait()}}
flush();
for(const id in MD.custom||{})MD.custom[id](KIT);
for(const id in MD.custom||{}){const q=J.b.find(b=>b.id==id).parts[0],m=new T.Mesh(new T.ExtrudeGeometry(shp(q.R),{depth:q.h,bevelEnabled:false}).rotateX(-Math.PI/2),C0.white);m.bid=id;m.visible=false;m.position.y=q.y;m.updateMatrixWorld();PICK.push(m)}
// ---- 操作: ドローンのように、向いている方へ自由に飛ぶ ----
for(const b of J.b){const el=document.createElement('span');el.textContent=b.name.replace(/（.*?）$/,m=>/棟）$/.test(m)?' '+m.slice(1,-1):'');$('labs').append(el);O[b.id]={el,b,at:new T.Vector3(b.at[0],Math.max(b.at[1]+b.base,TER?Math.max(...b.parts.map(q=>q.y+q.h)):0)+6,b.at[2])}}
const VIEW=INFO.view,gy=p=>[p[0],p[1]+hy(p[0],p[2]),p[2]];if(TER)for(const k in VIEW){const v=VIEW[k];v[1]=gy(v[1]);v[2]=gy(v[2]);if(v[4])v[4]=v[4].map(gy)}
const press=k=>{for(const b of $('views').children)b.setAttribute('aria-pressed',b.dataset.k==k)};
const cv=R.domElement,UP=new T.Vector3(0,1,0),dir=new T.Vector3(),YP=[0,-.6];let fly=null,push=0,moving=false;
ctl={target:new T.Vector3()};
// 見ている線が地面に当たるまでの距離。当たらなければ 1e9
const cast=(o,d,max)=>{if(!TER)return d.y<0?o.y/-d.y:1e9;const f=t=>o.y+d.y*t-hy(o.x+d.x*t,o.z+d.z*t);let t=0,v=f(0);while(t<max){const n=t+Math.max(1.5,v*.5),w=f(n);if(w<=0){let a=t,b=n;for(let i=0;i<14;i++){const m=(a+b)/2;f(m)>0?a=m:b=m}return b}t=n;v=w}return 1e9};
const aim=()=>{const c=Math.cos(YP[1]);dir.set(Math.sin(YP[0])*c,Math.sin(YP[1]),-Math.cos(YP[0])*c);cam.rotation.set(YP[1],-YP[0],0,'YXZ');let t=dir.y<-.04?Math.min(700,cam.position.y/-dir.y):90;if(TER){const c=cast(cam.position,dir,700);t=c<700?c:dir.y<-.04?700:90}ctl.target.copy(cam.position).addScaledVector(dir,t);dirty=true};
const ang=(p,t)=>{const x=t[0]-p[0],y=t[1]-p[1],z=t[2]-p[2];return[Math.atan2(x,-z),Math.max(-1.55,Math.min(1.55,Math.atan2(y,Math.hypot(x,z))))]};
// 建物と地面にはぶつかる
const hit=(x,y,z)=>(TG[Math.floor(x/40)+','+Math.floor(z/40)]||[]).some(a=>y<a.h+1.4&&inside(x,z,a.p))||all.some(a=>y<a.y+a.h+1.4&&x>a.bb[0]-1.2&&x<a.bb[1]+1.2&&z>a.bb[2]-1.2&&z<a.bb[3]+1.2&&[[0,0],[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]].some(o=>inR(x+o[0],z+o[1],a.R)));
const step=(dx,dy,dz)=>{const p=cam.position,n=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/1)),free=hit(p.x,p.y,p.z);for(let i=0;i<n;i++){const x=Math.max(Math.min(BD[0],p.x),Math.min(Math.max(BD[1],p.x),p.x+dx/n)),z=Math.max(Math.min(BD[2],p.z),Math.min(Math.max(BD[3],p.z),p.z+dz/n));if(free||!hit(x,p.y,p.z))p.x=x;if(free||!hit(p.x,p.y,z))p.z=z;const y=Math.max(1.6+hy(p.x,p.z),Math.min(1600,p.y+dy/n));if(free||!hit(p.x,y,p.z))p.y=y}};
// 動いている間は、端末の速さに合わせて解像度を下げる。止まったら元に戻す
const PR=Math.min(devicePixelRatio,2);let lowR=Math.min(PR,1.5),slow=0,idle=0;const setPR=p=>{if(Math.abs(R.getPixelRatio()-p)>.01){R.setPixelRatio(p);dirty=true}};
let ts=0;const busy=dt=>{setPR(lowR);const n=performance.now(),c=sun.target.position,r=sun.shadow.camera.right;if(n-ts>900&&(Math.hypot(ctl.target.x-c.x,ctl.target.z-c.z)>r*.75&&r<440||ALT()>r*1.6&&r<440)){ts=n;shade()}if(dt<400){slow=slow*.85+dt*.15;if(slow>42&&lowR>.7){lowR=Math.max(.7,lowR*.8);slow=20}}clearTimeout(idle);idle=setTimeout(()=>{setPR(PR);shade()},220)};
const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true};
// マウスかタッチパッドの端末か
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;EL.classList.toggle('fine',fine);
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function view(k,now){let[,p,t,f,tall]=VIEW[k];if(tall&&cam.aspect<.85)[p,t]=tall;
 const q=k=='all'&&cam.aspect<.85?Math.max(1,.55/cam.aspect):k=='all'?Math.max(1,1.75/cam.aspect):k=='top'?Math.max(1,1.25/cam.aspect):f?1:Math.max(1,Math.min(1.4,1.2/cam.aspect)),z=f?1:k=='all'?(cam.aspect<.85?.86:1.08):.8,e=p.map((v,i)=>t[i]+(v-t[i])*q*z),a=ang(e,t);if(k=='top')a[0]=0;
 push=0;press(k);const y=YP[0]+Math.atan2(Math.sin(a[0]-YP[0]),Math.cos(a[0]-YP[0]));fly={t:now||calm.matches?1:0,p0:cam.position.clone(),p1:new T.Vector3(...e),a0:[...YP],a1:[y,a[1]],f0:cam.fov,f1:f||50}}
for(const k in VIEW){const b=document.createElement('button');b.dataset.k=k;b.textContent=VIEW[k][0];b.onclick=()=>{pick(null);open('');view(k)};$('views').append(b)}
function tick(dt,raw=dt){
 if(fly){fly.t=Math.min(1,fly.t+raw/1.3);const s=fly.t*fly.t*(3-2*fly.t),h=Math.sin(Math.PI*s)*Math.min(90,fly.p0.distanceTo(fly.p1)*.16);cam.position.lerpVectors(fly.p0,fly.p1,s);cam.position.y+=h;if(TER)cam.position.y=Math.max(cam.position.y,1.6+hy(cam.position.x,cam.position.z));YP[0]=lerp(fly.a0[0],fly.a1[0],s);YP[1]=lerp(fly.a0[1],fly.a1[1],s);cam.fov=lerp(fly.f0,fly.f1,s);const end=fly.t==1;if(end)fly=null;aim();if(end){clearTimeout(idle);setPR(PR);shade()}else busy(dt*1000);return}
 const w=pad?push*(1-Math.exp(-dt*14)):0;push=pad?push-w:0;if(Math.abs(push)<.002)push=0;
 if(!push&&!w){moving=false;return}
 moving=true;zoomBy(pad.c,Math.exp(w));press();aim();busy(dt*1000)}
const LIST=id=>EL.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===id));
const ZONE=INFO.zone;
const tag=(n,t,c,p)=>{const e=document.createElement(n);if(t)e.textContent=t;if(c)e.className=c;p.append(e);return e};
const pick=id=>{if(sel)O[sel].el.className='b';sel=id&&names?id:null;const d=$('d');d.innerHTML='';d.classList.toggle('on',!!sel);LIST(sel);dirty=true;d.hidden=!sel;if(!sel)return;
 O[id].el.className='on';const b=O[id].b,f=Math.max(...b.parts.map(q=>q.f)),n=b.parts.length,L=tag('div','','',d);tag('h2',b.name,'',L);tag('p',[INFO.num!==false&&/\d/.test(id)?id.toUpperCase():'',ZONE[id[0]],f?(n>1&&Math.min(...b.parts.map(q=>q.f))!=f?'最も高い所で':'')+f+'階建て（モデル）':''].filter(Boolean).join('・'),'m',L);tag('p',b.text,'',L);const x=tag('button','閉じる','',d);x.setAttribute('aria-label','紹介を閉じる');x.onclick=()=>{pick(null);cv.focus({preventScroll:true})}};
// 建物の全体が見え、手前の建物に隠れにくい向きを選んで飛ぶ
const clear=(c,p,id)=>{const l=Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]),n=Math.ceil(l/4);for(let i=1;i<n;i++){const t=i/n,x=lerp(c[0],p[0],t),y=lerp(c[1],p[1],t),z=lerp(c[2],p[2],t);if(TER&&y<hy(x,z)-.5)return 0;if(y<MT&&all.some(a=>a.id!=id&&y<a.y+a.h+.5&&x>a.bb[0]&&x<a.bb[1]&&z>a.bb[2]&&z<a.bb[3]&&inR(x,z,a.R)))return 0}const dx=p[0]-c[0],dz=p[2]-c[2],L=dx*dx+dz*dz;return TR_.some(q=>{const t=((q[0]-c[0])*dx+(q[1]-c[2])*dz)/L;if(t<=0||t>=.97)return false;const y=lerp(c[1],p[1],t)-hy(q[0],q[1]);return y<q[3]&&y>q[3]*.25&&Math.hypot(c[0]+dx*t-q[0],c[2]+dz*t-q[1])<q[2]*.85})?.35:1};let TR_=[];
const focus=id=>{const P=O[id].b.parts,bb=[1e9,-1e9,1e9,-1e9];let H=0;const Y0=Math.min(...P.map(q=>q.y));P.forEach(q=>{H=Math.max(H,q.y-Y0+q.h);q.R[0].forEach(([x,z])=>{bb[0]=Math.min(bb[0],x);bb[1]=Math.max(bb[1],x);bb[2]=Math.min(bb[2],z);bb[3]=Math.max(bb[3],z)})});
 const cx=(bb[0]+bb[1])/2,cz=(bb[2]+bb[3])/2,w=bb[1]-bb[0],l=bb[3]-bb[2],fov=50,tv=Math.tan(fov*Math.PI/360),th=tv*cam.aspect,p=cam.position,b0=Math.hypot(p.x-cx,p.z-cz)>3?Math.atan2(p.x-cx,p.z-cz):Math.atan2(-Math.sin(YP[0]),Math.cos(YP[0]));let best=null;TR_=J.trees.filter(q=>q[0]>bb[0]-45&&q[0]<bb[1]+45&&q[1]>bb[2]-45&&q[1]<bb[3]+45);
 for(const el of[.42,.62,.85])for(let i=0;i<16;i++){const a=b0+i*Math.PI/8,s=Math.abs(Math.sin(a)),c=Math.abs(Math.cos(a)),W=(w*c+l*s)/2,D=(w*s+l*c)/2,R0=Math.max(W/(th*.82),(D*Math.sin(el)+H/2*Math.cos(el))/(tv*.78))+D*Math.cos(el)+6,r=Math.max(26,R0),e=[cx+Math.sin(a)*r*Math.cos(el),Y0+H*.45+r*Math.sin(el),cz+Math.cos(a)*r*Math.cos(el)];if(hit(...e)||TER&&e[1]<hy(e[0],e[2])+2)continue;
  let v=0,n=0;for(const u of[.15,.5,.85])for(const k of[.15,.5,.85])for(const y of[H*.45,H]){n++;v+=clear(e,[bb[0]+w*u,Y0+y,bb[2]+l*k],id)}
  const t=Math.abs(Math.atan2(Math.sin(a-b0),Math.cos(a-b0))),sc=v/n-t*.09-(el-.42)*.35;if(!best||sc>best.sc)best={sc,e}}
 const e=best?best.e:[cx,Y0+H+90,cz+60],t=[cx,Y0+H*.45,cz],a=ang(e,t),y=YP[0]+Math.atan2(Math.sin(a[0]-YP[0]),Math.cos(a[0]-YP[0]));push=0;press();fly={t:calm.matches?1:0,p0:p.clone(),p1:new T.Vector3(...e),a0:[...YP],a1:[y,a[1]],f0:cam.fov,f1:fov}};
const choose=id=>{if(!names)return;pick(id);if(id){size();focus(id)}};
// 画面: ドラッグ(1本指)で地図をつかんで移動。2本指で拡大縮小と回り込み
cv.setAttribute('aria-label',INFO.campus+'の3Dモデル。建物の紹介は、建物の一覧からも読めます');cv.setAttribute('role','img');cv.tabIndex=-1;const PT=new Map();let dn=null;
// 画面中央の地点(焦点)を軸にした動き。pivot: 焦点を決める zoomBy: k倍の距離へ orbit: 真上から見て時計回りに景色を回す
const pivot=()=>{fly=null;push=0;cam.updateMatrixWorld();const rc=new T.Raycaster();rc.setFromCamera({x:0,y:0},cam);const h=rc.intersectObjects([...PICK,...TOWN],false)[0],t=ctl.target;return h&&h.distance<cam.position.distanceTo(t)?h.point.clone():t.clone()};
const zoomBy=(c,k)=>{const d=cam.position.distanceTo(c),m=d-Math.max(8,Math.min(1500,d*k));if(d>8||m<0)step(dir.x*m,dir.y*m,dir.z*m)};
// 何周でも止まらずに回る。行く手に建物や丘があれば、手前からなめらかに上がって越え、過ぎたら元の高さに戻る
const spot=(o,d,Y,e)=>{const c=Math.cos(e)*d;return[o.x-Math.sin(Y)*c,o.y+Math.sin(e)*d,o.z+Math.cos(Y)*c]},open_=(o,d,Y,e)=>{const[x,y,z]=spot(o,d,Y,e);return y>=1.6+hy(x,z)&&!hit(x,y,z)};
const over=(o,d,Y,e)=>{for(let a=e;a<1.54;a+=.03)if(open_(o,d,Y,a))return a;return e};
const orbit=(o,r)=>{const d=cam.position.distanceTo(o),Y=YP[0]-r,g=.04,k=Math.round(Y/g),now=-YP[1];if(o.e==null)o.e=now;if(o.d==null||Math.abs(o.d-d)>.01||o.e0!=o.e){o.d=d;o.e0=o.e;o.N=new Map()}
 let e=o.e;for(let i=k-20;i<=k+20;i++){let n=o.N.get(i);if(n==null)o.N.set(i,n=over(o,d,i*g,o.e));e=Math.max(e,n-1.6*Math.max(0,Math.abs(Y-i*g)-g))}
 const m=Math.abs(r)*2+.004;e=now+Math.max(-m,Math.min(m,e-now));YP[0]=Y;YP[1]=-e;cam.position.set(...spot(o,d,Y,e))};
// 焦点を軸に、見下ろす角度を変える
const tilt=(o,a)=>{const now=-YP[1],d=cam.position.distanceTo(o);let e=Math.min(1.55,now-a);if(a>0)e=Math.min(now,over(o,d,YP[0],Math.max(e,Math.min(.05,now))));o.e=e;YP[1]=-e;cam.position.set(...spot(o,d,YP[0],e))};
// 左右と上下の回り込み。小さな手ぶれで傾かないよう、片方の動きがはっきり大きい間は、もう片方を止める
const swing=(s,x,y)=>{s.X=s.X*.9+Math.abs(x);s.Y=s.Y*.9+Math.abs(y);if(x&&s.X>s.Y*.4)orbit(s.c,x);if(y&&s.Y>s.X*.4)tilt(s.c,y)};
// 2本指: 広げる・つまむで近づく・離れる、ひねると焦点を軸に回る、そろえて滑らせると焦点を中心に回り込む。
// ひねるとスライドは、先にはっきりした方だけを指を離すまで続ける
let two=null;const pinch=()=>{const[a,b]=[...PT.values()],g=Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1])),an=Math.atan2(b[1]-a[1],b[0]-a[0]),mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
 if(!two){two={g,an,mx,my,turn:0,g0:g,mx0:mx,my0:my,t0:0,mode:'',c:pivot(),X:0,Y:0,z:1};return}
 let r=Math.atan2(Math.sin(an-two.an),Math.cos(an-two.an));const dx=mx-two.mx,dy=my-two.my,k=two.g/g;two.an=an;two.mx=mx;two.my=my;two.g=g;two.turn+=r;
 if(!two.mode){const D=Math.hypot(mx-two.mx0,my-two.my0),A=Math.abs(two.turn-two.t0)*g/2,G=Math.abs(g-two.g0);
  if(D>10&&A<D*.5&&G<D){two.mode='slide';two.g0=g;if(two.z)zoomBy(two.c,1/two.z)}else if(Math.abs(two.turn)>.12&&A>=D*.5)two.mode='twist';else if(G>24){two.g0=g;two.mx0=mx;two.my0=my;two.t0=two.turn;two.z=0}r=0}
 // スライド中は、指の間隔が2割以上変わったときだけ拡大縮小もする
 if(two.mode=='slide'){if(!two.zoom&&Math.abs(Math.log(g/two.g0))>.18)two.zoom=1;else if(two.zoom)zoomBy(two.c,k);swing(two,-dx/Math.min(box.clientWidth,700)*Math.PI,-dy*.006)}
 else{two.z*=k;zoomBy(two.c,k);if(r)orbit(two.c,r)}
 press();aim();busy(20)};
// タッチパッドの2本指: 滑らせると焦点を中心に回り込む。つまむ・広げる(ctrlKeyつきで届く)で拡大縮小。
// マウスのホイールは1目盛りが120の倍数で届くので見分けて、拡大縮小にする
let pad=null,padT=0;const notch=e=>e.deltaMode==1||!e.deltaX&&e.wheelDeltaY&&e.wheelDeltaY%120==0;
cv.addEventListener('wheel',e=>{const n=performance.now(),lim=(v,m)=>Math.max(-m,Math.min(m,v));
 e.preventDefault();const u=e.deltaMode==1?33:e.deltaMode==2?400:1;if(!pad||n-padT>300)pad={c:pivot(),X:0,Y:0,mouse:notch(e)};padT=n;if(pad.mouse&&!notch(e))pad.mouse=false;
 if(e.ctrlKey||pad.mouse)push=lim(push+lim(e.deltaY*u,120)*(e.ctrlKey?.01:.0018),1.5);
 else{push=0;swing(pad,lim(e.deltaX*u*.004,.3),lim(e.deltaY*u*.004,.3));press();aim();busy(20)}},{passive:false});
// ドラッグ(スマホは1本指): つかんだ場所が指についてくるように、水平に動く
const RY=new T.Raycaster(),ray=(x,y)=>{const r=cv.getBoundingClientRect();cam.updateMatrixWorld();RY.setFromCamera({x:(x-r.left)/r.width*2-1,y:1-(y-r.top)/r.height*2},cam);return RY.ray};let held=null;
const grab=(x,y)=>{const q=ray(x,y),h=RY.intersectObjects([...PICK,...TOWN],false)[0],g=TER?cast(q.origin,q.direction,1500):q.direction.y<-.02?q.origin.y/-q.direction.y:1e9;return h&&h.distance<g?{y:h.point.y,d:h.distance}:{y:TER&&g<1e9?q.origin.y+q.direction.y*g:hy(cam.position.x,cam.position.z),d:Math.min(g,600)}};
const pan=(x0,y0,x1,y1)=>{const p=cam.position,on=(x,y)=>{const q=ray(x,y);return q.direction.y<-.1&&p.y-held.y>3?q.origin.clone().addScaledVector(q.direction,(p.y-held.y)/-q.direction.y):null},a=on(x0,y0),b=on(x1,y1);let mx,mz;
 if(a&&b){mx=a.x-b.x;mz=a.z-b.z}else{const u=Math.max(6,Math.min(150,held.d))*2*Math.tan(cam.fov*Math.PI/360)/box.clientHeight,f=(y1-y0)*u/Math.max(.35,Math.sin(-YP[1])),r=-(x1-x0)*u;mx=Math.cos(YP[0])*r+Math.sin(YP[0])*f;mz=Math.sin(YP[0])*r-Math.cos(YP[0])*f}
 const l=Math.hypot(mx,mz),k=Math.min(1,120/(l||1));step(mx*k,0,mz*k)};
cv.addEventListener('pointerdown',e=>{cv.focus({preventScroll:true});try{cv.setPointerCapture(e.pointerId)}catch(_){}PT.set(e.pointerId,[e.clientX,e.clientY]);dn=PT.size==1?[e.clientX,e.clientY]:null;two=null;
 push=0;if(e.pointerType!='mouse')held=PT.size==1?grab(e.clientX,e.clientY):null;else{held=e.button==2||e.ctrlKey?{c:pivot()}:grab(e.clientX,e.clientY);if(held.c)dn=null;pad=null}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointermove',e=>{const o=PT.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];PT.set(e.pointerId,[e.clientX,e.clientY]);
 if(PT.size==1){if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<=7)return;if(held){fly=null;if(held.c){orbit(held.c,-dx/700*Math.PI);tilt(held.c,-dy*.005)}else pan(o[0],o[1],e.clientX,e.clientY);dn=held.c?null:dn&&[1e9,1e9];press();aim();busy(20);return}}
 else if(PT.size==2)pinch()});
const lost=e=>{PT.delete(e.pointerId);two=null;held=null;if(PT.size==1)held=grab(...[...PT.values()][0])};// 2本指から1本を離したら、残った指で移動
cv.addEventListener('pointercancel',e=>{lost(e);dn=null});
cv.addEventListener('pointerup',e=>{const d=dn;lost(e);dn=null;if(!d||Math.hypot(e.clientX-d[0],e.clientY-d[1])>7)return;const r=cv.getBoundingClientRect(),rc=new T.Raycaster();cam.updateMatrixWorld();rc.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);if(!names)return;for(const i in O){const q=O[i].el;if(q.style.visibility!='visible')continue;const c=q.getBoundingClientRect();if(e.clientX>c.left-4&&e.clientX<c.right+4&&e.clientY>c.top-6&&e.clientY<c.bottom+6){choose(i);return}}const h=rc.intersectObjects([...PICK,...TOWN],false)[0];choose(h&&(!TER||h.distance<cast(rc.ray.origin,rc.ray.direction,h.distance)+3)&&h.object.bid||null)});
const stop=()=>{PT.clear();dn=null};addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>document.hidden&&stop());
// 描く前に、シェーダーを裏でまとめて用意する。終わるまで描かないので、ページは固まらない
R.debug.checkShaderErrors=false;
const warm=async()=>{const gl=R.getContext(),x=gl.getExtension('KHR_parallel_shader_compile'),nap=t=>new Promise(r=>setTimeout(r,t));cull(1);R.compile(scene,cam);
 if(x){const P=R.info.programs.map(p=>p.program),n=P.length;for(let t=0;t<600;t++){const k=P.filter(p=>gl.getProgramParameter(p,x.COMPLETION_STATUS_KHR)).length;if(k==n)break;msg.textContent='画面を準備中 '+Math.round(k/n*90)+'%';await nap(100)}}
 // 初めて描く物があると、そのコマだけ何秒も止まることがある。隠れている物も含めて、少しずつ1回描いておく
 const L=[],S=[];scene.traverse(o=>{if(o!==scene&&!o.isLight&&!o.isCamera){S.push([o,o.visible,o.frustumCulled]);if(o.isMesh)L.push(o)}});pool.visible=true;
 for(const[o]of S){o.frustumCulled=false;o.visible=!o.isMesh}for(const o of L)if(o.children.length)o.visible=true;
 const w=box.clientWidth,h=box.clientHeight;R.setViewport(0,0,16,16);let t0=performance.now();
 for(let i=0;i<L.length;i+=6){const B=L.slice(i,i+6);B.forEach(o=>o.visible=true);R.shadowMap.needsUpdate=true;R.render(scene,cam);B.forEach(o=>o.visible=o.children.length>0);if(performance.now()-t0>40){msg.textContent='画面を準備中 '+Math.round(90+i/L.length*10)+'%';await nap(0);t0=performance.now()}}
 for(const[o,v,f]of S){o.visible=v;o.frustumCulled=f}pool.visible=tm>0;R.setViewport(0,0,w,h);shade(true)};
let guide=()=>{};
// メニューと検索。開くのはどちらか1つ。検索は、何も入れなければ区域ごとの一覧になる
const PANEL=['menu','find'],open=k=>{for(const p of PANEL){const v=p==k;$(p).hidden=!v;$(p+'b').setAttribute('aria-expanded',v)}guide(false);if(k=='find'&&fine)$('q').focus();dirty=true},toggle=k=>open($(k).hidden?k:'');
for(const p of PANEL){$(p+'b').onclick=()=>toggle(p);$(p).querySelector('.c-x').onclick=()=>open('')}
addEventListener('keydown',e=>{if(e.key=='Escape')open('')});
const flat=t=>t.normalize('NFKC').toLowerCase().replace(/\s/g,''),ITEM=[...EL.querySelectorAll('[data-b]')].map(b=>({b,li:b.closest('li'),t:flat(b.textContent+b.dataset.b)}));
const filter=()=>{const q=flat($('q').value);let n=0;for(const i of ITEM){const v=i.t.includes(q);i.li.hidden=!v;n+=v}EL.querySelectorAll('.c-find section').forEach(x=>x.hidden=!x.querySelector('li:not([hidden])'));$('none').hidden=n>0};
$('q').addEventListener('input',filter);$('form').addEventListener('submit',e=>{e.preventDefault();const i=ITEM.find(i=>!i.li.hidden);if(i&&$('q').value.trim())i.b.click()});
EL.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;if(!names)$('lb').click();open('');$('q').blur();choose(b.dataset.b)});
$('tm').onchange=()=>setTime(+$('tm').value);
// 同じ大学の別のキャンパスへ。戻ってきたときに、選択が行き先のまま残らないようにする
const camp=$('camp');if(camp){camp.onchange=()=>{location.href=camp.value};const now=()=>camp.querySelectorAll('option').forEach(o=>o.selected=o.defaultSelected);now();addEventListener('pageshow',now)}
$('lb').onclick=()=>{names=!names;$('lb').textContent=names?'建物名を隠す':'建物名を出す';pick(null)};pick(null);
box.prepend(cv);size();view('all',1);tick(0);setTime(0);cv.style.visibility='hidden';await warm();cv.style.visibility='';$('tmw').hidden=false;
// 操作の説明: 初めて開いたときに出す。マップを触るか「閉じる」で消え、「操作方法」でまた出る
guide=v=>{$('guide').hidden=!v;if(!v)try{localStorage.setItem('campus-guide','1')}catch(_){}};{let old=null;try{old=localStorage.getItem('campus-guide')}catch(_){}if(!old)guide(true)}
$('help').onclick=()=>{open('');guide(true)};$('gclose').onclick=()=>guide(false);cv.addEventListener('pointerdown',()=>open(''));cv.addEventListener('wheel',()=>$('guide').hidden||guide(false),{passive:true});msg.remove();new ResizeObserver(size).observe(box);
const V=new T.Vector3();
// 名前: 遠い時は区域の名前だけ、近づくと手前の建物の名前を数個だけ出す。建物に隠れたものは出さない
const AREA=INFO.area.map(a=>{const e=document.createElement('span');e.className='a';e.textContent=a[0];$('labs').append(e);return{el:e,at:gy([a[1],a[2],a[3]]),near:a[4]}});
for(const i in O)O[i].el.className='b';
const seen=(x,y,z,id)=>{const c=cam.position,l=Math.hypot(x-c.x,y-c.y,z-c.z),n=Math.min(150,Math.ceil(l/5));for(let i=1;i<n;i++){const t=i/n,X=lerp(c.x,x,t),Y=lerp(c.y,y,t),Z=lerp(c.z,z,t);if(TER&&Y<hy(X,Z)-1)return false;if(Y<MT&&all.some(a=>a.id!=id&&Y<a.y+a.h-.5&&X>a.bb[0]&&X<a.bb[1]&&Z>a.bb[2]&&Z<a.bb[3]&&inR(X,Z,a.R)))return false}return true};
J.b.forEach(b=>b.parts.forEach(q=>q.id=b.id));
// 建物の本体が、手前の建物や丘に隠れているか。いちばん高い部分の屋根の中央と四隅、中ほどの高さを見る
for(const i in O){const q=O[i].b.parts.filter(q=>q.t!='x').sort((a,b)=>b.y+b.h-a.y-a.h||(b.bb[1]-b.bb[0])*(b.bb[3]-b.bb[2])-(a.bb[1]-a.bb[0])*(a.bb[3]-a.bb[2]))[0]||O[i].b.parts[0],[a,b,c,d]=q.bb,p=(u,w,t)=>[lerp(a,b,u),q.y+q.h*t,lerp(c,d,w)];O[i].see=[p(.5,.5,.97),p(.1,.1,.9),p(.9,.1,.9),p(.1,.9,.9),p(.9,.9,.9),p(.5,.5,.5)]}
const shown=id=>{let n=0;return O[id].see.some(p=>seen(...p,id)&&++n>2)};
const OVER=['bar','tmw','d','cr'].map($);
const place=(w,h)=>{const u=OVER.filter(e=>!e.hidden).map(e=>{const r=e.getBoundingClientRect(),o=cv.getBoundingClientRect();return[(r.left+r.right)/2-o.left,(r.top+r.bottom)/2-o.top,r.width/2-6,r.height/2-4]}).filter(a=>a[2]>0)
 ,small=w<560,NB=small?3:7,NA=small?6:11,R0=170,L=[];const pr=(e,a,k,id)=>{V.set(...a);const d=V.distanceTo(cam.position);V.project(cam);L.push({e,a,k,id,d,z:V.z,x:(V.x+1)/2*w,y:(1-V.y)/2*h})};
 for(const i in O)pr(O[i].el,O[i].at.toArray?O[i].at.toArray():O[i].at,i==sel?0:1,i);AREA.forEach(a=>{pr(a.el,a.at,2);L[L.length-1].near=a.near});
 let nb=0,na=0;L.sort((a,b)=>(a.k==0?-1:0)-(b.k==0?-1:0)||a.d-b.d).forEach(o=>{const q=o.e.textContent.length*(o.k==2?7.2:6.3)+9;let ok=o.z<1&&o.x>q&&o.x<w-q&&o.y>14&&o.y<h-14;if(ok&&o.k)ok=names&&(o.k==1?o.d<R0&&nb<NB:o.d>=R0&&o.d<1500&&na<NA&&(ALT()>28||o.near))&&!u.some(a=>Math.abs(a[0]-o.x)<a[2]+q+10&&Math.abs(a[1]-o.y)<a[3]+18)&&seen(...o.a,o.id)&&(o.k!=1||shown(o.id));
  o.e.style.visibility=ok?'visible':'hidden';if(ok){if(o.k==1)nb++;if(o.k==2)na++;u.push([o.x,o.y,q,12]);o.e.style.transform=`translate(${o.x}px,${o.y}px) translate(-50%,-50%)`}})};
// 選んだ建物から大きく離れたら、紹介を閉じる
let near0=0;const leave=()=>{if(!sel||fly){near0=0;return}const d=cam.position.distanceTo(O[sel].at);if(!near0)near0=d;else if(d>near0*1.8+80)pick(null)};
let last=0;(function loop(n){requestAnimationFrame(loop);const raw=Math.min(.6,((n||0)-last)/1000||0),dt=Math.min(.1,raw);last=n||0;if(!seenNow)return;tick(dt,raw);if(!dirty)return;dirty=false;leave();cam.near=Math.max(.8,Math.min(20,ALT()*.03));cam.updateProjectionMatrix();cam.updateMatrixWorld();cull(shade.on);shade.on=0;R.render(scene,cam);place(box.clientWidth,box.clientHeight)})();
if(/[?&]dbg/.test(location.search))window.D={choose,step,hit,end:()=>{if(fly){fly.t=1;tick(0)}},cam,ctl,R,scene,view:k=>view(k,1),setTime,shade,pick,YP,hy,O,cast,aim,pivot,orbit,tilt,go:(a,b,f=50)=>{fly=null;cam.fov=f;cam.position.set(...a);[YP[0],YP[1]]=ang(a,b);aim();shade()}};
})().catch(fail);
}
const go=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){go.unobserve(e.target);start(e.target)}},{rootMargin:'200px'});
document.querySelectorAll('.campus').forEach(e=>go.observe(e));
