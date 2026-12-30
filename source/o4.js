import {THREE,mat,mesh,box,lights,clamp,lerp,damp,smooth,canvasTex} from './common.js';
export const meta={name:'Pop-up reviewer',hint:'Drag sideways or use the tabs to turn the page.',touch:'Swipe the book or tap a field to turn the page.'};
export const fields=[['Government service','Civil Service and PNP Entrance are ready.'],['Education','LEPT Elementary is ready. More is planned.'],['Engineering','Planned.'],['Medical','Planned.']];
export function build({T,narrow,still,onField}){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(26,1,.1,200);lights(scene,{...T,ground:T.dark?0x77777d:T.ground,amb:T.dark?1.5:1.7,key:T.dark?2.2:2.0},{pos:[-7,10,14],size:11,shadow:2048});
  const book=new THREE.Group();scene.add(book);const PW=5.4,PH=6.8,N=fields.length;
  const navy=T.dark?0x2a2a2e:0x082553,blue=T.dark?0x55555c:0x184784,red=T.dark?0xffd34e:0xa71634,gold=0xffd34e,white=T.dark?0xf5f5f3:0xffffff,pale=T.dark?0xc9c9ce:0xc4d5ef;
  const cov=mat(T.dark?0xffd34e:0xa71634,{roughness:.5});for(const s of[-1,1])book.add(mesh(box(PW+.3,.14,PH+.4,.06),cov,s*(PW/2+.14),-.2,0));book.add(mesh(box(.5,.12,PH+.4,.05),cov,0,-.21,0));
  const stackL=mesh(box(PW,.24,PH,.02),mat(0xe9e8e3),-PW/2,-.02,0),stackR=mesh(box(PW,.24,PH,.02),mat(0xe9e8e3),PW/2,-.02,0);book.add(stackL,stackR);
  const floor=mesh(new THREE.PlaneGeometry(200,200).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:T.dark?.5:.13}),0,-.3,0,false);scene.add(floor);
  const page=(i,side)=>canvasTex(700,882,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);const g=c.createLinearGradient(side?0:w,0,side?w*.16:w*.84,0);g.addColorStop(0,'rgba(0,0,0,.16)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h);if(i<0||i>=N)return;
    c.fillStyle=T.paperInk;c.textBaseline='alphabetic';if(!side){c.font='800 62px Figtree';const words=fields[i][0].split(' ');words.forEach((t,k)=>c.fillText(t,54,h-120+(k-words.length+1)*64+44));}
    else{c.lineWidth=3;for(let r=0;r<3;r++)for(let k=0;k<5;k++){c.beginPath();c.arc(w-330+k*62,h-170+r*56,19,0,7);if((r*3+i)%5===k)c.fill();else{c.globalAlpha=.6;c.stroke();c.globalAlpha=1}}}});
  const SEG=18,leaves=[];for(let i=0;i<N-1;i++){const mk=()=>{const g=new THREE.PlaneGeometry(PW,PH,SEG,1).rotateX(-Math.PI/2).translate(PW/2,0,0);return g};
    const front=mesh(mk(),new THREE.MeshStandardMaterial({map:page(i,1),roughness:.9}));const bg=mk();const uv=bg.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,1-uv.getX(k));const back=mesh(bg,new THREE.MeshStandardMaterial({map:page(i+1,0),roughness:.9,side:THREE.BackSide}));book.add(front,back);leaves.push({front,back,rest:front.geometry.attributes.position.array.slice()})}
  const first=mesh(new THREE.PlaneGeometry(PW,PH).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:page(0,0),roughness:.9}),-PW/2,.105,0,false),lastP=mesh(new THREE.PlaneGeometry(PW,PH).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:page(N-1,1),roughness:.9}),PW/2,.105,0,false);book.add(first,lastP);
  // paper cut-outs
  const cut=(pts,color,{d=.09,holes=[]}={})=>{const s=pts instanceof THREE.Shape?pts:new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));holes.forEach(h=>s.holes.push(h instanceof THREE.Path?h:new THREE.Path(h.map(p=>new THREE.Vector2(...p)))));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:28}).translate(0,0,-d/2);const a=mesh(g,mat(color,{roughness:.85}));return a};
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];const circ=(x,y,r)=>{const s=new THREE.Shape();s.absarc(x,y,r,0,Math.PI*2);return s};
  const spreads=[];const spread=()=>{const g=new THREE.Group();g.position.y=.13;book.add(g);const s={g,items:[],k:0};spreads.push(s);return (z,delay,...parts)=>{const h=new THREE.Group();h.position.z=z;parts.forEach(p=>h.add(p));g.add(h);s.items.push({h,delay});return h}};
  const at=(o,x,y,z=0)=>{o.position.set(x,y,z);return o};
  { // government hall, generic
    const a=spread();a(-1.7,.0,cut(rect(-3.6,0,7.2,2.6),pale));
    a(-1.1,.08,cut([[-3.1,2.5],[3.1,2.5],[0,3.95]],navy),at(cut(circ(0,0,.34),gold,{d:.12}),0,3.0,.08),cut(rect(-3.2,2.25,6.4,.32),white));
    a(-.75,.14,...[-2.7,-1.62,-.54,.54,1.62,2.7].map(x=>cut(rect(x-.22,0,.44,2.3),white)));
    a(-.2,.2,cut(rect(-3.5,0,7,.34),blue));a(.25,.26,cut(rect(-3.9,0,7.8,.18),white));
    a(1.0,.34,...[-1.5,-.5,.55,1.5].flatMap((x,i)=>[cut(rect(x-.24,0,.48,.95),[red,navy,blue,red][i]),cut(circ(x,1.2,.24),white)]));
    a(.5,.3,...[-4.3,4.3].flatMap(x=>[cut(rect(x-.06,0,.12,.78),navy),cut(circ(x,1.35,.62),gold)]));
  }
  { // classroom
    const a=spread();a(-1.6,0,cut(rect(-3.4,.7,6.8,3),navy),at(cut(rect(-3.2,.9,6.4,2.6),T.dark?0x3a3a3f:0x184784,{d:.05}),0,0,.08),at(cut(circ(-1.6,2.3,.5),white,{d:.03,holes:[circ(-1.6,2.3,.4)]}),0,0,.13),at(cut([[-.4,1.9],[.7,1.9],[.15,2.8]],gold,{d:.03}),0,0,.13),at(cut(rect(1.4,2.0,1.3,.1),white,{d:.03}),0,0,.13),at(cut(rect(1.4,2.35,1.0,.1),white,{d:.03}),0,0,.13),cut(rect(-3,0,.16,.8),pale),cut(rect(2.84,0,.16,.8),pale));
    a(-.8,.12,cut(rect(-2.9,0,.6,1.35),red),cut(circ(-2.6,1.7,.32),white),at(cut([[-2.4,1.0],[-1.5,1.75],[-1.42,1.65],[-2.3,.8]],red),0,0,.02));
    a(.35,.22,...[-1.7,0,1.7].flatMap(x=>[cut(rect(x-.6,.62,1.2,.16),gold),cut(rect(x-.5,0,.1,.65),navy),cut(rect(x+.4,0,.1,.65),navy)]));
    a(.1,.3,...[-1.7,0,1.7].flatMap((x,i)=>[cut(rect(x-.26,0,.52,1.05),[blue,red,blue][i]),cut(circ(x,1.3,.26),white)]));
    a(1.5,.36,...[[3.5,navy],[3.9,red],[4.3,gold]].map(([x,c],i)=>cut(rect(x-.17,0,.34,1.2+i*.18),c)));
  }
  { // bridge and crane
    const a=spread();a(-1.8,0,...[[-4.2,1.6],[-3.3,2.4],[2.6,2.0],[3.5,2.9]].map(([x,h])=>cut(rect(x,0,.85,h),pale)));
    const cable=x=>{const s=new THREE.Shape();s.moveTo(-4.4,1.1);s.quadraticCurveTo(-3.2,1.3,-2,3.5);s.quadraticCurveTo(0,.9,2,3.5);s.quadraticCurveTo(3.2,1.3,4.4,1.1);s.lineTo(4.4,1.0);s.quadraticCurveTo(3.1,1.15,2,3.33);s.quadraticCurveTo(0,.74,-2,3.33);s.quadraticCurveTo(-3.1,1.15,-4.4,1.0);return s};
    a(-.7,.1,cut(rect(-4.6,.8,9.2,.26),navy),cut(rect(-2.16,0,.32,3.75),red),cut(rect(1.84,0,.32,3.75),red),cut(cable(),navy,{d:.06}),...[-3.2,-2.7,-1.4,-.9,-.3,.3,.9,1.4,2.7,3.2].map(x=>{const y=Math.abs(x)<2?2.28+(x*x/4)*1.2-.1:1.35+(3.4-Math.abs(x))*1.0;return cut(rect(x-.025,1,.05,y-1),navy,{d:.04})}));
    a(-.35,.2,cut(rect(-1.3,1.06,.8,.34),gold),cut(rect(.5,1.06,.6,.5),blue));
    a(.7,.3,cut(rect(3.05,0,.22,3.1),gold),cut(rect(1.4,2.95,2.9,.2),gold),cut(rect(1.62,1.9,.04,1.1),navy),cut(rect(1.4,1.55,.5,.4),red));
    a(1.5,.36,...[-3.6,-2.9].flatMap((x,i)=>[cut(rect(x-.24,0,.48,.9),[blue,navy][i]),cut(circ(x,1.12,.23),white),cut([[x-.32,1.17],[x+.32,1.17],[x+.2,1.44],[x-.2,1.44]],gold,{d:.13})]));
  }
  let heart;{ // medical
    const a=spread();const h=(s,x=0,y=0)=>{const p=new THREE.Shape();const f=(a,b)=>[x+a*s,y+b*s];p.moveTo(...f(0,0));p.bezierCurveTo(...f(-.4,.45),...f(-1.5,1.05),...f(-1.5,1.9));p.bezierCurveTo(...f(-1.5,2.75),...f(-.4,2.95),...f(0,2.15));p.bezierCurveTo(...f(.4,2.95),...f(1.5,2.75),...f(1.5,1.9));p.bezierCurveTo(...f(1.5,1.05),...f(.4,.45),...f(0,0));return p};
    a(-1.6,0,cut(rect(-3.5,0,2,3.2),pale),cut(rect(1.5,0,2,2.6),pale),...[0,1,2].flatMap(r=>[-3.2,-2.35].map(x=>at(cut(rect(x,.5+r*.85,.5,.45),white,{d:.03}),0,0,.07))));
    heart=new THREE.Group();const ht=cut(h(1.25),red);heart.add(ht);const pts=[[-1.35,1.95],[-.6,1.95],[-.35,2.5],[0,1.25],[.3,2.2],[.45,1.95],[1.35,1.95]];const ln=new THREE.Shape([...pts.map(p=>new THREE.Vector2(...p)),...[...pts].reverse().map(p=>new THREE.Vector2(p[0],p[1]-.11))]);heart.add(at(cut(ln,T.dark?0x17171a:white,{d:.04}),0,0,.09));heart.position.y=.15;a(-.6,.12,heart);
    a(.5,.24,cut(rect(-3.0,0,1.5,.34),navy),cut(rect(-2.8,.34,1.1,1.0),white),at(cut(rect(-2.37,.5,.24,.7),red,{d:.03}),0,0,.07),at(cut(rect(-2.6,.73,.7,.24),red,{d:.03}),0,0,.07));
    a(.8,.32,...[1.9,2.75].flatMap((x,i)=>[cut(rect(x-.27,0,.54,1.15),[white,blue][i]),cut(circ(x,1.42,.27),pale)]));
    const cap=new THREE.Shape();cap.absarc(3.75,.35,.32,Math.PI,0);cap.lineTo(4.07,1.2);cap.absarc(3.75,1.2,.32,0,Math.PI);a(1.5,.38,cut(cap,gold),at(cut(rect(3.43,.75,.64,.08),white,{d:.03}),0,0,.07));
  }
  let page_=0,target=0,intro=still?1:0,drag=0,mx=0,my=0,shown=-1,yaw=0,pit=0,timer=0,touched=false;
  const set=i=>{target=clamp(i,0,N-1)};
  return {scene,camera,go(i){touched=true;set(i)},
    resize(w,h){const a=w/h;camera.aspect=a;this.d=narrow?Math.max(27,14.4/a*1.0/ .46*.95):clamp(49/a,25.5,40);camera.setViewOffset(w,h,0,narrow?h*.17:-h*.155,w,h);camera.updateProjectionMatrix()},
    cursor:()=>'grab',move(p){mx=p.x;my=p.y},leave(){mx=my=0},
    drag(dx){touched=true;drag-=dx*2.2},release(v){if(Math.abs(drag)>.18)set(Math.round(target)+Math.sign(drag));drag=0},
    tap(p){touched=true;set(Math.round(target)+(p.x>=0?1:-1))},
    update(dt,time){intro=Math.min(1,intro+dt/1.3);timer+=dt;if(!still&&!touched&&timer>5.5){timer=0;set((target+1)%N)}
      page_=damp(page_,clamp(target+clamp(drag,-.9,.9),0,N-1),4.2,dt);if(Math.abs(page_-target)<.0008&&!drag)page_=target;
      const near=Math.round(page_);if(near!==shown){shown=near;onField(near)}
      leaves.forEach((l,i)=>{const t=clamp(page_-i),th=t*Math.PI,bend=Math.sin(th)*.75;const pos=l.front.geometry.attributes.position,b=l.back.geometry.attributes.position;const lift=.108+(t<.5?(leaves.length-i)*.004:(i+1)*.004);
        let x=0,y=0,prev=0;const ring=[];for(let s=0;s<=SEG;s++){if(s){const r=(s-.5)/SEG;const an=th-bend*(r-.0)*(t<.5?1:1)+bend*.35;const st=PW/SEG;x+=Math.cos(an)*st;y+=Math.max(-.0,Math.sin(an))*st}ring.push([x,y])}
        for(let k=0;k<pos.count;k++){const s=k%(SEG+1);pos.setX(k,ring[s][0]);pos.setY(k,ring[s][1]+lift);b.setX(k,ring[s][0]);b.setY(k,ring[s][1]+lift)}
        pos.needsUpdate=b.needsUpdate=true;l.front.geometry.computeVertexNormals();l.back.geometry.computeVertexNormals()});
      spreads.forEach((s,i)=>{const o=1-Math.abs(page_-i);const base=i===0&&intro<1?smooth(.25,1,intro):1;s.g.visible=o>.62;s.items.forEach(({h,delay})=>{const k=smooth(.62+delay*.3,.84+delay*.4,o)*clamp((base-delay*.6)/(1-delay*.6));const over=1+Math.sin(k*Math.PI)*.0;h.rotation.x=-(1-k)*Math.PI/2*over;h.visible=k>.01})});
      if(heart){const b=time*1.15%1;const p=1+(Math.exp(-((b-.12)**2)/.002)+.6*Math.exp(-((b-.3)**2)/.003))*.05;heart.scale.set(p,p,1)}
      yaw=damp(yaw,mx*.24,4,dt);pit=damp(pit,my*.09,4,dt);const el=(narrow?.62:.5)-pit,d=this.d*(1+(1-(1-(1-intro)**3))*.25);camera.position.set(Math.sin(yaw)*Math.cos(el)*d,Math.sin(el)*d,Math.cos(yaw)*Math.cos(el)*d);camera.lookAt(0,.9,0);
    }};
}
