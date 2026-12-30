import {THREE,mat,mesh,box,clamp,lerp,damp,smooth,canvasTex,wordCells,pencil} from './common.js';
export const meta={name:'The pencil',hint:'Move to guide the pencil. Hold to shade.',touch:'Drag sideways to shade.'};
export function build({T,narrow,still,onTool}){
  const cols=narrow?37:69,rows=narrow?22:15,n=cols*rows;const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,300);
  scene.add(new THREE.HemisphereLight(T.sky,T.dark?0x55555c:T.ground,T.dark?1.25:1.75));
  const key=new THREE.DirectionalLight(0xffffff,T.dark?2.3:2.0);key.position.set(-20,40,-6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-44,right:44,top:30,bottom:-30,near:1,far:120});key.shadow.bias=-.0008;key.shadow.normalBias=.05;key.shadow.radius=6;scene.add(key);
  const world=new THREE.Group();scene.add(world);
  const pw=cols+4,ph=rows+5;const S=narrow?26:28;
  const tex=canvasTex(pw*S,ph*S,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.lineWidth=S*.055;c.strokeStyle=T.paperLine;
    for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){c.beginPath();c.arc((i+2.5)*S,(r+3.2)*S,S*.38,0,7);c.stroke()}
    c.fillStyle=T.paperInk;c.font=`700 ${S*1.15}px Figtree`;c.textBaseline='middle';c.fillText('Answer sheet',2.1*S,1.45*S);
    c.font=`500 ${S*.8}px Figtree`;c.textAlign='right';c.fillText('Shade completely. One answer per item.',narrow?-999:w-2.1*S,1.45*S);
    c.fillStyle=T.dark?'#17171a':'#a71634';for(let r=0;r<rows;r+=2){c.fillRect(.45*S,(r+2.95)*S,S*.75,S*.5);c.fillRect(w-1.2*S,(r+2.95)*S,S*.75,S*.5)}});
  const paper=mesh(new THREE.PlaneGeometry(pw,ph).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:tex,roughness:.92}),0,.06,0,false);world.add(paper);world.add(mesh(box(pw,.5,ph,.05),mat(0xe9e9e6),0,-.2,0));
  const mark=new THREE.InstancedMesh(new THREE.CircleGeometry(.44,22).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5}),n);mark.receiveShadow=true;mark.frustumCulled=false;world.add(mark);
  const fill=new Float32Array(n),want=new Float32Array(n),m=new THREE.Matrix4();const inkA=new THREE.Color(T.paperInk),inkB=new THREE.Color(T.dark?0xe0a800:0xa71634),soft=new THREE.Color(0x8d8d94);
  const word=wordCells(narrow?[['REVIEW'],['DESK']]:[['REVIEW','DESK']],cols,rows);
  for(let i=0;i<n;i++)mark.setColorAt(i,word.has(i)?(word.get(i)?inkB:inkA):soft);
  const at=i=>[i%cols-(cols-1)/2,(Math.floor(i/cols)+3.2)-ph/2];
  const cell=(x,z)=>{const c=Math.round(x+(cols-1)/2),r=Math.round(z+ph/2-3.2);return c<0||r<0||c>=cols||r>=rows||Math.hypot(...((p)=>[p[0]-x,p[1]-z])(at(r*cols+c)))>.6?-1:r*cols+c};
  // writing order: letter by letter, column by column like a hand
  const order=[...word.keys()].sort((a,b)=>{const la=narrow?word.get(a)*1e4:0,lb=narrow?word.get(b)*1e4:0;const ca=a%cols,cb=b%cols;return la+ca*100+(ca%2?-1:1)*Math.floor(a/cols)-(lb+cb*100+(cb%2?-1:1)*Math.floor(b/cols))});
  const pen=new THREE.Group(),inner=pencil(T,narrow?21:33,narrow?1.15:1.75);const L=inner.userData.length;const flipG=new THREE.Group();flipG.add(inner);pen.add(flipG);world.add(pen);inner.position.y=-L/2;flipG.position.y=L/2;
  const pos=new THREE.Vector3(-cols/2,3,0),goal=new THREE.Vector3(),vel=new THREE.Vector3();let lean=0,leanZ=0,flip=0,erasing=false,down=false,auto=still?order.length:0,mode=still?'you':'auto',press=0,last=null,idle=0;
  if(still){order.forEach(i=>{fill[i]=want[i]=1});pos.set(cols*.14,2,ph*.2);goal.copy(pos)}
  const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
  const ground=ptr=>{ray.setFromCamera(ptr,camera);return ray.ray.intersectPlane(plane,hit)?world.worldToLocal(hit):null};
  const finish=()=>{if(mode==='auto'){for(let i=auto;i<order.length;i++)want[order[i]]=1;auto=order.length;mode='you'}};
  const mk=(x,z)=>{for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!erasing&&(dx||dz))continue;const i=cell(x+dx,z+dz);if(i>=0)want[i]=erasing?0:1}};
  const tool=i=>{finish();if(i===2){want.fill(0);i=0}erasing=i===1;onTool(i)};
  return {scene,camera,tool,
    resize(w,h){const a=w/h;camera.aspect=a;const t=Math.tan(15*Math.PI/180);const d=pw/2/t/a*(narrow?1.03:1.0);const el=narrow?1.02:.86;camera.position.set(0,Math.sin(el)*d,Math.cos(el)*d);camera.lookAt(0,0,0);camera.setViewOffset(w,h,0,narrow?h*.2:-h*.2,w,h);camera.updateProjectionMatrix()},
    cursor:()=>'none',
    move(ptr,ev){const g=ground(ptr);if(!g)return;if(mode==='auto'){if(auto<order.length*.25)return;finish()}goal.set(clamp(g.x,-pw/2,pw/2),0,clamp(g.z,-ph/2,ph/2));idle=0;
      if(down){const p=last||goal;const k=Math.ceil(p.distanceTo(goal)*2)+1;for(let i=0;i<=k;i++)mk(lerp(p.x,goal.x,i/k),lerp(p.z,goal.z,i/k));last=goal.clone()}},
    press(ptr){const g=ground(ptr);if(!g)return;ray.setFromCamera(ptr,camera);const hitPen=ray.intersectObject(pen,true)[0];const near=cell(g.x,g.z)>=0;finish();
      if(hitPen&&hitPen.point.y>(narrow?5:9)){tool(erasing?0:1);return}
      goal.set(clamp(g.x,-pw/2,pw/2),0,clamp(g.z,-ph/2,ph/2));down=true;last=goal.clone();if(near)mk(goal.x,goal.z)},
    release(){down=false;last=null},leave(){down=false},wantsDrag:true,
    update(dt,time){
      if(mode==='auto'){const speed=order.length/4.2;auto=Math.min(order.length,auto+dt*speed*(time<.5?.0:1));const k=Math.min(order.length-1,Math.floor(auto));for(let i=Math.max(0,k-8);i<k;i++)want[order[i]]=1;const [x,z]=at(order[k]);goal.set(x,0,z);if(auto>=order.length){order.forEach(i=>want[i]=1);mode='you';goal.set(cols*(narrow?.2:.2),0,ph*(narrow?.3:.33))}}
      const drawing=mode==='auto'||down;press=damp(press,drawing?1:0,14,dt);idle+=dt;
      const px=pos.x,pz=pos.z;pos.x=damp(pos.x,goal.x,mode==='auto'?26:16,dt);pos.z=damp(pos.z,goal.z,mode==='auto'?26:16,dt);const vx=(pos.x-px)/Math.max(dt,.001),vz=(pos.z-pz)/Math.max(dt,.001);
      lean=damp(lean,clamp(vx*.006,-.28,.28),7,dt);leanZ=damp(leanZ,clamp(vz*.008,-.25,.25),7,dt);
      const bob=still?0:Math.sin(time*2)*.16;pen.position.set(pos.x,.12+(1-press)*(1.3+bob)+(mode==='auto'?Math.abs(Math.sin(time*26))*.12:0),pos.z);
      flip=damp(flip,erasing?1:0,8,dt);flipG.rotation.z=flip*Math.PI;pen.position.y+=Math.sin(flip*Math.PI)*7;
      pen.rotation.set(.12+leanZ,0,-(narrow?.3:.36)-lean+(down&&!still?Math.sin(time*30)*.03:0),'YXZ');
      for(let i=0;i<n;i++){fill[i]=damp(fill[i],want[i],want[i]?16:10,dt);const s=fill[i]<.01?0:fill[i];const [x,z]=at(i);m.makeScale(s,1,s);m.setPosition(x,.085,z);mark.setMatrixAt(i,m)}
      mark.instanceMatrix.needsUpdate=true;
    }};
}
