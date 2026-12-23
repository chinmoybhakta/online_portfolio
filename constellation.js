'use strict';
/* True portrait-to-project pixel morph. There is no visible foreground slider:
   one particle set changes position, size and color, then resolves to artwork.
   Rendering sleeps between transitions; images and geometry are cached locally. */
(() => {
  const $=s=>document.querySelector(s);
  const work=$('#work'), canvas=$('#constellation-canvas'), photo=$('.constellation-fallback');
  const hit=$('#portrait-project'), motion=matchMedia('(prefers-reduced-motion: reduce)');
  const ctx=canvas.getContext('2d',{alpha:false});
  const CW=680, CH=448, ratio=CW/CH, BG='#090b0e';
  const theme=['#354c86','#b05a49','#48945f','#465dc1','#b76b38','#387d5a','#936b43','#6650a1','#4487a0','#6c8a35','#4f66ae','#76587e','#34777e'];
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t), wrap=i=>(i%projects.length+projects.length)%projects.length;
  let seed=7421;
  function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  let index=0, desired=0, phase='portrait', progress=0, first=true, ready=false;
  let tmr=0, frame=0, transition=null, visible=true, hovered=false, focused=false;
  let w=0,h=0,dpr=1,n=0,photoPixels=[],geom=[],targetPixels=[],background,portraitFrame,texture,card={x:0,y:0,w:0,h:0},portraitBox={x:0,y:0,size:0};
  const assets=new Map(), textures=new Map(), targets=new Map(), colorCache=new Array(32768);

  // Preload only small local WebP thumbnails (the original images remain
  // intact for the individual project detail dialogs).
  for(let i=0;i<projects.length;i++) if(projects[i].img){
    const image=new Image();image.decoding='async';assets.set(i,image);
    image.addEventListener('load',()=>{
      textures.delete(i);targets.delete(i);
      if(ready&&i===index&&!transition){prepare(i);render()}
    },{once:true});
    image.src='assets/thumbs/'+projects[i].img.replace(/\.png$/i,'.webp');
  }
  function rgb(r,g,b){
    const a=clamp(Math.round(r/8),0,31),c=clamp(Math.round(g/8),0,31),d=clamp(Math.round(b/8),0,31);
    const k=(a<<10)|(c<<5)|d;
    return colorCache[k]||(colorCache[k]='rgb('+Math.round(a*255/31)+','+Math.round(c*255/31)+','+Math.round(d*255/31)+')');
  }
  function rounded(c,x,y,width,height,r){c.beginPath();c.roundRect(x,y,width,height,r)}
  function fillRound(c,x,y,width,height,r,color){c.fillStyle=color;rounded(c,x,y,width,height,r);c.fill()}
  function textFit(c,txt,x,y,max,size,min,color,weight='700'){
    c.fillStyle=color;let s=size;c.font=weight+' '+s+'px Arial';
    while(c.measureText(txt).width>max&&s>min){s--;c.font=weight+' '+s+'px Arial'}
    c.fillText(txt,x,y);
  }
  function titleLines(c,txt,x,y,width,size=48){
    const words=txt.split(' '), lines=[];let line='';
    c.font='800 '+size+'px Arial';
    for(const word of words){const test=line?line+' '+word:word;if(c.measureText(test).width>width&&line){lines.push(line);line=word}else line=test}
    if(line)lines.push(line);
    lines.slice(0,3).forEach((line,i)=>textFit(c,line,x,y+i*(size*.96),width,size,26,'#f5f7ed','800'));
  }
  function drawArtwork(c,i){
    const p=projects[i], col=theme[i], img=assets.get(i);
    const grad=c.createLinearGradient(20,0,CW,340);grad.addColorStop(0,'#12202a');grad.addColorStop(.58,col);grad.addColorStop(1,'#111c25');
    c.fillStyle=grad;c.fillRect(0,0,CW,325);
    // Fine grid and angled color planes are original portfolio covers.
    c.strokeStyle='#e1eff01c';c.lineWidth=1;
    for(let x=0;x<CW;x+=34){c.beginPath();c.moveTo(x,0);c.lineTo(x,325);c.stroke()}
    for(let y=0;y<325;y+=34){c.beginPath();c.moveTo(0,y);c.lineTo(CW,y);c.stroke()}
    c.save();c.translate(480,160);
    c.fillStyle='#e4f7eb15';c.beginPath();c.arc(20,0,156,0,Math.PI*2);c.fill();
    c.strokeStyle='#e7f4ed47';c.lineWidth=2;c.beginPath();c.arc(20,0,133,.2,Math.PI*1.65);c.stroke();
    c.restore();
    if(img&&img.complete&&img.naturalWidth){
      const k=Math.min(260/img.naturalWidth,222/img.naturalHeight),iw=img.naturalWidth*k,ih=img.naturalHeight*k;
      c.save();c.shadowColor='#0007';c.shadowBlur=18;c.drawImage(img,492-iw/2,156-ih/2,iw,ih);c.restore();
    }else if(p.id==='valhalla'){
      const g=c.createRadialGradient(460,112,8,516,166,142);g.addColorStop(0,'#d8e3f8');g.addColorStop(.30,'#8b9ac6');g.addColorStop(.73,'#324d83');g.addColorStop(1,'#152342');
      c.fillStyle=g;c.beginPath();c.arc(504,160,130,0,Math.PI*2);c.fill();
      c.strokeStyle='#dbe9f077';c.lineWidth=2;c.beginPath();c.ellipse(495,166,166,48,-.42,.1,Math.PI*1.8);c.stroke();
      seed=612;
      for(let j=0;j<66;j++){c.fillStyle=j%4?'#ffffff70':'#c4f85a';const x=310+rnd()*350,y=15+rnd()*300,s=1+rnd()*2;c.fillRect(x,y,s,s)}
    }else if(p.id==='dholai'){
      c.fillStyle='#f3b184';c.beginPath();c.arc(510,115,65,0,Math.PI*2);c.fill();
      for(let j=0;j<6;j++){const x=340+j*56,bh=55+(j*37)%120;c.fillStyle=j%2?'#26323a':'#3c3941';c.fillRect(x,295-bh,49,bh);c.fillStyle='#f5e6a5aa';for(let y=312-bh;y<286;y+=17)c.fillRect(x+11,y,5,6)}
      c.fillStyle='#18232a';c.fillRect(315,294,365,31);
    }else if(p.id==='waste'){
      ['#a4d778','#7cc7c4','#f2c47e'].forEach((k,j)=>{const x=365+j*92,y=118+(j===1?-19:0);fillRound(c,x,y+13,73,121,11,k);fillRound(c,x-4,y,81,15,5,'#e9f2dc');c.fillStyle='#162820';c.font='700 30px Arial';c.fillText('↻',x+23,y+82)});
    }else if(p.id==='navbar'){
      fillRound(c,372,86,240,152,22,'#101c35');fillRound(c,391,180,202,40,17,'#8b9ce3');for(let j=0;j<4;j++){c.fillStyle=j===2?'#c4f85a':'#e7edff';c.beginPath();c.arc(420+j*48,200,j===2?16:9,0,Math.PI*2);c.fill()}
    }else if(p.category==='web'){
      fillRound(c,350,74,288,189,15,'#e9ede3');fillRound(c,350,74,288,29,12,'#c6d4c7');
      for(let j=0;j<3;j++){c.fillStyle='#344d4e';c.beginPath();c.arc(367+j*14,89,3.8,0,Math.PI*2);c.fill()}
      if(p.id==='ecommerce'){
        for(let j=0;j<3;j++){fillRound(c,367+j*85,119,73,83,5,['#d7b49b','#88a5b3','#c0c997'][j]);fillRound(c,368+j*85,214,64,7,3,'#6a7a73');fillRound(c,368+j*85,228,42,7,3,'#8e9a93')}
      }else if(p.id==='agro'){
        fillRound(c,366,116,254,126,7,'#5b8461');c.fillStyle='#bcdba2';c.beginPath();c.ellipse(488,177,76,33,-.48,0,Math.PI*2);c.fill();c.strokeStyle='#335333';c.lineWidth=3;c.beginPath();c.moveTo(420,211);c.lineTo(556,135);c.stroke();
      }else{
        fillRound(c,375,116,86,124,5,'#bdad91');c.fillStyle='#677267';for(let j=0;j<6;j++)c.fillRect(477,129+j*17,124-j%3*20,6);
      }
    }else{
      fillRound(c,421,40,135,240,22,'#172129');fillRound(c,432,56,113,204,14,'#aabeca');c.fillStyle=col;c.beginPath();c.arc(488,143,42,0,Math.PI*2);c.fill();fillRound(c,448,204,80,7,4,'#eaf1e8');fillRound(c,458,219,60,7,4,'#eaf1e8');
    }
    // Text stays clean and legible when the tiny mosaic resolves.
    const scrim=c.createLinearGradient(0,0,430,0);scrim.addColorStop(0,'#0c1420ee');scrim.addColorStop(.72,'#0c1420a0');scrim.addColorStop(1,'#0c142000');c.fillStyle=scrim;c.fillRect(0,0,430,325);
    c.fillStyle='#c4f85a';c.font='600 16px monospace';c.fillText(category[p.category].toUpperCase(),30,42);
    titleLines(c,p.label,30,151,315,48);
    textFit(c,p.sub,32,290,315,18,13,'#d4ded9','600');
  }
  function makeTexture(i){
    if(textures.has(i))return textures.get(i);
    const output=document.createElement('canvas');output.width=CW;output.height=CH;
    const c=output.getContext('2d',{willReadFrequently:true});
    c.fillStyle=BG;c.fillRect(0,0,CW,CH);
    c.save();rounded(c,2,2,CW-4,CH-4,14);c.clip();
    drawArtwork(c,i);
    c.fillStyle='#141a1e';c.fillRect(0,325,CW,CH-325);
    c.strokeStyle='#ffffff2b';c.beginPath();c.moveTo(0,325);c.lineTo(CW,325);c.stroke();
    const p=projects[i];
    textFit(c,p.title,29,372,CW-58,32,21,'#f7f7f2');
    textFit(c,category[p.category],30,410,405,19,15,'#b8c4bf','400');
    fillRound(c,CW-170,389,140,37,5,'#c4f85a');c.fillStyle='#142013';c.font='700 17px Arial';c.textAlign='center';c.fillText('View details',CW-100,413);c.textAlign='left';
    c.restore();
    rounded(c,2,2,CW-4,CH-4,14);c.strokeStyle='#c4f85a91';c.lineWidth=2;c.stroke();
    textures.set(i,output);return output;
  }

  function morton(x,y){
    // Interleave normalized 8-bit x/y; matching spatial orders preserves
    // neighborhoods so tiles flow together instead of crossing randomly.
    let a=clamp(Math.round(x*255),0,255),b=clamp(Math.round(y*255),0,255),r=0;
    for(let j=0;j<8;j++)r|=((a>>j)&1)<<(j*2)|((b>>j)&1)<<(j*2+1);
    return r;
  }
  function samplePhoto(res){
    if(n===res&&photoPixels.length)return;
    if(!photo.complete||!photo.naturalWidth)return;
    n=res;photoPixels=[];targets.clear();seed=7421;
    const s=document.createElement('canvas');s.width=s.height=n;
    const c=s.getContext('2d',{willReadFrequently:true});c.drawImage(photo,0,0,n,n);
    const data=c.getImageData(0,0,n,n).data,mask=new Uint8Array(n*n),queue=[];
    function bg(i){const k=i*4,r=data[k],g=data[k+1],b=data[k+2];return Math.min(r,g,b)>206&&Math.max(r,g,b)-Math.min(r,g,b)<30}
    function mark(i){if(i>=0&&i<n*n&&!mask[i]&&bg(i)){mask[i]=1;queue.push(i)}}
    for(let i=0;i<n;i++){mark(i);mark(n*(n-1)+i);mark(i*n);mark(i*n+n-1)}
    for(let i=0;i<queue.length;i++){const k=queue[i];if(k%n)mark(k-1);if(k%n<n-1)mark(k+1);if(k>=n)mark(k-n);if(k<n*(n-1))mark(k+n)}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=y*n+x;if(mask[i])continue;
      const k=i*4,r=data[k],g=data[k+1],b=data[k+2],lum=.2126*r+.7152*g+.0722*b,hi=rnd();
      const gain=lum<60?1.4:1.11,lift=lum<60?18:9;
      let rr=clamp(r*gain+lift,0,255),gg=clamp(g*gain+lift,0,255),bb=clamp(b*gain+lift,0,255);
      if(hi<.023&&lum>75){rr=190;gg=236;bb=100}
      const u=(x+.5)/n,v=(y+.5)/n;
      photoPixels.push({u,v,r:rr,g:gg,b:bb,key:morton(u,v),size:.63+rnd()*.35,d:rnd()*.17,arcX:(rnd()-.5)*2,arcY:(rnd()-.5)*2,depth:rnd()});
    }
    photoPixels.sort((a,b)=>a.key-b.key);
  }
  function targetFor(i){
    const cached=targets.get(i);
    if(cached)return cached;
    const tex=makeTexture(i),c=tex.getContext('2d'),data=c.getImageData(0,0,CW,CH).data;
    const count=photoPixels.length,cols=Math.ceil(Math.sqrt(count*ratio)),rows=Math.ceil(count/cols),total=cols*rows;
    const tiles=[];
    for(let j=0;j<count;j++){
      const k=Math.floor(j*total/count),u=(k%cols+.5)/cols,v=(Math.floor(k/cols)+.5)/rows,p=(Math.floor(v*CH)*CW+Math.floor(u*CW))*4;
      tiles.push({u,v,r:data[p],g:data[p+1],b:data[p+2],key:morton(u,v)});
    }
    tiles.sort((a,b)=>a.key-b.key);
    const val={tiles,cols,rows};targets.set(i,val);return val;
  }
  function prepare(i){
    texture=makeTexture(i);
    if(!photoPixels.length)return;
    const target=targetFor(i);
    const startUnit=portraitBox.size/n,endW=card.w/target.cols,endH=card.h/target.rows;
    targetPixels=target.tiles;
    // Cache pixel-space coords and deltas for all particles before animating.
    geom=photoPixels.map((p,j)=>{
      const q=targetPixels[j];
      const sx=portraitBox.x+p.u*portraitBox.size,sy=portraitBox.y+p.v*portraitBox.size;
      const tx=card.x+q.u*card.w,ty=card.y+q.v*card.h;
      return {sx,sy,dx:tx-sx,dy:ty-sy,r:p.r,g:p.g,b:p.b,dr:q.r-p.r,dg:q.g-p.g,db:q.b-p.b,
        sw:startUnit*.8*p.size,ew:endW*.98,eh:endH*.98,d:p.d,ax:p.arcX*w*.115,ay:p.arcY*h*.10,depth:p.depth};
    });
  }
  function buildBackground(){
    const off=document.createElement('canvas');off.width=canvas.width;off.height=canvas.height;
    const c=off.getContext('2d',{alpha:false});c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=BG;c.fillRect(0,0,w,h);
    seed=1984;for(let i=0;i<(w<440?80:140);i++){const x=rnd()*w,y=rnd()*(h-26),s=.45+rnd()*1.15;c.globalAlpha=.07+rnd()*.16;c.fillStyle=i%5?'#aab5c0':'#c4f85a';c.fillRect(x,y,s,s)}
    c.globalAlpha=1;background=off;
    const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height;
    const pctx=out.getContext('2d',{alpha:false});pctx.setTransform(dpr,0,0,dpr,0,0);pctx.drawImage(background,0,0,w,h);
    const size=portraitBox.size/n,groups=new Map();
    for(const p of photoPixels){const color=rgb(p.r,p.g,p.b);if(!groups.has(color))groups.set(color,[]);groups.get(color).push(p)}
    for(const [col,ps] of groups){pctx.fillStyle=col;pctx.beginPath();for(const p of ps){const s=size*.8*p.size,x=portraitBox.x+p.u*portraitBox.size,y=portraitBox.y+p.v*portraitBox.size;pctx.rect(x-s/2,y-s/2,s,s)}pctx.fill()}
    portraitFrame=out;
  }
  function resize(){
    if(!ctx)return;
    const r=work.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,w<440?1.2:1.5);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    const area=h,ps=Math.min(w*.98,area*.98),cw=Math.min(w*.94,area*1.42),ch=cw/ratio;
    portraitBox={x:(w-ps)/2,y:(area-ps)/2,size:ps};
    card={x:(w-cw)/2,y:(area-ch)/2,w:cw,h:ch};
    work.style.setProperty('--card-left',card.x+'px');work.style.setProperty('--card-top',card.y+'px');work.style.setProperty('--card-width',card.w+'px');work.style.setProperty('--card-height',card.h+'px');
    samplePhoto(w<440?73:99);
    if(!photoPixels.length)return;
    buildBackground();prepare(index);ready=true;work.classList.add('ready');
    render();arm();
  }

  function render(){
    if(!ctx||!ready)return;
    if(progress<=.0001){ctx.drawImage(portraitFrame,0,0,w,h);return}
    ctx.drawImage(background,0,0,w,h);
    if(progress>=.9999){ctx.drawImage(texture,card.x,card.y,card.w,card.h);return}
    // Neither the portrait nor a separate project card is displayed here.
    // The same tiles are individually re-positioned and recolored, with
    // a staggered smoothstep and small depth arcs.
    const t=progress;
    for(let j=0;j<geom.length;j++){
      const p=geom[j],f=clamp((t-p.d)/.83,0,1),u=smooth(f),arc=4*u*(1-u);
      const x=p.sx+p.dx*u+p.ax*arc,y=p.sy+p.dy*u+p.ay*arc;
      const depth=1+arc*(p.depth-.32)*.48;
      const sx=mix(p.sw,p.ew,u)*depth,sy=mix(p.sw,p.eh,u)*depth;
      ctx.fillStyle=rgb(p.r+p.dr*u,p.g+p.dg*u,p.b+p.db*u);
      ctx.fillRect(x-sx/2,y-sy/2,sx,sy);
    }
    // Resolve tiny gaps into the exact crisp artwork only at the very end;
    // in reverse, the artwork visibly breaks into its underlying tiles.
    if(t>.87){ctx.globalAlpha=smooth((t-.87)/.13);ctx.drawImage(texture,card.x,card.y,card.w,card.h);ctx.globalAlpha=1}
  }
  function clearTimer(){clearTimeout(tmr);tmr=0}
  function cancelFrame(){if(frame)cancelAnimationFrame(frame);frame=0;transition=null}
  function setPhase(p){
    phase=p;work.dataset.phase=p;hit.dataset.id=projects[index].id;
    hit.setAttribute('aria-label',(p==='portrait'?'Reveal ':'Open ')+projects[index].title+(p==='portrait'?'':' project details'));
  }
  function setIndex(i){index=wrap(i);desired=index;if(ready)prepare(index);setPhase('portrait')}
  function run(goal,done){
    clearTimer();cancelFrame();
    if(!ready||motion.matches||!visible||document.hidden||Math.abs(goal-progress)<.002){progress=goal;render();done();return}
    const from=progress;
    setPhase(goal===1?'assembling':'dispersing');
    transition={from,goal,started:performance.now(),duration:Math.max(130,1180*Math.abs(goal-from)),done};
    frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;if(!transition)return;
    const run=transition,t=clamp((now-run.started)/run.duration,0,1);
    progress=mix(run.from,run.goal,t);render();
    if(t>=1){transition=null;run.done();return}
    frame=requestAnimationFrame(tick);
  }
  function finishOffscreen(){
    if(!transition)return;
    const fin=transition;cancelFrame();progress=fin.goal;render();fin.done();
  }
  function assembled(){
    progress=1;first=false;setPhase('card');render();arm();
  }
  function assemble(){
    if(!ready||phase==='card')return;
    run(1,assembled);
  }
  function reachedPortrait(){
    progress=0;setIndex(desired);render();
    arm();
  }
  function advance(i){
    clearTimer();desired=wrap(i);
    if(!ready)return;
    if(motion.matches){cancelFrame();setIndex(desired);assembled();return}
    if(desired===index){if(phase==='card')arm();else assemble();return}
    if(progress<=.001){cancelFrame();reachedPortrait();return}
    if(transition&&transition.goal===0)return;
    run(0,reachedPortrait);
  }
  function arm(){
    clearTimer();if(!ready||!visible||document.hidden||dialog.open||transition)return;
    if(phase==='portrait'){
      if(motion.matches){assembled();return}
      const wait=first?1700:500;
      tmr=setTimeout(assemble,wait);
    }else if(phase==='card'&&!hovered&&!focused&&!motion.matches){
      tmr=setTimeout(()=>{if(!dialog.open)advance(index+1)},4200);
    }
  }
  function revealCurrent(){
    clearTimer();desired=index;
    if(phase==='card')return;
    if(!ready)return;
    run(1,assembled);
  }
  function openCurrent(){
    cancelFrame();desired=index;progress=1;setPhase('card');render();clearTimer();
    openProject(projects[index].id);
  }
  hit.addEventListener('click',e=>{
    if(phase==='card'||progress>.55)openCurrent();else revealCurrent();
  });
  hit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;if(phase==='card')clearTimer()}});
  hit.addEventListener('pointerleave',()=>{hovered=false;arm()});
  hit.addEventListener('focus',()=>{focused=hit.matches(':focus-visible');if(focused){clearTimer();if(phase==='portrait'||phase==='dispersing')revealCurrent()}});
  hit.addEventListener('blur',()=>{focused=false;arm()});
  dialog.addEventListener('close',arm);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)finishOffscreen();arm()},{threshold:.15}).observe(work);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finishOffscreen();arm()});
  motion.addEventListener('change',()=>{if(motion.matches&&ready){cancelFrame();setIndex(desired);assembled()}else arm()});

  if(!ctx){
    // Functional fallback on browsers without a 2D canvas.
    hit.classList.add('fallback');hit.replaceChildren(art(projects[0],true),create('p','fallback-title',projects[0].title));
    hit.addEventListener('click',()=>openProject(projects[0].id));return;
  }
  photo.addEventListener('load',resize,{once:true});
  setPhase('portrait');new ResizeObserver(resize).observe(work);resize();
})();
