// 富山大学 五福キャンパスだけの造形。座標はメートル、x=正門側、y=上、z=手前。
// 部品(K)は src/campus.js の KIT。ほかの大学では、要る項目だけ書けばよい。
export default {
// 棟ごとの例外。own: ex だけで作る / noEnt: 玄関なし / shutter: シャッター / noKit: 屋上設備なし など
flag:{a1:['own'],b1:['slimEnd'],g8:['noEnt','shutter'],g1:['noShutter'],g2:['roofRail'],a9:['noKit','noWin'],a4:['noKit']},
noWin:(id,p)=>p[1]>-231,
// 玄関の寸法。玄関を動かすときは、前の木をよける処理(export_viewer.py の ENTP)も直す
ent:{a2:{st:2,ct:.4},a3:{st:2,ct:.4},b3:{w:4.6,st:4,cd:2.8,ct:.6,ck:'band',sq:.5,ramp:-1,fr:'frame'},b4:{w:4.4,st:3,cd:2.6,ct:.5,ck:'white',sq:.4,ramp:1,fr:'frame'},b5:{st:1},b6:{st:2},b8:{w:4.6,st:3,cd:2.2,ct:.4,ck:'white',ramp:-1,fr:'frame'},
 c1:{w:5,st:4,cd:2.8,ct:.45,ck:'band',sq:.5,ramp:1,rk:'pan',fr:'frame'},c7:{st:1},d3:{w:3.8,st:3,cd:2.2,ct:.3,ck:'white',pk:'red2',fr:'white'},d4:{w:3.6,st:0,cd:0,fr:'frame'},d6:{w:5,st:3,cd:2.4,ct:.6,ck:'wall',pk:'gran',fr:'frameD',sq:.6,ramp:1},d7:{st:2,cd:2.2},
 e4:{w:5,st:5,cd:5.2,ct:1.1,ck:'silv',sq:1.1,ramp:1,fr:'frame'},e5:{st:1},e6:{w:4.6,st:4,cd:3,ct:.7,ck:'dark',pk:'gran',sq:.7,ramp:-1,rk:'wtile',fr:'bronze'},e8:{st:1},e9:{st:1,ct:.4,ck:'white'},f2:{st:1},f3:{st:3,cd:3,ct:.5,sq:.5,ramp:1},
 g5:{st:2},g6:{w:4.4,st:2,cd:2.8,ct:.6,ck:'band',sq:.6},g9:{st:2},g10:{st:2},g11:{w:5.6,st:5,cd:3.4,ct:.6,ck:'band',pk:'tanS',sq:.7,ramp:-1,rk:'wtile',fr:'frame'},g14:{w:6,st:3,cd:4.6,ct:1.3,ck:'brn',pk:'gran',sq:1,ramp:1,rk:'wtile',fr:'frame'},g15:{w:5,st:3,cd:3,ct:.8,ck:'brn',pk:'tanS',sq:.8,fr:'bronze'},g18:{w:5.6,st:1,cd:4,ct:.9,ck:'white',sq:.3,fr:'frameD'}},
// 写真で窓の無い面。無地にして、ex で部品を付ける
cus:{d5:(e,q,at)=>{const m=at(e,e.L/2,0);return m[0]>273.5&&m[1]<-166&&e.L<7},e2:(e,q)=>q.f==4&&q.h>15&&(e.nx<-.9&&e.L>15||e.nz<-.9&&e.L<7),e3:(e,q)=>q.f==7&&e.nx>.9&&e.L>8,e6:(e,q)=>q.h>17&&q.h<18&&e.nx>.9,f1:(e,q,at)=>q.f==7&&e.nx>.9||q.f==4&&e.nx>.9&&at(e,e.L/2,0)[1]>-126},
// 駐輪場の自転車の列
racks:{rows:5,cols:40,at:(r,i,v)=>[-195.2+i*.54,44+r*7.4+v]},
// 五福だけの外装
skins(K){
  const {mat,sk,tl,SK}=K;
  K.PAT.tileG=`vec3 gn=inverseTransformDirection(normalize(vNormal),viewMatrix);q.x=dot(vWP.xz-vec2(335.,-251.6),normalize(vec2(-gn.z,gn.x)+1e-5));vec2 b=q/vec2(.2,.4);float fd=1.-smoothstep(.3,.9,fwidth(b.x));vec2 e=abs(fract(b)-.5);c*=mix(1.,.95+.09*h21(floor(b)),fd)*(.9+.17*fbm(q*.3));c*=1.-.34*fd*max(smoothstep(.42,.48,e.x),smoothstep(.455,.488,e.y));float r=1.-smoothstep(.4,1.2,fwidth(b.y));c*=1.-.1*r*(1.-fd)*smoothstep(.4,.48,e.y);`;
Object.assign(SK,{a1:sk(0xdddbd3,0xd2d0c8,{wall:mat(0xdddbd3,{p:'tileG'}),fr:'frameD'}),crw:sk(0xe4dcc8,0xece6d7),frm:sk(0xa9aeae,0xeeeeea,{spand:mat(0xa6abab,{p:'conc',amt:.3})}),edu:sk(0xc9cccb,0xd8dad8,{spand:mat(0xa4aaad,{p:'siding'}),plain:mat(0xa4aaad,{p:'siding'})}),bgry:sk(0xaab4bb,0xbcc4c9,{spand:mat(0x8b969e,{p:'conc',amt:.3})}),
 gtile:tl(0xabaeaf,0xc3c6c6,0x8d9294),lav:tl(0xc6c4cf,0xd3d1da,0xa9a7b4),lav2:tl(0xd6d3db,0xe1dfe4,0xb4b1bb),sci:tl(0xbab9bb,0xcac9ca,0x97979a),sci2:sk(0xc6c5c2,0xd2d1cd),crw2:sk(0xe9e6da,0xf0eee4),g13:tl(0x7d3a30,0xd8d2c4,0x5e2c25,{wall:mat(0x7d3a30,{p:'tile'})}),lib:tl(0xc9ab87,0xd4b793,0xa48c70),c3:sk(0xd5d8d7,0xe9ebea,{spand:mat(0xb4b9ba,{p:'conc',amt:.25})}),c3g:sk(0xc3c5c3,0xe4e6e5,{fr:'frameD',spand:mat(0xaeb2b2,{p:'conc',amt:.25})}),f1a:tl(0xaeaca8,0xbdbbb7,0x8e8c88),f1b:tl(0xdad3c2,0xe6e0d2,0xb8b0a0),teal:sk(0x7fc9c6,0x8ad3cf)});
},
// 棟ごとの手作り部分
ex(K){
  const {T,mat,SK,C0,rcm,PICK,mesh,slab,slabR,edges,at,ep,fe,win,rail,entrance,tube,libU,tray,steps,arcE,gcyl}=K;
  // ガラス戸の出入口。庇のない通り抜けの壁に付ける(o: 壁からの出、y: 床の高さ)
  const door=(B,e,d,w=2.4,y=0,o=0)=>{B.e('frameD',e,d-w/2-.1,d+w/2+.1,y,y+2.5,o,o+.06);for(let i=0;i<2;i++){const p=at(e,d+(i-.5)*w/2,o+.08);B.glass(p[0],y+1.15,p[1],w/2-.1,2.1,.04,e.ry,'#5d7276')}B.e('frame',e,d-.05,d+.05,y,y+2.3,o+.06,o+.14);B.e('frame',e,d-w/2,d+w/2,y+2.22,y+2.3,o+.06,o+.14);[-.13,.13].forEach(t=>B.e('metal',e,d+t-.02,d+t+.02,y+.8,y+1.4,o+.13,o+.18))};
  // 屋根の下を通り抜けられる所: 一段高い床、柱、段差をなくす坂
  const pass=(B,x0,x1,z0,z1,zr)=>{B.box('step',(x0+x1)/2,.08,(z0+z1)/2,x1-x0,.16,z1-z0);B.box('tact',(x0+x1)/2,.17,(z0+z1)/2,x1-x0-1,.015,.3);const n=Math.max(2,Math.round((z1-z0)/5));for(let i=0;i<=n;i++)[x0+.35,x1-.35].forEach(x=>B.box('wall',x,1.85,z0+.35+(z1-z0-.7)*i/n,.6,3.7,.6));B.box('step',x1+.85,.05,zr,1.75,.1,1.5,0,0);for(let x=x0+2.5;x<x1;x+=4)B.box('lampG',x,3.64,(z0+z1)/2,1.2,.06,.2)};
  return {
 // 弓道場: 的の側が開いた射場、芝、的場
 ck:(g,B)=>{const x0=27.3,x1=35.7,z0=-329.4,z1=-318,zc=(z0+z1)/2,L=z1-z0,red=mat(0x8a5346,{p:'seam',roughness:.55}),own=o=>{o.bid='ck';PICK.push(o);return o},box=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
  const roof=(a,b,y,rise,zl,m)=>{const G=new T.ExtrudeGeometry(new T.Shape([[a,0],[b,0],[b,.18],[(a+b)/2,rise+.18],[a,.18]].map(p=>new T.Vector2(...p))),{depth:zl,bevelEnabled:false});const o=own(mesh(G,m,g));o.position.set(0,y,zc-zl/2);return o};
  own(slab(box(x0-.3,x1,z0,z1),.45,0,C0.wood||C0.gran,g));[[x0+1.4,x1,z0,z0+.2],[x0+1.4,x1,z1-.2,z1],[x1-.2,x1,z0,z1]].forEach(a=>own(slab(box(...a),2.95,.3,SK.crm.wall,g)));roof(x0-1.5,x1+.7,3.2,1.5,L+1.4,red);
  for(let i=0;i<=3;i++){const z=z0+.15+(L-.3)*i/3;B.box('brn',x0+.1,1.75,z,.2,2.9,.2)}B.box('brn',x0+.1,3.12,zc,.22,.28,L);B.box('dark',x0+1.6,1.8,z0+.24,.1,1.8,.05);
  {const e=ep([x1,z0],[x1,z1]);/* 入口は西門の道の側 */const E=e.nx>0?e:ep([x1,z1],[x1,z0]);door(B,E,L-3.2,1.8,.3,0);B.e('step',E,L-4.6,L-1.8,0,.28,0,1.3);win(B,'old',E,2,5.4,1.5,2.5,3,0,.04)}
  // 的場: 盛り砂と的、片流れの屋根
  own(slab(box(-1.7,-1.5,z0+.6,z1-.6),2.5,0,SK.crm.wall,g));B.box('tanS',-.9,.45,zc,1.1,.9,L-1.6,0,0);{const o=own(mesh(new T.BoxGeometry(3,.14,L-.4),red,g));o.position.set(-.7,2.62,zc);o.rotation.z=.12}
  for(let i=0;i<4;i++)B.box('brn',.55,1.35,z0+1+(L-2)*i/3,.14,2.7,.14);for(let i=0;i<5;i++){const z=zc+(i-2)*1.8;B.cyl('white',-.32,.55,z,.19,.05,Math.PI/2,Math.PI/2);B.cyl('dark',-.3,.55,z,.11,.06,Math.PI/2,Math.PI/2);B.cyl('white',-.29,.55,z,.05,.07,Math.PI/2,Math.PI/2)}},
 // 共通講義棟: 両わきの通り抜けに出入口がある(大学の配置図どおり)
 g6:(g,B)=>{const n=ep([-190.2,207.75],[-203.2,207.75]),s=ep([-202.6,238],[-189.6,238]);pass(B,-203.1,-190,195.5,207.7,197.2);pass(B,-202.5,-189.5,238.05,251.9,250);
  door(B,n,10,2.6,.16);door(B,n,3,2.6,.16);door(B,s,10.6,2.6,.16);door(B,ep([-203.2,195.4],[-190.2,195.4]),10,2.4,.16);door(B,ep([-189.6,252],[-202.5,252]),2.4,2.4,.16);
  B.box('red',-195.6,1.1,238.5,1,1.85,.75);B.box('white',-195.6,1.35,238.89,.8,.9,.04);B.box('white',-196.8,1.1,238.5,1,1.85,.75);B.box('dpan',-196.8,1.35,238.89,.8,.9,.04)},
 a1:(g,B)=>{const R=[335,-251.6,16.25,34.25],D=[335.6,-251,13.9,26.7],P2=Math.PI*2,all=(E,o,n=104)=>arcE(E,o,0,P2,n).slice(0,-1),S=B.S,tc=.743,H=11.2,H2=19.2,
   put=(rings,h,y,m)=>{const s=slabR(rings,h,y,m,g);s.bid='a1';PICK.push(s);return s},hoop=(E,o0,o1,y0,y1,m)=>put([all(E,o1),all(E,o0).reverse()],y1-y0,y0,m),
   ed=(E,t,w,o=0)=>{let nx=Math.sin(t)/E[2],nz=Math.cos(t)/E[3];const l=Math.hypot(nx,nz);nx/=l;nz/=l;const x=E[0]+(E[2]+o)*Math.sin(t),z=E[1]+(E[3]+o)*Math.cos(t);return{p:[x-nz*w/2,z+nx*w/2],L:w,ux:nz,uz:-nx,nx,nz,ry:Math.atan2(nx,nz)}};
  const stone=mat(0xb4b4b0,{p:'conc',amt:.35}),cap=mat(0xa9aba8,{p:'conc',amt:.4}),flo=mat(0x8f8d88,{p:'paver'}),jt=mat(0xcfcdc4,{p:'conc',amt:.2});
  // 下の段: 南の正面だけ、1階が奥まって柱が並ぶ
  put([[...arcE(R,0,tc,P2-tc,84),...arcE(R,-3.6,-tc,tc,20)]],4.6,0,S.wall);put([all(R,0)],H-4.6,4.6,S.wall);put([[...arcE(R,.07,-tc-.01,tc+.01,22),...arcE(R,-1,-tc,tc,12).reverse()]],.95,4.5,stone);
  hoop(R,-.2,.035,8.15,8.4,jt);hoop(R,-.7,.12,H-.05,H+.3,cap);hoop(R,-.75,.2,H+.3,H+.37,C0.metal);put([all(R,-.6)],.1,H,rcm('#8d8f8d'));
  [-.71,-.36,0,.36,.71].forEach(t=>{const e=ed(R,t,0,-.75);B.cyl('colS',e.p[0],2.55,e.p[1],.42,3.95);B.cyl('colS',e.p[0],.68,e.p[1],.5,.16)});
  // 玄関前の床と、丸くまわりこむ4段の階段
  [0,1,2,3].forEach(k=>{const t=.84+k*.012;put([[...arcE(R,1.2+k*.42,-t,t,34),...arcE(R,-3.9,-tc,tc,16).reverse()]],.6-k*.15,0,flo)});
  // ガラスの風除室と、右の窓
  {const zb=-221.6,Q=[[330,zb],[330.7,-219.9],[334.8,-219.9],[335.5,zb]];put([Q],.45,3.1,C0.steel);edges(Q).slice(0,3).forEach((e,i)=>win(B,'ent',e,0,e.L,.6,3.1,i==1?4:1,0,-.1,0));win(B,'ent',fe(336.3,-221.05,2.2,'s'),0,2.2,.6,3.6,2,.25,.12,0)}
  // 上の段: 正面の下側に細いたて窓が13本
  const w0=8.5,xi=10.2,I=all(D,-.55),M=[];const inn=p=>Math.abs(p[1]-D[1]+1)<w0;I.forEach((p,i)=>{const q=I[(i+1)%I.length],s=Math.sign(p[0]-D[0]);if(!inn(p))M.push(p);if(!inn(p)&&inn(q)){M.push([D[0]+Math.sign(q[0]-D[0])*xi,p[1]])}if(inn(p)&&!inn(q))M.push([D[0]+s*xi,q[1]])});
  put([all(D,0)],6.2,H,S.wall);hoop(D,-.55,0,H+6.2,H2,S.wall);put([M],1.6,H+6.2,S.band);put([M],.1,H+7.8,rcm('#63666a'));
  hoop(D,-.2,.035,14.95,15.2,jt);hoop(D,-.7,.12,H2-.05,H2+.3,cap);hoop(D,-.75,.2,H2+.3,H2+.37,C0.metal);
  for(let i=-6;i<=6;i++)win(B,'slit',ed(D,Math.asin(i*1.55/D[2]*.98),.5),0,.5,11.9,14.85,1,0,.03,0);
  // 両わきのくぼみの設備、北側の低い屋根の室外機
  [-1,1].forEach(s=>[-6,-3,0,3].forEach(z=>B.box('ac',D[0]+s*11.6,H+6.95,D[1]-1+z,1.3,1.5,1.9)));[331.6,333.6,335.6].forEach(x=>{B.box('steel',x,H+.2,-281.6,1.6,.2,1);B.box('ac',x,H+1,-281.6,1.5,1.4,.9)});B.box('curb',332,H2+.05,-274,1.1,.7,1.1);
  // 東西と北の出入口(位置は推定)
  [1.5,-1.5,Math.PI].forEach(t=>{const e=ed(R,t,3);B.e('steel',e,.6,2.4,0,2.3,-.1,.07);B.e('frameD',e,1.47,1.53,0,2.3,0,.09);B.e('band',e,.2,2.8,2.6,2.8,-.1,1.1)})},
 c4:(g,B)=>{const H=11.4,E=fe(10.8,-207.2,47.6,'e'),b=(k,d0,d1,y0,y1,o0,o1)=>B.e(k,E,d0,d1,y0,y1,o0,o1);
  [[0,2.2],[2.2,7.6],[7.6,13],[13,18.4]].forEach(([a,c],i)=>{libU(B,E,a,c,9.4,12.2,5.7,1.35);const L=i?[[a+.55,a+2.1],[c-2.1,c-.55]]:[[a+.5,c-.5]],M=i?[[a+.12,a+1.65],[c-1.65,c-.12]]:[[a+.7,c-.1]];
   L.forEach(p=>b('louv',p[0],p[1],6.05,9.38,.05,.8));M.forEach(p=>{b('louv',p[0],p[1],1.95,4.75,.05,.72);b('creamP',p[0]-.1,p[1]+.1,4.75,6.05,0,.1)});if(i){win(B,'old',E,a+2.12,a+2.7,6.3,9.2,1,.3,.03);win(B,'old',E,c-2.3,c-1.7,2.1,4.6,1,.3,.03)}});
  [[29.2,34.6],[34.6,40],[40,45.4],[45.4,47.6]].forEach(([a,c],i)=>{libU(B,E,a,c,9.4,12.2,5.7,1.35);if(i<3){win(B,'cur',E,a+.6,c-.6,1.7,5.5,3,.3,.05);win(B,'cur',E,a+.6,c-.6,5.5,9.4,3,0,.05,0)}b('wtile',a,c,0,1.55,0,.3)});
  // 玄関: 2間ぶん奥まったガラス面、階段、両わきの斜めの壁
  b('tile',18.6,29,9.4,12.2,-2.7,1.35);b('metal',18.58,29.02,12.2,12.25,-2.7,1.38);[[18.6,18.9],[28.7,29]].forEach(p=>b('tile',p[0],p[1],5.7,9.4,0,1.35));
  const G=fe(8.2,-188.4,10,'e');win(B,'ent',G,.05,9.95,1.3,4.7,6,0,.05);win(B,'ent',G,.05,9.95,4.7,6.6,6,0,.05,0);win(B,'ent',G,.05,9.95,6.6,9.4,6,0,.05,0);
  B.e('frame',G,2.7,7.3,4.2,4.75,.1,1.5);B.e('creamP',G,2.85,7.15,3.75,4.2,1.35,1.46);win(B,'ent',G,2.8,7.2,1.3,3.75,4,0,1.36,0);[2.75,7.25].forEach(d=>B.e('frame',G,d-.07,d+.07,1.3,4.2,.1,1.45));B.e('white',G,8.1,9.1,1.5,3.7,.35,.42);B.e('dpan',G,8.18,9.02,2.9,3.55,.42,.44);
  B.box('gran',10.4,.65,-183.4,4.4,1.3,10);steps(B,'gran',12.5,12.6,-188.4,-178.4,1.3,7,'e');[-188.6,-178.2].forEach(z=>{B.box('wtile',14.2,.72,z,.5,1.15,4.3,Math.PI/2,.36);B.box('wtile',11.9,.95,z,1,1.9,.5)});
  // 右手のスロープと低い壁
  B.box('step',12.6,.45,-197.9,3.4,.9,18);B.box('wtile',14.4,.85,-193.4,.35,1.7,9.2);B.box('wtile',14.4,.55,-202.6,.35,1.1,9.2);rail(B,'metal',[14.4,-198],[14.4,-188.9],1.7,.45);rail(B,'metal',[14.4,-207],[14.4,-198.2],1.1,.6);
  // 屋上: 機械室と、白いルーバーで囲った設備置き場
  const s=slab([[-9.4,-198.6],[-1.6,-198.6],[-1.6,-187],[-9.4,-187]],8,H,B.S.wall,g);s.bid='c4';PICK.push(s);B.box('metal',-5.5,H+8.05,-192.8,8.1,.1,11.8);
  [[-15.8,-181.7,.3,10.6],[-8.7,-176.5,14.4,.3],[-12.5,-187,6.6,.3]].forEach(a=>B.box('wall',a[0],H+4,a[1],a[2],8,a[3]));B.box('wall',-1.7,H+1.1,-181.7,.3,2.2,10.6);[-184.4,-179.1].forEach(z=>B.box('whl',-1.65,H+5.1,z,.2,5.8,4.8));[-198.5,-192.8,-187,-181.7,-176.5].forEach(z=>[-.28,.28].forEach(o=>B.box('tile',-1.15,H+4.9,z+o,1,6.4,.2)));
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)B.box('ac',-13.6+i*4.2,H+1.3,-185.4+j*2.4,2.2,2.2,1.5)},
 b7:(g,B)=>{const m=C0.soff;tray(g,'b7',[[70.5,-230],[78,-230],[78,-222.4],[100.4,-222.4],[100.4,-214.2],[70.5,-214.2]],[.6,.8,.8,2.1,2.1,2.1],10.7,9.6,m);
  for(let x=72.6;x<99;x+=4.95)[-216,-220.9].forEach(z=>B.cyl('white',x,4.85,z,.24,9.7));[72.6,76.4].forEach(x=>B.cyl('white',x,4.85,-226.4,.24,9.7));
  // 角の丸いテラスと手すり
  {const P=[];for(let i=0;i<=10;i++){const a=Math.PI/2+i/10*Math.PI/2;P.push([79+Math.cos(a)*8,-222.6+Math.sin(a)*7.6])}P.push([71,-229.6],[79.3,-229.6],[79.3,-223.4],[98.6,-223.4],[98.6,-215]);slab(P,.28,0,mat(0x9c8472,{p:'paver'}),g);for(let i=0;i<11;i++)rail(B,'metal',P[i],P[i+1],.28,.95);rail(B,'metal',[79,-215],[96,-215],.28,.95)}
  win(B,'c',fe(79.3,-223.4,19.5,'s'),7.4,11.2,.3,2.7,4,0,.16,0);
  // 東側の棟: 斜めに張り出した軒と玄関
  tray(g,'b7',[[98.2,-223.4],[126.4,-223.4],[126.4,-219.9],[98.2,-219.9]],[.05,1,2.3,.05],8.95,7.75,m);entrance(B,'c','b7',fe(98.8,-222.8,26,'s'),5.4,4.6);
  B.box('band',89.2,7.7,-243.6,10.6,1.5,6.6)},
 c3:(g,B)=>{const m=C0.soff;tray(g,'c3',[[7.5,-215.2],[28.2,-215.2],[28.2,-225.4],[36.6,-225.4],[36.6,-207.6],[7.5,-207.6]],[.8,.8,.6,2,2,2],10.8,9.6,m);
  [9.6,15.9,22.2,28.6,35.1].forEach(x=>B.cyl('white',x,4.85,-209,.25,9.7));[-214.2,-219.4,-224.2].forEach(z=>B.cyl('white',35.1,4.85,z,.25,9.7));
  // テラス、角の階段、手すり
  B.box('pan',34.9,.45,-216.6,2.6,.9,18.6);B.box('gran',21,.45,-209.2,27,.9,2.2);steps(B,'red2',29,36.2,-209.5,-207.6,.9,4,'s');rail(B,'metal',[36.1,-225],[36.1,-208],.9,1);rail(B,'metal',[8,-208.2],[28.8,-208.2],.9,1);[29,36.2].forEach(x=>B.box('wtile',x,.5,-206.9,.25,1,2.2));
  // 玄関の車寄せ: 斜めの軒、太い柱、階段
  tray(g,'c3',[[34.4,-226],[43.8,-226],[43.8,-218.4],[34.4,-218.4]],[.05,1.5,1.7,.05],5.9,4.6,m);[-220.3,-224.7].forEach(z=>B.box('band',41.9,2.3,z,.75,4.6,1.15));B.box('pan',36.4,2.3,-222.2,.3,4.6,4.4);
  B.box('gran',39,.45,-224.4,5,.9,2.4);steps(B,'gran',36.6,41.4,-225.4,-223.3,.9,5,'s');const S=fe(36.6,-225.45,5,'s');win(B,'ent',S,.6,4.2,.9,3.5,3,0,.7,0);B.e('white',S,4.3,4.9,1.1,3,.62,.7)},
 a6:(g,B)=>{const E=fe(247.4,-248.4,10.8,'s'),b=(k,d0,d1,y0,y1,o0,o1)=>B.e(k,E,d0,d1,y0,y1,o0,o1);
  const s=slab([[247.4,-249.4],[258.2,-249.4],[258.2,-247],[247.4,-247]],11.2,0,B.S.band,g);s.bid='a6';PICK.push(s);[[0,1.1],[9.7,10.8]].forEach(p=>b('band',p[0],p[1],0,11.2,1.3,2.7));b('band',0,10.8,10,11.2,1.3,2.7);b('metal',-.03,10.83,11.2,11.27,.9,2.74);
  win(B,'a',E,1.1,9.7,4.9,10,6,0,1.5,0);b('creamP',1.1,9.7,4.3,4.9,1.4,1.6);win(B,'ent',E,1.1,9.7,.55,4.3,5,.25,1.5,0);for(let i=0;i<=6;i++)b('frame',1.1+i*8.6/6-.08,1.1+i*8.6/6+.08,4.9,10,1.5,1.85);
  b('soff',1,9.8,4.35,4.75,1.6,5.2);b('metal',.95,9.85,4.75,4.82,1.6,5.25);[2.4,8.4].forEach(d=>B.cyl('white',247.4+d,2.4,-243.6,.11,4.2));b('dpan',10.8,12.4,0,10.7,.1,1.1);
  [[8.4,5.6,.18],[7.8,5.1,.36],[7.2,4.6,.54]].forEach(([a,c,h])=>{const m=mesh(new T.CylinderGeometry(1,1,h,40,1,false,-Math.PI/2,Math.PI).translate(0,h/2,0),C0.gran,g);m.scale.set(a,1,c);m.position.set(253,0,-247)});B.e('wtile',fe(260.5,-248.4,20,'s'),0,3.4,.0,1,1.9,2.2);B.e('wtile',fe(266,-248.4,20,'s'),0,2.4,.0,1,1.9,2.2);
  B.box('white',255.6,2.2,-246,.9,2.2,.08);B.box('dpan',255.6,2.9,-245.95,.8,.7,.04)},
 a4:(g,B)=>{const H=15.1;[[293.7,-243.5,5.8,.15],[293.7,-231,5.8,.15],[290.8,-237.25,.15,12.5],[296.6,-237.25,.15,12.5]].forEach(a=>B.box('scr',a[0],H+1.3,a[1],a[2],2.4,a[3]));for(let j=0;j<5;j++)[-1.3,1.3].forEach(o=>B.box('ac',293.7+o,H+1,-241.6+j*2.2,1.8,1.7,1));
  // 並木側と反対の、東の玄関
  B.box('band',303.4,3.75,-255.8,5.4,.5,6.2);[-258.2,-253.4].forEach(z=>B.box('band',305.4,1.75,z,.6,3.5,.6));B.box('gran',302.6,.35,-255.8,3.8,.7,6.2);steps(B,'gran',304.4,304.5,-258.6,-253,.7,4,'e');win(B,'c',fe(300.75,-258.4,5.2,'e'),.3,4.9,.7,3.3,4,0,.6,0)},
 // 教育学部の玄関: 2つの棟のあいだの大きな平ひさしと、前へふくらんだガラスのホール
 b2:(g,B)=>{const cz=-239.4,pk=o=>{o.bid='b2';PICK.push(o);return o};tray(g,'b2',[[198.5,-249.9],[216.4,-249.9],[216.4,-228.8],[198.5,-228.8]],[.05,3.2,.05,.4],8.3,7.35,C0.soff);
  B.box('metal',207.45,8.34,cz,18.1,.08,21.3);for(let i=0;i<=8;i++)B.box('dark',216.42,8.18,-249.9+i*21.1/8,.03,.2,.05);
  [[212.9,-7.3],[212.9,7.3],[204.6,-6.8],[204.6,6.8],[210.2,-4.5],[210.2,4.5]].forEach(([x,z],i)=>B.cyl('colS',x,4.1,cz+z,i<4?.3:.24,6.9));
  const N=11,R=6.2,a0=Math.asin(4/R),P=[];for(let i=0;i<=N;i++){const a=-a0+2*a0*i/N;P.push([207.6+Math.cos(a)*R-Math.cos(a0)*R+2.2,cz-Math.sin(a)*R])}
  const Q=P.map(p=>[p[0]-.25,p[1]]).concat([[199.5,cz-4],[199.5,cz+4]]);pk(slab(Q,.4,6.7,C0.soff,g));slab(Q,.3,2.75,C0.soff,g);slab(Q.map(p=>[p[0]-.4,p[1]]),.1,.7,C0.red2,g);
  const G2=(e,n)=>{win(B,'ent',e,0,e.L,.75,2.75,n,0,0,0);win(B,'cur',e,0,e.L,3.05,4.6,n,0,0,0);win(B,'ent',e,0,e.L,4.6,6.75,n,0,0,0)};for(let i=0;i<N;i++)G2(ep(P[i+1],P[i]).nx>0?ep(P[i+1],P[i]):ep(P[i],P[i+1]),1);
  G2(fe(199.5,cz+4,P[0][0]-199.5,'s'),6);G2(ep([P[N][0],cz-4],[199.5,cz-4]),6);
  // 風除室と案内板
  {const x=211.8,E=fe(x,cz-1.95,3.9,'e');win(B,'ent',E,0,3.9,.75,2.85,4,0,0,0);[[x-1.9,cz+1.95,'s']].forEach(a=>win(B,'ent',fe(a[0],a[1],1.9,'s'),0,1.9,.75,2.85,1,0,0,0));win(B,'ent',ep([x,cz-1.95],[x-1.9,cz-1.95]),0,1.9,.75,2.85,1,0,0,0);B.box('white',x-.6,3.05,cz,2.9,.36,4.6);B.e('white',E,2.9,3.7,1.1,2.6,.12,.18);B.e('dpan',E,2.96,3.64,1.85,2.55,.18,.2);B.box('ac',212.6,1.35,cz+2.5,.35,1.3,.35)}
  // 床、4段の階段、両わきの低い壁
  B.box('red2',206,.35,cz,14.6,.7,16);steps(B,'gran',213.3,213.3,cz-8.4,cz+8.4,.7,4,'e');[-8.2,8.2].forEach(z=>B.box('gran',211,.5,cz+z,5.6,1,.45));rail(B,'metal',[213.4,cz+.3],[215,cz+.3],.1,.95);
  // 奥の2階の渡り廊下と、らせん階段
  pk(slab([[196,-249.6],[199.4,-249.6],[199.4,-226.2],[196,-226.2]],.5,3.3,C0.band||SK.edu.band,g));{const E=fe(199.4,-249.6,23.4,'e');B.e('band',E,0,23.4,3.25,3.85,0,.12);rail(B,'metal',[199.4,-249.6],[199.4,cz-4],3.8,1.05);rail(B,'metal',[199.4,cz+4],[199.4,-226.2],3.8,1.05);[[1.2,5],[18.4,22.2]].forEach(a=>{win(B,'ent',E,a[0],a[1],.1,2.6,4,.2,-1.6,0)})}pk(slab([[196,-249.6],[197.6,-249.6],[197.6,-226.2],[196,-226.2]],3.3,0,SK.edu.wall,g));
  B.cyl('steel',203,2.2,cz-5.6,.1,4.4);for(let i=0;i<16;i++){const a=i*.36;B.box('metal',203+Math.sin(a)*.65,.8+i*.19,cz-5.6+Math.cos(a)*.65,.42,.06,1.25,a);B.box('metal',203+Math.sin(a)*1.25,1.35+i*.19,cz-5.6+Math.cos(a)*1.25,.03,1,.03,a)}},
 // 事務局: 車寄せと、白い縁石で囲んだだ円の植え込み
 d1:(g,B)=>{const E=fe(322.9,-99.4,35.6,'s'),c=22.3,b=(k,a,d,y0,y1,o0,o1)=>B.e(k,E,c+a,c+d,y0,y1,o0,o1);tray(g,'d1',[[339.6,-99.2],[350.8,-99.2],[350.8,-93.2],[339.6,-93.2]],[.05,.7,.7,.7],4.2,3.35,C0.soff);
  [-4.4,4.4].forEach(d=>{b('band',d-.35,d+.35,0,3.4,4.3,5);b('pan',d-.3,d+.3,0,3.4,1.7,2.3)});b('dark',-3.6,3.6,.15,3.3,.3,.42);win(B,'ent',E,c-3.5,c-.45,.2,3,4,.2,.44,0);win(B,'ent',E,c+.45,c+3.5,.2,3,4,.2,.44,0);b('pan',-.45,.45,0,3.3,.3,.8);b('gran',-5.4,5.4,0,.16,.2,5.4);b('white',3.6,4.1,1.1,2.8,1.2,1.3);b('dpan',3.64,4.06,2,2.7,1.3,1.32);
  const el=(a,c2,y,h,m)=>{const o=mesh(new T.CylinderGeometry(1,1,h,56).translate(0,h/2,0),m,g);o.scale.set(a,1,c2);o.position.set(345.2,y,-86.6);return o};el(12.6,3.5,0,.34,C0.white);el(12.3,3.2,.33,.03,C0.earth||C0.gran);
  [[-9,2.6,1.5],[-6.6,2.2,1.6],[-1.6,1.9,1.5],[1.6,2,1.6],[6.6,2.2,1.5],[9.2,2,1.4]].forEach(([x,w,d])=>{const o=mesh(new T.SphereGeometry(1,20,12),C0.hedge,g);o.scale.set(w,1.15,d);o.position.set(345.2+x,.7,-86.6)})},
 // 正門わきの大屋根: ふちに向かってうすくなる白い板を、太い丸柱で支える
 d2:(g,B)=>{tray(g,'d2',[[364.6,-170],[379.4,-170],[379.4,-190.4],[364.6,-190.4]],[1.6,2.6,1.4,.05],8.35,7.1,C0.white);[[368.3,-186.8],[375.6,-186.8],[375.6,-178.6]].forEach(p=>{B.cyl('white',p[0],3.7,p[1],.42,7.4);B.cyl('gran',p[0],.2,p[1],.62,.4)});
  B.box('band',372,1.7,-175.4,3.4,3.4,4.6);win(B,'c',fe(373.7,-177.5,4.2,'e'),.3,3.9,1,2.6,4,0,.03);B.box('metal',372,3.45,-175.4,3.9,.12,5.1)},
 // 経済学部研究棟: 角の谷に立つガラスの筒、2階分の黒わくの筒、丸い風除室
 d5:(g,B)=>{tube(g,B,'d5',277.4,-169.6,3.5,26.4,7,0,'frameD');tube(g,B,'d5',277.7,-169.9,5.3,6.8,2,0,'frameD');tube(g,B,'d5',281.6,-173.8,2.3,2.75,1,0,'frame');
  const d=(r,h,y,m,x,z)=>{const o=mesh(new T.CylinderGeometry(r,r,h,44),m,g);o.position.set(x,y+h/2,z);return o};d(2.75,.7,2.75,C0.creamP,281.6,-173.8);d(4.9,.3,0,C0.gran,282,-174.2);d(5.3,.15,0,C0.gran,282,-174.2);
  const p=mesh(new T.CylinderGeometry(1.7,1.7,28.2,28).translate(0,14.1,0),B.S.wall,g);p.position.set(249.6,0,-175);const E=fe(283.05,-166.4,12,'e');B.e('frameD',E,1,5,.3,6.6,.4,.56);win(B,'b',E,1.1,4.9,.4,6.5,6,.5,.58,0);
  const W=ep([273.9,-175.35],[251.7,-175]);B.e('frameD',ep([252,-175.2],[274,-175.6]),17.8,21.6,.3,6.6,.4,.56);win(B,'b',ep([252,-175.2],[274,-175.6]),17.9,21.5,.4,6.5,6,.5,.58,0)},
 // 理学部: 黒いわくの青いガラスの筒と、太い柱の丸ひさし
 e1:(g,B)=>{tube(g,B,'e1',131.6,-172.6,4.1,17.8,5,0,'frameD');const m=(r,h,y,t)=>{const o=mesh(new T.CylinderGeometry(r,r,h,48),t,g);o.position.set(131.6,y+h/2,-172.6);o.bid='e1';PICK.push(o);return o};m(7.4,.75,3.5,C0.soff);m(7.5,.1,4.25,C0.metal);m(5,.5,4.35,C0.frameD);m(6.9,.32,0,C0.red2);m(7.3,.16,0,C0.gran);
  for(let i=0;i<8;i++){const a=Math.PI+(i-3.5)*.36;B.cyl('colS',131.6+Math.sin(a)*6.7,1.9,-172.6+Math.cos(a)*6.7,.27,3.5)}tube(g,B,'e1',131.6,-177.2,2,3.2,1,0,'frame');rail(B,'metal',[136.9,-178.4],[138.8,-175.2],.3,.95)},
 e2:(g,B)=>{// 筒の両わきの細いたて窓、並木道の西の端の妻面
  const nn=(a,b)=>{const E=ep(a,b),c=E.L/2;for(let f=0;f<4;f++){B.e('frame',E,c-.42,c+.42,f*4.2+.8,f*4.2+3.1,.1,.16);win(B,'b',E,c-.36,c+.36,f*4.2+.85,f*4.2+3.05,1,.75,.17,0)}};nn([141.8,-172],[135.7,-172]);nn([128.8,-171.85],[122.4,-171.95]);
  const E=ep([58.93,-173.37],[59.49,-153.52]),F=E.nx<0?E:ep([59.49,-153.52],[58.93,-173.37]);B.e('spand',F,8.6,11.4,.3,16.4,.05,.13);win(B,'b',F,8.7,11.3,9.4,11.2,2,0,.14);win(B,'b',F,8.7,11.3,5.2,7,2,0,.14);for(let f=1;f<4;f++)B.e('spand',F,0,F.L,f*4.2-.02,f*4.2+.01,.08,.108)},
 // 情報基盤センター東の妻面: 小さな四角い窓と外階段
 e6:(g,B)=>{const E=fe(256.45,-59,16.8,'e');for(let f=0;f<4;f++){const y=f*4.45;B.e('dark',E,10.6,12.2,y+1.1,y+2.6,.1,.16);win(B,'b',E,10.7,12.1,y+1.2,y+2.5,1,0,.17,0);B.e('dark',E,.5,3.6,y+(f?1.05:.1),y+3.7,.1,.17);if(f){B.e('band',E,.3,3.8,y-.15,y+1.05,.1,.8)}}for(let f=1;f<4;f++)B.e('spand',E,0,16.8,f*4.45-.02,f*4.45+.01,.08,.108)},

 e3:(g,B)=>{const q=[[211.6,-85],[217.6,-85],[217.6,-73.6],[211.6,-73.6]],m=slab(q,26.6,0,gcyl,g);m.bid='e3';PICK.push(m);edges(q).forEach(e=>{for(let d=0;d<=e.L;d+=1.5)B.e('frame',e,d-.04,d+.04,0,26.6,0,.12);for(let y=2;y<26;y+=2)B.e('frame',e,0,e.L,y-.04,y+.04,0,.1);B.e('band',e,-.2,e.L+.2,26.5,27.3,-.4,.25)});
  // 東面の北側: 2列の小さなたて長の窓と、1階の玄関まわり
  const E=ep([214.12,-83.3],[214.14,-94.75]);for(let f=0;f<7;f++)[3.6,6.6].forEach(d=>{B.e('frame',E,d-.32,d+.32,f*4+1.05,f*4+2.75,.1,.15);win(B,'b',E,d-.27,d+.27,f*4+1.1,f*4+2.7,1,0,.16,0);if(f)B.e('spand',E,0,E.L,f*4-.02,f*4+.012,.08,.108)});
  const W=fe(217.75,-84.6,10.6,'e');B.e('pan',W,-.3,.5,0,8.4,.1,.7);B.e('pan',W,10,10.8,0,8.4,.1,.7);B.e('band',W,-.4,11,8,8.5,.1,1.2);win(B,'ent',W,3.2,7.4,.15,2.9,4,.2,.5,0);B.e('soff',W,2.6,8,3.05,3.4,.1,2.6);B.e('gran',W,2.4,8.2,0,.14,.1,3)},
 // 共通研究棟: 1階が柱だけの通り抜け
 g2:(g,B)=>{[[[-215.14,163.98],[-203.8,174.14]],[[-196.75,165.79],[-207.42,156.09]]].forEach(([a,b])=>{const E=ep(a,b);for(let i=0;i<=5;i++){const d=.45+i*(E.L-.9)/5;B.e('wall',E,d-.38,d+.38,0,4.05,-.75,.36)}B.e('band',E,0,E.L,3.85,4.15,-.1,.37)});for(let i=0;i<3;i++){const p=at(ep([-215.14,163.98],[-203.8,174.14]),3+i*4.6,-5);B.box('lampG',p[0],3.95,p[1],1.2,.06,.2,-.7)}},
 // 第2食堂: コンクリートの帯の下が吹き抜けの玄関。れんが色の角柱、床と2段の階段
 g13:(g,B)=>{const E=ep([-237.6,209.6],[-237.6,195.4]),b=(k,a,c,y0,y1,o0,o1)=>B.e(k,E,a,c,y0,y1,o0,o1);b('conw',0,14.1,3.1,4.95,-.35,0);b('soff',0,14.1,3.05,3.15,-3.4,-.05);b('eavD',0,14.1,4.95,5.1,-3.4,.05);B.box('conw',-239.4,4,209.5,3.6,1.8,.3);[1.2,5.6,10].forEach(d=>b('wall',d-.4,d+.4,0,3.1,-1.1,-.25));b('gran',-.2,14.1,0,.36,-3.4,.1);b('gran',-.2,14.1,0,.18,.1,.55);
  const I=ep([-240.75,209.6],[-240.75,195.4]);win(B,'ent',I,9.6,13.6,.36,3,4,.24,.12,0);[2.2,3.3,4.4,6.6,7.7].forEach((d,i)=>{B.e(['white','red','white','ac','white'][i],I,d-.48,d+.48,.36,2.2,.1,.85);B.e('dpan',I,d-.36,d+.36,1.3,2.05,.85,.87)});b('greenG',9,13.9,.36,.375,-3.2,-.1)},
 // 第2体育館: 白い壁に細いたて窓が5本
 c2:(g,B)=>{const E=fe(-10.75,-258,29.6,'e');for(let i=0;i<5;i++){const d=17+i*2.1;win(B,'slit',E,d-.32,d+.32,1,3.4,1,0,.36,0);B.e('frameD',E,d-.38,d-.32,.95,3.45,.3,.42);B.e('frameD',E,d+.32,d+.38,.95,3.45,.3,.42)}B.e('frameD',E,13,14.6,.3,2.9,.3,.42);win(B,'slit',E,13.1,14.5,.35,2.85,1,0,.43,0);B.e('gran',E,12.2,15.4,0,.3,.3,1.6);B.e('band',E,12.4,15.2,3.05,3.25,.3,1.5)},
 // 実験実習棟: 角の2階分の濃い色のガラス
 g18:(g,B)=>{const a=[-336.73,20.31],b=[-282.07,-1.33],E=ep(a,b).nz>0?ep(a,b):ep(b,a),L=E.L,e2=ep([-292.33,-28.33],[-282.07,-1.33]),F=e2.nx>0?e2:ep([-282.07,-1.33],[-292.33,-28.33]);const s=(e,d0,d1)=>{B.e('frameD',e,d0,d1,.2,8.4,.3,.38);win(B,'slit',e,d0+.1,d1-.1,.3,4.2,Math.round((d1-d0)/1.3),.25,.4,0);win(B,'slit',e,d0+.1,d1-.1,4.4,8.2,Math.round((d1-d0)/1.3),.25,.4,0)};const near=(e,x)=>Math.abs(e.p[0]-x)<1;near(E,-282.07)?s(E,.1,7):s(E,L-7,L-.1);near(F,-282.07)?s(F,.1,5):s(F,F.L-5,F.L-.1)},
 // 災害対策プラザ: 南へ向けて傾けた太陽光パネル6組と、南の端の柱
 a9:(g,B)=>{for(let i=0;i<6;i++){const z=-266.7+i*7.35;for(let c=0;c<4;c++)for(let r=0;r<3;r++)B.box('pv',366.6+c*1.72,5.95+.35+(2-r)*.62+.25,z-1.75+r*1.72,1.66,.05,1.7,0,.36);[366,372.4].forEach(x=>{B.box('steel',x,6.9,z-2.2,.07,1.9,.07);B.box('steel',x,6.2,z+2,.07,.6,.07)});B.box('ac',369.4,6.3,z-1.6,1.4,.8,.7)}[365.6,373.2].forEach(x=>B.box('band',x,2.4,-227,.5,4.8,.5));win(B,'ent',fe(365.4,-230.2,8.3,'s'),2,6.4,.1,3,4,.2,.05)},
 f1:(g,B)=>{// 南棟の東の妻面: ベランダの列とガラスの階段室
  const A=ep([7.79,-97.78],[6.68,-113.88]),fh=26/7,W=SK.f1a;for(let f=0;f<7;f++){const y=f*fh;B.e('gray',A,4.4,8.4,y+.1,y+fh-.35,.08,.16);B.e('frame',A,5.2,6.1,y+.15,y+2.2,.16,.2);B.e('dark',A,4.3,8.6,y+fh-.36,y+fh-.3,.1,.2);if(f){B.e('band',A,4.2,8.7,y-.16,y+.12,.1,1.35);const a=at(A,4.3,1.3),b=at(A,8.5,1.3);rail(B,'steel',a,b,y+.1,1.05);for(let i=0;i<14;i++){const p=at(A,4.4+i*.31,1.3);B.box('steel',p[0],y+.62,p[1],.03,1,.03)}}win(B,'b',A,8.8,11,y+.2,y+fh-.5,1,0,.2,0);B.e('band',A,8.7,11.1,y+fh-.5,y+fh+.2,.1,.32)}B.e('band',A,4.2,11.2,26,26.35,-.2,1.4);B.e('dark',A,11.6,11.9,8,25,.1,.13);
  // 4階建ての張り出し
  const wall=(P,h,m)=>{const s=slab(P,h,0,m,g);s.bid='f1';PICK.push(s);return s};wall([[6.4,-114.1],[10,-114.1],[10,-107.4],[6.6,-107.4]],14.9,W.wall);B.box('metal',8.3,14.95,-110.7,3.7,.12,6.9);{const E=ep([10,-107.4],[10,-114.1]);for(let f=0;f<4;f++)win(B,'old',E,.7,6,f*fh+1.05,f*fh+2.6,6,0,.05)}for(let i=0;i<5;i++)B.box('ac',9.2,15.4,-112.8+i*1.1,.9,.8,.9);
  // 黒いわくの玄関と、角を落とした平ひさし
  slab([[9.6,-116.9],[15.2,-116.9],[16.4,-115.2],[14.6,-112],[10.4,-112],[9.6,-112.8]],.95,3.1,C0.brn,g).bid='f1';const V=[[10.4,-116.8],[14.6,-116.8],[15,-115.2],[13.8,-113],[10.9,-113]];edges(V).forEach((e,i)=>{if(i)win(B,'cur',e,0,e.L,.15,3.1,Math.max(1,Math.round(e.L/1.1)),.2,0,0)});slab(V,.15,0,C0.gran,g);slab([[9.8,-116.9],[16,-116.9],[16.2,-115],[14.6,-111.8],[10.2,-111.8]],.1,0,C0.red2,g);
  // 北棟の南側: 1階の白い日よけ
  const N=ep([5.59,-116.95],[44.68,-117.32]),N2=N.nz>0?N:ep([44.68,-117.32],[5.59,-116.95]),n=5,w=N2.L/n;for(let i=0;i<n;i++){const d=(i+.5)*w,p=at(N2,d,.95);if(p[0]<17)continue;B.box('white',p[0],3.15,p[1],w-1.1,.1,1.5,N2.ry,.42);B.e('band',N2,i*w-.2,i*w+.2,0,3.7,.2,1.3)}
  // 玄関のひさしの上は明るい色(航空写真)
  slab([[9.9,-116.7],[15.1,-116.7],[16.1,-115.2],[14.5,-112.25],[10.5,-112.25],[9.9,-112.9]],.05,4.05,C0.wtile,g);
  // 南棟の屋上: 東の端は、暗い屋根を白いL字の枠が囲む
  slab([[-3.6,-111.9],[5.2,-111.9],[5.2,-99.4],[-3.6,-99.4]],.2,26.1,C0.dpan,g);[[[-3.6,-113.9],[7.3,-113.9],[7.3,-111.9],[-3.6,-111.9]],[[5.2,-111.9],[7.3,-111.9],[7.6,-101],[5.2,-101]]].forEach(P=>{const s=slab(P,.9,26.3,C0.white,g);s.bid='f1';PICK.push(s)});
  // 北棟の屋上の白い立ち上がり
  [[16.3,-130.8,16.3,-117.9],[12.2,-130.8,12.2,-123.3],[12.2,-123.3,23.4,-123.3],[23.4,-122.2,43.4,-122.2],[23.4,-126,23.4,-122.2]].forEach(([a,b,c,d])=>B.box('white',(a+c)/2,15.8,(b+d)/2,Math.abs(c-a)+.25,.5,Math.abs(d-b)+.25));B.box('white',39.6,16.2,-128.4,2.2,1.3,1.8);
  // 北棟の奥: 1階が柱だけの通り抜けと、東の端の階段
  {const x0=22.5,x1=44.1,z0=-131.9,z1=-124.6;B.box('step',(x0+x1)/2,.3,(z0+z1)/2,x1-x0,.6,z1-z0);for(let i=0;i<=4;i++)B.box('wall',x0+.6+(x1-x0-1)*i/4,1.9,z0+.45,.75,3.8,.75);for(let i=0;i<3;i++)B.box('step',x1+.2+i*.35,.225-i*.075,(z0+z1)/2,.4,.45-i*.15,z1-z0-.4);for(let x=25;x<44;x+=5)B.box('lampG',x,3.64,(z0+z1)/2,1.2,.06,.2);
   const e=ep([44.4,-125.2],[44.05,-132]),E=e.nx>0?e:ep([44.05,-132],[44.4,-125.2]);B.e('wall',E,-.2,E.L+.1,3.7,16.5,0,.55);B.e('metal',E,-.25,E.L+.1,16.5,16.57,-.2,.6);const s=ep([44,-124.6],[22.5,-124.6]);door(B,s,18.5,2.2,.6,.02);win(B,'old',s,2,12,1.7,3,8,0,.03);B.box('red',27.6,1.52,-125.1,1,1.85,.75);B.box('white',27.6,1.8,-125.5,.8,.9,.04)}
  // 奥の入口
  {const e=ep([12,-131.75],[5.4,-131.72]);door(B,e,3.4,2.6,.1,.42);B.e('band',e,1.4,5.4,2.85,3.1,.3,2.3);B.e('step',e,1.4,5.4,0,.1,.3,2.6)}
  // 東の端の外階段: 角の丸い白い手すりが4段かさなる
  const z=-124.1,r=1.9,X=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;X.push([48.4+Math.sin(a)*r,z+Math.cos(a)*r])}const O=X.concat([[44.2,z-r],[44.2,z+r]]),In=X.map(p=>[48.4+(p[0]-48.4)*.9,z+(p[1]-z)*.9]).concat([[44.2,z-r*.9],[44.2,z+r*.9]]),fb=SK.f1b,h=15.5/4;
  for(let f=1;f<4;f++){const y=f*h;wall;const s=slab(O,.3,y-.25,fb.band,g),q=slabR([O,In.slice().reverse()],1.05,y+.05,fb.wall,g);s.bid=q.bid='f1';PICK.push(q)}const top=slab(O,2.9,14.2,fb.wall,g);top.bid='f1';PICK.push(top);
  {const E=fe(44.65,-131.6,14.2,'e');[2.6,3,3.4].forEach(d=>{const p=at(E,d,.75);B.cyl('pipe',p[0],9.6,p[1],.16,11.4)});for(let f=0;f<4;f++){B.e('dark',E,f?5.7:7.2,9.3,f*h+.05,f*h+2.7,.08,.14);B.e('dark',E,11.6,12.6,f*h+1.1,f*h+2.5,.08,.14)}}B.box('band',46.4,3,z+3.2,3.6,.35,2);B.box('band',47.6,1.4,z+3.6,.4,2.8,.4)}};
},
// 広場、門、グラウンドのネットと倉庫、池
ground(K){
  const {T,J,mat,C0,GM,mesh,slabR,flatR,pts,scene,X,HEDGE,WL,sheet,run,beam}=K;
{const el=(x,z,a,b,n=48)=>{const r=[];for(let i=0;i<n;i++)r.push(x+Math.cos(i/n*6.2832)*a,z+Math.sin(i/n*6.2832)*b);return r},rc=(x0,x1,z0,z1)=>[x0,z0,x1,z0,x1,z1,x0,z1],tile=mat(0xcfd0cb,{p:'paver'}),org=mat(0xb98a62,{p:'paver'}),brn=mat(0x7d5a4a,{p:'paver'}),pch=mat(0xb79f90,{p:'paver'}),brick=mat(0xa88270,{p:'paver'});
 // 図書館前: れんが敷きと、大きな木の島をまわる車の回転路
 flatR([[rc(15.5,24.5,-207.4,-170)],[[38,-181,45.6,-181,45.6,-173,44,-171.6,41.5,-169.5,38,-168.1]]],brick,.056);flatR([[el(36.5,-190.5,16,10.8),el(36.5,-190.5,10.4,5.5)]],GM.as,.066);
 {const R=[el(36.5,-190.5,10.6,5.7),el(36.5,-190.5,10.1,5.2)].map(pts);slabR(R,.2,.02,C0.wtile,scene,false);flatR([[el(36.5,-190.5,10.2,5.3)]],GM.gr,.13)}
 for(let i=0;i<13;i++){const a=2.1+i*.17,x=36.5+Math.cos(a)*16.1,z=-190.5+Math.sin(a)*10.9;X.box('curb',x,.09,z,2.5,.17,.2,Math.atan2(-Math.cos(a)*10.9,-Math.sin(a)*16.1))}
 for(let i=0;i<7;i++)HEDGE.push([15.6,-205.6+i*2.5,.95,.95,4,0,0]);[-201.5,-195.5].forEach(z=>{X.box('wood',17.1,.46,z,.5,.08,2.4);[-.8,.8].forEach(o=>X.box('curb',17.1,.21,z+o,.4,.42,.3))});
 for(let i=0;i<9;i++)HEDGE.push([13.4,-176.8+i*1.9,1.3,1.2,4,0,0]);
 X.box('dark',22,1.5,-179.2,.12,3,.12);X.box('dark',24.2,1.5,-179.2,.12,3,.12);X.box('dark',23.1,2.8,-179.2,2.4,.3,.1);
 // 食堂前: 白いタイルに茶色の四角
 flatR([[rc(36.3,45,-219.2,-204)],[rc(22,36.3,-206.2,-203)]],tile,.06);for(let i=0;i<4;i++)for(let j=0;j<6;j++)X.box('red2',37.6+i*2.1+(j%2)*.9,.07,-218+j*2.5,.8,.012,.8);
 // 学生会館前: 白いタイルにだいだい色の帯
 flatR([[rc(83,109,-214.2,-203.4)],[rc(98.6,126.5,-222.8,-214.2)]],tile,.06);flatR([[rc(83,109,-209.4,-208.8)],[rc(98.6,126.5,-217.6,-217)],...[88,94.6,101.2,107.8].map(x=>[rc(x,x+.6,x>98?-222.8:-214.2,-203.4)]),...[114.4,121].map(x=>[rc(x,x+.6,-222.8,-214.2)])],org,.072);
 X.box('white',101.8,1.4,-205,1.1,2.8,.35);X.box('dpan',101.8,2.3,-204.8,.8,.7,.04);
 // 食堂の看板
 X.box('white',43.8,1.1,-204.6,1.1,2.2,.3);X.box('dpan',43.8,1.6,-204.43,.9,.9,.04);
 // 黒田講堂前: 灰色の敷石、点字ブロック、石の銘板と案内板
 flatR([[[322.5,-223,329,-207,346,-207,350,-229,335,-223]]],mat(0xaeaaa2,{p:'paver'}),.06);X.box('tact',333,.07,-210.9,.45,.03,7.6);X.box('tact',333,.07,-214.4,2.2,.03,.45);
 X.box('curb',348.4,.09,-208.9,4.6,.18,2.2);X.box('stone',347.4,.5,-208.8,1.7,.35,1.5,0,.62);X.box('stone',347.4,.3,-209.1,1.6,.5,.7);[349.1,350.3].forEach(x=>X.box('stone',x,.6,-208.9,.3,1.1,.5));X.box('dpan',349.7,1.25,-208.8,1.9,.08,.9,0,.55);[345.2,347.3].forEach(x=>X.box('red2',x,.3,-213.2,1.5,.5,.6));
 // 共通教育棟の中庭: 明るい敷石と、赤みのある帯
 flatR([[rc(233.6,289,-245.8,-214)]],tile,.056);flatR([-228.4,-223.6,-218.6].flatMap(z=>[[234.5,250.6],[253.4,270],[273,287.6]].map(a=>[rc(a[0],a[1],z,z+3.1)])),pch,.068);
 J.trees.forEach(t=>{if(t[0]>234&&t[0]<288.5&&t[1]>-245.5&&t[1]<-214)X.box('dark',t[0],.05,t[1],1.7,.08,1.7)})}
// 正門: 車道(z -202.5〜-193.5)の両わき、歩道の内側に石積みの塀を置く。車道には何も立てない
{const gx=378.4;[[-203.2,-207.2,-1],[-190.8,-187.4,1]].forEach(([a,b,s])=>{const m=(a+b)/2,l=Math.abs(a-b);X.box('stone',gx,.95,m,1.05,1.9,l);X.box('curb',gx,1.95,m,1.2,.13,l+.15);X.box('dark',gx+.54,1.2,a+s*1,.03,.95,.42);
  const p=[gx-.9,a+s*.3],q=[gx-.9,b-s*.2];sheet('gwhite',p,q,.12,1.45);beam('gwhite',p,q,1.42,.08,.08);beam('gwhite',p,q,.1,.08,.08);[p,q].forEach(v=>X.box('gwhite',v[0],.8,v[1],.1,1.45,.1))});
 X.box('stone',gx,.85,-210.6,1,1.7,1);X.box('curb',gx,1.76,-210.6,1.15,.12,1.15);
 WL.hedge([gx+.3,-211.4],[379.4,-213.5]);[[373.4,-211.6,373.4,-220.4],[373.4,-220.6,378.4,-220.6]].forEach(([a,b,c,d])=>run([a,b],[c,d],1.8,(x,z)=>HEDGE.push([x,z,1,1.4,4,0,a==c?0:Math.PI/2])));/* 門の北の駐輪場を囲む生垣 */WL.hedge([380.6,-186.6],[380.7,-176])}
// 工学部の門: 石の門柱と引き戸
{const z=338.2,xc=-201.5;[-1,1].forEach(s=>{const x=xc+s*5.2;X.box('stone',x,1.05,z,1.15,2.1,1.15);X.box('curb',x,2.16,z,1.3,.14,1.3);X.box('dark',x-s*.1,1.3,z+.59,.36,.9,.03);const a=[x+s*.7,z-.3],b=[x+s*4.4,z-.3];sheet('gwhite',a,b,.12,1.4);beam('gwhite',a,b,1.38,.08,.08);[a,b].forEach(v=>X.box('gwhite',v[0],.75,v[1],.1,1.4,.1))})}
// ---- グラウンド: 防球ネット、ゴール、倉庫 ----
const net=(L,h)=>{for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1];sheet('net',a,b,.1,h);run(a,b,7,(x,z)=>X.cyl('green',x,h/2+.1,z,.09,h+.3));[h,h*.5,.15].forEach(y=>beam('green',a,b,y,.05,.05))}};
net([[-146,-40.5],[-107,-39.2]],5);net([[-102,-41.5],[-86,-45.5],[-75,-49.5],[-68.5,-57],[-66.8,-66],[-66.8,-86]],5);net([[-192.5,-41],[-175.5,18.5],[-213,36],[-252,51.5]],8);net([[-206,-65.5],[-284.5,-35.5],[-268,8],[-252,51.5]],8);
const goal=(x,z,w,ry)=>{const h=2.44,c=Math.cos(ry),s=Math.sin(ry),P=(u,v)=>[x+u*c+v*s,z-u*s+v*c];[-w/2,w/2].forEach(u=>{const p=P(u,0),q=P(u,-1.9);X.cyl('white',p[0],h/2,p[1],.06,h);beam('white',p,q,.02,.08,.08);X.box('white',(p[0]+q[0])/2,h*.62,(p[1]+q[1])/2,.06,.06,2.25,ry,.0)});beam('white',P(-w/2,0),P(w/2,0),h,.12,.12);beam('white',P(-w/2,-1.9),P(w/2,-1.9),.02,.08,.08);sheet('net',P(-w/2,-1.9),P(w/2,-1.9),0,1.5);[-w/2,w/2].forEach(u=>sheet('net',P(u,0),P(u,-1.9),0,1.9))};
goal(-113,-211.5,7.3,0);goal(-73.5,-106.5,7.3,Math.PI);
{C0.rblue=mat(0x3f78ad,{p:'seam',roughness:.5});C0.rslate=mat(0x5d7488,{p:'seam',roughness:.5});C0.rrust=mat(0x7d4436,{p:'seam',roughness:.55});C0.rdark=mat(0x50555a,{p:'seam',roughness:.55});C0.shed=mat(0xc9c6bb,{p:'conc',amt:.6});
 const shed=(x,z,w,d,h,ry,k,op)=>{X.box('shed',x,h/2,z,w,h,d,ry);X.box(k,x,h+.18,z,w+.9,.16,d+1,ry,.05);const c=Math.cos(ry),s=Math.sin(ry),n=Math.max(1,Math.round(w/3.4));for(let i=0;i<n;i++){const u=(i+.5)*w/n-w/2;[1].forEach(f=>{const x1=x+u*c+s*(d/2+.03)*f,z1=z-u*s+c*(d/2+.03)*f;X.box(op?'dark':'metal',x1,1.12,z1,w/n-.6,2.1,.05,ry);X.box('white',x1,2.24,z1,w/n-.5,.08,.07,ry)})}};
 shed(-82.5,-246.5,29,4.2,2.6,-.48,'rblue');shed(-65,-76,18,3.4,2.5,-Math.PI/2,'rslate');shed(-113,21.5,17,10.5,3.4,-Math.PI/2,'rdark');shed(-113,37.5,9,10.5,3.2,0,'rrust');shed(-111.5,48.5,9,6.5,2.8,0,'metal');
 X.box('rblue',-184.5,.35,-5.5,2.8,.6,2.6,.3);
 // れんが敷きの駐輪場: 車輪止めの列
 for(let r=0;r<5;r++)for(let i=0;i<9;i++){const x=-194.5+i*2.45,z=44+r*7.4;X.box('steel',x,.5,z,2.1,.05,.05);X.box('steel',x-1,.26,z,.05,.5,.05);X.box('steel',x+1,.26,z,.05,.5,.05)}
 flatR([[[-198,40,-172.5,40,-172.5,78,-198,78]]],mat(0x9c7f72,{p:'paver'}),.045);
 // 工学部の前庭の噴水: 高さの違う水槽を2つずらしてつなぎ、つなぎ目に石を段に積む。まわりはれんが敷き
 {const brick=mat(0xa08072,{p:'paver'});flatR([[[-189.5,92,-167.5,92,-167,111.5,-189,111.5]],[[-196.5,103.5,-189.3,103.5,-189.2,108.8,-196.5,109.6]]],brick,.052);C0.pool=new T.MeshStandardMaterial({color:C0.hedge.color.clone().lerp(GM.wat.color,.55),roughness:.08,metalness:.2,envMapIntensity:1.1});
  [[-185.3,-174.5,99,104.1,.85],[-182.3,-171.4,104.1,108.9,.5]].forEach(([a,b,c,d,h])=>{const R=(k)=>[[a+k,c+k],[b-k,c+k],[b-k,d-k],[a+k,d-k]];slabR([R(0),R(.42).reverse()],h,0,C0.curb,scene);const w=mesh(new T.PlaneGeometry(b-a-.8,d-c-.8).rotateX(-Math.PI/2),C0.pool,scene,false);w.position.set((a+b)/2,h-.16,(c+d)/2)});
  const st=['stone','gran','red2','stone','curb'];for(let i=0;i<15;i++){const u=i%5,v=Math.floor(i/5);X.box(st[(i*2+v)%5],-180.6+u*1.05,.62-v*.14+(u==2?.22:0),103.1+v*.95,1.0,1.1-v*.25+(u==2?.3:0),.9,(i*7%5-2)*.05)}
  [-.9,0,.9].forEach(o=>X.cyl('steel',-178.5+o,1.5,102.4,.05,.5))
  // 噴水と管理棟の間の灰皿(場所は本人の話による。細かい位置と形は推定): ステンレスの筒に、黒い受け皿
  {const x=-177.3,z=110.7;X.cyl('dark',x,.1,z,.2,.06);X.cyl('steel',x,.46,z,.15,.68);X.cyl('steel',x,.82,z,.2,.05);X.cyl('dark',x,.85,z,.165,.02)}}
 // ---- 川: 土手の斜面と水面。土地の高さは別に計算してあるので、地面の高さはかぶせない
 if(J.bankA){const g=new T.Group(),G=new T.BufferGeometry();scene.add(g);G.setAttribute('position',new T.Float32BufferAttribute(J.bankA[0],3));G.setIndex(J.bankA[1]);{const n=J.bankA[0].map((_,i)=>i%3==1?1:0);G.setAttribute('normal',new T.Float32BufferAttribute(n,3))}GM.bank.side=2;mesh(G,GM.bank,g,false);flatR(J.waterA,GM.wat,-2.95,g)}
 // ---- 総合教育研究棟と機械系実験研究棟の間: 屋根付きの通路と、石の台のある庭 ----
 {const pv=mat(0xb5afa4,{p:'paver'}),soil=mat(0xb09a7c,{p:'soil'});C0.sky=mat(0x9fc6d2,{roughness:.25,metalness:.2});const a=[-267,60],b=[-262,82];
  flatR([[[-268.3,60,-265.7,60,-260.7,82,-263.3,82]],[[-251,73,-246,71.5,-239,77,-240,82.5,-249,84]],[[-258,84.5,-240,84.5,-240,87,-258,87]]],pv,.056);flatR([[[-241,66,-233,61,-224,58.5,-214,58.5,-213,70,-216,82,-222,80,-228,70,-236,70]]],soil,.045);
  beam('wtile',a,b,2.7,.16,2);beam('metal',a,b,2.62,.08,1.7);run(a,b,3.6,(x,z)=>[-.85,.85].forEach(o=>X.cyl('steel',x+o*.975,1.32,z-o*.22,.06,2.64)));
  X.box('sky',-270.3,3,55.8,4.6,.1,9.4,0,0);[-272.3,-268.3].forEach(x=>[52.4,56.2,60].forEach(z=>X.cyl('steel',x,1.5,z,.07,3)));
  [[-249,77],[-246.2,75.6],[-247.6,82],[-244.9,80.4],[-242,79.4]].forEach(([x,z])=>X.box('curb',x,.24,z,2.4,.44,.75,.66));X.cyl('curb',-216.7,.18,65,1.6,.36);
  [[-245.2,70],[-241.7,68],[-253.6,78.6],[-252.8,79.8],[-269,81.5]].forEach(([x,z],i)=>HEDGE.push([x,z,1.1,1.3,4,0,i]))}
 // 弓道場の芝と、両わきのネット
 flatR([[[.7,-329.4,27,-329.4,27,-318,.7,-318]]],GM.gr||C0.hedge,.06);[-329.7,-317.5].forEach(z=>{const a=[.5,z],b=[26.6,z];sheet('net',a,b,.1,3.4);run(a,b,5.2,(x,z)=>X.cyl('green',x,1.75,z,.05,3.5));beam('green',a,b,3.4,.05,.05)});
 // 中央図書館と人文学部の間: 道と駐輪場を分ける斜めの白線
 X.box('line',-26.2,.075,-133.9,.15,.012,19.4,Math.atan2(13.6,-13.2));
 // 人文学部の玄関前のれんが敷き
 flatR([[[8,-104,19.6,-104,19.6,-111.6,17,-113.2,10.2,-113.2,10.2,-107.2,8,-107.2]]],mat(0xa8705f,{p:'paver'}),.062)}
},
// 建物まるごと手作りの棟
custom:{
g16(K){
  // 川の水面: 共通のビューアが敷く水の面は、土手や橋の高さにつられて持ち上がるので、川の高さまで下げる
  K.scene.children.forEach(o=>{const p=o.isMesh&&o.material.roughness==.25&&o.geometry.attributes.position;if(!p||p.count<6)return;for(let i=0;i<p.count;i++)if(p.getY(i)>-3.1)p.setY(i,-3.1);p.needsUpdate=true;o.geometry.computeBoundingSphere()});
  const {T,J,mat,col,SK,C0,G,TINT,BX,Bld,edges,fe,scene,NL,grp}=K;
{const g=new T.Group(),q=J.b.find(b=>b.id=='g16').parts[0],fe=edges(q.R[0]).sort((a,b)=>b.nz*b.L-a.nz*a.L).find(e=>e.L>50),A=fe.ux>0?fe.p:[fe.p[0]+fe.ux*fe.L,fe.p[1]+fe.uz*fe.L];g.position.set(A[0],0,A[1]);g.rotation.y=Math.atan2(-fe.uz*Math.sign(fe.ux),Math.abs(fe.ux));g.scale.set(fe.L/56,1,(edges(q.R[0]).find(e=>e.L<50&&e.L>30)||{L:39}).L/39);const F=4.1,D=39;
 const BQ=new Bld(SK.r),L=Object.fromEntries('con,dgray,wht,mul,frm,jnt,panel,sof,col,post,roof,deck,deckg,bedb,wstep,wood,ac,louv,floor,lite'.split(',').map(k=>[k,[]])),b=(k,u0,u1,v0,v1,y0,y1)=>k=='win'?wq(u0,u1,v0,v1,y0,y1):L[k].push([(u0+u1)/2,(y0+y1)/2,-(v0+v1)/2,u1-u0,y1-y0,v1-v0,0]);
 const wq=(u0,u1,v0,v1,y0,y1)=>{const al=u1-u0>v1-v0,l=al?u1-u0:v1-v0,n=Math.max(1,Math.round(l/1.25)),tn=TINT.r;for(let i=0;i<n;i++){const t=(i+.5)/n*l;al?BQ.glass(u0+t,(y0+y1)/2,-(v0+v1)/2,l/n,y1-y0,.07,0,tn[i%tn.length]):BQ.glass((u0+u1)/2,(y0+y1)/2,-(v0+t),.07,y1-y0,l/n,0,tn[i%tn.length])}for(let i=0;i<=n;i++){const t=i/n*l;al?b('mul',u0+t-.03,u0+t+.03,v0-.06,v1+.06,y0,y1):b('mul',u0-.06,u1+.06,v0+t-.03,v0+t+.03,y0,y1)}[y0,y0+(y1-y0)*.72,y1].forEach(y=>al?b('mul',u0,u1,v0-.05,v1+.05,y-.03,y+.03):b('mul',u0-.05,u1+.05,v0,v1,y-.03,y+.03))};
 // 形の根拠: 大学の建物案内(平面図、断面図、写真)と航空写真。u=正面に沿って左から右、v=正面から奥へ
 const gl=new T.MeshStandardMaterial({color:col(0x7d9fae),transparent:true,opacity:.4,roughness:.05,metalness:.5,envMapIntensity:1.6,side:2,depthWrite:false});
 const pane=(u0,u1,v0,v1,y0,y1,st=1.5,tr=F/2)=>{const m=new T.Mesh(BX,gl);m.scale.set(Math.max(.06,u1-u0),y1-y0,Math.max(.06,v1-v0));m.position.set((u0+u1)/2,(y0+y1)/2,-(v0+v1)/2);g.add(m);
  const al=u1-u0>v1-v0,l=al?u1-u0:v1-v0,n=Math.max(1,Math.round(l/st));for(let i=0;i<=n;i++){const t=i/n*l;al?b('frm',u0+t-.045,u0+t+.045,v0-.14,v0+.1,y0,y1):b('frm',u0-.14,u0+.14,v0+t-.045,v0+t+.045,y0,y1)}for(let y=y0+tr;y<y1-.3;y+=tr)al?b('frm',u0,u1,v0-.09,v0+.06,y-.035,y+.035):b('frm',u0-.09,u0+.09,v0,v1,y-.035,y+.035);[y0+.06,y1-.06].forEach(y=>al?b('frm',u0,u1,v0-.13,v0+.1,y-.06,y+.06):b('frm',u0-.13,u0+.13,v0,v1,y-.06,y+.06))};
 // 手すり(細い縦棒)、屋上の立ち上がり、外壁の目地
 const rl=(u0,u1,v0,v1,y,h=1.1)=>{const al=u1-u0>v1-v0,l=al?u1-u0:v1-v0,n=Math.max(1,Math.round(l/1.3)),m=Math.round(l/.26);[h,h*.08].forEach(k=>al?b('mul',u0,u1,v0-.03,v0+.03,y+k-.03,y+k+.03):b('mul',u0-.03,u0+.03,v0,v1,y+k-.03,y+k+.03));for(let i=0;i<=m;i++){const t=i/m*l,w=i%Math.max(1,Math.round(m/n))?.011:.03;al?b('mul',u0+t-w,u0+t+w,v0-w,v0+w,y,y+h):b('mul',u0-w,u0+w,v0+t-w,v0+t+w,y,y+h)}};
 const par=(u0,u1,v0,v1,y,h=.75,s='fblr')=>{const w=.34;s.includes('f')&&b('wht',u0,u1,v0,v0+w,y,y+h);s.includes('b')&&b('wht',u0,u1,v1-w,v1,y,y+h);s.includes('l')&&b('wht',u0,u0+w,v0+w,v1-w,y,y+h);s.includes('r')&&b('wht',u1-w,u1,v0+w,v1-w,y,y+h)};
 const jt=(u0,u1,v0,v1,n,f)=>{const al=u1-u0>v1-v0,l=al?u1-u0:v1-v0,e=.012;for(let i=1;i<f;i++)al?b('jnt',u0,u1,v0-e,v0+e,i*F-.03,i*F+.03):b('jnt',u0-e,u0+e,v0,v1,i*F-.03,i*F+.03);for(let i=1;i<n;i++){const t=i/n*l;al?b('jnt',u0+t-.02,u0+t+.02,v0-e,v0+e,.1,f*F+.7):b('jnt',u0-e,u0+e,v0+t-.02,v0+t+.02,.1,f*F+.7)}};
 const box=(u0,u1,v0,v1,h,k='con')=>{b(k,u0,u1,v0,v1,0,h);b('roof',u0+.1,u1-.1,v0+.1,v1-.1,h,h+.1)};
 const H=2*F+.35,DK=H+.45,T3=3*F+.12;
 // ---- 本体: 左の棟は3階、奥は左の3間だけ3階で残りは4階、右の棟は4階 ----
 box(1.1,10.5,0,26.8,3*F);box(10.5,12.8,9,26.8,3*F);box(12.8,20,9,16,3*F);box(1.1,15,26.8,38.1,3*F);box(15,45.4,26.8,38.1,4*F);box(43.2,45.4,11.2,26.8,4*F);box(45.4,55,11.2,38.1,4*F);box(36,43.2,19.7,26.8,4*F);box(12.8,20,22.5,26.8,4*F);
 // 左の棟の正面の壁は少し前に出る
 b('con',0,10.5,-.7,.1,0,3*F+.75);b('dgray',10.44,10.56,-.66,.9,0,3*F+.7);jt(0,10.5,-.705,-.7,3,3);
 // 右の棟の正面と奥、左奥の耐震壁
 b('con',52,56.2,10.6,11.3,0,4*F+.75);jt(52,56.2,10.595,10.6,1,4);b('con',45.2,56.2,38,39,0,4*F+.75);b('con',0,1.2,26.8,39,0,3*F+.75);jt(-.005,0,26.8,39,3,3);b('jnt',45.2,56.2,38.99,39.012,F-.03,F+.03);[2,3].forEach(f=>b('jnt',45.2,56.2,38.99,39.012,f*F-.03,f*F+.03));b('jnt',50.7,50.74,38.99,39.012,.1,4*F+.7);
 // ---- 日よけを兼ねた深い格子(右の側面、左の側面、奥) ----
 const grid=(side,p0,p1,n,fl)=>{const w=(p1-p0)/n,q={r:[55,56.2],l:[0,1.1],k:[38.1,39.2]}[side],put=(k,a0,a1,y0,y1,d0=q[0],d1=q[1])=>side=='k'?b(k,a0,a1,d0,d1,y0,y1):b(k,d0,d1,a0,a1,y0,y1),gz=side=='r'?[55,55.07]:side=='l'?[1.03,1.1]:[38.1,38.17],sl=side=='r'?[55,55.3]:side=='l'?[.8,1.1]:[38.1,38.4];
  for(let i=0;i<=n;i++){const f=Math.max(i?fl(i-1):0,i<n?fl(i):0);put('wht',p0+i*w-.19,p0+i*w+.19,0,f*F+.75)}
  for(let i=0;i<n;i++){const a=p0+i*w+.19,e=p0+(i+1)*w-.19,f=fl(i);for(let y=0;y<=f;y++)put('wht',a,e,y?y*F-.2:0,y==f?y*F+.75:y?y*F+.2:.16);for(let y=0;y<f;y++){put('win',a+.25,e-.25,y*F+1.05,y*F+3.45,...gz);put('wht',a+.15,e-.15,y*F+.95,y*F+1.05,...sl);put('wht',a+.15,e-.15,y*F+3.45,y*F+3.52,...sl);put('mul',a+.7,a+1,y*F+3.56,y*F+3.72,...sl)}}};
 grid('r',11.5,38.2,6,()=>4);grid('l',.3,26.8,6,()=>3);grid('k',1.1,43.2,9,i=>i<3?3:4);
 // 奥の1階の設備の部屋の扉
 [28.3,33,42].forEach(u=>{b('dgray',u-1.3,u+1.3,38.15,38.24,.1,2.5);b('mul',u-.02,u+.02,38.22,38.28,.1,2.5)});
 // ---- 正面の左: 3階まで吹き抜けるガラスの階段室 ----
 const V=.9;pane(10.6,20.4,V,V,.15,3*F-.25,1.22);b('wht',10.5,20.9,.3,9.2,3*F-.25,3*F+.28);b('roof',10.7,20.7,.5,9.1,3*F+.28,3*F+.34);par(10.5,20.9,.3,9.2,3*F+.28,.35,'fr');
 b('panel',20.35,20.6,V,5.4,2*F,3*F-.25);jt(20.605,20.61,V,5.4,2,1);b('jnt',20.6,20.615,2.9,2.94,2*F,3*F-.3);b('win',20.5,20.57,5.6,8.8,2*F+.7,3*F-.5);b('panel',20.35,20.55,5.4,9,2*F,2*F+.7);
 [10.9,15.6,20.3].forEach(u=>b('wht',u-.17,u+.17,V+.15,V+.5,0,3*F-.25));
 for(let f=1;f<3;f++){b('floor',10.5,20.4,5,9,f*F-.25,f*F);rl(10.6,20.3,5,5.01,f*F)}
 const stair=(k,u0,du,v0,v1,y0,y1,n)=>{const r=(y1-y0)/n,t=du/n;for(let i=0;i<n;i++){const a=u0+i*t,c=a+t*1.15;b(k,Math.min(a,c),Math.max(a,c),v0,v1,y0+(i+1)*r-.07,y0+(i+1)*r)}for(const v of[v0,v1])for(let i=0;i<=n;i+=2){const a=u0+i*t,y=y0+i*r;b('mul',a-.02,a+.02,v-.02,v+.02,y,y+1);if(i<n){const c=u0+Math.min(n,i+2)*t,y2=y0+Math.min(n,i+2)*r,L0=Math.hypot(c-a,y2-y);tilt.push([(a+c)/2,(y+y2)/2+1,-v,L0,.05,.05,Math.atan2(y2-y,c-a)]);tilt.push([(a+c)/2,(y+y2)/2-.12,-v,L0,.26,.06,Math.atan2(y2-y,c-a)])}}},tilt=[];
 stair('floor',12,7,2.2,3.8,.15,F,22);stair('floor',19,-7,3.2,4.8,F,2*F,22);
 // ---- ロッジア: 2階分のガラスと、薄い大屋根 ----
 pane(20.6,35.6,V,V,.15,H-.55,1.25);b('floor',10.5,43.2,-.2,9,.02,.15);b('floor',43,56.2,-.2,11,.02,.15);
 b('wht',20.6,56.5,-.9,9.3,H-.18,H+.1);b('wht',43,56.5,9.3,11.2,H-.18,H+.1);b('roof',20.9,56.2,-.6,9.2,H+.1,H+.15);b('panel',20.6,56.1,-.35,-.2,H-.75,H-.18);b('panel',56,56.15,-.35,10.6,H-.75,H-.18);b('sof',35.7,56,-.2,10.8,H-.72,H-.66);
 for(let u=22;u<56;u+=2.4)b('jnt',u-.015,u+.015,-.365,-.35,H-.75,H-.18);for(let v=1.5;v<10.5;v+=2.4)b('jnt',56.15,56.165,v-.015,v+.015,H-.75,H-.18);
 [25.6,30.6,35.8].forEach(u=>b('wht',u-.2,u+.2,V-.1,V+.4,0,H-.2));b('wht',42.6,43,V-.1,V+.4,0,H-.7);
 for(let i=0;i<5;i++)b('col',55.5,55.72,.1+i*2.2,.32+i*2.2,0,H-.7);[46.6,50.2].forEach(u=>b('col',u,u+.2,.1,.3,0,H-.7));
 // ロッジアの中: 2階の通路、幅の広い階段、ホール側の壁
 b('floor',20.4,43.2,6.8,9,F-.25,F);rl(20.5,35.5,6.8,6.81,F);stair('floor',23.5,7.5,3.6,5.6,.15,F,23);b('wood',20,36,8.88,9,.15,F-.3);b('con',20,36,8.9,9,F,H-.2);[22,34].forEach(u=>b('dgray',u-.95,u+.95,8.82,8.9,.15,2.5));
 // 入口: 奥まったガラスと自動ドア、2階のテラス
 pane(35.8,43,5.4,5.4,.15,H-.72,1.2);pane(35.8,35.8,V,5.4,.15,H-.72,1.5);b('wht',35.9,43.1,1.3,5.4,F-.42,F);b('panel',35.9,43.1,1.28,1.32,F-.5,F+.06);rl(36,43,1.4,1.41,F);
 b('dgray',37.6,41.4,5.2,5.3,2.55,2.75);[37.6,39.5,41.4].forEach(u=>b('dgray',u-.05,u+.05,5.2,5.3,.15,2.6));b('dgray',23,26,.72,.8,2.5,2.62);[23,24.5,26].forEach(u=>b('dgray',u-.04,u+.04,.72,.8,.15,2.5));
 // 塔の足もと: 暗いガラスの階段室と、縦の桟の壁
 pane(43,52,3.2,3.2,.15,H-.72,1.28);pane(52,52,3.2,8.4,.15,H-.72,1.3);b('dgray',43,52,8.4,11.3,0,4*F+.75);b('dgray',52,55,10.5,10.6,0,H-.7);for(let u=52.2;u<55;u+=.3)b('col',u,u+.08,10.36,10.5,.1,H-.72);
 // ---- 大屋根の上の、ガラスの塔 ----
 const TT=4*F-.1;pane(41,44.4,3.2,3.2,H+.15,TT,1.13);pane(44.9,52,3.2,3.2,H+.15,TT,1.42);pane(52,52,3.2,8.4,H+.15,TT,1.3);pane(41,41,3.2,8.4,H+.15,TT,1.3);b('wht',44.4,44.9,3.05,3.5,H+.1,TT);b('wht',41,44.4,3.08,3.3,3*F-.35,3*F+.35);b('wht',41.1,44.4,3.1,3.2,TT-.9,TT);
 b('panel',40.8,52.2,3,8.6,TT,TT+.95);b('wht',40.6,52.4,2.8,8.8,TT+.95,TT+1.12);b('roof',40.8,52.2,3,8.6,TT+1.12,TT+1.16);for(let u=42.2;u<52;u+=1.42)b('jnt',u,u+.03,2.985,3,TT,TT+.95);
 b('con',41,43.2,8.4,11.2,H,4*F);b('floor',41.1,44.6,3.5,8.4,3*F-.25,3*F);b('floor',44.6,51.8,6.8,8.4,3*F-.25,3*F);stair('floor',50.6,-5.6,3.9,5.1,2*F+.5,3*F-1.9,11);stair('floor',45,5.6,5.3,6.5,3*F-1.9,3*F,11);stair('floor',50.6,-5.6,3.9,5.1,3*F,4*F-2.2,10);stair('floor',50.5,-6,4.4,6,.15,F,22);stair('floor',44.5,6,6.1,7.6,F,2*F,22);b('floor',43.1,51.9,6.8,8.4,F-.25,F);
 b('mul',53.1,53.24,10.44,10.58,H,4*F+.6);for(let y=H+1;y<4*F;y+=2)b('mul',53.05,53.29,10.5,10.6,y,y+.08);
 // ---- ホールの上のテラス(2): れんが色の床、植え込み、左の棟の屋上への階段 ----
 b('con',20,36,9,26.8,0,H+.3);b('deck',20,36,7.2,26.8,H+.3,DK);b('deck',36,43.2,7.2,9.3,H+.1,DK);
 b('wht',23.2,30.8,15.2,22.8,DK,DK+.5);b('bedb',23.55,30.45,15.55,22.45,DK+.5,DK+.56);
 {const r=new T.Mesh(new T.RingGeometry(2,3.35,40).rotateX(-Math.PI/2),G.gr);r.position.set(27,DK+.575,-19);r.receiveShadow=true;g.add(r)}
 rl(36,36.01,9.3,19.7,DK);rl(20,20.01,16,22.5,DK);rl(36,43.2,9.3,9.31,DK);
 stair('wstep',26.6,-6.6,11,12.8,DK,T3+.1,20);b('wht',26.4,27.1,10.9,12.9,DK,DK+.16);
 // テラスの前の、細い柱の屋根
 b('dgray',20.9,40.9,5.3,8.7,H+2.75,H+2.95);b('roof',21,40.8,5.4,8.6,H+2.95,H+3);for(let i=0;i<=7;i++)[5.6,8.3].forEach(v=>b('col',21.2+i*2.77,21.34+i*2.77,v,v+.14,H+.1,H+2.75));rl(20.9,40.9,5.2,5.21,H+.15);
 // 光庭の底
 b('deck',12.8,20,16,22.5,.02,.14);b('deck',36,43.2,9.3,19.7,.02,.14);
 // ---- 中庭に向いた窓 ----
 for(let f=2;f<4;f++)b('win',20.2,35.8,26.72,26.8,f==2?DK+.05:f*F+.95,f==2?3*F-.55:f*F+3.1);b('dgray',22.6,24.4,26.66,26.72,DK+.05,DK+2.3);
 for(let f=0;f<3;f++){b('win',12.8,12.88,16.3,22.3,f*F+.9,f*F+3.1);b('win',13.2,19.6,15.98,16.06,f*F+1.8,f*F+2.9)}for(let f=0;f<4;f++)b('win',43.12,43.2,11.6,19.4,f*F+.9,f*F+3.2);
 pane(15.4,19.7,22.42,22.42,DK-.2,4*F-.6,.86,1.05);b('dgray',15.4,19.7,22.46,22.5,.2,4*F-.6);b('frm',15.3,19.8,22.36,22.5,3*F-.3,3*F-.05);b('win',19.94,20.02,23.4,25.6,2*F+1.2,4*F-1);
 [[38.8,2],[38.8,3]].forEach(([u,f])=>{b('win',u,u+.95,19.62,19.7,f*F+1.3,f*F+2.3);b('wht',u-.1,u+1.05,19.55,19.7,f*F+1.2,f*F+1.3)});b('mul',37,37.12,19.56,19.68,0,4*F+.4);b('mul',14.2,14.32,22.38,22.5,0,4*F+.4);
 // ---- 屋上: 立ち上がり、テラス(3)、設備の置き場 ----
 par(0,10.5,-.7,27,3*F,.75,'l');b('deckg',1.6,12.6,7.4,26.2,3*F+.1,T3+.03);b('deckg',12.6,19.8,9.2,15.8,3*F+.1,T3+.03);rl(12.8,12.81,16,26.6,T3);rl(12.8,20,16,16.01,T3);rl(20,20.01,9,10.9,T3);rl(20,20.01,12.9,16,T3);rl(1.4,12.8,7.3,7.31,T3);
 par(0,15,26.8,39,3*F,1.5,'flb');par(15,45.4,26.8,39,4*F,.75,'flb');par(20,36,26.8,39,4*F,.75,'f');par(45.4,56.2,10.6,39,4*F,.75,'rb');par(36,43.2,19.7,26.8,4*F,.75,'fl');par(12.8,20,22.5,26.8,4*F,.75,'flr');par(43.2,45.4,11.2,20,4*F,.75,'l');
 const fan=new T.CylinderGeometry(.42,.42,.06,14),fans=[],unit=(u,v,y,w=1.9,d=1.5,h=1.7)=>{b('wht',u-w/2-.08,u+w/2+.08,v-d/2-.05,v+d/2+.05,y,y+.15);b('ac',u-w/2,u+w/2,v-d/2,v+d/2,y+.15,y+h);for(let k=0;k<4;k++)b('jnt',u-w/2+.1,u+w/2-.1,v-d/2-.012,v-d/2,y+.45+k*.28,y+.5+k*.28);[-.46,.46].forEach(o=>fans.push([u+o,y+h+.03,-v]))};
 const lou=(u0,u1,v0,v1,y,h=2)=>{const al=u1-u0>v1-v0,l=al?u1-u0:v1-v0,n=Math.round(l/2);for(let i=0;i<=n;i++){const t=i/n*l;al?b('mul',u0+t-.05,u0+t+.05,v0,v0+.1,y,y+h):b('mul',u0,u0+.1,v0+t-.05,v0+t+.05,y,y+h)}for(let k=0;k<h/.24;k++)al?b('louv',u0,u1,v0-.02,v0+.08,y+.12+k*.24,y+.25+k*.24):b('louv',u0-.02,u0+.08,v0,v1,y+.12+k*.24,y+.25+k*.24)};
 for(let r=0;r<3;r++)for(let i=0;i<5;i++)unit(2.9+i*2.5,29.6+r*3.1,3*F+.1);lou(1,14.8,27.6,27.7,3*F,2.1);lou(14.7,14.8,27.6,38.4,3*F,2.1);
 {const y=4*F+.1;lou(38.8,45.6,23.2,23.3,y);lou(38.8,45.6,36,36.1,y);lou(38.8,38.9,23.2,36,y);lou(45.6,45.7,23.2,36,y);for(let r=0;r<4;r++)for(let i=0;i<2;i++)unit(40.8+i*2.6,25+r*2.9,y);b('wht',16,18,24,26,y,y+1.7);b('mul',30,30.3,32,32.3,y,y+1.1);b('wht',24,25.1,33,34.1,y,y+.7)}
 for(let u=18;u<37;u+=6)b('jnt',u,u+.04,27.2,38,4*F+.1,4*F+.108);for(let v=16;v<38;v+=6)b('jnt',46,55.8,v,v+.04,4*F+.1,4*F+.108);
 // ---- 入口へ続く、柱と薄い板の庇 ----
 for(let i=0;i<4;i++){const v=-2.1-i*2.5;[-.14,.14].forEach(o=>b('post',39.3+o-.08,39.3+o+.08,v-.13,v+.13,0,3.15));b('col',36.9,41.1,v-.55,v+.55,2.86,2.96);b('col',36.9,41.1,v-.07,v+.07,2.72,2.86)}
 const mt={con:mat(0xc3c3be,{p:'conc',amt:.4}),dgray:mat(0x565c61,{p:'seam',roughness:.5}),wht:mat(0xe6e6e1,{p:'conc',amt:.2}),mul:C0.metal,frm:mat(0xd9dcdc,{roughness:.45,metalness:.3}),jnt:mat(0x8b8c88,{}),panel:mat(0xb4b9ba,{roughness:.5,metalness:.25}),sof:mat(0xd8d6cf,{}),col:mat(0x5d6265,{roughness:.45,metalness:.4}),post:mat(0x8e9496,{roughness:.4,metalness:.5}),roof:mat(0xd3d2cb,{p:'roof',amt:.35}),deck:mat(0xa9876f,{p:'wood'}),deckg:mat(0xaeb0ac,{p:'paver'}),bedb:mat(0x8d7046,{p:'soil'}),wstep:mat(0xd3d5d3,{}),wood:mat(0xa87542,{p:'wood'}),ac:C0.ac,louv:mat(0xc2c6c6,{roughness:.5}),floor:mat(0xb5b2a9,{p:'conc',amt:.4}),lite:C0.lampG};
 [['wood',.5],['floor',.42],['sof',.35]].forEach(([k,v])=>{mt[k].emissive=col(0xffc27a);mt[k].emissiveIntensity=0;NL.push([mt[k],v])});gl.emissive=col(0xffb866);gl.emissiveIntensity=0;NL.push([gl,.5]);
 for(let u=22;u<54;u+=4)[2.2,7.6].forEach(v=>b('lite',u-.5,u+.5,v-.1,v+.1,H-.82,H-.74));for(let f=1;f<4;f++)b('lite',12+f,13+f,6.5,6.7,f*F-.36,f*F-.28);
 const o=new T.Object3D(),inst=(ge,m,n,fn,sh)=>{const I=new T.InstancedMesh(ge,m,n);for(let i=0;i<n;i++){o.rotation.set(0,0,0);o.scale.set(1,1,1);fn(i);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.castShadow=sh;I.receiveShadow=true;I.frustumCulled=false;g.add(I)};
 for(const k in L)if(L[k].length)inst(BX,mt[k],L[k].length,i=>{const a=L[k][i];o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5])},!['mul','jnt','lite','frm'].includes(k));
 inst(BX,mt.mul,tilt.length,i=>{const a=tilt[i];o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.rotation.z=a[6]},false);inst(fan,mt.col,fans.length,i=>o.position.set(...fans[i]),false);BQ.add(g,'g16');
 scene.add(g);g.updateMatrixWorld(true);grp('g16',g)}
}}
};
