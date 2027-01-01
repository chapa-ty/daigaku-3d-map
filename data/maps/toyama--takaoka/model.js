// 富山大学 高岡キャンパスだけの造形。座標はメートル、x=東、y=上、z=南。
// 部品(K)は src/campus.js の KIT。
const H2_=8.8,TC_=[-124.5,-106.2,-87.9].flatMap(x=>[[x,-200.2],[x,-161.8]]).sort((a,b)=>a[1]-b[1]);
const wide=K=>{const {T,J,mat,col,C0,GM,G,X,X_,scene,hy,pts,flatR,mesh}=K;let sd=77;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 GM.as2.color.copy(col(0x696b6c));GM.as.color.copy(col(0x5c5e60));
 // 空から見る時だけ出す物。共通部分は高さ260mをこえると X_ を隠すので、その時に見せる
 const farOnly=m=>{Object.defineProperty(m,'visible',{get:()=>!X_.visible,set(){}});return m};
 const geo=(P,N,C)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new T.Float32BufferAttribute(N,3));else g.computeVertexNormals();if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g};
 const add=(g,m,sh)=>{const o=new T.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=true;scene.add(o);return o};
 const CC=[0xf0f0ee,0xe2e2e0,0x17191c,0x9ea3a7,0x565a5e,0x7e1f1f,0x24406a,0x8fa6b8,0xc9bfa8].map(col);
 // 遠くの霞にとけこませる: 中心から離れるほど透ける
 const fade=m=>{const old=m.onBeforeCompile,key=m.customProgramCacheKey();m.transparent=true;m.onBeforeCompile=q=>{old(q);if(!q.vertexShader.includes('vWP=')){q.vertexShader='varying vec3 vWP;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');q.fragmentShader='varying vec3 vWP;\n'+q.fragmentShader}q.fragmentShader=q.fragmentShader.replace('#include <fog_fragment>','#include <fog_fragment>\ngl_FragColor.a*=1.-smoothstep(700.,1180.,length(vWP.xz));')};m.customProgramCacheKey=()=>'fade'+key;return m};
 // 線: 近くは細い白線、遠くは少し太い面
 {const P=[],q=(x,z,l,w,a,y=.1)=>{const c=Math.cos(a),s=Math.sin(a),v=(u,t)=>{const X=x+c*u+s*t,Z=z-s*u+c*t;return[X,hy(X,Z)+y,Z]},A=v(-w/2,-l/2),B=v(w/2,-l/2),D=v(w/2,l/2),E=v(-w/2,l/2);P.push(...A,...D,...B,...A,...E,...D)};
  J.pk.forEach(([x,z,a])=>[-1.28,1.28].forEach(s=>{X.box('line',x+Math.cos(a)*s,.05,z-Math.sin(a)*s,.1,.012,4.8,a);q(x+Math.cos(a)*s,z-Math.sin(a)*s,4.8,.2,a)}));
  J.ds.forEach(([x,z,a])=>{X.box('line',x,.045,z,.15,.012,5,a);q(x,z,5,.4,a)});
  J.xw.forEach(([a,b,c,d])=>{const l=Math.hypot(c-a,d-b),ry=Math.atan2(c-a,d-b);for(let s=.5;s<l-.2;s+=.95)q(a+(c-a)*s/l,b+(d-b)*s/l,.5,3.4,ry)});
  TC_.forEach(([x,z])=>{[-11.9,11.9].forEach(w=>q(x,z+w,.3,11,0,.16));[-5.45,5.45].forEach(u=>q(x+u,z,23.8,.3,0,.16));[-6.4,0,6.4].forEach(w=>q(x,z+w,.25,8.2,0,.16))});
  farOnly(add(geo(P),C0.line))}
 // 車: 近くは形のある車、遠くは箱2つの車
 {const cars=J.pk.filter(a=>a[3]>=0).map(a=>[a[0],a[1],a[2]+(rnd()<.35?Math.PI:0)+(rnd()-.5)*.05,a[3]]);J.ds.forEach((d,i)=>{if(i%9==4){const s=i%2?1:-1;cars.push([d[0]+Math.cos(d[2])*2.2*s,d[1]-Math.sin(d[2])*2.2*s,d[2]+(s>0?0:Math.PI),[0,3,2,0,6][i%5]])}});
  const sh=(p,d)=>{const g=new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))),{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);g.rotateY(-Math.PI/2);return g},bx=(w,h,d,y,z=0)=>new T.BoxGeometry(w,h,d).translate(0,y,z),wh=new T.CylinderGeometry(.31,.31,.2,12).rotateZ(Math.PI/2);
  const join=L=>{const P=[],N=[];L.forEach(g=>{g=g.index?g.toNonIndexed():g;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array)});return geo(P,N)};
  const V=[[join([sh([[-2.1,.3],[-2.14,.72],[-1.95,.95],[-1.1,1.02],[1.15,1],[2,.82],[2.12,.6],[2.08,.3]],1.62),sh([[-1.38,1.42],[-1.25,1.49],[.3,1.5],[.42,1.42]],1.24)]),sh([[-1.75,1],[-1.35,1.43],[.38,1.44],[1.15,1]],1.32)],[join([sh([[-1.66,.3],[-1.7,.95],[-1.6,1.06],[1.2,1.06],[1.62,.9],[1.68,.3]],1.44),sh([[-1.55,1.64],[-1.45,1.74],[.6,1.75],[.72,1.65]],1.2)]),sh([[-1.6,1.04],[-1.52,1.66],[.68,1.67],[1.22,1.04]],1.26)]];
  const wheels=join([[-.72,1.28],[.72,1.28],[-.72,-1.28],[.72,-1.28]].map(([x,z])=>wh.clone().translate(x,.31,z))),body=new T.MeshStandardMaterial({color:0xffffff,roughness:.3,metalness:.3,envMapIntensity:1}),gl=new T.MeshStandardMaterial({color:col(0x1b2529),roughness:.1,metalness:.4,envMapIntensity:1.2});
  const o=new T.Object3D(),M=cars.map(([x,z,a])=>{o.position.set(x,.03,z);o.rotation.set(0,a,0);o.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(hy(x-2,z)-hy(x+2,z),4,hy(x,z-2)-hy(x,z+2)).normalize()));o.position.y+=hy(x,z);o.updateMatrix();return o.matrix.clone()}),put=(g,m,ix,par,cl,sh=true)=>{const I=new T.InstancedMesh(g,m,ix.length);ix.forEach((i,j)=>{I.setMatrixAt(j,M[i]);if(cl)I.setColorAt(j,CC[cars[i][3]])});I.castShadow=sh;I.receiveShadow=true;I.frustumCulled=false;I.matrixAutoUpdate=false;par.add(I);return I};
  const all=cars.map((_,i)=>i);[0,1].forEach(k=>{const ix=all.filter(i=>(i*7%5<2?1:0)==k);put(V[k][0],body,ix,X_,1);put(V[k][1],gl,ix,X_,0)});put(wheels,C0.dark,all,X_,0);
  farOnly(put(join([bx(1.7,.65,4.2,.66)]),body,all,scene,1));farOnly(put(join([bx(1.4,.5,2.2,1.2,-.15)]),gl,all,scene,0));}
 // 林の樹冠: 丸いこぶが並ぶ1枚の面。林のふちでは地面まで下がる
 {const{x0,z0,s,n,r}=J.can,D=new Float32Array(n*n),H=new Float32Array(n*n);r.forEach((e,j)=>{for(let k=0;k<e.length;k+=2)D.fill(99,j*n+e[k],j*n+e[k+1])});
  for(let j=1;j<n;j++)for(let i=1;i<n-1;i++){const a=j*n+i;if(D[a])D[a]=Math.min(D[a],D[a-1]+1,D[a-n]+1,D[a-n-1]+1.4,D[a-n+1]+1.4)}for(let j=n-2;j>0;j--)for(let i=n-2;i>0;i--){const a=j*n+i;if(D[a])D[a]=Math.min(D[a],D[a+1]+1,D[a+n]+1,D[a+n+1]+1.4,D[a+n-1]+1.4)}
  const C=new Float32Array(n*n*3),pal=[[0x33493a,0x2c4134,0x3b5241],[0x3d5740,0x456044,0x395241],[0x55704a,0x4c6746,0x5d784e]].map(a=>a.map(col)),W=Math.abs,ns=(x,z)=>Math.sin(x*.013+1.3)+Math.sin(z*.017+x*.006)+.6*Math.sin((x+z)*.031);
  const PL=K.PLT||pts(J.plate),st=6.3/s;for(let b=1;b*st<n-2;b++)for(let a=1;a*st<n-2;a++){const ci=a*st+(rnd()-.5)*1.5,cj=b*st+(rnd()-.5)*1.5,i0=Math.round(ci),j0=Math.round(cj);if(!(D[j0*n+i0]>0))continue;const x=x0+(ci+.5)*s,z=z0+(cj+.5)*s,inn=K.inside(x,z,PL),q=ns(x,z),t=q>.35?0:q>-1.65?1:2,con=t==0,top=(inn?10.5:con?16:13)+(rnd()-.5)*(con?7:4.5),c=pal[t][Math.floor(rnd()*3)],R=con?2.2:2.5;
   for(let j=Math.max(1,j0-3);j<=Math.min(n-2,j0+3);j++)for(let i=Math.max(1,i0-3);i<=Math.min(n-2,i0+3);i++){const k=j*n+i;if(!D[k])continue;const d=Math.hypot(i-ci,j-cj)/R;if(d>1.45)continue;const h=Math.min(top*(con?1-.52*d:1-.34*d*d),2.2+D[k]*3.6);if(h>H[k]){H[k]=h;const e=.5+.62*Math.max(0,1-d);C[k*3]=c.r*e;C[k*3+1]=c.g*e;C[k*3+2]=c.b*e}}}
  for(let k=0;k<n*n;k++)if(D[k]&&!H[k]){H[k]=3;C[k*3]=.03;C[k*3+1]=.05;C[k*3+2]=.03}
  const m=fade(mat(0xffffff,{p:'canopy',vertexColors:true,roughness:1,env:.3})),B=75;
  for(let bj=0;bj<n;bj+=B)for(let bi=0;bi<n;bi+=B){const ix=[],id=new Map(),P=[],Q=[],v=(i,j)=>{const k=j*n+i;if(id.has(k))return id.get(k);const x=x0+(i+.5)*s,z=z0+(j+.5)*s,a=id.size;id.set(k,a);P.push(x,hy(x,z)+(H[k]||-1.2),z);H[k]?Q.push(C[k*3],C[k*3+1],C[k*3+2]):Q.push(.035,.055,.03);return a};
   for(let j=bj;j<Math.min(n-1,bj+B);j++)for(let i=bi;i<Math.min(n-1,bi+B);i++){if(!(H[j*n+i]||H[j*n+i+1]||H[j*n+n+i]||H[j*n+n+i+1]))continue;const a=v(i,j),b=v(i+1,j),c=v(i+1,j+1),d=v(i,j+1);(i+j)%2?ix.push(a,d,b,b,d,c):ix.push(a,d,c,a,c,b)}
   if(!ix.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Q,3));g.setIndex(ix);g.computeVertexNormals();add(g,m,Math.hypot(x0+(bi+B/2)*s+80,z0+(bj+B/2)*s)<520)}}
 // 高速道路: 上りと下りの車道、中央の緑、白線
 {const S=[],E=[],L=[],off=(l,d)=>l.map((p,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],u=b[0]-a[0],w=b[1]-a[1],k=Math.hypot(u,w);return[p[0]-w/k*d,p[1]+u/k*d]}),sub=l=>{const r=[];for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],k=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/15);for(let j=0;j<k;j++)r.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}r.push(l[l.length-1]);return r},
   band=(l,a,b,out,y)=>{const A=off(l,a),Bb=off(l,b);for(let i=0;i<l.length-1;i++){const q=[A[i],A[i+1],Bb[i+1],Bb[i]].map(p=>[p[0],hy(...p)+y,p[1]]);out.push(...q[0],...q[2],...q[1],...q[0],...q[3],...q[2])}},two=(c,o)=>{return fade(mat(c,o))};
  J.mw.forEach(a=>{const l=sub(pts(a));band(l,-13,-5.5,E,.04);band(l,5.5,6.9,E,.04);band(l,-5.6,5.6,S,.16);[-4.1,3.9].forEach(d=>band(l,d-.14,d+.14,L,.24));const A=off(l,0);for(let i=0;i<l.length-1;i++){if(i%2)continue;band([l[i],[(l[i][0]+l[i+1][0])/2,(l[i][1]+l[i+1][1])/2]],-.24,.04,L,.24)}[-5.9,5.9].forEach(d=>{const o=off(l,d);for(let i=0;i<o.length-1;i++)if(Math.hypot(...o[i])<620)X.box('metal',(o[i][0]+o[i+1][0])/2,.75,(o[i][1]+o[i+1][1])/2,Math.hypot(o[i+1][0]-o[i][0],o[i+1][1]-o[i][1]),.35,.08,Math.atan2(-(o[i+1][1]-o[i][1]),o[i+1][0]-o[i][0]))})});
  const up=(P,m)=>{const N=[];for(let i=0;i<P.length/3;i++)N.push(0,1,0);add(geo(P,N),m)};up(E,two(0x54683f,{p:'grass'}));up(S,two(0x6f7071,{p:'asph'}));up(L,fade(mat(0xe6e6e0,{roughness:.9})));}
 // 田畑の区画
 (J.fld||[]).forEach(([c,L])=>{if(L.length){const k=c.map((v,i)=>Math.round(Math.min(255,v*.56+[14,22,10][i])));flatR(L,fade(mat((k[0]<<16)|(k[1]<<8)|k[2],{p:'soil',amt:.5})),-.2)}});
 // 近くの家の、傾いた屋根(寄棟)
 {const P=[],Q=[],RC=[0x34383d,0x4b413c,0x6e7174,0x4f6480,0x9a9a94,0x70483e].map(col);(J.hse||[]).forEach(([x,z,l,w,a,h,k])=>{const c=Math.cos(a),s=Math.sin(a),L=l/2+.5,W=w/2+.5,r=Math.max(.2,L-W),y=hy(x,z)+h-.05,t=y+W*.5,v=(u,q,Y)=>[x+c*u-s*q,Y,z+s*u+c*q],A=v(-L,-W,y),B=v(L,-W,y),D=v(L,W,y),E=v(-L,W,y),F=v(-r,0,t),H=v(r,0,t),o=RC[k];[[A,F,H],[A,H,B],[D,H,F],[D,F,E],[B,H,D],[E,F,A]].forEach(T3=>T3.forEach(p=>{P.push(...p);Q.push(o.r,o.g,o.b)}))});
  if(P.length){const m=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.75,side:2});add(geo(P,null,Q),m,1)}}
 // 遠くの山: 近い丘、山、雪の残る高い山の3つの輪
 {const E0=c=>{const m=new T.MeshBasicMaterial({color:col(c),fog:false,transparent:true,depthWrite:false,vertexColors:true});return m},RR=[5600,5400,5200],cs=[0xffffff,0xffffff,0xffffff];
  const gr=new T.Group();[2,1,0].forEach((k,o)=>{const P=[],Q=[],I=[],N=360;for(let a=0;a<=N;a++){const t=a/N*6.28319,e=J.sky[a%N][k*2],hh=J.sky[a%N][k*2+1],R=RR[k],x=R*Math.sin(t),z=-R*Math.cos(t),y=Math.max(0,e)*R*1.15,sn=k==2?Math.max(0,Math.min(1,(hh-1500)/700)):0,b=k==2?[.42,.5,.62]:k==1?[.52,.62,.7]:[.5,.6,.64],tp=b.map((v,i)=>v+([.86,.9,.96][i]-v)*sn);P.push(x,-60,z,x,y*.55,z,x,y,z);Q.push(...b,...b,...tp);if(a<N){const i=a*3;I.push(i,i+3,i+1,i+1,i+3,i+4,i+1,i+4,i+2,i+2,i+4,i+5)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(Q,3));g.setIndex(I);const m=E0(cs[k]);m.side=2;m.opacity=[.55,.55,.6][k];const q=new T.Mesh(g,m);q.renderOrder=-5+o;q.frustumCulled=false;
   // 時刻に合わせて明るさを変える。霞の色にとけこませる
   q.onBeforeRender=()=>{const f=scene.fog.color,l=Math.max(.06,Math.min(1,f.r*.3+f.g*.5+f.b*.2));m.color.setRGB(l*.75+f.r*.35,l*.75+f.g*.35,l*.75+f.b*.35)};gr.add(q)});scene.add(gr)}
};
// 建物ができたあとに1度だけ: 大学の外の家の屋根と、木の葉の色を変える
const late=K=>{if(late.on)return;late.on=1;const {T,J,scene,col}=K;
 // アメリカフウの並木: 上ほど細い円すい形(背の高い木の葉の形を、ここだけ先細りにする)
 {const G=new Set();scene.traverse(o=>{if(o.isInstancedMesh&&o.material.alphaTest>.3){const g=o.geometry;g.computeBoundingBox();if(g.boundingBox.max.y>15.5)G.add(g)}});G.forEach(g=>{const p=g.attributes.position,a=p.array;for(let i=0;i<p.count;i++){const y=a[i*3+1],f=Math.max(.1,1.42-1.27*Math.max(0,(y-3)/14.5));a[i*3]*=f;a[i*3+2]*=f}p.needsUpdate=true})}
 const RC=[0x3a3f45,0x554a44,0x8b8e90,0x4f6f96,0xcfcfca,0x7c4a40].map(col);let n=0;
 scene.children.forEach(G=>{const o=G.isGroup&&G.children.length==1&&G.children[0],a=o&&o.geometry&&o.geometry.attributes;if(!a||!a.color||!a.normal||a.normal.itemSize!=4)return;const N=a.normal.array,C=a.color.array;let up=false,c;for(let i=0;i<N.length/4;i++){const u=N[i*4+1]>100;if(!u){C[i*4]*=.8;C[i*4+1]*=.8;C[i*4+2]*=.79}if(u&&!up){c=RC[+(J.rc[n]||0)];n++}up=u;if(u){C[i*4]=c.r*255;C[i*4+1]=c.g*255;C[i*4+2]=c.b*255}}a.color.needsUpdate=true});
 scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!o.isInstancedMesh){const h=o.material.color.getHex();if(h==col(0xaaa89f).getHex()&&!o.geometry.attributes.color&&o.receiveShadow)o.material.color.copy(col(0x666d5c));if(h==col(0x8b8e8e).getHex())o.material.color.copy(col(0x686b6c));if(h==col(0x8f9a78).getHex())o.material.color.copy(col(0x5b6a45))}
  if(o.isInstancedMesh&&o.instanceColor&&o.material.alphaTest>.4){const c=o.instanceColor.array,mm=o.instanceMatrix.array;for(let i=0;i<c.length;i+=3){const g=c[i+1],y=Math.min(c[i],g*.72);c[i]=y*1.05;c[i+1]=g*1.02;c[i+2]=Math.max(c[i+2],g*.4)*1.7}o.instanceColor.needsUpdate=true}});};
// 校舎の部品: かべ=クリーム色のタイル(下の2mは茶色)、階段塔=茶色の箱と切妻の屋根
const FL=J=>J.b.find(b=>b.id=='a1').y;
export default {
flag:Object.fromEntries('a1 a2 a3 a4 a5 a6 b1 b2 b3 b4 b5 c1 c2 c3 c4'.split(' ').map(k=>[k,['noKit','noShutter']])),
skins(K){const {mat,sk,SK,PAT,J,T}=K,F=FL(J).toFixed(2);
 const grid=`vec2 b=q/vec2(1.86,1.32);b.y=(q.y-${F})/1.32;vec2 e=abs(fract(b)-.5);float w=max(fwidth(b.x),fwidth(b.y)),fd=1.-smoothstep(.12,.5,w);vec2 t=abs(fract(q/.105)-.5);float fs=1.-smoothstep(.2,.7,max(fwidth(q.x),fwidth(q.y))/.105);`,fin=`c*=.95+.1*h21(floor(b))*fd;c*=.9+.18*fbm(q*.35);c*=1.-.3*fd*max(smoothstep(.5-.012-w,.5-.004,e.x),smoothstep(.5-.016-w,.5-.006,e.y));c*=1.-.2*fs*max(smoothstep(.4,.48,t.x),smoothstep(.4,.48,t.y));`;
 PAT.canopy=`float w=fwidth(vWP.x)+fwidth(vWP.z),n=vn(vec2(vWP.x+vWP.y*.8,vWP.z-vWP.y*1.1)*1.1)*.6+vn(vec2(vWP.x*.3-vWP.z*.3,vWP.y*.5+vWP.z*.1)*1.7)*.4,m=vn(vWP.xz*.45+vWP.y*.3);c*=mix(1.,.45+1.1*n,1.-smoothstep(.25,1.2,w))*(.7+.6*m);`;
 PAT.gei=`if(vert){${grid}float y=q.y-${F};c=mix(vec3(.205,.143,.110),c,smoothstep(2.03,2.07,y));${fin}c*=1.-.1*smoothstep(.55,.95,vn(vec2(q.x*2.2,q.y*.2)));}else c*=.9+.15*fbm(q*.4);`;
 PAT.geb=`if(vert){${grid}${fin}}else c*=.9+.15*fbm(q*.4);`;
 PAT.pnl=`vec2 b=q/vec2(3.6,1.1);vec2 e=abs(fract(b)-.5);float w=max(fwidth(b.x),fwidth(b.y)),fd=1.-smoothstep(.2,.7,w);c*=.95+.1*fbm(q*.35);c*=1.-.24*fd*max(smoothstep(.5-.008-w,.5-.003,e.x),smoothstep(.5-.012-w,.5-.005,e.y));`;
 PAT.wtl=`vec2 b=q/vec2(.6,.3);b.x+=.5*mod(floor(b.y),2.);float fd=1.-smoothstep(.12,.5,max(fwidth(b.x),fwidth(b.y)));vec2 e=abs(fract(b)-.5);vec2 g=abs(fract((q-vec2(-2.7,0.))/vec2(3.9,4.2))-.5)*vec2(3.9,4.2);float w=max(fwidth(q.x),.01);c*=.93+.1*h21(floor(b))*fd;c*=1.-.2*fd*max(smoothstep(.46,.49,e.x),smoothstep(.43,.48,e.y));c=mix(c,vec3(.30,.15,.11),.75*max(smoothstep(1.89-w,1.89+w,g.x),smoothstep(2.04-w,2.04+w,g.y)));c*=.84+.26*fbm(q*.3);`;
 PAT.tlg=`vec2 e=abs(fract(q/.15)-.5);float fd=1.-smoothstep(.15,.6,max(fwidth(q.x),fwidth(q.y))/.15);c=mix(c,c*1.7,fd*max(smoothstep(.43,.47,e.x),smoothstep(.43,.47,e.y)));c*=.88+.2*fbm(q*1.3);`;PAT.rib=`float u=abs(fract(q.x/.16)-.5),f=1.-smoothstep(.2,.7,fwidth(q.x)/.16);c*=1.-.35*f*smoothstep(.28,.4,u);c*=.85+.25*fbm(q*.8);`;
 PAT.cpv=`vec2 b=q/vec2(.45,.22);b.x+=.5*mod(floor(b.y),2.);float fd=1.-smoothstep(.12,.5,max(fwidth(b.x),fwidth(b.y)));vec2 e=abs(fract(b)-.5);vec2 g=abs(fract((q-vec2(-2.7,0.))/4.4)-.5)*4.4;float w=max(fwidth(q.x),.01);c*=.86+.24*h21(floor(b))*fd;c*=1.-.35*fd*max(smoothstep(.47,.49,e.x),smoothstep(.42,.47,e.y));c=mix(c,c*1.55,max(smoothstep(2.08-w,2.08+w,g.x),smoothstep(2.08-w,2.08+w,g.y)));c*=.78+.4*fbm(q*.25);`;
 const w=(c,p,b,s,o={})=>sk(c,b,{wall:mat(c,{p,amt:.3}),plain:mat(c,{p,amt:.3}),spand:mat(s,{p:'conc',amt:.25}),fr:'bronze',...o});
 Object.assign(SK,{f1b:sk(0xdad3c2,0xe6e0d2),gei:w(0xcabfa9,'gei',0xd9cfba,0x8f9694,{tile:mat(0x836d60,{p:'geb'}),crm:mat(0xcabfa9,{p:'geb'})}),pan:w(0xb9bab6,'pnl',0xc4c5c1,0x9a9b97),met:w(0x8a939b,'pnl',0xa0a8ae,0x6d757c,{wall:mat(0x8a939b,{p:'pnl',roughness:.5,metalness:.35}),fr:'frameD'}),alu:w(0xe3e1da,'plain0',0xe9e7e1,0xc9c7c0,{wall:mat(0xe3e1da,{p:'conc',amt:.15}),fr:'frame'}),crs:w(0xe8dcc0,'plain0',0xeee4cc,0xc9c0a8,{wall:mat(0xe8dcc0,{p:'conc',amt:.15}),fr:'dark'}),wht2:w(0xdddbd3,'conc',0xe5e3dc,0xb9b7b0,{fr:'frame'})});
 Object.assign(K.C0,{wtr:mat(0x26332f,{roughness:.08,metalness:.25,env:1}),brT:mat(0x836d60,{p:'geb'}),crT:mat(0xcabfa9,{p:'geb'}),rfL:mat(0xa3a5a0,{p:'conc'}),wtb:mat(0x2b2a1f,{roughness:.1,metalness:.2,env:.8}),gplt:mat(0x85847f,{p:'conc',amt:.35}),tlk:mat(0x85898a,{p:'tlg'}),gst:mat(0x7c7972,{p:'conc',amt:.6}),cwal:mat(0x9b968a,{p:'rib'}),wht:mat(0xd5d5d0,{p:'conc',amt:.25}),grp:mat(0x3f8f79,{roughness:.35}),grq:mat(0x0f6a50,{roughness:.3}),rfG:mat(0xa4aeb6,{p:'seam',roughness:.5,metalness:.3}),rfB:mat(0x54372f,{p:'siding',roughness:.6}),chB:mat(0x2e1d18,{roughness:.6}),
  rfD:mat(0x4b352c,{p:'conc',amt:.3}),msh:new T.MeshStandardMaterial({color:0x2a211d,transparent:true,opacity:.62,roughness:.7,side:2}),gnD:mat(0x55565a,{p:'conc',amt:.5}),crD:mat(0xe8dcc0,{p:'conc',amt:.15}),sdg:mat(0xc9cbc9,{p:'siding',roughness:.5,metalness:.25}),lvB:mat(0x85786d,{roughness:.45,metalness:.45}),bgF:mat(0xb8a995,{roughness:.5,metalness:.35}),alP:mat(0xe6e6e2,{p:'pnl',roughness:.45,metalness:.2}),tanB:mat(0xcfa877,{p:'conc',amt:.2}),grS:mat(0x9aa89f,{p:'conc',amt:.5}),tln:mat(0xa4aaa6,{p:'conc',amt:.2}),gnt:mat(0x8b8a86,{p:'stone'}),gntL:mat(0xa9a79f,{p:'conc',amt:.5}),gntR:mat(0x6a4038,{p:'conc',amt:.35}),brz:mat(0x4d4438,{roughness:.55,metalness:.45}),glk:mat(0x566a70,{roughness:.2,metalness:.25,env:1.2}),yelw:mat(0xd9a92a,{roughness:.5}),brnP:mat(0x4b3b38,{roughness:.55,metalness:.2}),orW:mat(0xb97a3c,{p:'wood'}),grW:mat(0x8d877b,{p:'wood'}),thatch:mat(0xb09a63,{p:'soil'}),glS:mat(0x9fc4bb,{roughness:.15,metalness:.1,env:1.2})});
},
ex(K){
 const {T,J,mat,SK,C0,PICK,mesh,slab,slabR,edges,at,fe,win,rail,blocked,rnd}=K;
 const PT=(id,i=0)=>J.b.find(b=>b.id==id).parts[i],allE=q=>[...edges(q.R[0]),...q.R.slice(1).flatMap(h=>edges(h,true))];
 const free=(e,d,id,y)=>{const m=at(e,d,1.2);return!blocked(m[0],m[1],id,y)};
 const side=(q,d)=>edges(q.R[0]).filter(e=>({n:-e.nz,s:e.nz,e:e.nx,w:-e.nx})[d]>.85).sort((a,b)=>b.L-a.L)[0];
 const cap=(B,e,H,h=.45,k='wall')=>{B.e(k,e,-.1,e.L+.1,H-.05,H+h,-.25,.1);B.e('dark',e,-.14,e.L+.14,H+h,H+h+.09,-.3,.15)};
 // 2階建ての壁: 灰色の細い帯と、少し奥まった窓。bay=柱の間 w=窓の幅
 const two=(B,id,q,o={})=>allE(q).forEach((e,ei)=>{cap(B,e,q.h);if(e.L<1)return;[q.h-.75,4.35].forEach(y=>y<q.h&&B.e('tln',e,-.1,e.L+.1,y-.09,y+.09,0,.11));if(e.L<2.6||o.no&&o.no(e))return;
  const n=Math.max(1,Math.round(e.L/(o.bay||3.72))),b=e.L/n,w=o.w||1.75;for(let i=0;i<n;i++)for(let f=0;f<(q.f||1);f++){const d=(i+.5)*b;if(!free(e,d-w/2,id,f*4.2+1)||!free(e,d+w/2,id,f*4.2+1))continue;if(o.skip&&o.skip(e,i,f,n,ei))continue;const y=f?5.35:1.0;B.e('dark',e,d-w/2-.08,d+w/2+.08,y-.06,y+1.76,.02,.06);win(B,'c',e,d-w/2,d+w/2,y,y+1.7,w>3?4:2,.28,.06)}});
 // 4階建ての壁: 横に長い窓と、あいだの白い丸柱
 const four=(B,id,q,TW=[],nN=0)=>allE(q).forEach((e,ei)=>{const H=q.h,F=4,h=H/F;cap(B,e,H,.5);if(e.nx<-.9&&(Math.abs(e.p[0]-19)<.05||Math.abs(e.p[0]-18.5)<.05))return;for(let f=1;f<=F;f++)B.e('tln',e,-.1,e.L+.1,f*h-.34,f*h-.12,0,.12);if(e.L<4)return;
  // 階段塔のある所をのぞいた範囲を、柱の間に分ける
  const hit=d=>{const p=at(e,d,-.5);return TW.some(t=>p[0]>t[0]&&p[0]<t[1]&&p[1]>t[2]&&p[1]<t[3])};let s0=0,s1=e.L;while(s0<e.L&&hit(s0))s0+=.1;while(s1>s0&&hit(s1))s1-=.1;if(s1-s0<3)return;if(nN&&e.nz<-.9&&e.L>20){const b=(s1-s0)/nN;for(let i=0;i<nN;i++)for(let f=0;f<F;f++){const d=s0+(i+.5)*b,y=f*h+1.15;B.e('dark',e,d-.95,d+.95,y-.07,y+1.78,.02,.06);win(B,'c',e,d-.87,d+.87,y,y+1.7,2,.28,.06)}return}const n=Math.max(1,Math.round((s1-s0)/5.3)),b=(s1-s0)/n;for(let i=0;i<n;i++)for(let f=0;f<F;f++){if(!free(e,s0+i*b+.9,id,f*h+1)||!free(e,s0+(i+1)*b-.9,id,f*h+1))continue;const w=Math.min(4.3,b-.9),d=s0+(i+.5)*b,y=f*h+1.1;B.e('dark',e,d-w/2-.08,d+w/2+.08,y-.06,y+1.78,.02,.06);win(B,'c',e,d-w/2,d+w/2,y,y+1.72,4,.28,.06)}
  for(let i=1;i<n;i++)if(free(e,s0+i*b,id,9)){const p=at(e,s0+i*b,.05);for(let f=0;f<F;f++)B.cyl('white',p[0],f*h+1.95,p[1],.3,1.95)}});
 // C棟とE棟の西の面: 1m手前に、腰壁と梁と柱の枠。開口のまん中に白い丸い仕切り。op=1階を床まで開ける所
 const fore=(B,e,a,b,H,n,op)=>{const h=H/4,w=(b-a)/n;for(let f=0;f<4;f++){const y=f*h;for(let i=0;i<n;i++){const u=a+i*w,v=u+w,o=!f&&op(i);if(!o)B.e('wall',e,u,v,y,y+1.05,.72,1);B.e('dark',e,u+.25,v-.25,y+(o?0:1.05),y+1.1,0,.03);win(B,'c',e,u+.45,v-.45,y+(o?.1:1.05),y+2.9,o?3:4,.25,.06);B.cyl('white',...(p=>[p[0],y+(o?1.5:1.98),p[1]])(at(e,(u+v)/2,.5)),.42,o?3:1.95)}B.e('wall',e,a,b,y+2.95,y+h,0,1);B.e('tln',e,a,b,y+h-.34,y+h-.12,1,1.08);for(let i=0;i<=n;i++){const d=Math.min(b-.22,Math.max(a+.22,a+i*w));B.e('wall',e,d-.24,d+.24,y,y+h,0,1)}}B.e('wall',e,a,b,H,H+.5,.7,1);B.e('dark',e,a,b,H+.5,H+.59,.65,1.05)};
 // 階段塔: 茶色の平らな箱と、となりのクリーム色の切妻。まっすぐな面に 3×3 の小窓が2つ
 const gl9=(B,e,d,y)=>{B.e('white',e,d-.8,d+.8,y-.8,y+.8,0,.05);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)B.e('glk',e,d+i*.5-.19,d+i*.5+.19,y+j*.5-.19,y+j*.5+.19,.04,.07)};
 const tower=(g,B,id,x0,x1,z0,z1,s,y0,h,nl)=>{// s: 茶色の箱のある側(-1 西, 1 東) x0..x1 は切妻の部分
  const bw=2.9,L=z1-z0,w=x1-x0,a=s<0?x0-bw:x1,cb=a+bw/2,cz=(z0+z1)/2,cx=(x0+x1)/2,bt=h+3.7,ev=h+3.2,ap=ev+w*.42;
  B.box('brT',cb,(y0+bt)/2,cz,bw,bt-y0,L);B.box('dark',cb,bt+.05,cz,bw+.14,.1,L+.14);B.box('tln',cb,h+.05,cz,bw+.1,.2,L+.1);
  const sh=new T.Shape([[-w/2,y0],[w/2,y0],[w/2,ev],[0,ap],[-w/2,ev]].map(p=>new T.Vector2(...p))),G=new T.ExtrudeGeometry(sh,{depth:L+.1,bevelEnabled:false});G.translate(cx,0,z0-.05);const m=mesh(G,C0.crT,g);m.bid=id;PICK.push(m);
  const r=Math.atan2(ap-ev,w/2),l=Math.hypot(ap-ev,w/2)+.12;[-1,1].forEach(k=>{const o=mesh(new T.BoxGeometry(l,.14,L+.3),C0.rfG,g);o.position.set(cx+k*w/4,(ev+ap)/2+.09,cz);o.rotation.z=-k*r});
  B.box('tln',cx,h+.05,cz,w+.08,.2,L+.2);
  [fe(s>0?a+bw:x1,z0,L,'e'),{p:[s<0?a:x0,z1],L,ux:0,uz:-1,nx:-1,nz:0,ry:-Math.PI/2}].forEach(e=>[L/2-1.15,L/2+1.15].forEach(d=>gl9(B,e,d,h+2)));
  if(!nl){const X=cb,Z=z0-.06;[-.25,.25].forEach(u=>B.box('steel',X+u,h+2,Z,.05,3.6,.05));for(let y=h+.5;y<bt;y+=.4)B.box('steel',X,y,Z,.5,.04,.04)}};
 const acu=(B,x,y,z)=>{B.box('steel',x,y+.12,z,2,.24,1.1);B.box('ac',x,y+1,z,1.9,1.5,1);[-.45,.45].forEach(d=>B.cyl('dark',x+d,y+1.77,z,.36,.05))};
 const row=(B,x0,x1,z,y)=>{for(let x=x0;x<=x1;x+=2.5)acu(B,x,y,z)};
 const skyl=(B,x0,z0,x1,z1,y)=>{B.box('metal',(x0+x1)/2,y+.3,(z0+z1)/2,x1-x0,.6,z1-z0);B.box('glk',(x0+x1)/2,y+.64,(z0+z1)/2,x1-x0-.3,.1,z1-z0-.3)};
 // 角柱の列。上に梁
 const colm=(B,x,z,h,w=.95)=>B.box('wall',x,h/2,z,w,h,w);
 // 2階の渡り廊下
 const link=(g,B,id,x0,z0,x1,z1,y0,y1,nine)=>{const s=slab([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y1-y0,y0,C0.crT,g);s.bid=id;PICK.push(s);const L=x1-x0>z1-z0;(L?[fe(x0,z1,x1-x0,'s'),{p:[x1,z0],L:x1-x0,ux:-1,uz:0,nx:0,nz:-1,ry:Math.PI}]:[fe(x1,z0,z1-z0,'e'),{p:[x0,z1],L:z1-z0,ux:0,uz:-1,nx:-1,nz:0,ry:-Math.PI/2}]).forEach(e=>{if(nine){const n=Math.max(1,Math.round(e.L/2.4));for(let i=0;i<n;i++)gl9(B,e,(i+.5)*e.L/n,(y0+y1)/2+.1)}else win(B,'c',e,.3,e.L-.3,y0+1.05,y1-.75,Math.round(e.L/1.5),0,.05);B.e('tln',e,0,e.L,y0+.35,y0+.5,0,.06);B.e('dark',e,-.05,e.L+.05,y1,y1+.1,-.1,.08)});
  const n=Math.max(1,Math.round((L?x1-x0:z1-z0)/5));for(let i=0;i<=n;i++)[.45,-.45].forEach(u=>{const t=i/n;L?colm(B,x0+.5+(x1-x0-1)*t,u>0?z0+.5:z1-.5,y0,.7):colm(B,u>0?x0+.5:x1-.5,z0+.5+(z1-z0-1)*t,y0,.7)})};
 const chimney=(g,B,x,z,y,h)=>{B.box('crT',x,y+h/2,z,2.2,h,2.2);for(let i=1;i<h;i+=1.3)B.box('tln',x,y+i,z,2.23,.05,2.23);[[-.95,-.95],[.95,-.95],[.95,.95],[-.95,.95]].forEach(([a,b])=>B.box('white',x+a,y+h+.35,z+b,.1,.7,.1));const s=new T.Shape([[-1.45,0],[1.45,0],[0,1.2]].map(p=>new T.Vector2(...p))),G=new T.ExtrudeGeometry(s,{depth:2.7,bevelEnabled:false});G.translate(x,y+h+.7,z-1.35);mesh(G,C0.chB,g)};
 const door=(B,e,d,w,h,n=4)=>{B.e('dark',e,d-w/2-.1,d+w/2+.1,0,h+.1,.03,.08);win(B,'ent',e,d-w/2,d+w/2,.05,h,n,.22,.09,0)};
 const canopy=(B,e,d,w,dep,y,t=.6,k='band')=>{B.e(k,e,d-w/2,d+w/2,y,y+t,0,dep);B.e('dark',e,d-w/2-.04,d+w/2+.04,y+t,y+t+.07,0,dep+.04)};
 // 中庭の南のすみ: 2階の張り出しと、下の白い丸柱2本
 const nook=(g,B,id,x0,x1,z0,z1)=>{const s=slab([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],4.6,4.2,C0.crT,g);s.bid=id;PICK.push(s);const e={p:[x1,z0],L:x1-x0,ux:-1,uz:0,nx:0,nz:-1,ry:Math.PI};win(B,'c',e,.5,e.L-.5,5.3,7,2,0,.05);B.box('dark',(x0+x1)/2,8.84,(z0+z1)/2,x1-x0+.1,.1,z1-z0+.1);[x0+.35,x1-.35].forEach(x=>B.cyl('white',x,2.1,z0+.4,.25,4.2));B.box('glk',(x0+x1)/2,1.5,z1-.1,x1-x0-.3,2.9,.1)};
 return {
 a1:(g,B)=>{late(K);const q=PT('a1'),H=q.h;two(B,'a1',q,{w:1.5,bay:3.3,no:e=>e.nx<-.9&&e.L>20||e.nz>.9&&e.L<8&&e.p[0]<20,skip:(e,i,f)=>e.nz>.9&&e.L>15&&f==1});
  // 広場に沿った回廊: 四角い柱が10本、奥の壁に1階と2階の窓
  const w=side(q,'w');B.e('crm',w,-.2,w.L+.2,7.3,8.45,0,4.2);B.e('rfL',w,-.25,w.L+.25,8.45,8.56,0,4.28);B.e('tln',w,-.2,w.L+.2,7.85,8,4.2,4.24);B.e('soff',w,0,w.L,7.24,7.3,.1,4.1);
  for(let i=0;i<10;i++){const p=at(w,.55+i*(w.L-1.1)/9,3.7);colm(B,p[0],p[1],7.3)}for(let i=0;i<9;i++){const d=.55+(i+.5)*(w.L-1.1)/9;win(B,'c',w,d-1.2,d+1.2,.9,2.9,3,.25,.06);win(B,'c',w,d-1.2,d+1.2,5.1,6.7,3,.28,.06);B.e('dark',w,d-1.2,d+1.2,4.5,4.78,.01,.06)}
  // 南の玄関: 車寄せの屋根
  {B.box('band',24,3.9,73.6,8.6,.9,8);B.box('rfL',24,4.38,73.6,8.7,.1,8.1);[[20.4,77],[27.6,77],[20.4,72.5],[27.6,72.5]].forEach(([x,z])=>colm(B,x,z,3.5,.8));const s=edges(q.R[0]).filter(e=>e.nz>.9).sort((a,b)=>b.p[1]-a.p[1])[0];door(B,s,at(s,0,0)[0]<24?24-s.p[0]:s.p[0]-24,4.4,2.9)}
  tower(g,B,'a1',19,25,34,40,-1,H,H);tower(g,B,'a1',19,25,63.5,69.7,-1,0,H);
  {const e=fe(16.1,69.72,2.9,'s');B.e('dark',e,.35,2.55,4.5,6.35,0,.03);win(B,'c',e,.42,2.48,4.55,6.3,5,0,.05);for(let y=4.9;y<6.2;y+=.35)B.e('bronze',e,.42,2.48,y,y+.04,.05,.09);B.e('dark',e,.9,2.5,0,2.5,0,.04)}
  {const s=edges(q.R[0]).filter(e=>e.nz>.9&&e.L>15)[0];[26.2,29.2,32.3,34.9,38].forEach((x,i)=>{const d=s.ux>0?x-s.p[0]:s.p[0]-x;B.e('dark',s,d-.83,d+.83,5.29,7.11,.02,.06);win(B,'c',s,d-.75,d+.75,5.35,7.05,2,.28,.06);if(i==2||i==3)[-.4,.4].forEach(u=>B.e('dark',s,d+u-.22,d+u+.22,7.3,7.55,0,.35))})}
  B.box('wall',17,H+.9,58,2,1.4,3);row(B,28,30,50,H);skyl(B,22,59,24,61,H);
  // 休日・夜間口
  {const e=edges(q.R[0]).filter(e=>e.nx>.9&&e.p[0]>38)[0];canopy(B,e,e.L/2,3.4,1.5,2.9,.3);door(B,e,e.L/2,2,2.5,2)}},
 a2:(g,B)=>{const q=PT('a2'),H=q.h;const E=allE(q);two(B,'a2',q,{w:1.5,bay:3.4,no:e=>e.nx>.9&&e.L>25||e.nz>.9&&e.L>15||e.L<5&&e.nz>.05&&e.nx<-.05});two(B,'a2',PT('a2',1),{w:2.6,bay:4});
  const w=side(q,'e');B.e('crm',w,-.2,w.L+.2,7.3,8.45,0,4.2);B.e('rfL',w,-.25,w.L+.25,8.45,8.56,0,4.28);B.e('tln',w,-.2,w.L+.2,7.85,8,4.2,4.24);B.e('soff',w,0,w.L,7.24,7.3,.1,4.1);
  for(let i=0;i<10;i++){const p=at(w,.55+i*(w.L-1.1)/9,3.7);colm(B,p[0],p[1],7.3)}for(let i=0;i<9;i++){const d=.55+(i+.5)*(w.L-1.1)/9;win(B,'c',w,d-1.2,d+1.2,.9,2.9,3,.25,.06);win(B,'c',w,d-1.2,d+1.2,5.1,6.7,3,.28,.06);B.e('dark',w,d-1.2,d+1.2,4.5,4.78,.01,.06)}
  // 講堂の丸い壁: 2階が張り出し、下に白い丸柱が並ぶ。1階の奥は窓
  {const P=(r,t)=>[-43-r*Math.cos(t),47+r*Math.sin(t)],N=18,o=[],n=[];for(let i=0;i<=N;i++){o.push(P(20.5,i/N*Math.PI/2));n.push(P(18.8,i/N*Math.PI/2))}const s=slab([...o,...n.reverse()],H+.45-4.1,4.1,C0.crT,g);s.bid='a2';PICK.push(s);
   for(let i=0;i<N;i++){const a=o[i],b=o[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),t=(i+.5)/N*Math.PI/2,nx=-Math.cos(t),nz=Math.sin(t),e={p:a,L,ux:(b[0]-a[0])/L,uz:(b[1]-a[1])/L,nx,nz,ry:Math.atan2(nx,nz)};B.e('dark',e,-.05,L+.05,H+.45,H+.54,-.25,.06);B.e('tln',e,0,L,4.25,4.4,0,.06);B.e('tln',e,0,L,H-.8,H-.64,0,.06);}
   for(let i=0;i<=10;i++){const p=P(20,(.02+.96*i/10)*Math.PI/2);B.cyl('white',p[0],2.05,p[1],.25,4.1)}E.filter(e=>e.L<5&&e.nz>.05&&e.nx<-.05).forEach((e,i)=>{if(i%2==0)win(B,'c',e,.4,e.L-.4,.9,2.9,2,0,.05)})}
  tower(g,B,'a2',-29.5,-23.5,20,26,-1,0,H2_);tower(g,B,'a2',-29.5,-23.5,34,40,-1,H2_,H2_);tower(g,B,'a2',-29.5,-23.5,63.5,69.5,-1,0,H2_);
  // 広場に向いた南の面: 茶色の箱の左に横長の窓1つ、1階は茶色の面と、奥まった戸
  {const s=side(q,'s'),D=x=>s.ux>0?x-s.p[0]:s.p[0]-x,Z=(k,a,b,y0,y1,o0,o1)=>{const[u,v]=[D(a),D(b)].sort((m,n)=>m-n);B.e(k,s,u,v,y0,y1,o0,o1);return[u,v]};let[u,v]=Z('dark',-35.9,-32.5,5.1,6.95,.02,.06);win(B,'c',s,u+.1,v-.1,5.17,6.88,4,.28,.06);Z('brT',-35.9,-32.5,0,2.95,0,.1);Z('brT',-42.6,-39,0,2.6,0,.08);[u,v]=Z('dark',-38.8,-36.1,0,2.95,.01,.05);win(B,'ent',s,u+.7,v-.3,.05,2.5,2,.25,.08,0);
   const e=fe(-32.4,69.52,2.9,'s');B.e('dark',e,.35,2.55,4.5,6.35,0,.03);win(B,'c',e,.42,2.48,4.55,6.3,2,0,.05);B.e('dark',e,.9,2.5,0,2.7,0,.04)}
  // 西の通用口
  {const e=edges(q.R[0]).filter(e=>e.nx<-.9).sort((a,b)=>a.p[1]-b.p[1])[0],d=Math.abs(e.p[1]-31.5);canopy(B,e,d,5,3,3.1,.4);door(B,e,d,3.2,2.7)}
  nook(g,B,'a2',-24,-20.8,20,25.4);row(B,-52,-44,34,H);row(B,-52,-47,37,H);B.box('wall',-44,H+1,24,9,2.2-1.2,3);row(B,-58,-55,23,H-1)},
 a3:(g,B)=>{const q=PT('a3'),H=q.h,S=side(q,'s'),N=side(q,'n'),cx=-2.7;allE(q).forEach(e=>cap(B,e,H,.5));
  // 正面: 2階分の高さの柱と、奥の大きなガラス
  B.box('crm',cx,7.9,39.6,31.6,1.3,3.4);B.box('dark',cx,8.6,39.6,31.7,.1,3.5);B.box('tln',cx,8,41.32,31.6,.14,.04);B.box('soff',cx,7.22,39.6,31.4,.06,3.3);B.box('crm',cx,8.9,39.9,13,.9,2.6);
  [-10.6,-7.6,-4.8,-2.05,2.05,4.8,7.6,10.6].forEach(u=>colm(B,cx+u,40.8,7.3,.9));
  const sx=x=>S.ux>0?x-S.p[0]:S.p[0]-x;for(const[a,b,n]of[[-11.5,-7.8,2],[-7.4,-4.8,2],[-4.4,-2.2,2],[-1.8,1.8,3],[2.2,4.4,2],[4.8,7.4,2],[7.8,11.5,2]]){const p=[sx(cx+a),sx(cx+b)].sort((a,b)=>a-b);win(B,'ent',S,p[0],p[1],.1,3.3,n,.25,.05,0);B.e('tln',S,p[0],p[1],3.35,4.5,0,.08);win(B,'c',S,p[0],p[1],4.6,6.9,n,.3,.05,0)}
  // 中庭側: 背の高い窓
  const nx=x=>N.ux>0?x-N.p[0]:N.p[0]-x;[-10,-7,-4.2,-1.4,1.4,4.2,7,10,13].forEach((u,i)=>{const d=nx(cx+u+1);win(B,'c',N,d-1,d+1,.3,6.6,1,.2,.06);if(i)B.e('wall',N,d+1.1,d+1.7,0,7.1,0,.5)});door(B,N,nx(-17.5),3,2.7,3);canopy(B,N,nx(-17.5),5,2.2,3.1,.5);
  tower(g,B,'a3',19,25,20,26,-1,0,H2_)},
 a4:(g,B)=>{const q=PT('a4'),H=q.h,S=side(q,'s'),L=S.L;two(B,'a4',q,{w:1.75,bay:3.6,no:e=>e.nz>.9||e.nx<-.9,skip:(e,i,f,n)=>e.nx>.9&&e.p[1]+e.uz*(i+.5)*e.L/n>-21.5});{const e=side(q,'w'),D=z=>e.uz>0?z-e.p[1]:e.p[1]-z;[1,5.35].forEach(y=>{[[-38.6,-33.2],[-32.2,-26.9]].forEach(([a,b])=>{const u=Math.min(D(a),D(b)),v=Math.max(D(a),D(b));B.e('dark',e,u-.08,v+.08,y-.06,y+1.86,.02,.06);win(B,'c',e,u,v,y,y+1.8,4,.28,.06)});const p=at(e,D(-32.7),.05);B.cyl('white',p[0],y+.9,p[1],.3,2)})}[1,2].forEach(i=>{const p=PT('a4',i);two(B,'a4',p,{w:1.2,bay:3.6,skip:(e,i,f)=>!f||e.nz>.9});const e=side(p,'s');B.e('dark',e,.3,e.L-.2,0,3.3,.01,.05)});
  // 中庭に向いた正面: 柱6本のあいだに、2階分の高さのガラス。まん中に箱形のひさし
  const c=L/2,cs=[.45,3.78,6.9,L-6.9,L-3.78,L-.45];B.e('crm',S,-.1,L+.1,7.3,H+.4,0,.9);B.e('dark',S,-.15,L+.15,H+.4,H+.5,0,.95);
  cs.forEach(d=>B.e('wall',S,d-.42,d+.42,0,7.3,0,.9));[[.95,3.3],[4.25,6.4],[L-6.4,L-4.25],[L-3.3,L-.95]].forEach(([a,b])=>win(B,'c',S,a,b,.5,7.1,2,.16,.1,0)),[1.8,3.2,4.6,5.9].forEach(y=>[[.95,3.3],[4.25,6.4],[L-6.4,L-4.25],[L-3.3,L-.95]].forEach(([a,b])=>B.e('bronze',S,a,b,y-.05,y+.05,.1,.2)));
  win(B,'c',S,7.5,L-7.5,4.6,7.1,3,.3,.1,0);win(B,'ent',S,7.5,L-7.5,.45,3.2,3,.25,.1,0);canopy(B,S,c,5.4,3.2,3.4,1);[c-2.2,c+2.2].forEach(d=>{const p=at(S,d,2.5);colm(B,p[0],p[1],3.4,.8)});
  tower(g,B,'a4',-12.4,-7.8,-26.4,-20,-1,0,H2_);tower(g,B,'a4',2.8,7.4,-26.4,-20,1,0,H2_);
  link(g,B,'a4',-24,-24.5,-15.3,-20.6,4.1,8.2,1);link(g,B,'a4',10.3,-24.5,18,-20.6,4.1,8.2,1)},
 a5:(g,B)=>{const q=PT('a5'),H=q.h,x0=18,x1=54.3;four(B,'a5',q,[[18,25.2,-27,-20.2],[18,25.2,-4.3,2.3],[47.1,54.5,-27,-20.2],[47.1,54.5,-4.3,2.3]],7);const p=PT('a5',1);two(B,'a5',p,{w:2.4,bay:4.4});
  tower(g,B,'a5',20.85,25.2,-26.7,-20.2,-1,0,H);tower(g,B,'a5',20.85,25.2,-4.3,2.2,-1,0,H);tower(g,B,'a5',47.1,51.46,-26.7,-20.2,1,0,H);tower(g,B,'a5',47.1,51.46,-4.3,2.2,1,0,H);
  // 中庭の南東のすみ: 2階が張り出した入口
  nook(g,B,'a5',15.3,18,14.3,19.5);
  // 中庭につながる廊下の、半円のガラスの張り出し
  {const r=5,G=new T.CylinderGeometry(r,r,7.4,28,1,false,0,Math.PI).translate(22.5,3.7,10),m=mesh(G,C0.glk,g);m.bid='a5';PICK.push(m);const t=mesh(new T.CylinderGeometry(r+.35,r+.35,.8,28,1,false,0,Math.PI).translate(22.5,7.7,10),C0.band||SK.gei.band,g);for(let i=0;i<=9;i++){const a=i/9*Math.PI;B.box('white',22.5+Math.sin(a)*r,3.7,10+Math.cos(a)*r,.16,7.4,.16,a)}for(const y of[.3,2.6,4.1,6])for(let i=0;i<14;i++){const a=(i+.5)/14*Math.PI;B.box('white',22.5+Math.sin(a)*r,y,10+Math.cos(a)*r,1.14,.12,.1,a)}}
  link(g,B,'a5',54.3,-22.2,62.5,-19,4.1,7.7);[[41.3,-17.4,46,-16.9],[41.3,-7.7,46,-7.2],[41.3,-17.4,41.8,-7.2],[45.5,-17.4,46,-7.2]].forEach(([a,b,c,d])=>B.box('crT',(a+c)/2,H+.9,(b+d)/2,c-a,1.8,d-b));B.box('dark',43.6,H+.35,-12.3,3.8,.1,9.2);B.box('crT',23.6,H+1.3,-15.4,2.6,2.6,3.4);B.box('dark',23.6,H+2.65,-15.4,2.75,.1,3.55);[36,38.2,40.2].forEach(x=>B.box('crT',x,H-.25,-12.5,.35,.5,11.2));
  
  edges(q.R[0]).forEach(e=>{[.75,1.05].forEach(y=>B.e('metal',e,.3,e.L-.3,H+y,H+y+.05,-.5,-.45));for(let d=.5;d<e.L;d+=2)B.e('metal',e,d-.02,d+.02,H+.4,H+1.1,-.5,-.45)});
  {const w=side(q,'w');fore(B,w,0,w.L,H,3,i=>i==1)}{const s=side(q,'s');door(B,s,s.L*.5,3,2.6,3)}},
 a6:(g,B)=>{const q=PT('a6'),H=q.h;four(B,'a6',q,[[17,20.6,-59,-52],[48.4,52,-59,-52]],9);four(B,'a6',PT('a6',1));{const w=side(PT('a6',1),'w');fore(B,w,0,w.L,H,3,()=>true);const v=edges(q.R[0]).filter(e=>e.nx<-.9&&Math.abs(e.p[0]-18.5)<.05)[0];if(v)fore(B,v,0,v.L,H,1,()=>false)}
  // 北の両すみ: 下まで続く茶色の箱と、その内側の切妻
  tower(g,B,'a6',20.45,24.6,-58.5,-52,-1,H,H,1);tower(g,B,'a6',44.4,48.55,-58.5,-52,1,H,H,1);
  [[18.94,17.5],[50.06,51.5]].forEach(([c,o],k)=>{B.box('brT',c,H/2,-55.25,2.98,H,6.6);const e={p:[c+1.49,-58.55],L:2.98,ux:-1,uz:0,nx:0,nz:-1,ry:Math.PI},w=k?fe(51.49,-58.5,6.5,'e'):0;for(let f=0;f<4;f++){const y=f*H/4+1.15;if(!k){B.e('dark',e,.56,2.42,y-.07,y+1.78,0,.04);win(B,'c',e,.64,2.34,y,y+1.7,2,.28,.05)}else B.e('dark',w,3,3.5,y+.2,y+1.4,0,.05)}});
  // 西の外階段: 網で囲まれた鉄の階段
  B.box('lvB',16.5,7.1,-48.6,.06,14.2,.06);[[16.1,-51.8],[16.1,-48.8],[17.3,-51.8],[17.3,-48.8]].forEach(([x,z])=>B.box('lvB',x,7.2,z,.12,14.4,.12));for(let y=.9;y<14.4;y+=.45){B.box('lvB',16.1,y,-50.3,.03,.05,3);B.box('lvB',16.7,y,-51.8,1.2,.05,.03);B.box('lvB',16.7,y,-48.8,1.2,.05,.03)}for(let z=-51.6;z<-48.8;z+=.3)B.box('lvB',16.1,7.2,z,.025,14.2,.025);for(let f=1;f<4;f++)B.box('steel',16.7,f*H/4,-50.3,1.2,.1,3);for(let f=0;f<4;f++)for(let i=0;i<9;i++)B.box('steel',16.7,f*H/4+.3+i*.42,f%2?-51.4+i*.28:-49.2-i*.28,1,.05,.3);
  B.box('msh',16.08,7.2,-50.3,.02,14.4,3);B.box('msh',16.7,7.2,-51.82,1.2,14.4,.02);B.box('msh',16.7,7.2,-48.78,1.2,14.4,.02);
  // 屋上: 室外機の列と、横に長い銀色の管
  row(B,33,43,-51.5,H);B.cyl('metal',29,H+1.1,-49,.5,7,Math.PI/2,Math.PI/2);B.cyl('metal',41.5,H+1.1,-48.8,.5,9,Math.PI/2,Math.PI/2);[[35,-49.5],[37,-49.5]].forEach(([x,z])=>{B.box('ac',x,H+1.3,z,1.1,2.6,1.3);B.box('ac',x,H+2.8,z-.5,1.1,.8,1.6)});edges(q.R[0]).forEach(e=>{[.75,1.05].forEach(y=>B.e('metal',e,.3,e.L-.3,H+y,H+y+.05,-.5,-.45))});
  {const e=side(q,'e');door(B,e,e.L*.6,2.4,2.6,2);canopy(B,e,e.L*.6,3.6,1.6,2.9,.25)}},
 b1:(g,B)=>{const q=PT('b1'),H=q.h;two(B,'b1',q,{w:2.3,bay:4.1,skip:(e,i,f)=>e.nz>.9&&e.L<13&&!f&&i==1});two(B,'b1',PT('b1',1),{w:1.5,bay:3.5});skyl(B,31.8,29,34.8,31.2,H);skyl(B,55,28.8,63.5,31,H);B.box('wall',50,H+.8,38,3,1.6,2.6);row(B,40,46,23,H);
  {const s=edges(q.R[0]).filter(e=>e.nz>.9&&e.L>10&&e.p[1]>45)[0];if(s)door(B,s,s.L/2,2.4,2.6,2)}B.box('ac',58,.9,14.6,5,1.8,1.6)},
 b2:(g,B)=>{const q=PT('b2'),H=q.h;allE(q).forEach(e=>{B.e('rfB',e,-.4,e.L+.4,H-.5,H+.25,-.3,.45);if(e.L<3)return;const n=Math.round(e.L/4.2),b=e.L/n;for(let i=0;i<n;i++)if(free(e,(i+.5)*b,'b2',1))win(B,'c',e,(i+.5)*b-1.1,(i+.5)*b+1.1,1.1,2.9,2,.3,.05)});
  {const x0=74.3,x1=88.7,z0=12.8,z1=31.7;B.box('rfB',(x0+x1)/2,H+.3,(z0+z1)/2,x1-x0,.3,z1-z0);for(let x=x0+.3;x<x1;x+=.45)B.box('chB',x,H+.5,(z0+z1)/2,.1,.12,z1-z0)}
  {const e=side(q,'s');door(B,e,e.L*.5,2.6,2.6,2)}},
 b3:(g,B)=>{const q=PT('b3'),H=q.h;allE(q).forEach((e,ei)=>{cap(B,e,H,.5);B.e('tln',e,-.1,e.L+.1,H-.72,H-.55,0,.11);if(e.L<4||e.nz<-.9&&e.p[1]<-46)return;const n=Math.round(e.L/4.6),b=e.L/n;for(let i=0;i<n;i++){const d=(i+.5)*b;if(!free(e,d-1.3,'b3',1)||!free(e,d+1.3,'b3',1))continue;if((i*3+ei)%5==2&&Math.abs(e.nz)>.9){B.e('steel',e,d-1.6,d+1.6,0,3.2,.02,.1);for(let y=.25;y<3.1;y+=.25)B.e('dark',e,d-1.55,d+1.55,y,y+.02,.09,.115)}else{B.e('dark',e,d-1.33,d+1.33,1.04,3.06,.02,.06);win(B,'c',e,d-1.25,d+1.25,1.1,3,3,.3,.06)}}});
  const r=PT('b3',1);edges(r.R[0]).forEach(e=>{B.e('metal',e,-.2,e.L+.2,r.h,r.h+.2,-.3,.25);if(e.L>10)win(B,'b',e,.5,e.L-.5,H+.7,r.h-.3,12,0,.05)});
  chimney(g,B,114.4,-35,H,1.5);[[67,-3],[66,-44],[112,-22],[98,-12]].forEach(([x,z])=>{B.box('metal',x,H+.7,z,1.1,1.2,1.1);B.cyl('steel',x,H+1.5,z,.4,.5)});
  // 南東の角: 一段高い箱と、切妻の屋根がのった煙突4本、銀色の横向きの換気
  {const s=slab([[105,-10.5],[118.5,-10.5],[118.5,5],[105,5]],2.1,H,C0.crT,g);s.bid='b3';PICK.push(s);edges([[105,-10.5],[118.5,-10.5],[118.5,5],[105,5]]).forEach(e=>{B.e('dark',e,-.1,e.L+.1,H+2.1,H+2.2,-.25,.08);B.e('tln',e,0,e.L,H+.7,H+.78,0,.04)});[[110.4,3.7],[116.2,3.7],[110.4,-8],[116.2,-8]].forEach(([x,z])=>chimney(g,B,x,z,H+2.1,4.6));[109.5,114].forEach(x=>{B.box('metal',x,H+2.7,-2.5,1.2,1.2,1.6);B.cyl('metal',x,H+3.5,-2.5,.55,3,Math.PI/2)})}
  // 北の端: 茶色の大きな引き戸の面と、暗い出入口。まん中は白い小屋で、こげ茶の屋根
  {const E={p:[130,-50],L:80,ux:-1,uz:0,nx:0,nz:-1,ry:Math.PI},X=x=>130-x,pn=(a,b,c,d)=>{B.e('dark',E,X(b)-.1,X(a)+.1,0,3.75,0,.05);B.e('brT',E,X(b),X(a),.1,3.6,.04,.1);for(let x=a+1.8;x<b-.3;x+=1.8)B.e('dark',E,X(x)-.02,X(x)+.02,.1,3.6,.09,.115);B.e('black' in C0?'black':'dark',E,X(d),X(c),0,3.6,.03,.09)};pn(64.5,75,75.2,77.4);pn(107,117.3,104.2,106.8);
   [[78.2,1],[66.5,1],[105.8,1]].forEach(([x])=>B.box('ac',x,.75,-50.7,.9,1.4,.5));
   const M=PT('b3',2),h=M.h;edges(M.R[0]).forEach(e=>{B.e('rfD',e,-.3,e.L+.3,h-.4,h+.12,0,.35)});B.box('rfD',98.7,h+.06,-42.4,8,.14,9.6);
   const N=side(M,'n'),D=x=>N.ux>0?x-N.p[0]:N.p[0]-x,sp=(a,b)=>[D(a),D(b)].sort((m,n)=>m-n);{const[u,v]=sp(100,102.3);B.e('steel',N,u,v,.1,2.9,.02,.1)}[[95.4,96.5],[97.3,98.4]].forEach(a=>win(B,'c',N,...sp(...a),1.5,2.6,2,0,.05));rail(B,'white',[94.2,-48.4],[99.5,-48.4],0,1);
   B.box('crT',76.6,H+1.5,-41,4.2,2.9,4.2);B.box('dark',76.6,H+3,-41,4.4,.1,4.4);B.box('white',74.45,H+1.4,-41.6,.1,2.1,.9)}
  // 中庭の東の端に立つ、黄色いふたの集じん機
  B.box('ac',99,3.9,3,3,7.2,3);for(const y of[1.6,3,4.4,5.8])B.box('steel',99,y,3,3.06,.06,3.06);B.box('yelw',98.8,6.3,4.75,3.4,.7,.6);rail(B,'yelw',[97.2,5.9],[100.8,5.9],3.4,1);B.box('steel',99,3.35,5.3,3.7,.1,1.4);B.box('metal',102,7.9,2.4,7,1,1);B.cyl('metal',99.4,7.8,2.4,.6,1.4);B.cyl('metal',96.6,.9,1,.35,3,Math.PI/2,Math.PI/2)
  // 北の中庭の集じん機と配管
  B.cyl('metal',93.2,2.6,-41.5,.9,5.2);B.cyl('metal',91,2.3,-41.5,.8,4.6);B.box('metal',92.4,5,-41.5,3.4,.5,.5);[[84,-39.5],[88,-39.5]].forEach(([x,z])=>B.box('ac',x,.9,z,2,1.8,1.4))},
 b4:(g,B)=>{[0,1,2].forEach(i=>{const q=PT('b4',i);allE(q).forEach((e,ei)=>{cap(B,e,q.h,.45);B.e('tln',e,-.1,e.L+.1,q.h-.72,q.h-.55,0,.11);if(e.L<5)return;const n=Math.round(e.L/4.8),b=e.L/n;for(let k=0;k<n;k++){const d=(k+.5)*b;if(!free(e,d-1.3,'b4',1)||!free(e,d+1.3,'b4',1))continue;if(k%2)win(B,'c',e,d-1.1,d+1.1,1.1,2.6,2,0,.05);else{B.e('steel',e,d-1.5,d+1.5,0,3,.02,.1);for(let y=.25;y<3;y+=.25)B.e('dark',e,d-1.45,d+1.45,y,y+.02,.09,.115)}}})});
  // 高い塔1本と、小さい換気口
  chimney(g,B,107.3,27.3,6,9);[[107,16.9],[105,22.8],[107.6,36]].forEach(([x,z])=>{B.cyl('metal',x,7,z,.35,1.2);B.cyl('steel',x,7.7,z,.6,.2)});row(B,110,114,30,6)},
 // 軽金属材料共同研究棟: 平面図と写真に合わせた、外側に柱の出た3階建て
 b5:(g,B)=>{const[q,w]=[0,1].map(i=>PT('b5',i)),H=q.h,F=[0,4.4,8.3],CZ=[5,143,273,403,533,663,793,923].map(p=>-126-(p-5)*.056);CZ[0]=-126.45;CZ[7]=-177;
  const D=e=>z=>e.uz>0?z-e.p[1]:e.p[1]-z,sp=(d,a,b)=>[Math.min(d(a),d(b)),Math.max(d(a),d(b))];
  ['e','w'].forEach(k=>{const e=side(q,k),d=D(e),E=k=='e';
   CZ.forEach((z,i)=>{if(!E&&i>4)B.e('wall',e,d(z)-.4,d(z)+.4,w.h,H,0,.8);else B.e('wall',e,d(z)-.4,d(z)+.4,0,H,0,.8);
    // 柱の両わきの、こげ茶のたてルーバー
    [-1,1].forEach(u=>{const c=d(z)+u*1.02;if(c<.2||c>e.L-.2||!E&&i<3)return;for(let f=-2;f<=2;f++)B.e('lvB',e,c+f*.23-.05,c+f*.23+.05,!E&&i>3?w.h+.4:4.25,H-.15,.72,.98);[4.6,6.4,8.5,10.4,12].forEach(y=>y>(!E&&i>3?w.h:0)&&B.e('steel',e,c-.5,c+.5,y,y+.05,.6,.74))})});
   B.e('wall',e,0,e.L,H-1,H+.05,0,.72);B.e('wall',e,0,e.L,8,8.95,0,.72);if(E)B.e('wall',e,0,e.L,4.15,5,0,.72);else{const[a,b]=sp(d,-126,-155);B.e('wall',e,a,b,4.15,5,0,.72)}
   for(let i=0;i<7;i++){const[a,b]=sp(d,CZ[i],CZ[i+1]);F.slice(1).forEach((y,f)=>{if(!E&&i>3&&!f)return;win(B,'c',e,a+1.75,b-1.75,y+.95,H-1.35<y+3?H-1.2:y+3,3,.25,.05);B.e('steel',e,a+1.6,b-1.6,y+1.3,y+1.34,.62,.66);if(E||i>2)B.e('ac',e,b-2.5,b-1.7,y+.7,y+2.3,.2,.55)})}
   if(E){win(B,'slit',e,...sp(d,-127.6,-132.8),1.1,3.7,6,.25,.05);B.e('dark',e,...sp(d,-134.15,-138.1),0,3.9,.01,.05);win(B,'slit',e,...sp(d,-134.6,-137.7),.05,2.9,4,.25,.08,0);
    win(B,'c',e,...sp(d,-138.7,-140.3),1.1,3,2,.2,.05);win(B,'c',e,...sp(d,-142,-147.4),1.1,3,5,.2,.05);[[-149,-150.6],[-152.6,-154.9],[-156.6,-158.7],[-164.2,-166],[-174.2,-175.3]].forEach(([a,b],i)=>{const[u,v]=sp(d,a,b);i?door(B,e,(u+v)/2,v-u,2.5,i>3?1:2):win(B,'c',e,u,v,1.1,3,2,.2,.05)});[[-159.6,-162.2],[-167,-169.4],[-171,-172.8]].forEach(([a,b])=>win(B,'c',e,...sp(d,a,b),1.1,3,2,.2,.05));[-142.2,-154.4,-169,-176.2].forEach(z=>B.e('steel',e,d(z)-.06,d(z)+.06,0,H,.84,.96))}
   else{[[CZ[1]-.5,CZ[2]+.5],[CZ[2]-.5,-146]].forEach(([a,b])=>win(B,'slit',e,...sp(d,a,b),.1,3.9,5,.25,.05,0));win(B,'slit',e,...sp(d,-127,-133),1,3.7,5,.25,.05);win(B,'c',e,...sp(d,-149.5,-151.5),1.8,3,2,0,.05)}});
  // 南の面: アルミの板を組んだ2枚の大きな面と、まん中の細い窓。1階はガラス
  {const S=side(q,'s'),X=x=>S.ux>0?x-S.p[0]:S.p[0]-x,x0=q.R[0].reduce((m,a)=>Math.min(m,a[0]??a.x),1e9),P=(k,a,b,y0,y1,o0,o1)=>{const[u,v]=[X(a),X(b)].sort((m,n)=>m-n);B.e(k,S,u,v,y0,y1,o0,o1)},top=H-.15,b0=4.3;
   P('wall',101.1,102,0,4.3,0,.75);P('bgF',101.1,102.05,b0,H+.02,0,.95);P('bgF',106.6,107.2,b0,H+.02,0,.95);P('bgF',108.7,109.3,b0,H+.02,0,.95);P('bgF',115.3,115.9,b0,H+.02,0,.95);P('wall',115.9,118,0,H+.05,0,.8);P('wall',107.1,108.8,0,H,0,.55);
   [[102.05,106.6,[.55],[.3,.66]],[109.3,115.3,[.48],[.28,.62]]].forEach(([a,b,m,n])=>{P('alP',a,b,b0+.1,top,.3,.72);[b0,8.25,top-.05].forEach(y=>P('bgF',a,b,y,y+.16,.3,.95));[0,1].forEach(f=>{const y=b0+.1+f*3.95,yy=y+1.55;P('bgF',a,b,yy,yy+.07,.7,.8);m.forEach(t=>P('bgF',a+(b-a)*t-.04,a+(b-a)*t+.04,yy,y+3.9,.7,.8));n.forEach(t=>P('bgF',a+(b-a)*t-.04,a+(b-a)*t+.04,y,yy,.7,.8))})});
   [5.1,9].forEach(y=>{const[u,v]=[X(107.35),X(108.55)].sort((m,n)=>m-n);win(B,'c',S,u,v,y,y+2.5,2,.5,.6);const p=at(S,X(107.95),.75);B.box('white',p[0],y+3.05,p[1],.35,.35,.35)});
   [[102,107.1],[108.8,115.9]].forEach(([a,b],i)=>{const[u,v]=[X(a),X(b)].sort((m,n)=>m-n);win(B,'slit',S,u+.1,v-.1,.1,3.5,i?6:6,.28,.15,0);B.e('dark',S,u,v,3.5,4.15,.1,.3);for(let y=3.6;y<4.1;y+=.13)B.e('frame',S,u+.1,v-.1,y,y+.05,.28,.36)})}
  // 北の面
  {const N=side(q,'n'),L=N.L;B.e('wall',N,-.8,.2,0,H+.05,0,.7);B.e('wall',N,L-.2,L+.8,0,H+.05,0,.7);B.e('wall',N,0,L,H-1,H+.05,0,.6);B.e('wall',N,0,L,8,8.9,0,.6);B.e('wall',N,0,L,4.15,5,0,.6);B.e('wall',N,L/2-.4,L/2+.4,0,H,0,.7);[5.5,9.4].forEach(y=>[L*.25,L*.75].forEach(d=>win(B,'c',N,d-1,d+1,y,y+1.9,2,.2,.05)))}
  edges(q.R[0]).forEach(e=>B.e('metal',e,-.8,e.L+.8,H+.02,H+.12,-.3,.84));
  // 大型実験室: 平屋。シャッターと両開きの戸
  allE(w).forEach(e=>{B.e('wall',e,-.1,e.L+.1,w.h-.9,w.h+.35,0,.5);B.e('metal',e,-.15,e.L+.15,w.h+.35,w.h+.45,-.25,.55);if(e.L<5)return;const d=D(e);
   if(e.nx<-.9){[-155.4,-162.9,-170.1,-177].forEach(z=>B.e('wall',e,d(z)-.4,d(z)+.4,0,w.h,0,.7));const[u,v]=sp(d,-157.9,-162.1);B.e('ac',e,u,v,0,3.8,.02,.12);for(let y=.25;y<3.8;y+=.25)B.e('steel',e,u+.05,v-.05,y,y+.02,.11,.135);win(B,'c',e,...sp(d,-164.3,-168.8),1.5,3.2,4,.2,.05);win(B,'c',e,...sp(d,-171.4,-175.8),1.5,3.2,4,.2,.05)}
   if(e.nz<-.9){const X=x=>e.ux>0?x-e.p[0]:e.p[0]-x,[u,v]=[X(92.3),X(95.7)].sort((a,b)=>a-b);B.e('ac',e,u,v,0,3.8,.02,.12);for(let y=.25;y<3.8;y+=.25)B.e('steel',e,u+.05,v-.05,y,y+.02,.11,.135);door(B,e,X(99.7),1.9,2.5,2)}});
  // 車寄せ: 白いひさしと、すき間をあけて立つ3枚の壁
  B.box('alP',119.9,4,-137.4,4.6,.5,7.2);B.box('wht',119.9,4.28,-137.4,4.7,.08,7.3);[[-134.6,2.6],[-137.4,1.5],[-140.1,2.6]].forEach(([z,l],i)=>B.box(i==1?'lvB':'alP',122.3,2.25,z,.45,4.5,l));[-136.1,-138.6].forEach(z=>B.box('lvB',122.3,2.25,z,.25,4.5,.3));
  // 西の庭: 機械置き場の白い囲いと、砂利の庭
  B.box('wht',95.2,1.1,-154.1,10.4,2.2,.15);B.box('wht',90.1,1.1,-150.6,.15,2.2,7);B.box('wht',95.2,1.1,-147.1,10.4,2.2,.15);B.box('wht',95.2,2.25,-152.5,10.2,.12,3.2);for(let x=91.6;x<100;x+=1.9)B.box('ac',x,1,-149,1.5,1.9,.9);
  // 屋根に並ぶ小さな金具と、換気の機械
  for(let x=103;x<117;x+=2.9)for(let z=-175.5;z<-127;z+=3.1)B.box('steel',x,H+.3,z,.3,.35,.3);for(let x=92;x<100;x+=2.9)for(let z=-176;z<-156;z+=3.1)B.box('steel',x,w.h+.3,z,.3,.35,.3);
  [[112,-173,6,4],[111,-157,3,4],[106,-154,4,3],[106,-147,5,3],[94.5,-172,2.4,4]].forEach(([x,z,a,b])=>{const h=x<101?w.h:H;B.box('ac',x,h+.9,z,a,1.5,b);B.cyl('dark',x,h+1.68,z,.7,.06)});[[105,-168],[107,-166],[109,-168]].forEach(([x,z])=>B.box('metal',x,H+.7,z,.7,.7,7))},
 c1:(g,B)=>{const q=PT('c1'),a=PT('c1',1),H=q.h;two(B,'c1',q,{w:3.2,bay:4.6,no:e=>e.nx>.9});{const e=side(q,'e'),L=e.L,at0=z=>e.uz>0?z-e.p[1]:e.p[1]-z;const S=(a,b)=>[Math.min(at0(a),at0(b)),Math.max(at0(a),at0(b))];
   // 2階: 南の端のガラスの張り出しと、柱形で分けた横長の窓
   {const[u,v]=S(1.3,-5);B.e('crm',e,u,v,4.15,4.9,0,1);B.e('crm',e,u,v,7.5,8.3,0,1);win(B,'ent',e,u+.1,v-.1,4.9,7.5,5,1,.05,0);B.e('dark',e,u,v,8.3,8.38,0,1.05);B.e('glk',e,u,u+.08,4.9,7.5,0,1);B.e('glk',e,v-.08,v,4.9,7.5,0,1)}
   [[-11.9,-15.7],[-16.6,-20.2]].forEach(([a,b])=>{const[u,v]=S(a,b);B.e('dark',e,u-.08,v+.08,5.1,6.95,.02,.06);win(B,'c',e,u,v,5.15,6.9,4,.28,.06)});
   // 1階: カーテンの見える窓、四角いタイルの柱と、奥の暗い通路
   [[-3.2,-5.6],[-6.1,-8.5],[-9,-11.2]].forEach(([a,b])=>{const[u,v]=S(a,b);B.e('dark',e,u-.06,v+.06,.55,3.25,.02,.06);win(B,'cur',e,u,v,.6,3.2,4,.25,.06)});
   [[1.3,-2.6],[-12,-20.3]].forEach(([a,b])=>{const[u,v]=S(a,b);B.e('dark',e,u,v,0,3.6,.01,.04);if(b<-9)win(B,'slit',e,u+1,v-1,1.2,2.9,6,0,.05)});door(B,e,at0(-13.3),1.8,2.5,2);
   [1.1,-2.8,-11.7,-16.1,-20.4].forEach(z=>B.e('wall',e,at0(z)-.35,at0(z)+.35,0,4.2,0,.95));{const[u,v]=S(-11.4,-20.7);B.e('crm',e,u,v,3.6,4.3,0,.95)}}tower(g,B,'c1',-29.5,-23.9,-26.7,-20.5,-1,0,H);
  // 体育室: 高い所に横長の窓、柱形
  allE(a).forEach(e=>{B.e('crm',e,-.1,e.L+.1,a.h-.3,a.h+.25,-.2,.4);B.e('dark',e,-.15,e.L+.15,a.h+.25,a.h+.35,-.25,.45);B.e('tln',e,-.1,e.L+.1,4.3,4.5,0,.1);if(e.L<5)return;if(Math.abs(e.nz)>.9){const X=x=>e.ux>0?x-e.p[0]:e.p[0]-x,Z=(k,a,c,y0,y1,o0,o1)=>{const[u,v]=[X(a),X(c)].sort((m,n)=>m-n);B.e(k,e,u,v,y0,y1,o0,o1);return[u,v]};Z('crT',-39.6,-49.9,0,a.h-.3,0,.9);Z('crT',-59.6,-60.5,0,a.h-.3,0,.9);Z('crT',-68.8,-74,0,a.h-.3,0,.9);Z('crT',-39.6,-74,7.7,a.h-.3,0,.9);[[-49.9,-59.6],[-60.5,-68.8]].forEach(([m,n])=>{const[u,v]=Z('dark',m,n,0,7.7,0,.03);win(B,'slit',e,u+.1,v-.1,.9,3.4,5,0,.06);win(B,'slit',e,u+.1,v-.1,3.6,7.5,5,.3,.06);Z('tln',m,n,0,.8,0,.12)});return}const n=Math.round(e.L/5),b=e.L/n;for(let i=0;i<=n;i++)if(free(e,Math.min(e.L-.3,Math.max(.3,i*b)),'c1',5))B.e('wall',e,Math.max(-.1,i*b-.35),Math.min(e.L+.1,i*b+.35),0,a.h-.3,0,.35);for(let i=0;i<n;i++)if(free(e,(i+.5)*b,'c1',8.9)&&free(e,(i+.5)*b,'c1',7)){win(B,'old',e,i*b+.7,(i+1)*b-.7,7.2,8.8,3,0,.05);if(i%2&&free(e,(i+.5)*b,'c1',1))win(B,'old',e,(i+.5)*b-1,(i+.5)*b+1,.9,1.7,2,0,.05)}});
  link(g,B,'c1',-30.2,3.2,-26,19.5,4.1,7.8);[[-38,-26.2,-26,-25.8],[-38,-8.2,-26,-7.8],[-38.2,-26,-37.8,-8],[-26.2,-26,-25.8,-8]].forEach(([a,b,c,d])=>{B.box('wall',(a+c)/2,H+.25,(b+d)/2,c-a,.5,d-b);B.box('dark',(a+c)/2,H+.53,(b+d)/2,c-a+.1,.07,d-b+.1)})},
 c2:(g,B)=>{const q=PT('c2');allE(q).forEach(e=>{cap(B,e,q.h,.5,'wall');B.e('spand',e,-.05,e.L+.05,0,.4,0,.06);const n=Math.round(e.L/3.5),b=e.L/n;for(let i=0;i<n;i++)for(let f=0;f<2;f++){if(e.nz>.9&&!f&&i==2)continue;win(B,'old',e,(i+.5)*b-1,(i+.5)*b+1,f*3.6+1,f*3.6+2.5,2,0,.05)}B.e('band',e,-.05,e.L+.05,3.55,3.75,0,.12)});const s=side(q,'s'),b=s.L/Math.round(s.L/3.5);door(B,s,2.5*b,2.6,2.6,2);canopy(B,s,2.5*b,4.4,1.8,2.9,.3)},
 c3:(g,B)=>{const q=PT('c3'),H=q.h;allE(q).forEach(e=>{B.e('wall',e,-.1,e.L+.1,H-.1,H+.45,-.2,e.nx>.9?1.3:.15);B.e('white',e,-.15,e.L+.15,H+.45,H+.53,-.25,e.nx>.9?1.35:.2)});
  // グラウンド側: 南の端は緑の網戸の器具置き場、つづいて戸と窓
  {const e=side(q,'e'),D=z=>e.uz>0?z-e.p[1]:e.p[1]-z,S=(a,b)=>[Math.min(D(a),D(b)),Math.max(D(a),D(b))];{const[u,v]=S(-120,-123.6);B.e('dark',e,u,v,0,2.9,.01,.04);for(let y=.1;y<2.9;y+=.28)B.e('green',e,u,v,y,y+.05,.05,.08);for(let x=u;x<v;x+=.4)B.e('green',e,x,x+.04,0,2.9,.05,.09)}[[-125.4,1],[-130,1],[-138.4,1]].forEach(([z])=>{B.e('steel',e,D(z)-.5,D(z)+.5,0,2.1,.02,.07)});[[-127,-128.4],[-132.4,-134.4],[-136,-137.4],[-140,-141.4]].forEach(([a,b])=>win(B,'old',e,...S(a,b),1.5,2.5,2,0,.05));const p=at(e,D(-119.8),1.1);B.box('wall',p[0],H/2,p[1],.25,H,.25);const r=at(e,D(-141.7),1.1);B.box('wall',r[0],H/2,r[1],.25,H,.25)}},
 // 洗心苑: 2階建ての本体、角の丸い高い壁、平屋の翼、石の柱の玄関
 c4:(g,B)=>{const[q,n,w]=[0,1,2].map(i=>PT('c4',i));[q,n,w].forEach((p,pi)=>allE(p).forEach(e=>{const H=p.h;B.e('tanB',e,-.06,e.L+.06,H-.95,H-.2,0,.05);B.e('wall',e,-.1,e.L+.1,H-.2,H+.25,-.2,.12);B.e('metal',e,-.14,e.L+.14,H+.25,H+.33,-.25,.16);if(!pi)B.e('tanB',e,-.06,e.L+.06,3.1,3.6,0,.05);if(e.L<4)return;
   // 西の平屋: 黒い枠の横長の窓が角を回る
   if(pi==2){const m=at(e,e.L/2,.6);if(e.nx>.9)return;const W=Math.min(e.L-.5,6.6),west=e.ux*(e.p[0]+e.ux*e.L/2-e.p[0]),a=e.nx<-.9?0:(e.ux<0?e.L-W:0);B.e('dark',e,a-.04,a+W+.04,.9,2.6,0,.07);win(B,'c',e,a+.02,a+W-.02,1,2.5,5,0,.1);return}
   const m=pi?Math.round(e.L/3.4):e.L>12?4:2,b=e.L/m;for(let k=0;k<m;k++)for(let f=0;f<(pi?1:2);f++)if(free(e,(k+.5)*b-1,'c4',f*3.5+1)&&free(e,(k+.5)*b+1,'c4',f*3.5+1))win(B,'c',e,(k+.5)*b-(pi?.95:1),(k+.5)*b+(pi?.95:1),f?4.2:.95,f?5.75:2.55,2,0,.06)}));
  {const r=1.55,sh=new T.Shape();sh.moveTo(-2,-r);sh.lineTo(2,-r);sh.absarc(2,0,r,-Math.PI/2,Math.PI/2,false);sh.lineTo(-2,r);sh.absarc(-2,0,r,Math.PI/2,Math.PI*1.5,false);[[C0.crD,7.85,1,0],[C0.tanB,.7,1.015,6.4],[C0.tanB,.7,1.015,2.55]].forEach(([m,h,k,y])=>{const o=mesh(new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:10}).rotateX(-Math.PI/2).scale(k,1,k),m,g);o.position.set(-35,y,-251.4);o.bid='c4';PICK.push(o)})}
  B.box('grS',-36,3.15,-257.6,4.6,.6,5.4);B.box('crD',-36,3.75,-257.5,4.2,.65,5);B.box('metal',-36,4.1,-257.5,4.4,.08,5.2);[[-38,-260],[-34,-260],[-38,-257.6],[-34,-257.6]].forEach(([x,z])=>B.box('grS',x,1.45,z,.55,2.9,.55));B.box('wall',-36,1.5,-254.6,4.4,3,.3);{const e={p:[-33.8,-254.75],L:4.4,ux:-1,uz:0,nx:0,nz:-1,ry:Math.PI};door(B,e,2.2,2.4,2.3,2)}B.cyl('steel',-25,8.6,-248,.03,3)},
 }
},
ground(K){
 wide(K);
 const {T,J,mat,C0,G,GM,X,X_,mesh,flatR,pts,rail,sheet,run,beam,scene,hy}=K;const W=(c,p,o)=>mat(c,{p,...o});
 // 地面: 下の色、れんがの道、広場、中庭、歩道、犬走り
 flatR(J.plz,W(0xbab7aa,'wtl'),.07);flatR(J.crt,W(0x64615b,'cpv'),.066);flatR(J.wing,W(0x74736e,'conc',{amt:.6}),.06);flatR(J.brk,W(0x765850,'paver'),.064);flatR(J.pth,W(0x8f8a80,'conc',{amt:.6}),.058);flatR(J.apr,W(0xa09c92,'conc',{amt:.6}),.045);
 if(J.wood.length)flatR(J.wood,W(0x47602f,'forest'),-.19);
 const put=(geo,m,x,y,z,ry=0,abs=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,abs?y:hy(x,z)+y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;(abs?FX:X_).add(o);return o},Y0=FL(J);
 const FX=new T.Group();scene.add(FX);// いつも見える物
 const wat=(w,l,x,y,z)=>{const o=put(new T.PlaneGeometry(w,l).rotateX(-Math.PI/2),C0.wtr,x,y,z);o.castShadow=false;return o};
 const bx=(k,x,y,z,w,h,d,ry=0)=>put(new T.BoxGeometry(w,h,d),C0[k],x,y,z,ry,1);// 高さを絶対値で置く
 // 正面の広場の南の端: 両はしが斜めの敷石と段。まん中は、背の高い御影石の壁にかこまれた水盤
 {const t=Y0-.05+.03,g=2.7,ex=(P,y0,y1,m)=>{const q=new T.Mesh(new T.ExtrudeGeometry(new T.Shape(P.map(a=>new T.Vector2(a[0],-a[1]))),{depth:y1-y0,bevelEnabled:false}).rotateX(-Math.PI/2),m);q.position.y=y0;q.castShadow=q.receiveShadow=true;FX.add(q)},mir=P=>P.map(([x,z])=>[-5.4-x,z]).reverse(),pv=W(0xbab7aa,'wtl');
  const A=[[-18.5,99.6],[-3.85,99.6],[-3.85,104.75],[-8.75,104.75],[-8.75,107.3],[-18.9,107.3],[-20.2,104.4],[-18.5,100.6]];[A,mir(A)].forEach(P=>ex(P,1.5,t,pv));
  for(let i=0;i<5;i++){const z=107.3+i*.46,l=q=>-18.9+(q-107.3)*.6,P=[[l(z),z],[-8.75,z],[-8.75,z+.46],[l(z+.46),z+.46]];[P,mir(P)].forEach(P=>ex(P,1.5,t-(i+1)*.145,C0[i%2?'gntL':'gnt']))}
  const wl=(x0,z0,x1,z1,y)=>bx('gnD',(x0+x1)/2,(1.2+y)/2,(z0+z1)/2,x1-x0,y-1.2,z1-z0),T0=t+.14;wl(-9,104.7,-3.75,105.2,T0);wl(-1.65,104.7,3.6,105.2,T0);wl(-9,105.2,-8.5,109.9,T0);wl(3.1,105.2,3.6,109.9,T0);
  const pl=(w,l,x,y,z)=>{const o=put(new T.PlaneGeometry(w,l).rotateX(-Math.PI/2),C0.wtb,x,y,z,0,1);o.castShadow=false},wy=g-.38;pl(11.8,5.2,-2.7,wy,107.5);{const w=new T.Mesh(new T.CircleGeometry(5.8,40,Math.PI,Math.PI).rotateX(-Math.PI/2).scale(1,1,.17),C0.wtb);w.position.set(-2.7,wy,109.9);FX.add(w);for(let i=1;i<25;i++){const a=Math.PI*(i+.5)/26,x=-2.7-5.75*Math.cos(a),z=109.9+1*Math.sin(a);bx('gst',x,g-.16,z,.66,.55,.4,Math.atan2(Math.cos(a)*1,Math.sin(a)*5.75)*-1)}}
  // 落ち口、石の輪、左手前の小さい丸い水盤
  bx('gst',-2.7,t-1.02,105,2,.16,1);bx('wtr',-2.7,t-.93,105,1.7,.03,1);bx('gst',-2.7,(t-1.1+1.2)/2,104.85,2.1,t-1.1-1.2,.3);
  const c=new T.Mesh(new T.TorusGeometry(1.45,.48,14,40).rotateX(Math.PI/2),C0.gplt);c.position.set(-2.7,wy+.62,107.1);c.castShadow=c.receiveShadow=true;FX.add(c);put(new T.CylinderGeometry(1.25,1.15,.5,32),C0.gst,-2.7,wy+.2,107.1,0,1);put(new T.CylinderGeometry(1.4,1.4,.1,32),C0.wtb,-2.7,wy+.72,107.1,0,1);
  put(new T.CylinderGeometry(.78,.74,.3,28),C0.gplt,-6.4,wy+.1,107.5,0,1);put(new T.CylinderGeometry(.62,.62,.04,28),C0.wtb,-6.4,wy+.26,107.5,0,1)}
 // 広場のまん中の水路と、円い池、赤い御影石の台に立つ青銅の碑
 // 水路は敷石より低く、南ほど深い。南の底には丸い石
 {const t=Y0-.02,n=7,z0=57,z1=104.7,L=(z1-z0)/n;for(let i=0;i<n;i++){const y=t-.3-.55*i/(n-1),z=z0+(i+.5)*L;bx('gst',-2.7,y-.2,z,2.1,.3,L);bx('wtr',-2.7,y,z,1.76,.04,L-.05);if(i){bx('gst',-2.7,y+.05,z-L/2+.15,1.8,.18,.3)}if(i<5)for(let k=0;k<2;k++)[-.55,0,.55].forEach(u=>bx('gntL',-2.7+u,y+.08,z-L/4+k*L/2,.36,.22+(u?0:.1),.36))}
  [-1,1].forEach(u=>{bx('tlk',-2.7+u*1.02,t-.5,(z0+z1)/2,.3,1.3,z1-z0);X.box('gntR',-2.7+u*1.45,.085,78.4,.14,.02,43.4)});bx('tlk',-2.7,t-.5,z0-.1,2.3,1.3,.25);
  {const N=620,I=new T.InstancedMesh(new T.IcosahedronGeometry(.13,0).scale(1.25,.6,1),C0.gst,N),o=new T.Object3D();for(let i=0;i<N;i++){const u=i%11,v=Math.floor(i/11);o.position.set(-3.52+u*.164+(v%2)*.08,t-.8+(v<28?.07:0),91.2+v*.235);o.rotation.y=i*1.7;o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.receiveShadow=true;I.frustumCulled=false;FX.add(I)}
  const r=new T.Mesh(new T.TorusGeometry(3.75,.32,8,48).rotateX(Math.PI/2).scale(1,.75,1),C0.gntL);r.position.set(-2.7,hy(-2.7,51.8)+.26,51.8);r.castShadow=true;X_.add(r);const w=new T.Mesh(new T.CircleGeometry(3.65,48).rotateX(-Math.PI/2),C0.wtr);w.position.set(-2.7,hy(-2.7,51.8)+.24,51.8);X_.add(w);
  X.box('gntR',-2.7,.6,51.8,4.4,.9,2.2);X.box('gntR',-2.7,1.2,51.8,3.3,.5,1);X.box('brz',-2.7,2.9,51.8,2.9,3,.34);X.box('brz',-1.9,3,52.02,.12,3.3,.2);X.box('brz',-2.2,3.5,52.04,2.6,.12,.2);X.box('brz',-3,3.9,52.03,.9,.35,.25,.3)}
 // 植えます: 灰色のタイルの低い縁
 const pit=(x,z,w,d,h=.5)=>{[[0,-d/2,w,.3],[0,d/2,w,.3],[-w/2,0,.3,d],[w/2,0,.3,d]].forEach(([a,b,c,e])=>X.box('tlk',x+a,h/2,z+b,c,h,e));X.box('crA',x,h/2-.05,z,w-.2,h-.1,d-.2)};C0.crA=W(0x566b36,'grass');C0.crB=W(0x475f2e,'forest');C0.mulch=W(0x4c382a,'soil');
 const ball=(x,z,r,h,m='crB')=>{const o=put(new T.IcosahedronGeometry(1,2).scale(r,h,r),C0[m],x,h*.55,z);return o};
 J.pit.forEach(([x,z],i)=>pit(x,z,i%2?4.2:3.6,2.6));J.shr.forEach(([x,z])=>{pit(x,z,4.4,2.6);ball(x,z,1.9,.75)});
 // 四角いガラスの笠の外灯
 const sq=(x,z)=>{X.box('brnP',x,2.1,z,.18,4.2,.18);X.box('brnP',x,4.2,z,1.5,.1,.1);[-.5,.5].forEach(u=>{X.box('lampG',x+u,4.48,z,.62,.45,.62);X.box('brnP',x+u,4.74,z,.7,.06,.7)})};[[-12.5,46],[7,46],[-12.5,58],[7,58],[-12.5,70],[7,70],[-12.5,84],[7,84],[-12.5,97],[7,97]].forEach(a=>sq(...a));
 const dbl=(x,z)=>{X.box('brnP',x,2.4,z,.2,4.8,.2);X.box('brnP',x,4.7,z,1.7,.1,.1);[-.75,.75].forEach(u=>{X.box('lampG',x+u,4.55,z,.55,.26,.55);put(new T.ConeGeometry(.62,.35,4,1).rotateY(Math.PI/4),C0.brnP,x+u,4.92,z)})};[[-10,1],[6,1],[-10,15],[6,15]].forEach(a=>dbl(...a));
 // 中庭の松: 枝は段々(葉は campus.json の小さな木を重ねた物)
 {X.cyl('brnP',-2,2.2,8,.32,3.6);X.cyl('brnP',-1.8,5,8.1,.2,2.6);[[0,1.7,3.1],[1.25,1.8,3.4],[2.5,1.6,3],[3.8,1.9,3.2],[5,1.7,3.3],[.6,1.2,4.9],[2.7,1.2,5.1],[4.8,1.1,5]].forEach(([a,l,y])=>put(new T.CylinderGeometry(.07,.13,l*1.5,6).rotateZ(Math.PI/2-.25).translate(l*.7,0,0),C0.brnP,-2,y,8,a))}
 // 中庭: 円い植えますの大きな木、木のベンチ、御影石の低い台
 {const o=put(new T.CylinderGeometry(4.3,4.3,.55,48),C0.tlk,-2,.27,8);put(new T.CylinderGeometry(3.85,3.95,.3,48),C0.mulch,-2,.5,8);const bench=(x,z,a,b=1)=>{const c=Math.cos(a),s=Math.sin(a);[-.18,0,.18].forEach(u=>X.box('orW',x+s*u,.44,z+c*u,1.8,.05,.15,a));if(b)[.62,.8].forEach((h,i)=>X.box('orW',x-s*.3,h,z-c*.3,1.8,.13,.05,a));[-.7,.7].forEach(u=>X.box('dark',x+c*u,.21,z-s*u,.07,.42,.44,a))};
  for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;bench(-2+Math.sin(a)*5.7,8+Math.cos(a)*5.7,a,i%2)}[[-12,-3.5,.1],[9,-3.5,-.1],[-13.5,7,1.57],[13,8,1.57]].forEach(([x,z,a])=>{X.box('gnt',x,.24,z,4.4,.26,1.9,a);X.box('grW',x,.4,z,4.4,.06,1.7,a)});
  // 図書館の前: 左右の弓形の池と、まん中の段、2つの御影石の柱
  const cx=-2.7,cz=-25,A=(r,a)=>[cx+r*Math.sin(a),cz+r*Math.cos(a)];[-1,1].forEach(s=>{const P=[],R0=14.6,a0=.27,a1=1.06;for(let i=0;i<=14;i++)P.push(A(R0,s*(a0+(a1-a0)*i/14)));const q=[...P,[cx+s*9.7,-17.9],[cx+s*9.7,-13.9],[P[0][0],-13.9]];flatR([[q.flat()]],C0.wtb,.1,X_);q.forEach((p,i)=>{const n=q[(i+1)%q.length];beam('tlk',p,n,0,.45,.42)});const Q=[];for(let i=0;i<=10;i++)Q.push(A(12.6,s*(.33+.3*i/10)));Q.slice(1).forEach((p,i)=>beam('tlk',Q[i],p,0,.34,.3))});
  // 入口の前の石の台と、三方へ折れる段。台の角に石の柱、わきから斜めの低い縁
  [[3.5,-9.5,.42,4.5],[4.5,-8.6,.28,5.2],[5.5,-7.7,.14,5.9]].forEach(([w,z,h,b])=>{const P=[[-b,-14],[b,-14],[w+.0,-11],[w,z-.6],[w-.6,z],[-w+.6,z],[-w,z-.6],[-w,-11]];const o=new T.Mesh(new T.ExtrudeGeometry(new T.Shape(P.map(a=>new T.Vector2(a[0],-a[1]))),{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),C0.gst);o.position.set(cx,hy(cx,-11),0);o.castShadow=o.receiveShadow=true;X_.add(o)});
  [-1,1].forEach(s=>{X.box('gst',cx+s*3,.95,-10.1,.75,1.1,.75);put(new T.ConeGeometry(.54,.25,4,1).rotateY(Math.PI/4),C0.gst,cx+s*3,1.62,-10.1);beam('tlk',[cx+s*3.45,-10.3],[cx+s*6,-13.7],.3,.42,.3)})
  // ホールの北の、竹の棚とつつじ
  ;for(let x=-11;x<13;x+=.55)X.box('grW',x,1.05,23.2,.07,.05,2.6);[22.1,24.2].forEach(z=>X.box('grW',1,1,z,24,.07,.07));X.box('crB',1,.3,21.4,24,.6,.9);X.box('gntL',1,.2,20.7,24.4,.4,.35);X.box('crB',-27.6,.45,-2.5,.1,.1,.1)}
 C0.tgl=new T.MeshStandardMaterial({color:0x2c3a3b,transparent:true,opacity:.5,roughness:.1});
 // 旗ざお3本、学部のガラスの看板、旧校名の石碑
 {[17,19.6,22.2].forEach((x,i)=>{X.cyl('white',x,5.5,96.5,.07,11);put(new T.SphereGeometry(.13,10,8),C0.white,x,11.1,96.5)});X.box('white',23.1,10,96.5,1.7,1.1,.03);X.box('tlk',25,.2,105,5.6,.4,.7);X.box('glS',26.3,1.4,105,2.6,2,.1);X.box('tgl',23.7,1.2,105,2.3,1.6,.08);X.box('gnt',-27,.3,101,3.2,.6,1.3);X.box('gnt',-27,1.05,101,2.5,1.1,.4)}
 const sign=(s,w,h,x,y,z,c='#1f3f3a',ry=0)=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.round(1024*h/w);const q=cv.getContext('2d');q.font='700 100px "Hiragino Sans","Yu Gothic",sans-serif';q.fillStyle=c;q.textAlign='center';q.textBaseline='middle';const L=s.split('\n'),k=Math.min(...L.map(t=>960/q.measureText(t).width),cv.height/(L.length*125));L.forEach((t,i)=>{q.setTransform(k,0,0,k,512,cv.height*(i+.5)/L.length);q.fillText(t,0,0)});const t=new T.CanvasTexture(cv);t.encoding=T.sRGBEncoding;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,hy(x,z)+y,z);m.rotation.y=ry;scene.add(m)};
 sign('School of Art and Design\n芸術文化学部',2.1,.7,26.3,1.6,105.08);sign('g',2,1.5,23.7,1.2,105.06,'#15191b');sign('高岡短期大学',2.1,.5,-27,1.1,101.22,'#26282a');
 // 正門わきの、縦すじのある曲がった低い壁
 [[[-18.5,100.6],[-24,102.9],[-29.3,106.5],[-33,110.4]],[[13,100.6],[18.5,102.9],[24,106.5],[28,110.4]]].forEach(L=>L.slice(1).forEach((p,i)=>{beam('cwal',L[i],p,0,.85,.35);beam('dark',L[i],p,.85,.06,.4)}));
 // 前の通り: 歩道、白線、バス停、電柱
 flatR([[[-141,110.2,138,110.2,138,116.6,-141,116.6]],[[-141,126.2,138,126.2,138,134,-141,134]]],W(0x8a8881,'conc',{amt:.5}),.03);
 {const ln=(x0,x1,z,w=.18)=>{for(let x=x0;x<x1;x+=20)flatR([[[x,z-w/2,Math.min(x1,x+20),z-w/2,Math.min(x1,x+20),z+w/2,x,z+w/2]]],C0.line,.06)};[118.2,125.2].forEach(z=>{ln(-300,22,z);ln(31,300,z)});for(let x=-300;x<300;x+=10)if(x<18||x>32)ln(x,x+5,121.7)}
 X.box('brnP',-25,2.6,128.2,8.4,.14,1.9);[-28.8,-25,-21.2].forEach(x=>X.cyl('brnP',x,1.3,128.9,.07,2.6));X.box('glS',-25,1.3,128.95,7.6,1.5,.05);[-62,-29,15,58,100].forEach(x=>{X.cyl('gntL',x,5.5,129.6,.16,11);X.box('steel',x,10.3,129.6,.12,.12,2)});
 // 通りの南の屋外プールと、丸い屋根の建物(形と高さは航空写真からの推定)
 {const y0=hy(-10,165),b=(k,x0,z0,x1,z1,a,h)=>bx(k,(x0+x1)/2,y0+(a+h)/2,(z0+z1)/2,x1-x0,h-a,z1-z0);flatR([[[-80,134,80,134,80,168,-80,168]]],W(0xb5b6b2,'conc',{amt:.35}),.06);flatR([[[32,168,81,168,81,285,32,285]],[[-20,262,32,262,32,285,-20,285]]],W(0x6c6e6f,'asph'),.05);flatR([[[-57,135,-30,135,-10,140,-4,142,-20,145,-38,141,-56,143]],[[30,135,58,135,52,142,38,144,24,142]]],W(0x5f7a3c,'grass'),.1);
  b('wht',-78,135,-70,165,-1,4);b('wht',68,134,77,156,-1,4);b('wht',-60,156,-20,168,-1,5);b('wht',-20,156,-2,262,-1,5.4);b('wht',-73,173,-61,258,-1,4.5);b('wht',-61,168,-20,178,-1,2.4);b('wht',-61,178,-54,262,-1,2.4);b('wht',-29,178,-20,262,-1,2.4);b('wht',-54,227,-29,241,-1,2.4);b('wht',-54,260,-29,266,-1,2.4);b('grp',-54,178,-29,227,-1,2.1);b('grq',-54,241,-29,260,-1,2.1);b('wht',-12,158.6,64,159.4,-1,6);b('wht',-1,244,32,262,-1,7);b('wht',-2,167,32,244,-1,8);b('dark',-2.05,166.9,32.05,244.05,5.2,7);
  const P=[];for(let i=0;i<=16;i++)P.push([-17+34*i/16,4.5*Math.sin(i/16*Math.PI)]);const G=new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:77,bevelEnabled:false});const o=new T.Mesh(G,C0.rfG);o.position.set(15,y0+8,167);o.castShadow=o.receiveShadow=true;FX.add(o)}
 // 横断歩道
 J.xw.forEach(([a,b,c,d])=>{const l=Math.hypot(c-a,d-b),ry=Math.atan2(c-a,d-b);for(let s=.5;s<l-.2;s+=.95)X.box('line',a+(c-a)*s/l,.075,b+(d-b)*s/l,3,.012,.48,ry)});
 // 黄色いしま: 駐車場の通路の端、D棟の南の道
 C0.wallK=W(0x6f6f69,'conc');C0.yel=mat(0xc79a3a,{roughness:.9});const hat=(x0,z0,x1,z1)=>{for(let x=x0;x<x1;x+=1.1)X.box('yel',x+.5,.07,(z0+z1)/2,.13,.012,Math.hypot(z1-z0,1.6),.5)};[[-97,7,-88,13.5],[-91,18,-88,29],[-122,4.6,-113,6],[-106,4.6,-97,6],[-122,-43,-113,-37],[-106,-43,-97,-37],[104,8.6,121,10.4],[89.8,54.5,95.2,59],[-139,7,-136,13]].forEach(a=>hat(...a));
 // 用水: 両側がコンクリートの深い溝。県道ぞいの庭へ、屋根のある小さな橋
 {const p=pts(J.canal),x0=Math.min(...p.map(a=>a[0])),x1=Math.max(...p.map(a=>a[0])),n=Math.ceil((x1-x0)/12);for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n,c=(a+b)/2,l=b-a+.05,y=hy(c,-224)-.1;bx('wallK',c,y-1.55,-229,l,.1,6.3);[-232.2,-225.8].forEach(z=>bx('wallK',c,y-.75,z,l,1.9,.35));const w=new T.Mesh(new T.PlaneGeometry(l,6).rotateX(-Math.PI/2),C0.wtr);w.position.set(c,y-1.25,-229);FX.add(w)}
  const y=hy(-57,-222);bx('gntL',-57,y-.1,-229,3.6,.35,8.4);[-58.7,-55.3].forEach(x=>{rail(X,'brnP',[x,-233],[x,-225],0,1);[-232.6,-229,-225.4].forEach(z=>bx('wood',x,y+1.3,z,.2,2.6,.2))});[-1,1].forEach(k=>{const o=bx('rfG',-57+k*1.1,y+2.95,-229,2.5,.12,9);o.rotation.z=-k*.38})
  rail(X,'metal',[-139,-225.2],[-59.5,-225.2],0,1);rail(X,'metal',[-54.5,-225.2],[136,-225.2],0,1);
  [[-590,-222,-150,-229],[138,-229,720,-240]].forEach(([a,b,c,d])=>flatR([[[a,b-3,c,d-3,c,d+3,a,b+3]]],C0.wtr,.02))}
 const net=(L,h,st=6)=>{for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];sheet('net',a,b,.1,h);run(a,b,st,(x,z)=>X.cyl('green',x,h/2+.1,z,.08,h+.3));[h,h*.5,.15].forEach(y=>beam('green',a,b,y,.05,.05))}};
 // テニスコート6面: 北の3面は砂、南の3面は緑の人工芝
 {const sand=W(0xb7a583,'soil'),gr=W(0x6f8a62,'conc',{amt:.5});flatR([[[-133.5,-219.3,-78.8,-219.3,-78.8,-181,-133.5,-181]]],sand,.05);flatR([[[-133.5,-181,-78.8,-181,-78.8,-142.6,-133.5,-142.6]]],gr,.05);C0.ctS=W(0xb0a081,'soil');
  TC_.forEach(([x,z],i)=>{if(i==3||i==5)X.box('ctS',x,.055,z,11.4,.012,24.4);[-11.9,11.9].forEach(w=>X.box('line',x,.075,z+w,11,.012,.09));[-5.45,-4.1,4.1,5.45].forEach(u=>X.box('line',x+u,.075,z,.08,.012,23.8));[-6.4,6.4].forEach(w=>X.box('line',x,.075,z+w,8.2,.012,.08));X.box('line',x,.075,z,.08,.012,12.8);beam('white',[x-6.2,z],[x+6.2,z],1,.07,.05);sheet('net',[x-6.2,z],[x+6.2,z],.1,1.02);[-6.2,6.2].forEach(u=>X.cyl('dark',x+u,.53,z,.05,1.06))});
  net([[-133.5,-219.3],[-78.8,-219.3],[-78.8,-142.6],[-133.5,-142.6],[-133.5,-219.3]],3.6,4);net([[-133.5,-181],[-78.8,-181]],2.4,4);[[-133,-200],[-79.4,-200],[-133,-162],[-79.4,-162]].forEach(([x,z])=>{X.cyl('steel',x,5,z,.1,10);X.box('lampG',x,10,z,.5,.5,2)})}
 // 多目的グラウンド: 北の高いネット、サッカーのゴール、白線
 net([[-36,-223.6],[129,-223.6]],9,8);net([[-36,-223.6],[-36,-200]],5,6);{const goal=(x,z,s)=>{[-3.66,3.66].forEach(u=>X.cyl('white',x+u,1.22,z,.06,2.44));beam('white',[x-3.66,z],[x+3.66,z],2.4,.12,.12);sheet('net',[x-3.66,z+s*1.9],[x+3.66,z+s*1.9],0,1.6)};goal(1,-214.5,-1)}
 // 軽金属の棟の外まわり: 新しい濃い舗装、低い縁、南の緑地
 flatR(J.dkp,W(0x3d3e41,'asph'),.04);
 beam('curb',[79,-192],[79,-120],0,.25,.25);beam('curb',[79,-192],[127.6,-192],0,.25,.25);rail(X,'metal',[127.8,-192],[127.8,-121],0,1.2);
 // 物置2棟: 縦すじの鋼板の壁、東へ少し下がる屋根、小さな窓
 [[76,-67.5,87.5,-59.5,[[0,80],[0,83.4]],[[1,-63.8]]],[103,-67.5,109,-59.5,[[0,104.6]],[]]].forEach(([x0,z0,x1,z1,N])=>{const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;X.box('sdg',cx,1.55,cz,w,3.1,d);{const P=new T.Shape([[-w/2,0],[w/2,0],[w/2,.25],[-w/2,.75]].map(p=>new T.Vector2(...p)));put(new T.ExtrudeGeometry(P,{depth:d,bevelEnabled:false}).translate(0,0,-d/2),C0.sdg,cx,3.08,cz)}const r=put(new T.BoxGeometry(w+.7,.1,d+.7),C0.rfG,cx,3.64,cz);r.rotation.z=-Math.atan2(.5,w);N.forEach(([,x])=>{X.box('dark',x,1.8,z0-.02,.95,.75,.06);X.box('glk',x,1.8,z0-.05,.8,.6,.04)});if(w>8){X.box('dark',x0-.02,1.8,cz,.06,.75,1.35);X.box('glk',x0-.05,1.8,cz,.04,.6,1.2)}X.box('steel',cx,1.25,z1+.03,2.6,2.5,.06)});
 // 変電設備のまわりの塀(D棟の北)
 [[111.5,-69,6,.15],[108.6,-64,.15,8]].forEach(([x,z,w,d])=>X.box('white',x+2,.9,z,w,1.8,d));
 // 芸術文化学部の学生が作った木の造形: E棟とF棟の北の芝生。場所は2021年秋の空からの動画、形は動画と写真から
 {const th=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);[-.9,.9].forEach(u=>{X.box('orW',x+c*u,.9,z-s*u,.12,1.8,.12);X.box('orW',x+c*u+s*1.8,.25,z-s*u+c*1.8,.12,.5,.12)});X.box('thatch',x+s*.9,1.35,z+c*.9,2.2,.35,3.1,a,.6)};th(50.3,-75.6,2.4);
  const tw=(x,z)=>{for(let i=0;i<12;i++)X.box('grW',x,.15+i*.25,z,1+Math.max(0,i-4)*.24,.1,.18,i*.5)};tw(40.6,-67.8);
  const hut=(x,z,a)=>{X.box('grW',x,.25,z,2.2,.2,2.2,a);for(let i=0;i<7;i++)[-1,1].forEach(k=>X.box('grW',x+Math.sin(a)*k*1.05,.5+i*.28,z+Math.cos(a)*k*1.05,2.2,.16,.07,a));X.box('grW',x,2.5,z,3,.12,3,a)};hut(7.4,-76.5,.3);hut(-10.1,-85.9,1.1);hut(14.9,-60.5,.9);
  // 帆の形、木を組んだ丸い形、多面体、四角いわく
  const sail=(x,z,a)=>[[[-1.7,0],[.5,0],[-1.5,2.6]],[[-.4,0],[1.8,0],[1.9,1.5]]].forEach((p,i)=>put(new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))),{depth:.12,bevelEnabled:false}).rotateX(-.35+.5*i),C0.grW,x,0,z,a+i*.5));sail(18.7,-66,.8);
  const dome=(x,z,r,m)=>{for(let i=0;i<6;i++)put(new T.TorusGeometry(r,.07,5,24,Math.PI),m,x,0,z,i*Math.PI/6);[.25,.5,.75].forEach(t=>put(new T.TorusGeometry(r*Math.sqrt(1-t*t),.06,5,24).rotateX(Math.PI/2),m,x,r*t,z))};dome(26.1,-69.3,1.35,C0.grW);dome(-1.2,-83.8,1.4,C0.brnP);
  put(new T.DodecahedronGeometry(1.1,0),C0.grW,41.9,.9,-87.7,.4);put(new T.DodecahedronGeometry(.9,0),C0.grW,-2.1,.7,-48.6,.4);
  const cube=(x,z,a)=>{[.1,1.7].forEach(y=>[-.9,.9].forEach(u=>{X.box('grW',x+Math.cos(a)*u,y,z-Math.sin(a)*u,.14,.14,1.9,a);X.box('grW',x+Math.sin(a)*u,y,z+Math.cos(a)*u,1.9,.14,.14,a)}));X.box('grW',x,.9,z,1.7,.1,1.7,a)};cube(-5.2,-75.4,.4);cube(.8,-87.8,.9)}
 // 西の芝生の東: 掘り下げた水場。石積みの壁が直角に折れ、歩道側は白い縁の弧。南は図書館のわきまで細い溝が続く
 {C0.gntW=W(0x8d8a82,'stone');const y=hy(-27,-85)+.03;J.pool.map(pts).forEach(P=>{P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)return;const ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),arc=Math.abs(b[0]-a[0])>.2&&Math.abs(b[1]-a[1])>.2;bx(arc?'gntL':'gntW',(a[0]+b[0])/2,y-.5+(arc?.06:.02),(a[1]+b[1])/2,l+.3,1.25+(arc?.1:.05),arc?.5:.36,ry)});
  const S=new T.Mesh(new T.ShapeGeometry(new T.Shape(P.map(p=>new T.Vector2(p[0],-p[1])))).rotateX(-Math.PI/2),C0.wtb);S.position.y=y-.92;S.receiveShadow=true;FX.add(S)});[[-30,-88.5],[-28.4,-84.5],[-35,-92],[-24.8,-82.5]].forEach(([x,z],i)=>bx('gntL',x,y-.8,z,.7,.45,.55,i))}
 X.box('steel',-81,0,-239.25,6.9,1,5.4);// 用水の北の小屋の基礎
 // 洗心苑の玄関前の白い舗装
 flatR([[[-40.5,-266.2,-32.5,-266.2,-33.75,-259.6,-33.75,-254.7,-39.4,-254.7,-39.4,-259.6]]],W(0xbdb9ae,'conc',{amt:.35}),.065);
 // 洗心苑の庭の池、庭の迷路のような低い石垣
 {const o=put(new T.CircleGeometry(1,28).rotateX(-Math.PI/2).scale(5.4,1,3),C0.wtr,-27,.06,-238.6);o.castShadow=false;for(let i=0;i<22;i++){const a=i/22*6.283;put(new T.DodecahedronGeometry(.42,0).scale(1,.6,1),C0.gnt,-27+5.5*Math.cos(a),.1,-238.6+3.1*Math.sin(a),i)}
  [[-62,-176,-48,-176],[-62,-176,-62,-162],[-62,-162,-57,-162],[-53,-162,-48,-162],[-48,-176,-48,-162],[-59,-173,-51,-173],[-59,-165,-51,-165]].forEach(([a,b,c,d])=>beam('gntL',[a,b],[c,d],0,.5,.35))}
 // 車止めのゲートと門の標識
 [[-134.5,7.2,0],[123,76,0]].forEach(([x,z,a])=>{X.box('white',x,.6,z,.45,1.2,.45,a);X.box('white',x+1.9,1,z,3.6,.1,.08,a);[.9,1.9,2.9].forEach(u=>X.box('red',x+u,1,z,.4,.11,.09,a))});[[-142,16,1.57],[118.5,109,0]].forEach(([x,z,a])=>{X.box('brnP',x,1.1,z,1.7,2.2,.25,a)});
}
};
