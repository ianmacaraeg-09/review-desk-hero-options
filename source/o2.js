import {THREE,mat,mesh,box,lights,clamp,lerp,damp,smooth,canvasTex,drawSheet,pencil} from './common.js';
export const meta={name:'The desk',hint:'Drag to look around. Switch the lamp, pick up a paper, wind the clock.',touch:'Drag sideways to look around. Tap the lamp or a paper.'};
export function build({T,narrow,still,setTheme,say}){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(26,1,.1,200);
  scene.add(new THREE.HemisphereLight(T.sky,T.ground,T.dark?.95:1.6));
  const key=new THREE.DirectionalLight(T.dark?0xbfd0ff:0xffffff,T.dark?.9:1.9);key.position.set(-5,12,9);key.castShadow=!T.dark;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=4;scene.add(key);
  const world=new THREE.Group();scene.add(world);const picks=[];
  const pick=(o,id,label)=>{o.traverse(c=>{if(c.isMesh)c.userData.pick={id,o,label}});picks.push(o);o.userData.lift=0;o.userData.y=o.position.y;return o};
  // desk
  const wood=mat(T.dark?0x2b2b30:0xffffff,{roughness:.55});world.add(mesh(box(11.4,.42,7,.2),wood,0,-.21,0));
  world.add(mesh(box(11.41,.1,7.01,.04),mat(T.dark?0xffd34e:0x082553),0,-.36,0));
  for(const [x,z] of [[-5.1,-2.9],[5.1,-2.9],[-5.1,2.9],[5.1,2.9]])world.add(mesh(new THREE.CylinderGeometry(.17,.12,4,20),mat(T.dark?0x2c2c30:0x184784),x,-2.4,z));
  world.add(mesh(box(6.6,.05,4.4,.02),mat(T.dark?0x3a3a40:0xdfe8f6,{roughness:.9}),.3,.03,.9));
  // papers
  const paperGeo=new THREE.PlaneGeometry(2.05,2.75,1,1).rotateX(-Math.PI/2);
  const defs=[['pnpee','PNP Entrance','120 questions, 3 hr',1.98,.95,-.2],['lept','LEPT Elementary','300 questions, 2 sittings',.25,1.02,.05],['cse','Civil Service','150 questions, 3 hr 10 min',-1.5,.9,.22]];
  const papers=defs.map(([id,t,s,x,z,r],i)=>{const g=new THREE.Group();const tex=canvasTex(768,1030,(c,w,h)=>drawSheet(c,w,h,T,{title:t,sub:s,rows:9}));
    const top=mesh(paperGeo,new THREE.MeshStandardMaterial({map:tex,roughness:.9,side:THREE.DoubleSide}));g.add(top);const under=mesh(box(2.03,.05,2.73,.01),mat(0xf3f3f1),0,-.03,0);g.add(under);
    g.position.set(x,.12+i*.015,z);g.rotation.y=r;world.add(g);g.userData.home={x,z,r};return pick(g,'paper:'+id,t)});
  // books with the name on the spines
  const spine=(txt,bg,fg)=>canvasTex(1024,150,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font='800 104px Figtree';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+6);c.fillRect(26,0,14,h);c.fillRect(w-40,0,14,h)});
  const books=new THREE.Group();[['REVIEW',T.dark?'#f5f5f3':'#082553',T.dark?'#141415':'#ffffff',4.1,.62,0],['DESK',T.dark?'#ffd34e':'#a71634',T.dark?'#141415':'#ffffff',3.7,.56,-.08]].reverse().forEach(([t,bg,fg,L,H,r],i)=>{
    const b=new THREE.Group(),cov=mat(bg,{roughness:.6});b.add(mesh(box(L,.07,2.5,.03),cov,0,0,0),mesh(box(L,.07,2.5,.03),cov,0,H-.07,0),mesh(box(L-.14,H-.1,2.34,.02),mat(0xf0efe9,{roughness:.95}),0,H/2-.035,-.06));
    const s=mesh(box(L,H,.1,.04),cov,0,H/2-.035,1.24);b.add(s);const f=mesh(new THREE.PlaneGeometry(L-.06,H-.04),new THREE.MeshStandardMaterial({map:spine(t,bg,fg),roughness:.6}),0,H/2-.035,1.297,false);b.add(f);
    b.position.set(i?.06:0,i?.6:.04,0);b.rotation.y=r;books.add(b)});
  books.position.set(-2.9,.02,-2);books.rotation.y=.16;world.add(books);pick(books,'books','Lessons');
  // lamp
  const lamp=new THREE.Group(),lm=mat(T.dark?0xffd34e:0xa71634,{roughness:.35}),steel=mat(T.dark?0x4a4a50:0x102958,{roughness:.4,metalness:.3});
  lamp.add(mesh(new THREE.CylinderGeometry(.78,.86,.16,40),lm,0,.08,0));
  const arm=(a,b)=>{const d=b.clone().sub(a),m=mesh(new THREE.CylinderGeometry(.065,.065,d.length(),14),steel);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m};
  const A=new THREE.Vector3(0,.15,0),B=new THREE.Vector3(.75,2.35,-.25),C=new THREE.Vector3(-.95,3.85,.35);lamp.add(arm(A,B),arm(B,C));for(const q of[B,C])lamp.add(mesh(new THREE.SphereGeometry(.14,20,16),lm,q.x,q.y,q.z));
  const head=new THREE.Group();head.position.copy(C);const sh=new THREE.LatheGeometry([[.16,.34],[.3,.3],[.42,.05],[.92,-.62],[.96,-.66],[.88,-.62],[.38,.03]].map(a=>new THREE.Vector2(...a)),48);const shade=mesh(sh,lm.clone());shade.material.side=THREE.DoubleSide;shade.castShadow=false;head.add(shade);
  const bulb=mesh(new THREE.SphereGeometry(.3,24,20),new THREE.MeshStandardMaterial({color:0xfff2c4,emissive:0xffdf8a,emissiveIntensity:T.dark?3.2:.15}),0,-.28,0,false);head.add(bulb);head.rotation.set(.35,0,-.42);lamp.add(head);
  lamp.position.set(4.25,.02,-1.9);world.add(lamp);pick(lamp,'lamp',T.dark?'Lights on':'Lights off');
  let spot;if(T.dark){spot=new THREE.SpotLight(0xffe6b0,78,18,.95,.9,1.45);spot.position.set(3.15,3.75,-1.45);spot.target.position.set(-.5,0,.7);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0005;spot.shadow.normalBias=.03;spot.shadow.radius=5;world.add(spot,spot.target)}
  // clock, real Manila time
  const clock=new THREE.Group(),face=canvasTex(512,512,(c,w)=>{c.fillStyle='#fff';c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.fillStyle=T.paperInk;for(let i=0;i<12;i++){c.save();c.rotate(i*Math.PI/6);c.fillRect(-7,-226,14,i%3?26:50);c.restore()}});
  clock.add(mesh(new THREE.CylinderGeometry(.8,.8,.34,48).rotateX(Math.PI/2),mat(T.dark?0x3a3a3f:0xffd34e,{roughness:.4})),mesh(new THREE.CircleGeometry(.68,48),new THREE.MeshStandardMaterial({map:face,roughness:.7}),0,0,.176,false));
  const hand=(w,l,c)=>{const g=new THREE.Group();g.add(mesh(new THREE.BoxGeometry(w,l,.02),mat(c),0,l/2-.05,0,false));clock.add(g);return g};const hh=hand(.07,.38,T.paperInk),mh=hand(.05,.56,T.paperInk),sc=hand(.022,.6,0xb51f3d);hh.position.z=.19;mh.position.z=.205;sc.position.z=.22;
  for(const x of[-.42,.42]){const f=mesh(new THREE.CapsuleGeometry(.08,.2,6,12),steel,x,-.8,0);f.rotation.z=x*.9;clock.add(f)}
  clock.position.set(.55,.94,-2.35);clock.rotation.y=-.08;world.add(clock);pick(clock,'clock','Manila time');
  // mug of pencils
  const mug=new THREE.Group();const mugM=mat(T.dark?0xf5f5f3:0x184784,{roughness:.35,side:THREE.DoubleSide});mug.add(mesh(new THREE.CylinderGeometry(.5,.46,1.05,40,1,true),mugM,0,.54,0),mesh(new THREE.CylinderGeometry(.46,.46,.05,40),mugM,0,.04,0),mesh(new THREE.TorusGeometry(.27,.075,14,30,Math.PI),mugM,.47,.56,0));mug.children[2].rotation.z=-Math.PI/2;
  [[.16,.1,.12,2.3],[-.18,-.05,-.16,2.1],[.02,-.18,.03,2.5]].forEach(([x,z,l,len])=>{const p=pencil(T,len,.1);p.position.set(x*.5,.1+p.userData.length,z);p.rotation.set(Math.PI+z*.5,x,l);mug.add(p)});
  mug.position.set(-4.65,.02,.35);world.add(mug);pick(mug,'mug','Drills');
  const loose=pencil(T,2.9,.1);loose.position.set(3.35,.13,2.65);loose.rotation.set(-Math.PI/2,0,1.05,'YXZ');world.add(loose);
  world.add(mesh(box(.95,.3,.5,.08),mat(T.dark?0xf5f5f3:0xa71634,{roughness:.9}),4.35,.17,1.15));
  const ray=new THREE.Raycaster();let hover=null,open=null,yaw=-.36,yawT=-.36,pitch=0,mx=0,my=0,intro=still?1:0,spin=0,W=1;
  const find=ptr=>{ray.setFromCamera(ptr,camera);const h=ray.intersectObjects(picks,true)[0];return h?.object.userData.pick||null};
  const front=new THREE.Vector3(),q=new THREE.Quaternion(),flat=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);
  return {scene,camera,
    resize(w,h){W=w;camera.aspect=w/h;const wide=!narrow;this.d=wide?clamp(24.5*(1.7/(w/h)),22.5,34):27*Math.max(1,.5/(w/h)*1.02);camera.setViewOffset(w,h,wide?-w*.185:0,wide?-h*.035:h*.2,w,h);camera.updateProjectionMatrix()},
    cursor:()=>hover?'pointer':'grab',
    move(ptr){mx=ptr.x;my=ptr.y;hover=find(ptr);say(hover?hover.label:'')},leave(){hover=null;mx=my=0;say('')},
    drag(dx){yawT=clamp(yawT+dx*2.4,-1.15,.55)},
    tap(ptr){const p=find(ptr);if(!p){open=null;return}if(p.id==='lamp')return setTheme(T.dark?'light':'dark');if(p.id==='clock')spin=1;if(p.id.startsWith('paper'))open=open===p.o?null:p.o;else{open=null;p.o.userData.jump=1}},
    update(dt,time){intro=Math.min(1,intro+dt/1.5);const e=1-(1-intro)**4;
      yaw=damp(yaw,yawT+mx*.09,5,dt);pitch=damp(pitch,my*.05,5,dt);const d=this.d;const el=.52-pitch;
      camera.position.set(Math.sin(yaw)*d*Math.cos(el),d*Math.sin(el),Math.cos(yaw)*d*Math.cos(el));camera.lookAt(0,.55,0);camera.updateMatrixWorld();
      picks.forEach((o,i)=>{const u=o.userData,drop=(1-smooth(i*.07,.5+i*.07,e))*7;u.lift=damp(u.lift,hover?.o===o&&open!==o?1:0,10,dt);
        if(!u.home){u.jump=Math.max(0,(u.jump||0)-dt/.7);o.position.y=u.y+u.lift*.22+drop+Math.sin(u.jump*Math.PI)*1.1;if(o===books)o.children[1].rotation.y=(1-(1-u.jump)**3)*Math.PI*2;o.rotation.z=u.lift*Math.sin(time*5)*.012;return}
        u.k=damp(u.k||0,open===o?1:0,7,dt);const k=u.k;if(T.dark)o.children[0].material.color.setScalar(1+k*.75);front.set(0,narrow?0:.1,narrow?-11:-9.6);
        front.applyMatrix4(camera.matrixWorld);world.worldToLocal(front);
        o.position.set(lerp(u.home.x,front.x,k),lerp(u.y+u.lift*.35+drop+Math.sin(time*1.3+i)*0,front.y,k),lerp(u.home.z,front.z,k));
        q.setFromEuler(new THREE.Euler(-u.lift*.1,u.home.r,0));const face=camera.quaternion.clone().multiply(flat);o.quaternion.copy(q).slerp(face,k)});
      const t=new Date(Date.now()+288e5),s=t.getUTCSeconds()+t.getUTCMilliseconds()/1e3,mi=t.getUTCMinutes()+s/60,ho=t.getUTCHours()%12+mi/60;spin=Math.max(0,spin-dt/1.4);const x=(1-(1-spin)**3)*Math.PI*2;
      sc.rotation.z=-Math.floor(s)*Math.PI/30;mh.rotation.z=-mi*Math.PI/30+x*3;hh.rotation.z=-ho*Math.PI/6+x;
    }};
}
