import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
gsap.registerPlugin(ScrollTrigger);
history.scrollRestoration='manual';scrollTo(0,0);

const MOB=matchMedia('(max-width:900px)').matches;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0));return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
const Q=new URLSearchParams(location.search);

/* =========================================================
   1. Fake client sites (drawn on canvas, used in 3D and DOM)
   ========================================================= */
const SITES=[
 {t:'Fresh Bakes',k:'Bakery',bg:'#FFF4E4',fg:'#2a1c12',ac:'#FF8A1F',im:['#FFC93C','#FF8A1F']},
 {t:'Smile Clinic',k:'Dental',bg:'#EEF6FF',fg:'#0f2a4a',ac:'#2f7cf6',im:['#bfe0ff','#2f7cf6']},
 {t:'Urban Gym',k:'Fitness',bg:'#121212',fg:'#ffffff',ac:'#c8ff2e',im:['#333','#c8ff2e']},
 {t:'Spice Souk',k:'Restaurant',bg:'#2b120c',fg:'#fff1dc',ac:'#ff6a3d',im:['#ff6a3d','#7a1d0e']},
 {t:'Coffee Lab',k:'Cafe',bg:'#f3e9dc',fg:'#3b2416',ac:'#3b2416',im:['#c89f7a','#5a3622']},
 {t:'Nile Homes',k:'Real estate',bg:'#ffffff',fg:'#14213d',ac:'#e9b949',im:['#9ec9ff','#14213d']},
 {t:'Drop 26',k:'Fashion',bg:'#f6f0ff',fg:'#1b1033',ac:'#B9A6FF',im:['#ff8fb8','#5B45D8']},
 {t:'Burger Co',k:'Food',bg:'#ffcf33',fg:'#1d1300',ac:'#EB192F',im:['#EB192F','#ff8a1f']},
 {t:'Glow Skin',k:'Beauty',bg:'#fff0f3',fg:'#4a1f2b',ac:'#e86a8a',im:['#ffd1dc','#e86a8a']},
 {t:'Tech Hub',k:'Electronics',bg:'#0d1b2a',fg:'#e0f2ff',ac:'#4cc9f0',im:['#4cc9f0','#3a0ca3']},
 {t:'Cairo Eats',k:'Delivery',bg:'#e9fff5',fg:'#073b2a',ac:'#16a36b',im:['#6FE3B4','#16a36b']},
 {t:'Kids Club',k:'Education',bg:'#fff7d6',fg:'#24324a',ac:'#ff7aa2',im:['#7CC8FF','#ffc93c']},
 {t:'Bloom Florist',k:'Flowers',bg:'#fdf6ee',fg:'#3d2a33',ac:'#d4507a',im:['#ffc6e0','#6fbf73']},
 {t:'Auto Pro',k:'Car care',bg:'#1c1c22',fg:'#f2f2f2',ac:'#ff8a1f',im:['#555','#ff8a1f']},
 {t:'Sea Resort',k:'Travel',bg:'#effbff',fg:'#063049',ac:'#00a6c8',im:['#9be7ff','#00a6c8']},
 {t:'Law & Co',k:'Legal',bg:'#f5f3ef',fg:'#1f1b16',ac:'#9c7a3c',im:['#d8c9a8','#1f1b16']}];
function rr(x,X,Y,W,H,R){x.beginPath();if(x.roundRect)x.roundRect(X,Y,W,H,R);else x.rect(X,Y,W,H);}
function art(x,X,Y,W,H,s,seed,r=18){const g=x.createLinearGradient(X,Y,X+W,Y+H);g.addColorStop(0,s.im[0]);g.addColorStop(1,s.im[1]);x.save();rr(x,X,Y,W,H,r);x.clip();x.fillStyle=g;x.fillRect(X,Y,W,H);
  let q=seed*977+13;const rnd=()=>{q=(q*9301+49297)%233280;return q/233280;};
  for(let k=0;k<6;k++){x.globalAlpha=.18+rnd()*.3;x.fillStyle=k%2?'#fff':s.fg;x.beginPath();x.arc(X+rnd()*W,Y+rnd()*H,8+rnd()*H*.33,0,7);x.fill();}
  x.globalAlpha=.9;x.fillStyle='#fff';rr(x,X+W*.3,Y+H*.32,W*.4,H*.36,999);x.globalAlpha=.25;x.fill();x.globalAlpha=1;x.restore();}
function lines(x,X,Y,W,n,col,a=.35){x.fillStyle=col;x.globalAlpha=a;for(let k=0;k<n;k++){rr(x,X,Y+k*16,W*(k==n-1?.6:1),8,4);x.fill();}x.globalAlpha=1;}
function drawSite(s,i){
  const c=document.createElement('canvas');c.width=640;c.height=400;const x=c.getContext('2d');
  x.fillStyle=s.bg;x.fillRect(0,0,640,400);
  x.fillStyle=s.ac;x.beginPath();x.arc(34,30,10,0,7);x.fill();
  x.fillStyle=s.fg;x.font='600 17px Fredoka, sans-serif';x.fillText(s.t,52,36);
  x.globalAlpha=.4;for(let k=0;k<4;k++){rr(x,330+k*58,26,40,8,4);x.fill();}x.globalAlpha=1;
  x.fillStyle=s.ac;rr(x,566,18,56,24,12);x.fill();
  const v=i%3;
  if(v==0){x.fillStyle=s.fg;x.font='700 50px Fredoka, sans-serif';const w=s.t.split(' ');x.fillText(w[0],34,140);x.fillText(w.slice(1).join(' ')||'.',34,192);
    lines(x,34,214,250,3,s.fg);x.fillStyle=s.ac;rr(x,34,276,130,38,19);x.fill();art(x,330,70,280,300,s,i);}
  else if(v==1){art(x,0,58,640,342,s,i,0);const g=x.createLinearGradient(0,200,0,400);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(0,200,640,200);
    x.fillStyle='#fff';x.font='700 56px Fredoka, sans-serif';x.fillText(s.t,34,330);lines(x,34,348,280,2,'#fff',.7);x.fillStyle=s.ac;rr(x,480,322,126,40,20);x.fill();}
  else{x.fillStyle=s.fg;x.font='700 46px Fredoka, sans-serif';x.textAlign='center';x.fillText(s.t,320,118);x.textAlign='left';lines(x,200,136,240,2,s.fg);
    for(let k=0;k<3;k++){art(x,34+k*196,186,180,150,s,i*3+k,14);x.fillStyle=s.fg;x.globalAlpha=.5;rr(x,34+k*196,346,120,8,4);x.fill();x.globalAlpha=1;}}
  return c;
}
let SITE_C=[],SITE_URL=[];
function buildSites(){SITE_C=SITES.map(drawSite);SITE_URL=SITE_C.map(c=>c.toDataURL('image/jpeg',.82));}

/* ---------- DOM bits that use the site images ---------- */
function fillDom(){
  const sg=$('#siteGrid');[0,5,8,3,10,1,7,12,9].forEach(i=>{const im=new Image();im.src=SITE_URL[i];im.alt='';sg.appendChild(im);});
  const g=$('#calG');const full=[3,4,6,9,10,11,13,16,17,18,20,23,24,25,27];for(let d=1;d<=28;d++){const b=document.createElement('b');b.textContent=d;if(full.includes(d))b.className='f';g.appendChild(b);}
  const W=[[0,'Local Business SEO Campaign','SEO'],[5,'Brand & Website Redesign','Branding · Web'],[9,'E-Commerce Growth Platform','E-commerce'],[3,'Restaurant launch','Social · Ads'],[1,'Clinic website','Web · SEO'],[6,'Fashion drop','Content · Reels'],[7,'Food delivery ads','Ads · AI']];
  const tr=$('#track');W.forEach(([i,t,k])=>{const d=document.createElement('div');d.className='wk';d.innerHTML=`<div class="im"><img src="${SITE_URL[i]}" alt=""></div><div class="meta"><b>${t}</b><span>${k}</span></div>`;tr.appendChild(d);});
  const n=document.createElement('div');n.className='wk next';n.innerHTML='<div class="im">Your brand<br>next?</div><div class="meta"><b>Let\'s talk</b><span>&#8594;</span></div>';tr.appendChild(n);
  const bars=$('#bars');[32,40,36,48,44,52,58,55,66,72,80,92].forEach((h,i)=>{const s=document.createElement('span');s.style.height=h+'%';if(i>=8)s.className='o';bars.appendChild(s);});
  $$('.pills span').forEach(p=>p.addEventListener('click',()=>p.classList.toggle('on')));
}

/* =========================================================
   2. Three.js world
   ========================================================= */
const canvas=$('#gl');let renderer=null;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){renderer=null;}

const fontsReady=Promise.race([Promise.all([document.fonts.load('700 50px Fredoka'),document.fonts.load('600 20px Fredoka'),document.fonts.load('500 20px "DM Sans"')]),new Promise(r=>setTimeout(r,1800))]);

fontsReady.then(()=>{buildSites();fillDom();if(renderer)initGL();else noGL();initDomAnims();});

function noGL(){document.body.classList.add('no-gl');document.body.classList.remove('loading');gsap.set('.h1w',{opacity:1});$('#story').style.height='100vh';}

let introP=0;
function initGL(){
const W0=()=>innerWidth,H0=()=>innerHeight;
renderer.setPixelRatio(Math.min(devicePixelRatio,MOB?1.5:1.75));
renderer.setSize(W0(),H0(),false);
renderer.toneMapping=THREE.NeutralToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xf6cfa8,1000,2000);
const camera=new THREE.PerspectiveCamera(35,W0()/H0(),.05,500);camera.position.set(0,0,14);
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.03).texture;
const hemi=new THREE.HemisphereLight(0xffffff,0xf1d9c0,.5);scene.add(hemi);
const key=new THREE.DirectionalLight(0xfff1e0,1.5);key.position.set(4,6,8);scene.add(key);
const rim=new THREE.DirectionalLight(0xb9a6ff,.8);rim.position.set(-6,-2,-4);scene.add(rim);
const sun=new THREE.DirectionalLight(0xffc48a,0);sun.castShadow=true;sun.shadow.mapSize.set(MOB?1024:2048,MOB?1024:2048);
Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:80});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);

const C={orange:0xFF8A1F,red:0xEB192F,yellow:0xFFC93C,lilac:0xB9A6FF,sky:0x7CC8FF,pink:0xFF8FB8,cream:0xFFF4E4,ink:0x221d19,mint:0x6FE3B4,violet:0x5B45D8};
const phys=(c,o={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.12,sheen:.15,sheenColor:new THREE.Color(0xffffff)},o));
const clay=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.62,metalness:0},o));
const ctex=(cv,srgb=true)=>{const t=new THREE.CanvasTexture(cv);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;};
const SPH=new THREE.SphereGeometry(1,28,20);

/* ---------- mascot ---------- */
function makeMascot(){
  const m=new THREE.Group();
  const headMat=phys(0xFF850F,{roughness:.32,sheen:.3,sheenColor:new THREE.Color(0xffc080)});
  const head=new THREE.Mesh(new THREE.SphereGeometry(1,56,40),headMat);head.scale.set(1,1.05,.92);m.add(head);
  const ear=new THREE.Mesh(new THREE.SphereGeometry(.3,28,20),headMat);ear.position.set(-.98,-.12,-.05);ear.scale.set(.7,1,.6);m.add(ear);
  [[-.5,.86,.55,.5],[-.1,1.02,0,.62],[.32,.95,-.45,.5]].forEach(([x,y,r,l])=>{const h=new THREE.Mesh(new THREE.CapsuleGeometry(.17,l,8,16),headMat);h.position.set(x,y,0);h.rotation.z=r;m.add(h);});
  const white=phys(0xffffff,{roughness:.15}),dark=phys(0x0b0908,{roughness:.45,clearcoat:.6});
  const eyes=[];[-.36,.3].forEach(x=>{const e=new THREE.Group();const w=new THREE.Mesh(new THREE.SphereGeometry(.24,28,20),white);w.scale.set(.85,1.15,.5);e.add(w);const p=new THREE.Mesh(new THREE.SphereGeometry(.13,20,14),dark);p.position.z=.1;p.scale.set(1,1.2,.6);e.add(p);e.position.set(x,.12,.84);m.add(e);eyes.push(p);});
  [-.36,.3].forEach(x=>{const b=new THREE.Mesh(new THREE.TorusGeometry(.2,.05,10,30,Math.PI*.8),dark);b.position.set(x,.5,.84);b.rotation.z=Math.PI*.1;m.add(b);});
  const mouth=new THREE.Mesh(new THREE.SphereGeometry(.22,28,20),dark);mouth.position.set(-.02,-.48,.82);mouth.scale.set(.9,1.25,.45);m.add(mouth);
  const sh=phys(C.red,{roughness:.25});[[.95,1.25,-.35],[1.32,.98,-.85],[1.5,.55,-1.3]].forEach(([x,y,r])=>{const s=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.3,8,16),sh);s.position.set(x,y,0);s.rotation.z=r;m.add(s);});
  m.userData={eyes,mouth};return m;
}

/* ---------- clouds ---------- */
const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,emissive:0xdfe9ff,emissiveIntensity:.18});
function cloud(seed){let q=seed*131+7;const rnd=()=>{q=(q*9301+49297)%233280;return q/233280;};
  const g=new THREE.Group();const n=5+Math.floor(rnd()*4);
  for(let k=0;k<n;k++){const r=.45+rnd()*.5;const c=1-Math.abs(k-(n-1)/2)/n;const m=new THREE.Mesh(SPH,cloudMat);m.scale.set(r*1.15,r*(.8+c*.35),r);m.position.set((k-(n-1)/2)*.62+(rnd()-.5)*.2,c*.45+rnd()*.15,(rnd()-.5)*.5);g.add(m);}
  return g;}

/* =================== HERO =================== */
const heroG=new THREE.Group();scene.add(heroG);
const mascot=makeMascot();heroG.add(mascot);
const MS=MOB?.46:.68,MY=MOB?2.8:.85,HX=MOB?0:4.6;
mascot.scale.setScalar(MS);mascot.position.set(HX,MY,0);
// laptop held in front of the mascot (we see the lid with a wawww sticker)
const lap=new THREE.Group();
{const lm=phys(0xd7d3cf,{metalness:.35,roughness:.3,clearcoat:.4});
 const base=new THREE.Mesh(new THREE.BoxGeometry(1.5,.06,1),lm);lap.add(base);
 const lidG=new THREE.Group();lidG.position.set(0,.03,.5);lap.add(lidG);
 const lid=new THREE.Mesh(new THREE.BoxGeometry(1.5,1,.05),lm);lid.position.y=.5;lidG.add(lid);
 const st=new THREE.Mesh(new THREE.CircleGeometry(.2,40),phys(C.orange,{roughness:.3}));st.position.set(0,.5,.03);lidG.add(st);
 const se=new THREE.Mesh(new THREE.CircleGeometry(.05,20),phys(0x111111));se.position.set(0,.47,.035);se.scale.y=1.3;lidG.add(se);
 lidG.rotation.x=.28;}
lap.scale.setScalar(MS);lap.position.set(HX,MY-1.12*MS,.95*MS);lap.rotation.x=-.12;heroG.add(lap);
// seat cloud
const seat=cloud(3);seat.visible=false;seat.scale.setScalar(MOB?.75:1);seat.position.set(HX,MY-1.45*MS,.1);heroG.add(seat);
// cloud bank
const bank=new THREE.Group();heroG.add(bank);bank.visible=false;
const BANK=[];for(let i=0;i<(MOB?11:16);i++){const c=cloud(i+10);const sx=(i/((MOB?11:16)-1)-.5)*(MOB?9:20);c.position.set(sx+(i%2?.6:-.4),(MOB?-3.4:-2.9)-(i%3)*.35,-2.5+(i%4)*1.4);c.scale.setScalar(1.1+(i%3)*.45);bank.add(c);BANK.push({c,y:c.position.y,ph:i*1.3});}
// ring of site cards
const ring=new THREE.Group();heroG.add(ring);
const RING_TILT=MOB?-.22:-.3;ring.rotation.x=RING_TILT;ring.position.set(HX,MY,0);
const NC=MOB?12:15,RR=MOB?1.6:2.55,CW=MOB?.86:1.22,CH=CW*.625;
const cardGeo=new THREE.PlaneGeometry(CW,CH);
const backMat=new THREE.MeshBasicMaterial({color:0x1a1714});
const cards=[];
for(let i=0;i<NC;i++){const t=ctex(SITE_C[i%SITE_C.length]);const m=new THREE.Mesh(cardGeo,new THREE.MeshBasicMaterial({map:t,toneMapped:false}));
  const b=new THREE.Mesh(cardGeo,backMat);b.rotation.y=Math.PI;b.position.z=-.005;m.add(b);
  ring.add(m);cards.push({m,a:i/NC*Math.PI*2,h:0,start:new THREE.Vector3((Math.sin(i*2.1))*1.5,-RR*2.6-i*.15,4+Math.cos(i)*1.5)});}
const qZ=new THREE.Quaternion(),qX=new THREE.Quaternion(),qR=new THREE.Quaternion(),AX=new THREE.Vector3(1,0,0),AZ=new THREE.Vector3(0,0,1),AY=new THREE.Vector3(0,1,0);
let ringRot=0,ringBoost=0;

/* =================== SPACE =================== */
const spaceG=new THREE.Group();scene.add(spaceG);spaceG.visible=false;
const TL=new THREE.TextureLoader();
const eCol=TL.load('tex/earth_color.jpg');eCol.colorSpace=THREE.SRGBColorSpace;eCol.anisotropy=8;
const eMask=TL.load('tex/earth_mask.jpg');
const eCl=TL.load('tex/earth_clouds.png');eCl.colorSpace=THREE.SRGBColorSpace;
const earthG=new THREE.Group();spaceG.add(earthG);
const earthTilt=new THREE.Group();earthG.add(earthTilt);
const earthSpin=new THREE.Group();earthTilt.add(earthSpin);
const ER=3;
const earthMat=new THREE.ShaderMaterial({uniforms:{uC:{value:eCol},uM:{value:eMask},uSun:{value:new THREE.Vector3(-.4,.5,1).normalize()}},
 vertexShader:`varying vec2 vUv;varying vec3 vN;varying vec3 vW;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform sampler2D uC,uM;uniform vec3 uSun;varying vec2 vUv;varying vec3 vN;varying vec3 vW;
 void main(){vec3 n=normalize(vN);vec3 v=normalize(cameraPosition-vW);float oc=smoothstep(.25,.6,texture2D(uM,vUv).r);
 vec3 land=texture2D(uC,vUv).rgb;land=mix(land*1.35,vec3(.93,.74,.48),.22);
 float fv=1.-max(dot(n,v),0.);
 vec3 sea=mix(vec3(.03,.16,.5),vec3(.1,.42,.95),pow(fv,1.4));
 vec3 col=mix(land,sea,oc);
 float d=dot(n,normalize(uSun));float lit=smoothstep(-.3,.55,d);
 col*=mix(.06,1.12,lit);
 vec3 h=normalize(normalize(uSun)+v);col+=pow(max(dot(n,h),0.),70.)*oc*.7*lit;
 col+=vec3(.35,.62,1.)*pow(fv,3.)*.55*lit;
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const earth=new THREE.Mesh(new THREE.SphereGeometry(ER,96,64),earthMat);earthSpin.add(earth);
const eClouds=new THREE.Mesh(new THREE.SphereGeometry(ER*1.012,96,64),new THREE.MeshStandardMaterial({map:eCl,transparent:true,depthWrite:false,roughness:1,opacity:.85}));earthSpin.add(eClouds);
const atmo=new THREE.Mesh(new THREE.SphereGeometry(ER*1.16,64,48),new THREE.ShaderMaterial({side:THREE.BackSide,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,
 vertexShader:`varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 vN;void main(){float i=pow(clamp(.72-dot(vN,vec3(0,0,1.)),0.,2.),2.6);gl_FragColor=vec4(vec3(.25,.55,1.)*i*.5,1.);}`}));
earthG.add(atmo);
function ll(lat,lon,r=ER){const ph=(lon+180)/360*Math.PI*2,th=(90-lat)/180*Math.PI;return new THREE.Vector3(-Math.cos(ph)*Math.sin(th)*r,Math.cos(th)*r,Math.sin(ph)*Math.sin(th)*r);}
const CAIRO=[30.04,31.24];
const cairo=ll(...CAIRO);const cairoN=cairo.clone().normalize();
// pin
const pin=new THREE.Group();earthSpin.add(pin);pin.position.copy(cairo);pin.quaternion.setFromUnitVectors(AY,cairoN);
const pinMat=phys(C.orange,{roughness:.25});
{const head=new THREE.Mesh(new THREE.SphereGeometry(.075,24,16),pinMat);head.position.y=.17;pin.add(head);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(.05,.12,20),pinMat);cone.rotation.x=Math.PI;cone.position.y=.08;pin.add(cone);
 const dot=new THREE.Mesh(new THREE.CircleGeometry(.025,16),new THREE.MeshBasicMaterial({color:0x15120F}));dot.position.set(0,.17,.07);pin.add(dot);}
const pulses=[];for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.RingGeometry(.06,.075,40),new THREE.MeshBasicMaterial({color:C.orange,transparent:true,side:THREE.DoubleSide,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.y=.005;pin.add(r);pulses.push(r);}
// arcs to the region
const arcs=[];const arcMat=new THREE.MeshBasicMaterial({color:C.orange});const dotMat=new THREE.MeshBasicMaterial({color:C.yellow});
[[24.71,46.68],[25.2,55.27],[21.54,39.17],[41.0,28.98],[51.5,-.12],[33.89,35.5],[29.37,47.98]].forEach(([la,lo])=>{const b=ll(la,lo);const mid=cairo.clone().add(b).multiplyScalar(.5);const dist=cairo.distanceTo(b);mid.setLength(ER+dist*.35+.05);
  const cv=new THREE.QuadraticBezierCurve3(cairo.clone().setLength(ER+.01),mid,b.clone().setLength(ER+.01));const g=new THREE.TubeGeometry(cv,64,.012,6);const m=new THREE.Mesh(g,arcMat);earthSpin.add(m);
  const d=new THREE.Mesh(new THREE.SphereGeometry(.035,12,10),dotMat);d.position.copy(b.clone().setLength(ER+.02));earthSpin.add(d);arcs.push({m,total:g.index.count,d});});
const pinYaw=-Math.atan2(cairoN.x,cairoN.z),pinLat=CAIRO[0]*Math.PI/180;
// stars
{const n=MOB?900:1600,p=new Float32Array(n*3);for(let i=0;i<n;i++){const v=new THREE.Vector3().randomDirection().multiplyScalar(70+Math.random()*60);p.set([v.x,v.y,v.z],i*3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));spaceG.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.28,sizeAttenuation:true,transparent:true,opacity:.85,depthWrite:false})));}

/* =================== TOWN =================== */
const townG=new THREE.Group();scene.add(townG);townG.visible=false;
const shad=(m,c=true,r=true)=>{m.castShadow=c;m.receiveShadow=r;return m;};
townG.add(shad(new THREE.Mesh(new THREE.PlaneGeometry(160,160),clay(0xf0d8bd)),false,true));townG.children[0].rotation.x=-Math.PI/2;townG.children[0].position.z=-30;
const road=shad(new THREE.Mesh(new THREE.BoxGeometry(4,.04,110),clay(0x4a403b,{roughness:.9})),false,true);road.position.set(0,.02,-35);townG.add(road);
{const dash=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,.02,1),clay(0xfff4e4),40);const M=new THREE.Matrix4();for(let i=0;i<40;i++){M.makeTranslation(0,.05,12-i*3);dash.setMatrixAt(i,M);}townG.add(dash);}
[-1,1].forEach(s=>{const w=shad(new THREE.Mesh(new THREE.BoxGeometry(1.2,.16,110),clay(0xf6ead9)),false,true);w.position.set(s*2.6,.08,-35);townG.add(w);});
const PAST=[0xffd6a5,0xffadad,0xcdb4ff,0xa0e7c5,0xfdf3a7,0xffc6e0,0xbde0fe,0xffb57a,0xf4eee3,0xb5ead7];
const SIGNS=['BAKERY','CAFE','FLOWERS','PHARMACY','BOOKS','SHOES','GYM','PIZZA','SALON','TOYS','OPTICS','JUICE','TECH','DELI','STUDIO'];
function facade(col,W,H,sign,hero){const ppu=64;const c=document.createElement('canvas');c.width=Math.round(W*ppu);c.height=Math.round(H*ppu);const x=c.getContext('2d');const cw=c.width,ch=c.height;
  x.fillStyle='#'+new THREE.Color(col).getHexString();x.fillRect(0,0,cw,ch);
  // upper windows
  const gf=1.75*ppu;const rows=Math.max(1,Math.floor((H-1.9)/1.15));const cols=Math.max(1,Math.floor(W/.95));
  for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const wx=(k+.5)*cw/cols-.24*ppu,wy=ch-gf-(r+1)*1.15*ppu+.15*ppu;x.fillStyle='rgba(255,255,255,.65)';rr(x,wx-5,wy-5,.48*ppu+10,.7*ppu+10,8);x.fill();x.fillStyle=(r+k)%3==0?'#ffe7b0':'#9fc6e8';rr(x,wx,wy,.48*ppu,.7*ppu,6);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.fillRect(wx+4,wy+4,6,.7*ppu-8);}
  // shop front
  x.fillStyle=hero?'#15120F':'rgba(40,30,25,.85)';rr(x,.15*ppu,ch-1.3*ppu,cw-.3*ppu,1.3*ppu,10);x.fill();
  const g=x.createLinearGradient(0,ch-1.2*ppu,0,ch);g.addColorStop(0,'#ffd9a0');g.addColorStop(1,'#ff9b4a');x.fillStyle=g;rr(x,.3*ppu,ch-1.15*ppu,cw*.55,1.05*ppu,6);x.fill();
  x.fillStyle='#3b2a20';rr(x,cw*.68,ch-1.15*ppu,cw*.22,1.15*ppu,4);x.fill();x.fillStyle='#ffcf8a';x.beginPath();x.arc(cw*.72,ch-.55*ppu,3,0,7);x.fill();
  // sign band
  x.fillStyle=hero?'#FF8A1F':'#fff8ee';rr(x,.15*ppu,ch-1.75*ppu,cw-.3*ppu,.38*ppu,8);x.fill();
  x.fillStyle=hero?'#15120F':'#3a2a20';x.font=`${hero?700:600} ${hero?26:20}px Fredoka, sans-serif`;x.textAlign='center';x.fillText(sign,cw/2,ch-1.47*ppu);
  return ctex(c);}
const BUILD=[];let HERO_Z=-26;
[-1,1].forEach(side=>{let z=9;let i=side<0?0:7;while(z>-78){let W=2.4+((i*37)%10)/10*1.3,H=2.7+((i*53)%10)/10*3.6;let hero=false;
  if(side>0&&z<-23.5&&z>-30&&!BUILD.some(b=>b.hero)){W=3.8;H=4.4;hero=true;}
  const D=3.4,col=hero?0xFF8A1F:PAST[i%PAST.length];const sign=hero?'YOUR BRAND':SIGNS[i%SIGNS.length];
  const plain=clay(col,{roughness:.7});const front=clay(0xffffff,{map:facade(col,W,H,sign,hero),roughness:.65});
  const mats=[plain,plain,plain,plain,plain,plain];mats[side<0?0:1]=front;
  const b=shad(new THREE.Mesh(new THREE.BoxGeometry(D,H,W),mats));const cx=side*(3.2+D/2),cz=z-W/2;b.position.set(cx,H/2,cz);townG.add(b);
  // parapet + roof bits
  const pr=shad(new THREE.Mesh(new THREE.BoxGeometry(D+.1,.18,W+.1),clay(new THREE.Color(col).multiplyScalar(.85))));pr.position.set(cx,H+.09,cz);townG.add(pr);
  if(i%3==1){const ac=shad(new THREE.Mesh(new THREE.BoxGeometry(.6,.4,.6),clay(0xe9e4dc)));ac.position.set(cx+side*.4,H+.38,cz+.3);townG.add(ac);}
  // awning
  const aw=shad(new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,W*.62,20,1,false,0,Math.PI),clay(hero?C.ink:[0xEB192F,0x5B45D8,0x16a36b,0xFF8A1F,0x2f7cf6][i%5],{side:THREE.DoubleSide})));
  aw.rotation.x=Math.PI/2;aw.rotation.y=side<0?Math.PI/2:-Math.PI/2;aw.position.set(side*3.2-side*.02,1.62,cz-W*.06);townG.add(aw);
  BUILD.push({side,z:cz,W,H,hero,x:cx});if(hero)HERO_Z=cz;
  z-=W+.12;i++;}});
// trees
const trunkM=clay(0x8a5a3c),leafM=clay(0x7cc46f,{roughness:.55}),leaf2=clay(0x5fae63,{roughness:.55});
for(let z=6;z>-74;z-=6.5)[-1,1].forEach((s,j)=>{const zz=z-(j?3.2:0);if(Math.abs(zz-HERO_Z)<2.6&&s>0)return;const t=new THREE.Group();const tr=shad(new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,1.1,10),trunkM));tr.position.y=.6;t.add(tr);
  const a=shad(new THREE.Mesh(SPH,leafM));a.scale.setScalar(.55);a.position.y=1.45;t.add(a);const b=shad(new THREE.Mesh(SPH,leaf2));b.scale.setScalar(.38);b.position.set(.3,1.25,.15);t.add(b);t.position.set(s*2.45,.16,zz);townG.add(t);});
// billboard with the mascot on the left roofs
{const tgt=BUILD.filter(b=>b.side<0).reduce((a,b)=>Math.abs(b.z+15)<Math.abs(a.z+15)?b:a);
 const c=document.createElement('canvas');c.width=768;c.height=384;const x=c.getContext('2d');x.fillStyle='#FF8A1F';x.fillRect(0,0,768,384);
 x.fillStyle='#fff';x.beginPath();x.arc(170,200,120,0,7);x.fill();x.fillStyle='#FF8A1F';x.beginPath();x.arc(170,205,104,0,7);x.fill();
 x.fillStyle='#fff';[[130,190],[205,190]].forEach(([a,b])=>{x.beginPath();x.ellipse(a,b,20,27,0,0,7);x.fill();});x.fillStyle='#15120F';[[133,196],[208,196]].forEach(([a,b])=>{x.beginPath();x.ellipse(a,b,11,15,0,0,7);x.fill();});x.beginPath();x.ellipse(168,262,18,24,0,0,7);x.fill();
 x.fillStyle='#15120F';x.font='700 120px Fredoka, sans-serif';x.fillText('wawww',320,200);x.font='600 40px Fredoka, sans-serif';x.fillText('Your brand, everywhere.',326,270);
 const bb=new THREE.Group();const pl=new THREE.Mesh(new THREE.PlaneGeometry(4,2),clay(0xffffff,{map:ctex(c),roughness:.5,emissive:0xffffff,emissiveIntensity:.08,emissiveMap:ctex(c)}));pl.position.y=1.6;bb.add(shad(pl));
 const fr=shad(new THREE.Mesh(new THREE.BoxGeometry(4.15,2.15,.08),clay(0x15120F)));fr.position.set(0,1.6,-.05);bb.add(fr);
 [-1.3,1.3].forEach(px=>{const p=shad(new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1.2,8),clay(0x3a3330)));p.position.set(px,.3,-.1);bb.add(p);});
 bb.position.set(tgt.x+.6,tgt.H+.1,tgt.z);bb.rotation.y=Math.PI/2-.45;townG.add(bb);}
// big pin above the hero shop (the same pin we saw on Earth)
const townPin=new THREE.Group();{const h=shad(new THREE.Mesh(new THREE.SphereGeometry(.5,32,24),pinMat));h.position.y=1.15;townPin.add(h);const c=shad(new THREE.Mesh(new THREE.ConeGeometry(.33,.8,28),pinMat));c.rotation.x=Math.PI;c.position.y=.55;townPin.add(c);const d=new THREE.Mesh(new THREE.SphereGeometry(.2,20,14),phys(0xffffff));d.position.set(0,1.15,.36);d.scale.z=.4;townPin.add(d);}
const heroB=BUILD.find(b=>b.hero);townPin.position.set(heroB.x,heroB.H+.6,heroB.z);townG.add(townPin);
// cars
const cars=[];const wheelG=new THREE.CylinderGeometry(.16,.16,.12,16);const wheelM=clay(0x1b1715);const glassM=phys(0x9fd0ff,{roughness:.1,metalness:.2});
[0xFF8A1F,0x5B45D8,0x6FE3B4,0xEB192F,0xffc93c,0x7CC8FF].forEach((col,i)=>{const g=new THREE.Group();const body=shad(new THREE.Mesh(new THREE.BoxGeometry(.85,.34,1.7),phys(col,{roughness:.35})));body.position.y=.33;g.add(body);
  const cab=shad(new THREE.Mesh(new THREE.BoxGeometry(.72,.3,.9),glassM));cab.position.set(0,.64,-.1);g.add(cab);
  [[-.43,.55],[.43,.55],[-.43,-.55],[.43,-.55]].forEach(([a,b])=>{const w=new THREE.Mesh(wheelG,wheelM);w.rotation.z=Math.PI/2;w.position.set(a,.17,b);g.add(w);});
  const lane=i%2?.9:-.9;g.position.set(lane,0,8-i*13);g.rotation.y=lane<0?Math.PI:0;townG.add(g);cars.push({g,lane,v:(lane<0?1:-1)*(2.2+(i%3)*.6)});});
// people
const people=[];const SK=[0xf1c9a5,0xd9a27e,0xa8714f,0x7a4e33];const CL=[0xFF8A1F,0x5B45D8,0xEB192F,0x16a36b,0xffc93c,0x2f7cf6,0xff8fb8,0x15120F];
function person(i){const g=new THREE.Group();const b=shad(new THREE.Mesh(new THREE.CapsuleGeometry(.13,.34,6,12),clay(CL[i%CL.length])));b.position.y=.38;g.add(b);const h=shad(new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),clay(SK[i%SK.length])));h.position.y=.78;g.add(h);g.scale.setScalar(1.15);return g;}
for(let i=0;i<(MOB?10:16);i++){const g=person(i);const s=i%2?1:-1;g.position.set(s*(2.35+((i*7)%3)*.12),.16,6-i*4.6);townG.add(g);people.push({g,s,v:(i%3?1:-1)*(.5+(i%4)*.15),ph:i});}
// a small queue in front of the hero shop
const queue=[];for(let i=0;i<4;i++){const g=person(i+3);g.position.set(2.75-i*.02,.16,heroB.z+1.2+i*.55);g.rotation.y=Math.PI*.98;townG.add(g);queue.push(g);}
const townPath=new THREE.CatmullRomCurve3([new THREE.Vector3(0,19,16),new THREE.Vector3(.2,10,4),new THREE.Vector3(.5,4,-9),new THREE.Vector3(1.1,1.9,-18),new THREE.Vector3(.3,1.7,HERO_Z+4.6),new THREE.Vector3(-.7,1.55,HERO_Z+1.1)]);
const townLook=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,-12),new THREE.Vector3(0,.8,-20),new THREE.Vector3(.8,1.4,-28),new THREE.Vector3(2.2,1.5,HERO_Z-3),new THREE.Vector3(3.2,2.0,HERO_Z-.4),new THREE.Vector3(3.2,2.05,HERO_Z)]);

/* =================== DESK =================== */
const deskG=new THREE.Group();scene.add(deskG);deskG.visible=false;
{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');x.fillStyle='#c98f5e';x.fillRect(0,0,1024,512);
 for(let i=0;i<140;i++){x.strokeStyle=`rgba(${90+Math.random()*40|0},${50+Math.random()*30|0},${25},${.08+Math.random()*.12})`;x.lineWidth=1+Math.random()*3;x.beginPath();const y=Math.random()*512;x.moveTo(0,y);for(let k=0;k<=8;k++)x.lineTo(k*128,y+Math.sin(k*.9+i)*6);x.stroke();}
 const top=shad(new THREE.Mesh(new THREE.BoxGeometry(9,.3,5),clay(0xffffff,{map:ctex(c),roughness:.45})),false,true);top.position.y=-.15;deskG.add(top);}
const wall=new THREE.Mesh(new THREE.PlaneGeometry(16,9),clay(0xf2d6b8));wall.position.set(0,2.5,-2.6);deskG.add(wall);
const win=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.4),new THREE.MeshBasicMaterial({color:0xfff2dc}));win.position.set(2.6,2.6,-2.58);deskG.add(win);
// phone
const phone=new THREE.Group();deskG.add(phone);
const PW=.8,PH=1.64;
{const s=new THREE.Shape();const w=PW/2,h=PH/2,r=.13;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);
 const g=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:4,curveSegments:12});
 const body=shad(new THREE.Mesh(g,phys(0x17151a,{roughness:.25,metalness:.4})));body.rotation.x=-Math.PI/2;phone.add(body);}
const scrC=document.createElement('canvas');scrC.width=420;scrC.height=860;const scrX=scrC.getContext('2d');const scrT=ctex(scrC);
const scrM=new THREE.MeshBasicMaterial({map:scrT,toneMapped:false,color:0x0a0a0a});
const scr=new THREE.Mesh(new THREE.PlaneGeometry(PW-.07,PH-.07),scrM);scr.rotation.x=-Math.PI/2;scr.position.y=.075;phone.add(scr);
phone.rotation.y=-.35;phone.position.set(.1,.02,.25);
const rings=[];for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.RingGeometry(1,1.05,80),new THREE.MeshBasicMaterial({color:C.orange,transparent:true,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.set(.1,.03,.25);deskG.add(r);rings.push(r);}
// props
{const mug=new THREE.Group();const cup=shad(new THREE.Mesh(new THREE.CylinderGeometry(.34,.3,.72,40),phys(C.orange,{roughness:.3})));cup.position.y=.36;mug.add(cup);
 const hd=shad(new THREE.Mesh(new THREE.TorusGeometry(.17,.05,12,30),phys(C.orange,{roughness:.3})));hd.position.set(.36,.38,0);mug.add(hd);
 const cof=new THREE.Mesh(new THREE.CircleGeometry(.3,30),clay(0x4a2a18));cof.rotation.x=-Math.PI/2;cof.position.y=.68;mug.add(cof);mug.position.set(-1.75,0,-.5);deskG.add(mug);
 const nb=shad(new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,2),phys(C.lilac,{roughness:.5})));nb.position.set(1.95,.04,.2);nb.rotation.y=.3;deskG.add(nb);
 const pc=shad(new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.3,10),phys(C.yellow)));pc.rotation.z=Math.PI/2;pc.rotation.y=.9;pc.position.set(1.7,.13,.6);deskG.add(pc);
 const pot=shad(new THREE.Mesh(new THREE.CylinderGeometry(.42,.32,.7,30),clay(0xf4eee3)));pot.position.set(-3,.35,-1.5);deskG.add(pot);
 [[0,1,0,.45],[.3,.85,.15,.32],[-.28,.9,-.05,.34],[.05,1.3,0,.3]].forEach(([a,b,c2,r])=>{const l=shad(new THREE.Mesh(SPH,leafM));l.scale.setScalar(r);l.position.set(-3+a,b,-1.5+c2);deskG.add(l);});
 const mini=makeMascot();mini.scale.setScalar(.32);mini.position.set(2.9,.36,-1.3);mini.rotation.y=-.35;deskG.add(mini);deskG.userData.mini=mini;}
const NOTIF=[{a:'Phone',c:'#34c759',t:'Incoming call',b:'New customer, Maadi'},{a:'WhatsApp',c:'#25d366',t:'Mona',b:'Hi! Do you deliver today?'},{a:'Website',c:'#FF8A1F',t:'New booking request',b:'Table for 4, Thursday 8 PM'},{a:'Instagram',c:'#E1306C',t:'Your reel is taking off',b:'2,481 new views this hour'},{a:'Store',c:'#5B45D8',t:'New order #1042',b:'2 items, paid online'}];
let lastN=-1;
function drawScreen(n){const x=scrX,w=420,h=860;const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#FFB15C');g.addColorStop(.55,'#FF8A1F');g.addColorStop(1,'#EB192F');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.globalAlpha=.25;x.fillStyle='#fff';x.beginPath();x.arc(330,690,170,0,7);x.fill();x.globalAlpha=1;
  x.fillStyle='#fff';x.font='500 22px "DM Sans", sans-serif';x.textAlign='center';x.fillText('Tuesday, 15 December',w/2,110);x.font='600 96px Fredoka, sans-serif';x.fillText('9:41',w/2,200);x.textAlign='left';
  for(let k=0;k<n;k++){const it=NOTIF[n-1-k];const y=250+k*104;x.fillStyle='rgba(255,255,255,.93)';rr(x,18,y,w-36,92,22);x.fill();
    x.fillStyle=it.c;rr(x,32,y+18,52,52,14);x.fill();x.fillStyle='#fff';x.font='700 24px Fredoka, sans-serif';x.textAlign='center';x.fillText(it.a[0],58,y+53);x.textAlign='left';
    x.fillStyle='#8a8077';x.font='500 16px "DM Sans", sans-serif';x.fillText(it.a.toUpperCase(),98,y+30);x.fillText('now',w-70,y+30);
    x.fillStyle='#15120F';x.font='700 19px "DM Sans", sans-serif';x.fillText(it.t,98,y+54);x.fillStyle='#4a4239';x.font='400 17px "DM Sans", sans-serif';x.fillText(it.b,98,y+77);}
  if(n>=1){x.fillStyle='rgba(21,18,15,.85)';rr(x,110,770,200,50,25);x.fill();x.fillStyle='#fff';x.font='600 20px Fredoka, sans-serif';x.textAlign='center';x.fillText(n+' new',w/2,802);x.textAlign='left';}
  scrT.needsUpdate=true;}
drawScreen(0);


/* =================== real photo scenes =================== */
const PHE=$('#ph');
// focal points are fractions of each photo; nx/ny = where the focal point sits on screen at the end of the move
const SCN=[
 {el:$('#sc0'),fx:.5,fy:.42},
 {el:$('#sc1'),fx:.3,fy:.42},
 {el:$('#sc2'),fx:.5,fy:.4},
 {el:$('#sc3'),fx:.935,fy:.3},
 {el:$('#sc4'),fx:.668,fy:.51,sx:.66,maxB:(vw,vh,o)=>vh*.7/(.529*o.ih)}];
SCN.forEach(o=>{o.pi=o.el.querySelector('.pi');o.img=o.pi.querySelector('img');o.iw=16;o.ih=10;const f=()=>{o.iw=o.img.naturalWidth||16;o.ih=o.img.naturalHeight||10;layoutSc(o);};if(o.img.complete&&o.img.naturalWidth)f();else o.img.addEventListener('load',f);});
function layoutSc(o){const vw=innerWidth,vh=innerHeight;let b=Math.max(vw/o.iw,vh/o.ih)*1.04;if(o.maxB)b=Math.min(b,o.maxB(vw,vh,o));o.gap=o.iw*b<vw||o.ih*b<vh;o.W=o.iw*b;o.H=o.ih*b;o.L=o.gap?(o.sx||.5)*vw-o.fx*o.W:clamp(vw/2-o.fx*o.W,vw-o.W,0);o.T=o.gap?vh/2-o.fy*o.H:clamp(vh/2-o.fy*o.H,vh-o.H,0);
  o.pi.style.width=o.W+'px';o.pi.style.height=o.H+'px';o.pi.style.left=o.L+'px';o.pi.style.top=o.T+'px';o.n0x=(o.L+o.fx*o.W)/vw;o.n0y=(o.T+o.fy*o.H)/vh;if(o.after)o.after(o);}
addEventListener('resize',()=>SCN.forEach(layoutSc));
// move: zoom z, and slide the focal point to screen fraction (gx,gy); never leave a gap
function cam(o,z,gx,gy,px=0,py=0){const vw=innerWidth,vh=innerHeight;let tx=gx*vw-o.L-o.fx*o.W*z+px,ty=gy*vh-o.T-o.fy*o.H*z+py;
  if(!o.gap){tx=clamp(tx,vw-o.L-o.W*z,-o.L);ty=clamp(ty,vh-o.T-o.H*z,-o.T);}o.pi.style.transform=`translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${z.toFixed(4)})`;}

// --- projective transform: put a w x h element onto 4 corners (TL,TR,BR,BL) ---
function homog(w,h,q){const src=[[0,0],[w,0],[w,h],[0,h]],A=[],B=[];
  for(let i=0;i<4;i++){const[x,y]=src[i],[X,Y]=q[i];A.push([x,y,1,0,0,0,-x*X,-y*X]);B.push(X);A.push([0,0,0,x,y,1,-x*Y,-y*Y]);B.push(Y);}
  const n=8;for(let c=0;c<n;c++){let m=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[m][c]))m=r;[A[c],A[m]]=[A[m],A[c]];[B[c],B[m]]=[B[m],B[c]];
    for(let r=0;r<n;r++){if(r===c)continue;const f=A[r][c]/A[c][c];for(let k=c;k<n;k++)A[r][k]-=f*A[c][k];B[r]-=f*B[c];}}
  const h8=B.map((v,i)=>v/A[i][i]);return `matrix3d(${h8[0]},${h8[3]},0,${h8[6]},${h8[1]},${h8[4]},0,${h8[7]},0,0,1,0,${h8[2]},${h8[5]},0,1)`;}

// --- billboard ad on the real poster frame in the street photo ---
const BBQ=[[.8985,.1871],[.9501,.1097],[.9725,.4413],[.9118,.4903]];
const bbE=$('#bb'),bbGlow=$('#bbGlow'),seenE=$('#seen');
function drawBB(){const x=bbE.getContext('2d'),w=600,h=900;const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#FFB15C');g.addColorStop(.5,'#FF8A1F');g.addColorStop(1,'#EB192F');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.globalAlpha=.18;x.fillStyle='#fff';x.beginPath();x.arc(520,170,260,0,7);x.fill();x.globalAlpha=1;
  // logo face
  x.save();x.translate(300,300);x.scale(7.4,7.4);x.translate(-19,-22);
  x.fillStyle='#FFF4E4';x.beginPath();x.arc(19,22,15,0,7);x.fill();
  x.fillStyle='#fff';[[14,20],[23,20]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,3.4,0,7);x.fill();});
  x.fillStyle='#15120F';[[14.5,20.5],[23.5,20.5]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,1.8,0,7);x.fill();});
  x.beginPath();x.ellipse(19,28,2.6,3.2,0,0,7);x.fill();
  x.strokeStyle='#15120F';x.lineWidth=2.4;x.lineCap='round';x.beginPath();x.moveTo(31,6);x.lineTo(28,11);x.moveTo(36,11);x.lineTo(31,14);x.moveTo(37,18);x.lineTo(32,18);x.stroke();x.restore();
  x.fillStyle='#15120F';x.textAlign='center';x.font='700 150px Fredoka, sans-serif';x.fillText('wawww',300,640);
  x.font='600 46px Fredoka, sans-serif';x.fillStyle='#fff';x.fillText('YOUR BRAND,',300,720);x.fillText('EVERYWHERE.',300,772);
  x.fillStyle='#15120F';x.beginPath();x.roundRect?x.roundRect(170,808,260,52,26):x.rect(170,808,260,52);x.fill();x.fillStyle='#fff';x.font='600 24px "DM Sans", sans-serif';x.fillText('wawww.com',300,843);}
drawBB();fontsReady.then(drawBB);
SCN[3].after=o=>{const q=BBQ.map(([a,b])=>[a*o.W,b*o.H]);const m=homog(600,900,q);bbE.style.transform=m;bbGlow.style.transform=m;
  seenE.style.left=(.70*o.W)+'px';seenE.style.top=(.52*o.H)+'px';};
// --- search card + pin in the Cairo shot ---
const pinUi=$('#pinUi'),srch=$('#srch');
SCN[2].after=o=>{pinUi.style.left=(.555*o.W)+'px';pinUi.style.top=(.6*o.H)+'px';srch.style.left=(.555*o.W+30)+'px';srch.style.top=(.6*o.H-250)+'px';};
// --- phone screen on the desk photo ---
const SCR=[.5769,.2452,.7651,.7742],scrE=$('#scr'),nlE=$('#nl'),ncE=$('#nc'),rngE=$('#rng');
SCN[4].after=o=>{const w=(SCR[2]-SCR[0])*o.W,h=(SCR[3]-SCR[1])*o.H;Object.assign(scrE.style,{left:SCR[0]*o.W+'px',top:SCR[1]*o.H+'px',width:w+'px',height:h+'px',borderRadius:(w*.13)+'px'});
  rngE.style.left=((SCR[0]+SCR[2])/2*o.W)+'px';rngE.style.top=((SCR[1]+SCR[3])/2*o.H)+'px';};
SCN.forEach(o=>{if(o.img.complete&&o.img.naturalWidth){o.iw=o.img.naturalWidth;o.ih=o.img.naturalHeight;layoutSc(o);}});
let lastNP=-1;
function drawNotifs(n){if(n===lastNP)return;const prev=lastNP;lastNP=n;nlE.innerHTML='';for(let k=0;k<n;k++){const it=NOTIF[n-1-k];const d=document.createElement('div');d.className='nt';if(!(k===0&&n>prev))d.style.animation='none';
  d.innerHTML=`<div class="ic" style="background:${it.c}">${it.a[0]}</div><div class="tx"><div class="ap"><span>${it.a}</span><span>now</span></div><b>${it.t}</b><span class="bd">${it.b}</span></div>`;nlE.appendChild(d);}
  ncE.textContent=n+' new';ncE.style.opacity=n>0?1:0;}

function photos(p,t,dt){
  const px=-ptrS.x*10,py=ptrS.y*7;
  const o0=SCN[0],o1=SCN[1],o2=SCN[2],o3=SCN[3],o4=SCN[4];
  // hero: clouds, slow push as we start diving
  const e=ss(.03,.165,p);
  o0.el.style.opacity=phase===0?1:0;if(phase===0)cam(o0,1+e*.55+Math.sin(t*.15)*.01,.5,lerp(o0.n0y,.5,e),px,py);
  // space -> Cairo
  const s1=clamp((p-.165)/(.44-.165));
  if(phase===1){const zA=ss(0,.75,s1);
    o1.el.style.opacity=1-ss(.64,.8,s1);cam(o1,lerp(1,3.2,zA*zA),lerp(o1.n0x,MOB?.5:.62,ss(0,.6,s1)),lerp(o1.n0y,.48,ss(0,.6,s1)),px,py);
    const c=ss(.62,.8,s1);o2.el.style.opacity=c;cam(o2,lerp(1.5,1.06,ss(.62,1,s1)),.5,lerp(.5,.42,ss(.62,1,s1)),px,py);
    const u=ss(.8,.9,s1);pinUi.style.opacity=u;srch.style.opacity=ss(.84,.94,s1);srch.style.transform=`translateY(${(1-ss(.84,.94,s1))*20}px) scale(${(MOB?.62:.8)+ss(.84,.94,s1)*(MOB?.08:.1)})`;
  }else{o1.el.style.opacity=0;o2.el.style.opacity=0;}
  // street: walk towards the poster frame that turns into a wawww ad
  const s2=clamp((p-.44)/(.72-.44));
  if(phase===2){const k=s2<.5?2*s2*s2:1-Math.pow(-2*s2+2,2)/2;o3.el.style.opacity=1;
    cam(o3,lerp(1,MOB?2.1:2.35,k),lerp(o3.n0x,MOB?.62:.74,k),lerp(o3.n0y,MOB?.3:.42,k),px*(1-k),py*(1-k));
    const fl=ss(.2,.34,s2);bbE.style.opacity=fl;bbGlow.style.opacity=fl>0&&fl<1?Math.sin(fl*Math.PI):0;
    const sn=ss(.5,.62,s2);seenE.style.opacity=sn;seenE.style.transform=`translateY(${(1-sn)*16}px) scale(${MOB?.5:.42})`;
  }else o3.el.style.opacity=0;
  // desk: the phone lights up and fills with customers
  const s3=clamp((p-.72)/(1-.72));
  if(phase===3){const k=ss(0,.75,s3);o4.el.style.opacity=1;
    cam(o4,lerp(1,MOB?1.18:1.08,k),lerp(o4.n0x,MOB?.5:.66,k),lerp(o4.n0y,MOB?.4:.54,k),px*(1-k)*.6,py*(1-k)*.6);
    const lit=ss(.12,.24,s3);scrE.style.opacity=lit;
    const n=lit<.5?0:Math.min(5,1+Math.floor((s3-.24)/.11));drawNotifs(n);
    const ringing=s3>.24?1:0;[...rngE.children].forEach((r,i)=>{const q=(t*.7+i/3)%1;r.style.transform=`scale(${.5+q*1.4})`;r.style.opacity=((1-q)*.55*ringing).toFixed(3);});
  }else o4.el.style.opacity=0;
}

/* =================== state, pointer, resize =================== */
const ptr=new THREE.Vector2(),ptrS=new THREE.Vector2();let hasPtr=false;
addEventListener('pointermove',e=>{ptr.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);hasPtr=true;});
const ray=new THREE.Raycaster();
addEventListener('pointerdown',e=>{if(e.target.closest('a,button,input,textarea,.pills,form'))return;if(phase!==0)return;ringBoost=3.2;const v=new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(v,camera);if(ray.intersectObject(mascot,true).length){gsap.fromTo(mascot.scale,{x:MS*1.25,y:MS*.8,z:MS*1.25},{x:MS,y:MS,z:MS,duration:.9,ease:'elastic.out(1,.35)'});}});
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
const story=$('#story'),wipe=$('#wipe'),heroCopy=$('#heroCopy'),hint=$('#hint');
const scrim=$('#scrim');const caps=[$('#capA'),$('#capB'),$('#capC')],progI=$$('#prog i'),prog=$('#prog');
const BG=[$('#bgSky'),$('#bgSpace'),$('#bgTown'),$('#bgDesk')];
let phase=-1;
const tmpV=new THREE.Vector3(),tmpL=new THREE.Vector3();
const clock=new THREE.Clock();let last=0;
const P=Q.has('p')?parseFloat(Q.get('p')):null;
function storyP(){if(P!==null)return P;const r=story.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight));}

function setPhase(n){if(n===phase)return;phase=n;heroG.visible=n===0;spaceG.visible=false;townG.visible=false;deskG.visible=false;BG.forEach(b=>b.style.opacity=0);scrim.classList.toggle('top',MOB&&n===3);caps[2].classList.toggle('top',MOB);
  sun.intensity=n===2?2.4:0;key.intensity=n===2?.35:n===3?1.1:1.5;rim.intensity=n===2?.2:.8;hemi.intensity=n===2?.9:n===3?.8:.5;
  scene.fog.near=n===2?34:1000;scene.fog.far=n===2?95:2000;
  camera.fov=n===2?(MOB?62:48):n===3?(MOB?52:38):(MOB?46:35);camera.updateProjectionMatrix();
  wipe.classList.toggle('warm',n>=2);}

function tick(){
  const t=clock.getElapsedTime(),dt=Math.min(.05,t-last);last=t;
  ptrS.lerp(ptr,.06);
  const r=story.getBoundingClientRect();
  if(r.bottom<-50&&P===null){canvas.style.visibility='hidden';PHE.style.visibility='hidden';requestAnimationFrame(tick);return;}
  canvas.style.visibility='visible';PHE.style.visibility='visible';
  const p=storyP();
  setPhase(p<.165?0:p<.44?1:p<.72?2:3);
  // wipes
  const w1=ss(.115,.165,p)*(1-ss(.165,.215,p)),w2=ss(.4,.44,p)*(1-ss(.44,.485,p)),w3=ss(.68,.72,p)*(1-ss(.72,.765,p));
  wipe.style.opacity=Math.max(w1,w2,w3).toFixed(3);
  // DOM copy
  const hc=1-ss(.015,.07,p);heroCopy.style.opacity=hc;heroCopy.style.transform=`translateY(${(1-hc)*-40}px)`;hint.style.opacity=(1-ss(0,.02,p))*(introP>=1?1:0);
  const ca=[ss(.19,.235,p)*(1-ss(.36,.4,p)),ss(.49,.53,p)*(1-ss(.64,.68,p)),ss(.79,.83,p)];
  scrim.style.opacity=Math.max(ca[0],ca[1],ca[2]).toFixed(3);caps.forEach((c,i)=>{c.style.opacity=ca[i];c.style.transform=`translateY(${(1-ca[i])*30}px)`;});
  prog.style.opacity=ss(.17,.2,p);progI.forEach((e,i)=>e.classList.toggle('on',phase-1===i));

  if(phase===0){
    const e=ss(.03,.165,p);
    camera.position.set(ptrS.x*.35,ptrS.y*.2+(MOB?.2:0)+e*.5,lerp(14,4.5,e));camera.lookAt(0,MOB?.5:0,0);
    ringBoost*=Math.pow(.25,dt);ringRot+=dt*(.12+ringBoost*.6+e*2.2);
    ring.rotation.x=RING_TILT+ptrS.y*.12;ring.rotation.y=ptrS.x*.22;ring.scale.setScalar(1+e*e*4.5);
    // hover
    let hov=-1;if(hasPtr&&e<.05){ray.setFromCamera(ptr,camera);const hit=ray.intersectObjects(cards.map(c=>c.m),false)[0];if(hit)hov=cards.findIndex(c=>c.m===hit.object);}
    cards.forEach((c,i)=>{const ti=ss(i*.032,i*.032+.42,introP);const a=c.a+ringRot;
      c.h+=((i===hov?1:0)-c.h)*.15;
      tmpV.set(Math.cos(a)*(RR+c.h*.25),Math.sin(a)*(RR+c.h*.25),c.h*.35);
      const st=c.start;c.m.position.set(lerp(st.x,tmpV.x,ti),lerp(st.y,tmpV.y,ti)+Math.sin(ti*Math.PI)*1.2,lerp(st.z,tmpV.z,ti));
      qZ.setFromAxisAngle(AZ,a-Math.PI/2);qX.setFromAxisAngle(AX,-.38);qR.copy(qZ).multiply(qX);
      if(ti<1){const q0=new THREE.Quaternion().setFromAxisAngle(AY,(1-ti)*2.5*(i%2?1:-1));qR.premultiply(q0);}
      c.m.quaternion.copy(qR);c.m.scale.setScalar(Math.max(.001,ti)*(1+c.h*.12));});
    // mascot
    const mi=ss(.25,.85,introP);
    mascot.position.set(HX*(1-e),MY+Math.sin(t*1.4)*.06+e*3.5,e*5);ring.position.x=HX*(1-e);mascot.rotation.y=ptrS.x*.35-(MOB?0:.3);mascot.rotation.x=-ptrS.y*.2;
    const ms=MS*Math.max(.001,mi);if(!gsap.isTweening(mascot.scale))mascot.scale.setScalar(ms);
    mascot.userData.eyes.forEach(pp=>{pp.position.x=ptrS.x*.07;pp.position.y=ptrS.y*.07;});
    lap.position.set(HX*(1-e),MY-1.12*MS+Math.sin(t*1.4)*.06+e*3.5,.95*MS+e*5);lap.rotation.y=ptrS.x*.35-(MOB?0:.3);lap.scale.setScalar(MS*Math.max(.001,mi));
    seat.position.set(HX*(1-e),MY-1.45*MS+Math.sin(t*1.4)*.06+e*2,.1+e*4);seat.scale.setScalar((MOB?.75:1)*Math.max(.001,mi));
    BANK.forEach((b,i)=>{b.c.position.y=b.y+Math.sin(t*.5+b.ph)*.08+e*(4.2+(i%3)*.8)-(1-ss(0,.6,introP))*2;b.c.position.z=-2.5+(i%4)*1.4+e*7;});
  }
  else if(phase===1){
    const s=clamp((p-.165)/(.44-.165));
    const zoomA=ss(0,.72,s),dive=ss(.72,1,s);
    earthSpin.rotation.y=pinYaw-(1-ss(0,.55,s))*2.4;eClouds.rotation.y=t*.01;
    earthTilt.rotation.x=lerp(.15,pinLat,ss(.05,.6,s));
    earthG.position.set(lerp(MOB?0:3.3,0,ss(.45,.9,s)),lerp(MOB?1.3:.55,0,ss(.45,.9,s)),0);
    const dist=lerp(lerp(MOB?34:24,MOB?15:10.5,zoomA),ER+.55,dive*dive*(3-2*dive));
    camera.position.set(ptrS.x*.3*(1-dive),ptrS.y*.2*(1-dive),dist);camera.lookAt(earthG.position.x*(1-dive)*.2,earthG.position.y*(1-dive)*.2,0);
    arcs.forEach((a,i)=>{const pr=ss(.32+i*.04,.62+i*.04,s);a.m.geometry.setDrawRange(0,Math.floor(a.total*pr/3)*3);a.d.scale.setScalar(pr>.98?1:.001);});
    pulses.forEach((r,i)=>{const k=(t*.6+i/3)%1;r.scale.setScalar(1+k*5);r.material.opacity=(1-k)*.9;});
    pin.scale.setScalar(1+Math.sin(t*3)*.05);
  }
  else if(phase===2){
    const s=clamp((p-.44)/(.72-.44));const e=s<.5?2*s*s:1-Math.pow(-2*s+2,2)/2;
    townPath.getPoint(e,tmpV);townLook.getPoint(e,tmpL);tmpL.x+=ptrS.x*.6;tmpL.y+=ptrS.y*.4;
    camera.position.copy(tmpV);camera.lookAt(tmpL);
    sun.position.set(tmpL.x-12,16,tmpL.z+10);sun.target.position.set(tmpL.x,0,tmpL.z);sun.target.updateMatrixWorld();
    cars.forEach(c=>{c.g.position.z+=c.v*dt;if(c.g.position.z>14)c.g.position.z=-76;if(c.g.position.z<-76)c.g.position.z=14;});
    people.forEach(o=>{o.g.position.z+=o.v*dt*.6;if(o.g.position.z>10)o.g.position.z=-72;if(o.g.position.z<-72)o.g.position.z=10;o.g.rotation.y=o.v>0?0:Math.PI;o.g.position.y=.16+Math.abs(Math.sin(t*6+o.ph))*.05;});
    queue.forEach((g,i)=>{g.position.y=.16+Math.abs(Math.sin(t*2+i))*.03;});
    townPin.position.y=heroB.H+.6+Math.sin(t*2.2)*.18;townPin.rotation.y=t*1.2;
  }
  else{
    const s=clamp((p-.72)/(1-.72));const e=ss(0,.75,s);
    const DX=MOB?0:-1.05;camera.position.set(lerp(-.4,.15,e)+DX+ptrS.x*.2,lerp(MOB?6.4:5.2,MOB?4.1:2.75,e),lerp(MOB?5.6:5.4,MOB?2.2:2.1,e));camera.lookAt(lerp(0,.1,e)+DX,0,lerp(0,MOB?.8:.15,e));
    const lit=ss(.14,.26,s);scrM.color.setScalar(lerp(.04,1,lit));
    const n=lit<.5?0:Math.min(5,1+Math.floor((s-.26)/.11));if(n!==lastN){drawScreen(Math.max(0,n));lastN=n;}
    const ringing=s>.24?1:0;const buzz=ringing*(Math.sin(t*9)>.2?1:0);
    phone.position.x=.1+Math.sin(t*70)*.012*buzz;phone.rotation.y=-.35+Math.sin(t*55)*.03*buzz;
    rings.forEach((r,i)=>{const k=(t*.7+i/3)%1;r.scale.setScalar(.6+k*1.6);r.material.opacity=(1-k)*.6*ringing;});
    const mini=deskG.userData.mini;mini.rotation.y=-.35+Math.sin(t*2)*.15;mini.position.y=.36+Math.abs(Math.sin(t*4))*.06*ringing;
  }
  photos(p,t,dt);
  if(phase===0)renderer.render(scene,camera);else renderer.clear();
  requestAnimationFrame(tick);
}
setPhase(0);
requestAnimationFrame(tick);

/* ---------- intro: counter + cards flying into the ring ---------- */
const cnt=$('#cnt'),io={v:0};
gsap.to(io,{v:1,duration:Q.has('fast')?.2:2.8,ease:'power2.inOut',onUpdate:()=>{introP=io.v;cnt.textContent=String(Math.round(io.v*100)).padStart(2,'0');},onComplete:()=>{introP=1;
  gsap.to('#loader',{opacity:0,duration:.5});document.body.classList.remove('loading');
  gsap.set('.h1w',{opacity:1});gsap.from('.reveal-line>span',{yPercent:110,duration:.9,stagger:.09,ease:'power3.out'});gsap.from('.hero-copy .side',{y:30,opacity:0,duration:.9,delay:.25,ease:'power3.out'});gsap.from('.chip',{y:20,opacity:0,duration:.7,ease:'power3.out'});
  ScrollTrigger.refresh();
  if(Q.has('y'))scrollTo(0,+Q.get('y'));
  if(Q.has('to')){const el=document.getElementById(Q.get('to'));if(el)scrollTo(0,el.offsetTop+(+Q.get('off')||0));}
}});
}

/* =========================================================
   3. DOM animations (stack cards, horizontal work, counters)
   ========================================================= */
function initDomAnims(){
  const cs=$$('.card');cs.forEach((c,i)=>{if(i===cs.length-1)return;gsap.fromTo(c,{scale:1,filter:'brightness(1)'},{scale:.93,filter:'brightness(.82)',ease:'none',immediateRender:false,scrollTrigger:{trigger:cs[i+1],start:'top bottom',end:'top 30%',scrub:true}});});
  const track=$('#track');
  let sk=0,bl=0,tSk=0,tBl=0;
  const dist=()=>Math.max(0,track.scrollWidth-innerWidth+innerWidth*.08);
  gsap.to(track,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'#work',start:'top top',end:()=>'+='+dist(),pin:true,scrub:.6,invalidateOnRefresh:true,onUpdate:s=>{const v=s.getVelocity();tSk=clamp(v/-380,-9,9);tBl=Math.min(6,Math.abs(v)/500);}}});
  gsap.ticker.add(()=>{tSk*=.9;tBl*=.88;sk+=(tSk-sk)*.18;bl+=(tBl-bl)*.18;track.style.setProperty('--sk',sk.toFixed(2)+'deg');track.style.setProperty('--bl',bl.toFixed(2)+'px');});
  ScrollTrigger.create({trigger:'#results',start:'top 70%',once:true,onEnter:()=>{const o={v:0};gsap.to(o,{v:300,duration:1.8,ease:'power2.out',onUpdate:()=>$('#c300').textContent=Math.round(o.v)+(o.v>=299.5?'+':'')});
    $$('.kpi b').forEach(b=>{const n=+b.dataset.n,q={v:0};gsap.to(q,{v:n,duration:1.6,ease:'power2.out',onUpdate:()=>b.textContent=Math.round(q.v)});});
    gsap.from('#bars span',{scaleY:0,transformOrigin:'50% 100%',stagger:.05,duration:.7,ease:'back.out(1.6)'});}});
  gsap.utils.toArray('.ways .head, .results .grid>div, .contact .grid>*').forEach(el=>gsap.from(el,{y:40,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 85%'}}));
}
