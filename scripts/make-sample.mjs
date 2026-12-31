// 架空の見本キャンパスを作り、data/maps/mihon/model.glb に書き出す（単位はメートル）
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {writeFileSync} from 'node:fs';
globalThis.FileReader = class { readAsArrayBuffer(b){ b.arrayBuffer().then(r=>{this.result=r; this.onloadend?.();}); } };
const mat = (c)=>new T.MeshStandardMaterial({color:c,roughness:.9,metalness:0});
const M={white:mat('#ffffff'),wall:mat('#b9ccd6'),ground:mat('#f1f3f2'),path:mat('#cfd8da'),lawn:mat('#dfe9dc'),tree:mat('#a9c4a4'),trunk:mat('#c9b79c')};
const scene=new T.Scene();
const box=(p,m,w,h,d,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);p.add(o);return o};
const FH=3.8;
const block=(id,x,z,w,d,n)=>{const g=new T.Group();g.name=id;scene.add(g);
  for(let i=0;i<n;i++){box(g,M.wall,w-1.6,FH-.9,d-1.6,x,i*FH+.9,z);box(g,M.white,w,.9,d,x,i*FH,z)}
  box(g,M.white,w,1.3,d,x,n*FH,z);
  for(let a=-w/2+.6;a<=w/2-.5;a+=(w-1.2)/Math.round(w/6))for(const s of[-1,1])box(g,M.white,.7,n*FH,.7,x+a,0,z+s*(d/2-.5));
  return g};
box(scene,M.ground,236,5,196,0,-5,0).name='base';
box(scene,M.path,16,.25,130,0,0,29);box(scene,M.path,180,.25,9,0,0,-30);box(scene,M.path,180,.2,8,0,0,34);
box(scene,M.lawn,34,.3,50,-27,0,2);box(scene,M.lawn,26,.3,50,23,0,2);
const main=block('main',0,-52,90,22,4);box(main,M.white,13,36,13,0,0,-46);box(main,M.wall,9,5,9,0,36,-46);
const roof=new T.Mesh(new T.ConeGeometry(9.5,8,4),M.white);roof.rotation.y=Math.PI/4;roof.position.set(0,45,-46);main.add(roof);
const clock=new T.Mesh(new T.CylinderGeometry(3.6,3.6,.6,32),M.wall);clock.rotation.x=Math.PI/2;clock.position.set(0,29,-39.4);main.add(clock);
block('lecture',-68,-2,26,56,4);block('grad',78,-60,28,26,10);block('lab',-80,-62,38,26,3);block('library',64,2,42,36,3);block('cafe',58,62,46,24,2);
const hall=new T.Group();hall.name='hall';scene.add(hall);
const cyl=(r1,r2,h,y,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,48),m);o.position.set(-52,y+h/2,64);hall.add(o)};
cyl(20,20,1,0,M.white);cyl(18,18,11,1,M.wall);cyl(20,20,1.2,12,M.white);cyl(5,19,5,13.2,M.white);
for(let i=0;i<24;i++){const a=i*Math.PI/12;box(hall,M.white,.8,11,.8,-52+19*Math.cos(a),1,64+19*Math.sin(a))}
for(const s of[-1,1])box(scene,M.white,3,8,3,s*10,0,92);
const cg=new T.IcosahedronGeometry(1,1),tg=new T.CylinderGeometry(.45,.6,4,6);
const tree=(x,z,s)=>{const a=new T.Mesh(tg,M.trunk);a.position.set(x,2,z);const b=new T.Mesh(cg,M.tree);b.scale.set(3.4*s,4.2*s,3.4*s);b.position.set(x,4+3.2*s,z);scene.add(a,b)};
for(let z=-20,i=0;z<=84;z+=9.5,i++)for(const s of[-1,1])if(Math.abs(z-34)>5)tree(s*12.5,z,.9+.12*((i*7)%4));
for(const [x,z]of[[-108,-20],[-106,0],[-109,22],[-104,44],[-100,70],[-104,86],[-84,84],[-24,86],[26,84],[92,84],[106,66],[108,40],[104,18],[107,-6],[104,-32],[50,-84],[-50,-84],[-28,-84],[24,-84],[-40,14],[-34,-8],[32,-12],[-86,46]])tree(x,z,1.05+((x*13+z*7)%5)*.05);
const buf=await new GLTFExporter().parseAsync(scene,{binary:true});
writeFileSync(new URL('../data/maps/mihon/model.glb',import.meta.url),Buffer.from(buf));console.log('model.glb',buf.byteLength);
