import {THREE,mat,mesh,lights,clamp,lerp,damp,wordCells} from './common.js';
export const meta={name:'Pin board',hint:'Run your pointer over the pins. Click to press a wave and change the word.',touch:'Drag across the pins. Tap to change the word.'};
export function build({T,narrow,still}){
  const cols=narrow?37:71,rows=narrow?27:23,n=cols*rows;
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(11,1,.1,300);
  const board=new THREE.Group();scene.add(board);
  scene.add(new THREE.HemisphereLight(T.sky,T.ground,T.dark?.55:1.7));
  const key=new THREE.DirectionalLight(0xffffff,T.dark?3.1:2.3);key.position.set(-26,22,30);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-42,right:42,top:24,bottom:-24,near:1,far:110});key.shadow.bias=-.0008;key.shadow.normalBias=.04;scene.add(key);
  const p=[[0,0],[.36,0],[.36,2.5],[.33,2.68],[.24,2.8],[.12,2.86],[0,2.88]].map(a=>new THREE.Vector2(...a));
  const geo=new THREE.LatheGeometry(p,narrow?14:16).rotateX(Math.PI/2).translate(0,0,-2.88);
  const pins=new THREE.InstancedMesh(geo,mat(0xffffff,{roughness:.36}),n);pins.castShadow=pins.receiveShadow=true;pins.frustumCulled=false;board.add(pins);
  const plate=mesh(new THREE.PlaneGeometry(cols+60,rows+40),new THREE.ShadowMaterial({opacity:T.dark?.6:.16}),0,0,-1.1,false);board.add(plate);
  const words=narrow?[[['REVIEW'],['DESK']],[['STUDY'],['SHADE']],[['TRY'],['REPEAT']]]:[[['REVIEW','DESK']],[['STUDY']],[['SHADE']],[['REPEAT']]];
  let w=0,cells=wordCells(words[0],cols,rows),changed=0;
  const z=new Float32Array(n),v=new Float32Array(n),tint=new Float32Array(n),which=new Uint8Array(n);
  const base=new THREE.Color(T.dark?0x34343a:0xe3ecf8),c1=new THREE.Color(T.ink),c2=new THREE.Color(T.mark),col=new THREE.Color(),m=new THREE.Matrix4();
  const ripples=[];let px=1e3,py=1e3,sx=1e3,sy=1e3,strength=0,rx=0,ry=0,sweep=still?1e3:-6;
  const plane=new THREE.Plane(),ray=new THREE.Raycaster(),hit=new THREE.Vector3();
  const local=ptr=>{ray.setFromCamera(ptr,camera);plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0,0,1).applyQuaternion(board.quaternion),board.position);return ray.ray.intersectPlane(plane,hit)?board.worldToLocal(hit):null};
  const next=()=>{w=(w+1)%words.length;cells=wordCells(words[w],cols,rows);changed=0};
  return {scene,camera,
    resize(W,H){const a=W/H;camera.aspect=a;const t=Math.tan(5.5*Math.PI/180);const d=(cols+(narrow?.5:2.5))/2/t/a;camera.position.set(0,-d*.42,d*.907);camera.lookAt(0,0,0);camera.far=d*3;const shift=narrow?.5-(rows*.94*W/cols/2+6)/H:.165;camera.setViewOffset(W,H,0,H*shift,W,H);camera.updateProjectionMatrix()},
    move(ptr){const h=local(ptr);if(h){px=h.x;py=h.y;strength=1}rx=ptr.y*-.05;ry=ptr.x*.07},
    leave(){strength=0;rx=ry=0},
    tap(ptr){const h=local(ptr);if(h&&Math.abs(h.y)<rows/2+1){ripples.push({x:h.x,y:h.y,t:0});next()}},
    update(dt,time){
      changed+=dt;sweep+=dt*62;if(!still&&changed>7){next();ripples.push({x:-cols/2,y:0,t:0})}
      if(still&&!this.set){this.set=1;for(let i=0;i<n;i++)if(cells.has(i)){z[i]=1.7;tint[i]=1}}if(sx>900){sx=px;sy=py}sx=damp(sx,px,14,dt);sy=damp(sy,py,14,dt);this.s=damp(this.s||0,strength,6,dt);
      board.rotation.x=damp(board.rotation.x,rx,4,dt);board.rotation.y=damp(board.rotation.y,ry,4,dt);
      for(const r of ripples)r.t+=dt;while(ripples.length&&ripples[0].t>2.6)ripples.shift();
      const step=Math.min(dt,.033);
      for(let i=0;i<n;i++){const c=i%cols,r=(i/cols)|0,x=c-(cols-1)/2,y=(rows-1)/2-r;const letter=cells.get(i),on=letter!==undefined&&c<sweep;
        let target=on?1.7:.0;if(!still)target+=Math.sin(x*.22+time*1.1+y*.3)*.09;
        const d=(x-sx)**2+(y-sy)**2;if(d<60)target+=(on?-1.25:1.25)*this.s*Math.exp(-d/7);
        for(const q of ripples){const rr=Math.hypot(x-q.x,y-q.y)-q.t*34;if(rr>-6&&rr<6)target+=1.2*Math.exp(-rr*rr/5)*(1-q.t/2.6)}
        v[i]+=((target-z[i])*190-v[i]*17)*step;z[i]+=v[i]*step;
        if(on)which[i]=letter;tint[i]=damp(tint[i],on?1:0,9,step);
        m.makeTranslation(x,y,z[i]);pins.setMatrixAt(i,m);
        col.copy(base).lerp(which[i]?c2:c1,clamp(tint[i]));pins.setColorAt(i,col)}
      pins.instanceMatrix.needsUpdate=true;pins.instanceColor.needsUpdate=true;
    }};
}
