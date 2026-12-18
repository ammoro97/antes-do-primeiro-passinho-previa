'use strict';
// A prévia não efetua compras. Para ativar a venda, informe aqui o endereço HTTPS do checkout.
const checkoutUrl = '';
const el = (q, root = document) => root.querySelector(q);
const all = (q, root = document) => Array.from(root.querySelectorAll(q));
const offer = el('#oferta');
// Preserve o resumo e o botão na mesma tela, inclusive em celulares baixos.
function placeOffer() {
  const end=el('.assurance').getBoundingClientRect().bottom - offer.getBoundingClientRect().top;
  const space=Math.min(window.innerHeight,document.documentElement.clientHeight);
  const priceTop=el('.price').getBoundingClientRect().top-offer.getBoundingClientRect().top;
  const advance=Math.max(0,Math.min(priceTop-12,end+44-space));
  offer.style.scrollMarginTop=-advance+'px';
}
new ResizeObserver(placeOffer).observe(offer);
window.addEventListener('resize',placeOffer);
document.fonts.ready.then(placeOffer);
all('a[href="#oferta"]').forEach(a=>a.addEventListener('click',placeOffer));

// As conquistas podem ser exploradas em qualquer ordem.
const choices = el('.choices'), tabs=all('[role=tab]', choices), phases=all('.phase');
const explore=el('#explore'), examples=all('.experiment',explore);
const samples=all('.leaf-assets img');
const sheets=all('.sheets img');
const notes=[
  el('#peek-example').textContent,
  'Sentado no seu colo, ele tem as mãos livres. O que passa a ficar ao alcance dele no sofá?',
  'De pé, você vê o sofá. Do chão, ele vê a peça que rolou para baixo. Compare a sala de três alturas.',
  'O sofá virou apoio para ficar de pé. Repare onde ele põe as mãos quando ensaia um passo de lado.',
  'O corredor parece livre. E quando a porta se abre? Compare a mesma passagem em dois momentos do dia.'
];
function updateSample(i){
  [4,0,1].forEach((offset,k)=>{
    const source=samples[(i+offset)%5];
    const img=sheets[k];
    if(img.src!==source.src)img.src=source.src;
    img.height=Number(source.getAttribute('height'));
  });
  el('#peek-example').textContent=notes[i];
  el('.fan').setAttribute('aria-label','Folhear 7 páginas, começando por '+tabs[i].textContent.trim());
}
let selected = 0;
function choose(index,focus=false,writeURL=true){
  selected=(index+tabs.length)%tabs.length;
  tabs.forEach((tab,i)=>{
    tab.setAttribute('aria-selected',String(selected===i));
    tab.tabIndex=selected===i?0:-1;
    phases[i].hidden=i!==selected;
  });
  updateSample(selected);
  if(focus)tabs[selected].focus({preventScroll:true});
  if(writeURL)history.replaceState(history.state,'','#fase='+names[selected]);
}
const names=['rolar','sentar','engatinhar','levantar','andar'];
function restorePhase(){
  const n=location.hash.startsWith('#fase=')?names.indexOf(location.hash.slice(6)):-1;
  if(n>=0)choose(n,false,false);
}
restorePhase();
if(location.hash.startsWith('#fase=')) el('#descubra').scrollIntoView();
window.addEventListener('hashchange', restorePhase);

tabs.forEach((tab,i)=>{
  tab.onclick=()=>choose(i);
  tab.onkeydown=event=>{
    const key=event.key;
    const indices={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1};
    if(!Object.hasOwn(indices,key))return;
    event.preventDefault();choose(indices[key],true);
  };
});
phases.forEach((panel,i)=>{
  const scene=el('.scene',panel);
  let start=null;
  scene.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  scene.addEventListener('touchcancel',()=>{start=null},{passive:true});
  scene.addEventListener('touchend',e=>{
    if (!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>50 && Math.abs(dx)>2*Math.abs(dy)){
      if(e.cancelable)e.preventDefault();
      choose(i+(dx<0?1:-1));
    }
  },{passive:false});
  scene.onclick=()=>{
    examples.forEach((ex,n)=>{ex.hidden=n!==i});
    el('#explore-label').textContent=tabs[i].textContent.trim()+'  ·  0'+(i+1)+' / 05';
    el('#explore-title').textContent=examples[i].dataset.title;
    el('.reference',explore).textContent=['Guia · pág. 203','Guia · págs. 62 e 63','Guia · pág. 94','Guia · pág. 149','Guia · pág. 155'][i];
    showStep(examples[i],0);
    openDialog(explore);
    explore.scrollTop=0;
  };
});
function showStep(ex,index){
  all('.states button',ex).forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===index)));
  all('.results p',ex).forEach((p,n)=>{p.hidden=n!==index});
  all('.object-view img, .close-frame',ex).forEach((frame,n)=>{frame.hidden=n!==index});
  ex.style.setProperty('--moment',index);
}
examples.forEach(ex=>{
  all('.states button',ex).forEach((btn,n)=>{btn.onclick=()=>showStep(ex,n)});
});

const pages=[
 'Antes da primeira virada','Quando as mãos ficam livres',
 'A sala vista de outra altura','Quando o móvel vira apoio','Dar o passo, parar e virar','Seis detalhes da sua casa',
 'Uma conquista, dois registros','Cinco habilidades, cinco novas formas de explorar a casa',
 'Diário do meu bebê','Lista de decisões de compra','Meu ambiente compartilhado',
 'Meu mapa de chegada','Bolsa por atividade','Três experiências para explorar posturas',
 'Sinais das próximas conquistas · Sentar'
];
const viewer=el('#viewer'), view=el('.paper-window'), pageImage=el('.page-image'), zoom=el('.enlarge');
let current=0,first=0,last=0;
let readerOrder=[];
function magnify(on, point) {
  const bounds=view.getBoundingClientRect(), x=point ? point.clientX-bounds.x : bounds.width/2, y=point ? point.clientY-bounds.y : bounds.height/2;
  const sheet=pageImage.getBoundingClientRect();
  const relX=(x+bounds.left-sheet.left)/Math.max(sheet.width,1);
  const relY=(y+bounds.top-sheet.top)/Math.max(sheet.height,1);
  view.classList.toggle('zoom',on);
  pageImage.setAttribute('aria-pressed',String(on));
  zoom.setAttribute('aria-pressed', String(on));
  zoom.setAttribute('aria-label', on?'Reduzir leitura':'Ampliar leitura');
  view.scrollTo(relX*pageImage.clientWidth-x,relY*pageImage.clientHeight-y);
}
function displayPage(position){
  if(position < first || position > last) return;
  current=position;
  const i=readerOrder[position] ?? position;
  el('#page-label').textContent=pages[i];
  pageImage.alt=pages[i]+' — página de amostra';
  const aspect=[1.547,1.556,1.528,1.667,1.658,1.536,1.555];
  pageImage.width=1350;
  pageImage.height=Math.round(1350*(aspect[i]||1.414));
  pageImage.src='./'+(i<7?'folha-'+[1,2,3,4,5,0,6][i]:'ficha-'+(i-7))+'.webp';
  viewer.classList.toggle('single',first===last);
  el('#number').textContent=first===last?(i===14?'Caderno · página 21':'Guia · página 126'):(position-first+1)+' de '+(last-first+1);
  const focused=document.activeElement;
  if ((position===first && focused===el('.back',viewer))||(position===last && focused===el('.next',viewer))) {
    view.focus({preventScroll:true});
  }
  el('.back',viewer).disabled=position===first;
  el('.next',viewer).disabled=position===last;
  magnify(false);
  view.scrollTo(0,0);
}
all('[data-folio]').forEach(btn=>btn.onclick=()=>{
  const i=+btn.dataset.folio;
  [first,last]=i<7?[0,6]:i<9?[7,8]:i>=13?[i,i]:[9,12];
  
  // A página da fase escolhida vem primeiro. Todas as demais continuam disponíveis.
  readerOrder=i===0 ? [0,1,2,3,4].map(n=>(n+selected)%5).concat([5,6]) : [];
  openDialog(viewer);
  displayPage(i);
});
el('.back',viewer).onclick=()=>displayPage(current-1);
el('.next',viewer).onclick=()=>displayPage(current+1);
document.addEventListener('keydown',ev=>{
  if(!viewer.open || ev.altKey || ev.metaKey || ev.ctrlKey)return;
  if(view.classList.contains('zoom')) return;
  if(ev.key==='ArrowLeft' || ev.key==='ArrowRight'){
    ev.preventDefault();displayPage(current+(ev.key==='ArrowLeft'?-1:1));
  }
});
zoom.onclick=()=>magnify(!view.classList.contains('zoom'));
pageImage.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();zoom.click()}};
pageImage.onclick=ev=>magnify(!view.classList.contains('zoom'),ev);
let startPoint;
view.addEventListener('touchstart',ev=>{startPoint=ev.touches.length===1?ev.touches[0]:null},{passive:true});
view.addEventListener('touchcancel',()=>{startPoint=null},{passive:true});
view.addEventListener('touchend',ev=>{
 if(!startPoint || view.classList.contains('zoom')) return;
 const dx=ev.changedTouches[0].clientX-startPoint.clientX,dy=ev.changedTouches[0].clientY-startPoint.clientY;
 if(Math.abs(dx)>64 && Math.abs(dx)>2*Math.abs(dy))displayPage(current+(dx<0?1:-1));
 startPoint=null;
},{passive:true});
// O botão Voltar do celular fecha a amostra e mantém a posição da leitura.
let anchorY=0,trigger;
function openDialog(box){
  anchorY=scrollY;
  trigger=document.activeElement;
  history.pushState({preview:box.id},'',location.href);
  box.showModal();
}
window.addEventListener('popstate',()=>{
  const open=el('dialog[open]');
  if(open && history.state?.preview!==open.id)open.close();
  if(!history.state?.preview && trigger){
    const returnFocus=trigger, y=anchorY;
    trigger=null;
    requestAnimationFrame(()=>{
      if (el('dialog[open]'))return;
      if (Math.abs(scrollY-y)>1) window.scrollTo(0,y);
      if(returnFocus instanceof HTMLElement && returnFocus.isConnected)returnFocus.focus({preventScroll:true});
    });
  }
  const id=history.state?.preview;
  if(id && !open && document.getElementById(id)?.showModal){
    anchorY=scrollY;trigger=document.activeElement;
    document.getElementById(id).showModal();
  }
});
all('dialog').forEach(dialog=>{
  dialog.addEventListener('close',()=>{
    if(!dialog.open && history.state?.preview===dialog.id)history.back();
  });

  all('.close',dialog).forEach(btn=>btn.onclick=()=>dialog.close());
  dialog.onclick=ev=>{
    const box=dialog.getBoundingClientRect();
    if (ev.target===dialog && (ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)) dialog.close();
  };
});
el('#comprar').onclick=()=>{
 if(checkoutUrl.startsWith('https://')) window.location.assign(checkoutUrl);
 else openDialog(el('#order'));
};
