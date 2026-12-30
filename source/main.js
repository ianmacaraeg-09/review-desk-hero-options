import {THREE,themes,clamp} from './common.js';
import * as o1 from './o1.js';import * as o2 from './o2.js';import * as o3 from './o3.js';import * as o4 from './o4.js';
const O=[o1,o2,o3,o4],$=s=>document.querySelector(s),root=document.documentElement;
const q=new URLSearchParams(location.search);let theme=q.get('theme')||'dark',idx=clamp((+(q.get('o')||location.hash.slice(1))||1)-1,0,3),cur,still=matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,lastT=0,raf=0;
const canvas=$('#gl'),hero=$('.hero');let r;try{r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){document.body.classList.add('no-gl')}
if(r){r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping}
const isNarrow=()=>hero.clientWidth<820;let narrow;
function dispose(c){c.scene.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){m.map?.dispose();m.dispose()}o.dispose?.()})}
function mount(){if(!r)return;window.__ready=false;cancelAnimationFrame(raf);if(cur)dispose(cur);narrow=isNarrow();time=0;const T={...themes[theme],dark:theme==='dark'};root.dataset.theme=theme;hero.dataset.o=idx+1;
  document.querySelectorAll('.pick button').forEach((b,i)=>b.setAttribute('aria-pressed',i===idx));$('#hint').textContent=matchMedia('(pointer:coarse)').matches?O[idx].meta.touch:O[idx].meta.hint;$('#say').textContent='';
  cur=O[idx].build({T,narrow,still,setTheme:t=>{theme=t;mount()},onTool:i=>document.querySelectorAll('.tools button').forEach((b,k)=>k<2&&b.setAttribute('aria-pressed',k===i)),say:t=>{$('#say').textContent=t},onField:i=>{document.querySelectorAll('.fields button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));$('#field-note').textContent=o4.fields[i][1]}});const c=cur,t0=performance.now();cur.resize(hero.clientWidth,hero.clientHeight);canvas.style.opacity=0;r.compileAsync(cur.scene,cur.camera).then(()=>{if(c!==cur)return;resize();window.__load=performance.now()-t0|0;canvas.style.opacity=1;loop();window.__ready=true})}
function resize(){if(!cur)return;if(isNarrow()!==narrow)return mount();const w=hero.clientWidth,h=hero.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio||1,narrow?1.6:1.75));r.setSize(w,h,false);cur.resize(w,h);draw(0)}
function draw(dt){const a=performance.now();cur.update(dt,time);r.render(cur.scene,cur.camera);if(!window.__first)window.__first=[a|0,performance.now()-a|0,r.info.programs.length,r.info.render.triangles]}
let visible=true;new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible&&window.__ready)loop()}).observe(hero);
function loop(){cancelAnimationFrame(raf);lastT=performance.now();const f=t=>{raf=0;if(!visible||document.hidden)return;const dt=Math.max(0,Math.min(.05,(t-lastT)/1000));lastT=t;time+=dt;draw(dt);canvas.style.cursor=cur.cursor?.()||'pointer';raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&window.__ready)loop()});
const P=e=>{const b=canvas.getBoundingClientRect();return new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2)};let d=null;
canvas.addEventListener('pointermove',e=>{if(!cur)return;const p=P(e);if(d&&cur.drag){const dx=(e.clientX-d.x)/hero.clientWidth;d.x=e.clientX;d.moved+=Math.abs(dx);if(d.moved>.008)cur.drag(dx)}else if(d)d.moved+=.001;cur.move(p,e)});
canvas.addEventListener('pointerdown',e=>{if(!cur)return;d={x:e.clientX,sx:e.clientX,sy:e.clientY,moved:0};canvas.setPointerCapture(e.pointerId);cur.move(P(e),e);cur.press?.(P(e))});
canvas.addEventListener('pointerup',e=>{if(!d)return;if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<8)cur.tap?.(P(e));cur.release?.();d=null;if(e.pointerType==='touch')cur.leave()});
canvas.addEventListener('pointercancel',()=>{d=null;cur?.release?.();cur?.leave()});canvas.addEventListener('pointerleave',()=>{if(!d)cur?.leave()});
document.querySelectorAll('.pick button').forEach((b,i)=>b.onclick=()=>{idx=i;history.replaceState(null,'','#'+(i+1));mount()});
$('#theme').onclick=()=>{theme=theme==='dark'?'light':'dark';mount()};document.querySelectorAll('.fields button').forEach((b,i)=>b.onclick=()=>cur.go(i));document.querySelectorAll('.tools button').forEach((b,i)=>b.onclick=()=>cur.tool(i));
addEventListener('keydown',e=>{if(e.target.closest('button,a')&&e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;if('1234'.includes(e.key)){idx=+e.key-1;mount()}});
addEventListener('resize',resize);root.dataset.theme=theme;hero.dataset.o=idx+1;
Promise.all([500,600,700,800].map(w=>document.fonts.load(w+' 20px Figtree'))).then(mount);
