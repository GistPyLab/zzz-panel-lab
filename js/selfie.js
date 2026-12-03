/* Independent theme-driven pull cord. No external libraries. */
(()=>{'use strict';
 const $=id=>document.getElementById(id),site=$('top'),scene=$('selfie-scene'),layer=$('pull-layer'),charm=$('pull-charm'),normal=$('trio-normal'),photo=$('trio-photo'),art=$('charm-art');
 const paths=['rope-shadow','rope-color','rope-highlight'].map($);const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let theme=null,enabled=false,ready=false,p={x:0,y:0},v={x:0,y:0},anchor={x:0,y:0},rest={x:0,y:0},state='rest',pointer=null,offset={x:0,y:0},dragMax=0,raf=0,last=0,shotTimer=0,flashTimer=0,armed=false,shotCount=0,returnStart=0,sequence=0;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),length=(x,y)=>Math.hypot(x,y),asset=p=>window.PanelAssetMap?.[p]||p;
 // All positions use the actual orange cord attachment, not the image-box center.
 function charmJoint(){
  const w=charm.offsetWidth||60,h=charm.offsetHeight||w;
  const a=theme.charmAttach||[.5,.12];
  if(art.hidden||!art.naturalWidth||!art.naturalHeight)return {x:w*.5,y:h*.12,w,h};
  const scale=Math.min(w/art.naturalWidth,h/art.naturalHeight),iw=art.naturalWidth*scale,ih=art.naturalHeight*scale;
  return {x:(w-iw)/2+iw*a[0],y:(h-ih)/2+ih*a[1],w,h};
 }
 function dimensions(){const r=site.getBoundingClientRect(),s=scene.getBoundingClientRect(),w=s.width,h=s.height,ratio=(normal.naturalWidth||860)/(normal.naturalHeight||518),iw=Math.min(w,h*ratio),ih=iw/ratio,x=s.left-r.left+(w-iw)/2,y=s.top-r.top+(h-ih)/2;anchor={x:x+iw*theme.anchor[0],y:y+ih*theme.anchor[1]};const k=clamp(w/420,.6,1.3);rest={x:anchor.x-8*k,y:anchor.y+28*k};scene.style.setProperty('--flash-x',((x-s.left+r.left+iw*theme.flash[0])/w*100)+'%');scene.style.setProperty('--flash-y',((y-s.top+r.top+ih*theme.flash[1])/h*100)+'%');return r;}
 function draw(){const j=charmJoint(),dx=p.x-anchor.x,dy=p.y-anchor.y,dist=length(dx,dy),angle=clamp(-dx*.12,-32,32);
  // Rotate around the real knot: the SVG endpoint and the image pivot are identical.
  charm.style.transformOrigin=j.x+'px '+j.y+'px';
  charm.style.transform='translate3d('+(p.x-j.x)+'px,'+(p.y-j.y)+'px,0) rotate('+angle+'deg)';
  const bend=Math.min(14,Math.max(0,26-dist)*.52),d='M '+anchor.x.toFixed(2)+' '+anchor.y.toFixed(2)+' Q '+((anchor.x+p.x)/2-bend).toFixed(2)+' '+((anchor.y+p.y)/2+bend).toFixed(2)+' '+p.x.toFixed(2)+' '+p.y.toFixed(2);paths.forEach(path=>path.setAttribute('d',d));const hint=$('pull-hint');hint.style.left=clamp(p.x-j.x-4,2,site.clientWidth-100)+'px';hint.style.top=(p.y-j.y+j.h+1)+'px';}
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function snapshot(){if(!ready)return;shotCount++;scene.classList.add('is-photo');scene.classList.remove('flash');void scene.offsetWidth;scene.classList.add('flash');layer.classList.add('has-pulled');layer.dataset.shots=String(shotCount);$('photo-status').textContent='拍照完成，三人表情已变化。';clearTimeout(shotTimer);clearTimeout(flashTimer);flashTimer=setTimeout(()=>scene.classList.remove('flash'),350);shotTimer=setTimeout(()=>{scene.classList.remove('is-photo');$('photo-status').textContent='已恢复正常表情。'},2200);}
 function tick(t){if(!ready){stop();return;}const dt=Math.min(.032,last?(t-last)/1000:1/60);last=t;const target=state==='returning'?{x:anchor.x-3,y:anchor.y+4}:rest;const k=state==='returning'?240:125,c=state==='returning'?19:17;v.x+=(k*(target.x-p.x)-c*v.x)*dt;v.y+=(k*(target.y-p.y)-c*v.y)*dt;p.x+=v.x*dt;p.y+=v.y*dt;if(state==='returning'&&(length(target.x-p.x,target.y-p.y)<9||t-returnStart>550)){if(armed)snapshot();armed=false;state='rest';layer.dataset.state='rest';}draw();if(state==='rest'&&length(p.x-rest.x,p.y-rest.y)<.35&&length(v.x,v.y)<.6){p={...rest};v={x:0,y:0};draw();stop();return;}raf=requestAnimationFrame(tick);}
 function animate(){if(!raf){last=0;raf=requestAnimationFrame(tick);}}
 function pullToTop(){if(!ready)return;armed=true;state='returning';layer.dataset.state='returning';returnStart=performance.now();if(reduced.matches){p={...rest};draw();snapshot();armed=false;state='rest';layer.dataset.state='rest';return;}animate();}
 function layout(){if(!enabled||!ready)return;const old={...anchor};dimensions();if(state==='dragging')return;const dx=anchor.x-old.x,dy=anchor.y-old.y;p.x+=dx;p.y+=dy;if(state==='rest'){p={...rest};v={x:0,y:0};}draw();}
 function reset(){stop();clearTimeout(shotTimer);clearTimeout(flashTimer);if(pointer!==null&&charm.hasPointerCapture(pointer))charm.releasePointerCapture(pointer);pointer=null;armed=false;state='rest';layer.dataset.state='rest';layer.classList.remove('is-dragging');charm.classList.remove('dragging');scene.classList.remove('is-photo','flash');$('photo-status').textContent='';}
 function loadImage(el,src){return new Promise(resolve=>{el.onload=()=>resolve(true);el.onerror=()=>resolve(false);el.src=asset(src);if(el.complete)resolve(el.naturalWidth>0);});}
 async function configure(config){const id=++sequence;reset();theme=config?.selfie;enabled=!!theme;ready=false;layer.hidden=true;scene.hidden=true;document.querySelector('.masthead').classList.remove('has-selfie');if(!theme)return;
  const [n,f,b]=await Promise.all([loadImage(normal,theme.normal),loadImage(photo,theme.photo),loadImage(art,theme.charm)]);if(id!==sequence)return; if(!n||!f)return;charm.classList.toggle('no-art',!b);art.hidden=!b;ready=true;scene.hidden=false;layer.hidden=false;document.querySelector('.masthead').classList.add('has-selfie');dimensions();p={...rest};v={x:0,y:0};draw();}
 charm.addEventListener('pointerdown',e=>{if(!ready||pointer!==null||e.button!==0)return;e.preventDefault();stop();dimensions();const r=site.getBoundingClientRect();pointer=e.pointerId;offset={x:p.x-(e.clientX-r.left),y:p.y-(e.clientY-r.top)};dragMax=0;state='dragging';layer.dataset.state='dragging';armed=false;charm.setPointerCapture(pointer);charm.classList.add('dragging');layer.classList.add('is-dragging');v={x:0,y:0};});
 charm.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||state!=='dragging')return;const r=site.getBoundingClientRect();let x=e.clientX-r.left+offset.x,y=e.clientY-r.top+offset.y;let dx=x-anchor.x,dy=y-anchor.y,d=length(dx,dy),max=Math.min(410,Math.max(150,r.width*.45));if(d>max){x=anchor.x+dx*max/d;y=anchor.y+dy*max/d;}const j=charmJoint();p={x:clamp(x,j.x,r.width-(j.w-j.x)),y:clamp(y,j.y,Math.max(j.y,r.height-(j.h-j.y)))};dragMax=Math.max(dragMax,length(p.x-rest.x,p.y-rest.y));draw();});
 function release(e,cancel=false){if(e.pointerId!==pointer)return;const id=pointer;pointer=null;charm.classList.remove('dragging');layer.classList.remove('is-dragging');if(charm.hasPointerCapture(id))charm.releasePointerCapture(id);v={x:0,y:0};if(!cancel&&(dragMax>=30||dragMax<6))pullToTop();else{state='rest';layer.dataset.state='rest';animate();}}
 charm.addEventListener('pointerup',e=>release(e));charm.addEventListener('pointercancel',e=>release(e,true));charm.addEventListener('lostpointercapture',e=>{if(pointer===e.pointerId)release(e,true);});charm.addEventListener('click',e=>{if(e.detail===0&&ready)pullToTop();});
 window.addEventListener('resize',layout);new ResizeObserver(layout).observe(site);document.addEventListener('panel-theme-change',e=>configure(e.detail));configure(window.PanelActiveTheme||{});
})();
