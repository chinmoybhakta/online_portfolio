'use strict';
document.documentElement.classList.add('js');
const projects=[
{id:'valhalla',title:'Operation: Valhalla Journey',category:'game',repo:'chinmoybhakta/Valhalla',desc:'A browser-based space adventure centered on an astronaut’s deep-space mission.',detail:'An interactive game with a landing menu, mission progression and a sci-fi narrative. The repository includes the game’s HTML, CSS and JavaScript.',tags:['HTML','CSS','JavaScript','Game design'],art:'valhalla',label:'VALHALLA',sub:'DEEP SPACE PROGRAM'},
{id:'dholai',title:'Dholai — Rooftop Rumble',category:'game',repo:'chinmoybhakta/Dholai',desc:'A stylized rooftop fighting game with configurable fighters, audio effects and combat mechanics.',detail:'A browser fighting game with a roster of fictionalized characters, customizable combat parameters, audio dialogue, special moves, and a Worker-backed room system.',tags:['JavaScript','Cloudflare Worker','Game development'],art:'dholai',label:'DHOLAI',sub:'ROOFTOP RUMBLE'},
{id:'waste',title:'Trash to Taka',category:'game',repo:'chinmoybhakta/smart_waste_management_game',desc:'A five-stage waste management strategy game focused on a cleaner Bangladesh.',detail:'Players manage smart bins, motivate citizens and negotiate recycling contracts. Implemented with HTML, CSS and vanilla JavaScript, with local save progression.',tags:['JavaScript','HTML','CSS','Simulation'],art:'waste',label:'TRASH TO TAKA',sub:'SMART CLEAN BANGLADESH'},
{id:'navbar',title:'Fancy Custom NavBar',category:'package',repo:'chinmoybhakta/fancy_custom_navbar_package',desc:'A published Pub.dev package for animated, customizable Flutter bottom navigation, with SVG and IconData support.',detail:'A reusable Flutter package supporting concave and convex shapes, configurable colors and interactive animations for Flutter Web, Android and iOS. The documentation notes a maximum of five items and limitations on large screens.',tags:['Flutter','Dart','Package','UI component'],art:'image navy',img:'navbar.png',label:'FANCY NAVBAR',sub:'FLUTTER PACKAGE',assetCaption:'Repository example screenshot'},
{id:'ecommerce',title:'1688 Global E-commerce',category:'web',repo:'chinmoybhakta/1688_global_e-commerce',desc:'A Flutter web project for an e-commerce website.',detail:'A Flutter-based e-commerce web application project. View its source repository for implementation details.',tags:['Flutter Web','Dart','E-commerce'],art:'ecommerce',label:'1688 GLOBAL',sub:'E-COMMERCE'},
{id:'agro',title:'Innovative Agro',category:'web',repo:'chinmoybhakta/innovative_agro',desc:'A commercial web application project built using Flutter.',detail:'An agriculture-oriented commercial Flutter web application. The repository documents the project as a commercial web app.',tags:['Flutter Web','Dart','Business app'],art:'agro',label:'INNOVATIVE AGRO',sub:'COMMERCIAL WEB APP'},
{id:'essay',title:'Essay Competition NSS',category:'web',repo:'chinmoybhakta/Essay_Competition_NSS',desc:'A Flutter web project for an essay competition.',detail:'A competition-focused Flutter project. The available README does not provide further product details, so the listing links directly to the implementation.',tags:['Flutter Web','Dart','Education'],art:'essay',label:'ESSAY COMPETITION',sub:'NSS'},
{id:'bible',title:'Personal E-Book Reader',category:'app',repo:'backbencherstudio/dr_oplawrence_bible',desc:'A personal Bible and e-book reader Flutter application.',detail:'A Flutter Bible reading project in the Backbencher Studio repository. The supplied onboarding image is shown here as a genuine project asset.',tags:['Flutter','Dart','Reading app'],art:'image bible',img:'bible.png',label:'E-BOOK READER',sub:'MOBILE APP',assetCaption:'Repository onboarding image'},
{id:'rail',title:'Varamis Rail Calculator',category:'app',repo:'backbencherstudio/philread74',desc:'A personal calculator application for UK rail use.',detail:'A Flutter application for personal rail-related calculations. The Varamis logo supplied from the repository is used for identification; the project is associated with Backbencher Studio.',tags:['Flutter','Dart','Utility app'],art:'image rail',img:'rail.png',label:'RAIL CALCULATOR',sub:'UK RAIL',assetCaption:'Repository logo'},
{id:'football',title:'Nolodoros Football',category:'app',repo:'chinmoybhakta/nolodoros_football_match_management',desc:'A Flutter project for football match management.',detail:'A football-focused match management mobile app project. The project logo comes directly from the supplied source repository.',tags:['Flutter','Dart','Sports'],art:'image lime',img:'football.png',label:'NOLODOROS',sub:'FOOTBALL MANAGEMENT',assetCaption:'Repository logo'},
{id:'bank',title:'Banking UI Study',category:'app',repo:'chinmoybhakta/nationwide_banking_app_replica',desc:'A Flutter banking interface study, not an official banking product.',detail:'A portfolio repository for a banking application UI replica study. This listing identifies the original repository without reproducing its interface, and does not imply affiliation with a bank or a functioning banking service.',tags:['Flutter','Dart','UI practice'],art:'image bank',img:'bank.png',label:'BANKING UI STUDY',sub:'PRACTICE PROJECT',assetCaption:'Repository logo'},
{id:'hope',title:'Last Hope',category:'app',repo:'chinmoybhakta/last_hope',desc:'A mobile application project built with Flutter and Dart.',detail:'A Flutter app repository. The available README and package metadata do not specify its complete functionality, so the project is presented without unverified feature claims.',tags:['Flutter','Dart','Mobile app'],art:'hope',label:'LAST HOPE',sub:'APPLICATION PROJECT'},
{id:'med',title:'Last Hope Med',category:'app',repo:'chinmoybhakta/last_hope_med',desc:'A privacy-focused, offline-oriented Bangla and English medical AI research prototype.',detail:'A Flutter and Python project exploring local language-model inference with a fine-tuned Qwen model, bilingual interaction and on-device storage. Its medical capability, safety and performance have not been independently validated; this is a technical showcase, not medical advice.',tags:['Flutter','Python','Local AI','NLP'],art:'image blush',img:'med.png',label:'LAST HOPE MED',sub:'LOCAL AI PROTOTYPE',assetCaption:'Repository logo'}
];
const category={game:'Game development',app:'Mobile application',web:'Flutter web',package:'Flutter package'};
const byId=Object.fromEntries(projects.map(p=>[p.id,p]));
const dialog=document.querySelector('#project-dialog');
const create=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
let opener=null;
function art(p,small=false){const a=create('div','project-art '+p.art);a.setAttribute('aria-label',p.assetCaption||'Illustrative project cover');const top=create('div','cover-top',category[p.category]);a.append(top);
if(p.img){const i=create('img','cover-img');i.src=small?'assets/thumbs/'+p.img.replace(/\.png$/i,'.webp'):'assets/'+p.img;i.alt=p.assetCaption||p.title;i.loading='lazy';i.decoding='async';a.append(i)}else{const decor=create('div','cover-decor');decor.innerHTML=p.art==='valhalla'?'<i class="orb"></i><i class="stars"></i>':p.art==='waste'?'<i class="bin"></i><i class="bin"></i><i class="bin"></i>':p.art==='dholai'?'<i class="combat-line"></i><i class="combat-line"></i>':p.art==='ecommerce'?'<i class="product-shape"></i><i class="product-shape"></i><i class="product-shape"></i>':p.art==='agro'?'<i class="leaf"></i><i class="leaf"></i>':p.art==='essay'?'<i class="paper"></i>':'<i class="hope-ring"></i><i class="hope-ring"></i>';a.append(decor)}
const title=create('div','cover-title');title.append(create('strong','',p.label),create('span','',p.sub));a.append(title);return a}
function openProject(id,changeHash=true){const p=byId[id];if(!p)return;opener=document.activeElement;document.querySelector('#dialog-title').textContent=p.title;document.querySelector('#dialog-category').textContent=category[p.category];document.querySelector('#dialog-description').textContent=p.detail;document.querySelector('#dialog-link').href='https://github.com/'+p.repo;document.querySelector('#dialog-pub').hidden=p.id!=='navbar';document.querySelector('#dialog-art').replaceChildren(art(p));const tags=document.querySelector('#dialog-tags');tags.replaceChildren(...p.tags.map(t=>create('span','',t)));document.querySelector('#dialog-note').textContent=p.assetCaption||'Illustrative cover; see the source repository for the actual project.';document.querySelector('#share-status').textContent='';dialog.dataset.id=id;if(!dialog.open)dialog.showModal();if(changeHash)history.replaceState(null,'','#project-'+id)}
// Every listing comes from the same project catalog used by the pixel morph.
const catalogGroups=[
  {id:'app',label:'Flutter apps'},
  {id:'web',label:'Flutter web'},
  {id:'game',label:'Games'},
  {id:'package',label:'Pub.dev package'}
];
function renderCatalog(){
  const filterBar=document.querySelector('#project-filters'), sections=document.querySelector('#projects-groups');
  if(!filterBar||!sections)return;
  const filters=[{id:'all',label:'All projects'},...catalogGroups];
  const buttons=[], groups=[];
  for(const f of filters){
    const count=f.id==='all'?projects.length:projects.filter(p=>p.category===f.id).length;
    const button=create('button','filter'+(f.id==='all'?' active':''),f.label);
    button.type='button';button.dataset.filter=f.id;button.setAttribute('aria-pressed',String(f.id==='all'));
    button.append(create('span','',String(count)));
    buttons.push(button);filterBar.append(button);
  }
  for(const g of catalogGroups){
    const entries=projects.filter(p=>p.category===g.id);
    const section=create('section','project-group');
    section.dataset.category=g.id;section.setAttribute('aria-labelledby','group-'+g.id);
    const head=create('div','project-group-heading');
    const heading=create('h3','',g.label);heading.id='group-'+g.id;
    head.append(heading,create('span','group-count',entries.length+' '+(entries.length===1?'project':'projects')));
    const grid=create('div','project-grid');
    for(const p of entries){
      const card=create('article','project-card');card.dataset.projectId=p.id;
      const preview=create('button','card-preview');preview.type='button';preview.setAttribute('aria-label','View details for '+p.title);
      preview.append(art(p,true));preview.addEventListener('click',()=>openProject(p.id));
      const body=create('div','project-body');
      body.append(create('h4','',p.title),create('p','project-desc',p.desc));
      const chips=create('div','chips');p.tags.slice(0,3).forEach(t=>chips.append(create('span','',t)));body.append(chips);
      const links=create('div','card-links');
      const details=create('button','details-button','View details');details.type='button';details.setAttribute('aria-label','View details for '+p.title);details.addEventListener('click',()=>openProject(p.id));
      const repo=create('a','repo-link','GitHub');repo.href='https://github.com/'+p.repo;repo.target='_blank';repo.rel='noopener noreferrer';repo.setAttribute('aria-label',p.title+' on GitHub');
      links.append(details,repo);
      if(p.id==='navbar'){const pub=create('a','repo-link','Pub.dev');pub.href='https://pub.dev/packages/fancy_custom_navbar';pub.target='_blank';pub.rel='noopener noreferrer';links.append(pub)}
      body.append(links);card.append(preview,body);grid.append(card);
    }
    section.append(head,grid);groups.push(section);sections.append(section);
  }
  buttons.forEach(b=>b.addEventListener('click',()=>{
    const choice=b.dataset.filter;
    for(const btn of buttons){const selected=btn===b;btn.classList.toggle('active',selected);btn.setAttribute('aria-pressed',String(selected))}
    for(const section of groups)section.hidden=choice!=='all'&&section.dataset.category!==choice;
  }));
}
renderCatalog();
document.querySelectorAll('[data-project]').forEach(b=>b.addEventListener('click',()=>openProject(b.dataset.project)));
document.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{if(location.hash.startsWith('#project-'))history.replaceState(null,'',opener?.closest('#work')?'#work':'#projects');opener?.focus({preventScroll:true})});
document.querySelector('#share-project').addEventListener('click',async()=>{const link=location.origin+location.pathname+'#project-'+dialog.dataset.id;try{await navigator.clipboard.writeText(link);document.querySelector('#share-status').textContent='Project link copied.'}catch{document.querySelector('#share-status').textContent=link}});
function hashCheck(){if(location.hash.startsWith('#project-'))openProject(location.hash.slice(9),false)}window.addEventListener('hashchange',hashCheck);
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(e=>observer.observe(e));
const menu=document.querySelector('#menu-toggle'),nav=document.querySelector('#navlinks');function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}menu.addEventListener('click',()=>{let on=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(on))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
let scheduled=false;function scrollUpdate(){const max=document.documentElement.scrollHeight-innerHeight;document.querySelector('#readline').style.width=(max?Math.min(100,scrollY/max*100):0)+'%';scheduled=false}window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(scrollUpdate)}},{passive:true});scrollUpdate();
hashCheck();
