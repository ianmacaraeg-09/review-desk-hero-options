import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE,RoundedBoxGeometry};
export const themes = {
  dark:{bg:0x0e0e0f,floor:0x141416,base:0x232326,base2:0x2e2e32,ink:0xf5f5f3,mark:0xffd34e,mark2:0xffd34e,paper:0xf4f3ee,paperInk:'#17171a',paperLine:'#bdbdc2',cover:0x1d1d20,cover2:0x2a2a2e,block:0x3a3a3f,sky:0xffffff,ground:0x222226,amb:.75,key:2.6},
  light:{bg:0xffffff,floor:0xf0f5fc,base:0xdfe8f5,base2:0xc9d8ee,ink:0x102958,mark:0xa71634,mark2:0xffd34e,paper:0xffffff,paperInk:'#102958',paperLine:'#b4c5e0',cover:0x082553,cover2:0x184784,block:0x184784,sky:0xffffff,ground:0xcfdcf0,amb:1.7,key:2.2},
};
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.62,metalness:0,...o});
export const mesh=(g,m,x=0,y=0,z=0,cast=true)=>{const a=new THREE.Mesh(g,m);a.position.set(x,y,z);a.castShadow=cast;a.receiveShadow=true;return a};
export const box=(w,h,d,r=.05)=>new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2,h/2,d/2));
export function lights(scene,T,{pos=[-6,12,8],size=12,shadow=1024}={}){
  scene.add(new THREE.HemisphereLight(T.sky,T.ground,T.amb));
  const k=new THREE.DirectionalLight(0xffffff,T.key);k.position.set(...pos);k.castShadow=true;k.shadow.mapSize.set(shadow,shadow);
  Object.assign(k.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.5,far:60});k.shadow.bias=-.0012;k.shadow.normalBias=.09;k.shadow.radius=5;scene.add(k);return k;
}
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export const glyphs={A:'01110100011000111111100011000110001',D:'11110100011000110001100011000111110',E:'11111100001000011110100001000011111',H:'10001100011000111111100011000110001',I:'11111001000010000100001000010011111',K:'10001100101010011000101001001010001',P:'11110100011000111110100001000010000',R:'11110100011000111110101001001010001',S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100',U:'10001100011000110001100011000101110',V:'10001100011000110001100010101000100',W:'10001100011000110101101011010101010',Y:'10001100010101000100001000010000100'};
// marks: Map of cell id -> word index
export function wordCells(lines,cols,rows,gap=2){
  const out=new Map();const height=lines.length*7+(lines.length-1)*gap;let top=Math.floor((rows-height)/2),wi=0;
  for(const words of lines){const n=words.join(' ').length*6-1;let col=Math.floor((cols-n)/2);
    for(const w of words){for(const ch of w){[...glyphs[ch]].forEach((b,i)=>{if(b==='1')out.set((top+Math.floor(i/5))*cols+col+i%5,wi)});col+=6}col+=6;wi++}
    top+=7+gap}
  return out;
}
export function drawSheet(c,w,h,T,{title,sub='',shaded=true,rows=9}){
  c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle=T.paperInk;const s=w/512;
  c.font=`700 ${46*s}px Figtree`;c.textBaseline='top';c.fillText(title,40*s,44*s);
  c.font=`500 ${24*s}px Figtree`;c.globalAlpha=.7;c.fillText(sub,40*s,102*s);c.globalAlpha=1;
  c.strokeStyle=T.paperLine;c.lineWidth=2*s;c.beginPath();c.moveTo(40*s,150*s);c.lineTo(w-40*s,150*s);c.stroke();
  for(let r=0;r<rows;r++){const y=(190+r*56)*s;c.fillStyle=T.paperInk;c.font=`600 ${22*s}px Figtree`;c.fillText(String(r+1),42*s,y-11*s);
    for(let i=0;i<5;i++){c.beginPath();c.arc((130+i*76)*s,y,17*s,0,7);const on=shaded&&(r*7+3)%5===i;if(on){c.fillStyle=T.paperInk;c.fill()}else{c.strokeStyle=T.paperInk;c.globalAlpha=.55;c.stroke();c.globalAlpha=1}}}
}
export function pencil(T,L=9,R=.42){
  const g=new THREE.Group();const body=mat(0xffc933,{roughness:.38});const dark=T.dark?0x17171a:0x082553;
  const cone=2.0*R/.42*.8,bodyL=L-cone-1.3*R/.42*.8;
  const add=(geo,m,y,flat)=>{const a=mesh(geo,m,0,y,0);if(flat)m.flatShading=true;g.add(a);return a};
  add(new THREE.CylinderGeometry(R*.24,.012,cone*.24,20),mat(0x26262a,{roughness:.35}),cone*.12);
  add(new THREE.CylinderGeometry(R*1.0,R*.24,cone*.76,24),mat(0xe9c49a,{roughness:.8}),cone*.62);
  add(new THREE.CylinderGeometry(R*1.06,R*1.06,bodyL,6),body,cone+bodyL/2,true);
  add(new THREE.CylinderGeometry(R*1.075,R*1.075,.34*R/.42,6),mat(dark,{roughness:.4}),cone+bodyL-.5,true);
  add(new THREE.CylinderGeometry(R*1.04,R*1.04,.62*R/.42,28),mat(0xc9ccd2,{metalness:.55,roughness:.35}),cone+bodyL+.31*R/.42);
  for(const d of [.14,.3,.46])add(new THREE.TorusGeometry(R*1.05,.03,8,28).rotateX(Math.PI/2),mat(0x9b9ea6,{metalness:.5,roughness:.4}),cone+bodyL+d*R/.42);
  add(new THREE.CapsuleGeometry(R*.93,.34*R/.42,8,24),mat(0xb51f3d,{roughness:.85}),cone+bodyL+.98*R/.42);
  g.userData.length=cone+bodyL+1.6*R/.42;return g;
}
