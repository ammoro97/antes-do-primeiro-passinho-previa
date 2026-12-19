'use strict';
const q=(s,e=document)=>e.querySelector(s),all=(s,e=document)=>Array.from(e.querySelectorAll(s))
const titles={"m1":"Capa do manual","m4":"Como o cérebro e o corpo aprendem juntos","m7":"Como saber o que ele está sentindo?","m8":"Quatro perguntas para o dia a dia","m11":"Como ele reconhece que você chegou?","m13":"Ele só se acalma no colo. Estou acostumando mal?","m14":"O colo do pai","m19":"Ele foi até a metade do giro. O que já mudou?","m23":"É esforço ou ele já precisa de ajuda?","m26":"Quando a brincadeira passou do ponto","m31":"Quando uma mão sai do chão","m33":"Por que ele quer que eu pegue outra vez?","m41":"Se sumiu de vista, continua ali?","m43":"Esse “ma-ma” já é uma palavra?","m44":"Ele sorria para todo mundo. Por que se esconde agora?","m45":"Quando eu saio, ele chora. Como me despedir?","m53":"Ele olha para mim antes de tentar. O que procura?","m54":"Eu disse que não podia. Por que ele tenta de novo?","m62":"Ele quer ir longe e pede colo logo depois","m64":"O corpo vai na frente. A palavra vem depois","c1":"Capa do caderno","c17":"Primeiro mês","c24":"Oitavo mês","c26":"Décimo mês","c28":"Décimo segundo mês","c29":"Comparar dois momentos","c30":"Como ele pede ajuda","c31":"Consulta","extra1":"Guia de Compra Inteligente","extra2":"Casa Pequena, Espaço Bem Aproveitado","extra3":"Estação de Chegada","extra4":"Bolsa de Saída Inteligente","m9":"Cheguei ao mundo","m29":"Sentando e usando as mãos","m39":"Engatinhando e me comunicando","m49":"Ficando em pé","m59":"Meus primeiros passos"};
const lists={"m":["m1","m4","m7","m8","m9","m11","m13","m14","m19","m23","m26","m29","m31","m33","m39","m41","m43","m44","m45","m49","m53","m54","m59","m62","m64"],"c":["c1","c17","c24","c26","c28","c29","c30","c31"],"e":["extra1","extra2","extra3","extra4"]};
const reader=q('#reader'),paper=q('.paper'),pic=q('#page-image'),zoomBtn=q('#zoom');
let list=[],page=0,opener,zoomed=false,swiped=false;
function zoom(active,ev){
 const rect=pic.getBoundingClientRect();
 const midX=ev?(ev.clientX-rect.left)/rect.width:.5,midY=ev?(ev.clientY-rect.top)/rect.height:0;
 zoomed=active;paper.classList.toggle('zoomed',active);
 zoomBtn.setAttribute('aria-pressed',active);zoomBtn.setAttribute('aria-label',active?'Reduzir página':'Ampliar página');
 paper.scrollTop=active?midY*pic.offsetHeight-paper.clientHeight/2:0;
 paper.scrollLeft=active?midX*pic.offsetWidth-paper.clientWidth/2:0;
}
function sourceOf(key){return ''+key+'.webp'}
function read(n){
 page=(n+list.length)%list.length;
 const key=list[page],kind=key[0],num=key.match(/\d+/)[0];
 zoom(false);
 const part=kind==='e'?'Bônus '+num:(kind==='c'?'Caderno':'Manual')+' · pág. '+num;
 q('#page-name').textContent=part;
 q('#count').textContent='Amostra '+(page+1)+' de '+list.length;
 pic.alt=titles[key]+' — '+part;pic.src=sourceOf(key);
}
all('[data-read]').forEach(b=>{b.onclick=()=>{
 opener=b; const name=b.dataset.read;
 list=lists[name[0]];reader.showModal();read(list.indexOf(name));q('#close').focus({preventScroll:true})
}});
q('#back').onclick=()=>read(page-1);
q('#next').onclick=()=>read(page+1);
zoomBtn.onclick=()=>zoom(!zoomed);
pic.onclick=e=>{if(!swiped)zoom(!zoomed,e)};
q('#close').onclick=()=>reader.close();
reader.onclose=()=>{zoom(false);if(opener)opener.focus({preventScroll:true})};
reader.onclick=e=>{if(e.target===reader)reader.close()};
reader.addEventListener('keydown',e=>{
 if(!zoomed&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();read(page+(e.key==='ArrowLeft'?-1:1))}
});
function swipe(target,cb,can=()=>true){
 let x=null,y=0;
 target.addEventListener('touchstart',e=>{
  swiped=false;
  if(e.touches.length!==1||!can()){x=null;return}
  x=e.touches[0].clientX;y=e.touches[0].clientY;
 },{passive:true});
 target.addEventListener('touchend',e=>{
  if(x===null||!can())return;
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;x=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy)){
   swiped=true;cb(dx<0?1:-1);setTimeout(()=>swiped=false,350)
  }
 },{passive:true});
}
swipe(paper,dir=>read(page+dir),()=>!zoomed);

;(function benefits(){
const root=q('#olhar');
const buttons=all('.focus6',root),frames=all('.frame',root),sheet=q('.page-link',root);
let selected=0;
function select(i,focus=false) {
 selected=(i+buttons.length)%buttons.length;
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',selected===k));
 frames.forEach((f,k)=>{
 f.classList.toggle('chosen',k===selected);
 f.setAttribute('aria-hidden',k!==selected)
 });
 const n=frames[selected].dataset.sheet;
 sheet.dataset.read='m'+n;
 q('.page-no',sheet).textContent=n;
 sheet.setAttribute('aria-label','Ler a página '+n+' do manual. '+titles['m'+n]);
 if(focus)buttons[selected].focus({preventScroll:true})
}
buttons.forEach((b,i)=>{
 b.onclick=()=>select(i);
 b.addEventListener('keydown',e=>{
 const j={ArrowLeft:i-1,ArrowUp:i-1,ArrowDown:i+1,ArrowRight:i+1,Home:0,End:2}[e.key];
 if(j!==undefined){e.preventDefault();select(j,true)}
 });
});
swipe(q('.photos',root),dir=>select(selected+dir));
select(0);
})();
const campaigns={"vinculo":{"phase":1,"hook":"Ele riu da sua careta. Você repetiu e ele virou o rosto. O que mudou?","sample":"m26","journal":["A hora da brincadeira","Ele virava o rosto e eu fazia outra careta para tentar arrancar um sorriso.","Parei um pouquinho. Ele me procurou com os olhos e sorriu quando fui mais devagar."]},"conhecimento":{"phase":4,"hook":"Ele ouviu seu “não”, olhou para você e fez de novo. Será que entendeu?","sample":"m54","journal":["O limite da gaveta","Eu repetia “não” e ele esticava a mão outra vez.","Mantive a gaveta fechada e ofereci colo. Ele se acalmou e apontou para a bola."]},"progresso":{"phase":1,"hook":"A primeira virada começa antes do dia que fica na foto. Você sabe o que observar?","sample":"m19","journal":["A primeira virada","Quando eu falava, ele me procurava com os olhos.","Chamei do mesmo lugar. Ele virou a cabeça, levantou o ombro e ficou de ladinho."]}};
const chapters=all('.chapter');
const params=new URLSearchParams(location.search);
const angle=params.get('angulo');
const campaign=Object.prototype.hasOwnProperty.call(campaigns,angle)?campaigns[angle]:null;
function chooseSample(name){
 if (!lists.m.includes(name))return;
 all('.product:first-child [data-read]').forEach(b=>b.dataset.read=name);
 q('.product:first-child .sheet').src=sourceOf(name);
}
if(campaign){
 q('.hero-action .hook').textContent=campaign.hook;
 const notes=all('.moment span');
 notes[0].textContent='“'+campaign.journal[1]+'”';
 notes[1].textContent='“'+campaign.journal[2]+'”';
 q('.paper-mark span').textContent=campaign.journal[0]+' · Exemplo';
}
function openWithPhase(){
 const key=location.hash.slice(1)||params.get('fase');
 const idx=chapters.findIndex(c=>c.dataset.stage===key);
 if(idx<0 && !campaign)return;
 const chapter=chapters[idx<0?campaign.phase:idx];
 chapters.forEach(c=>c.classList.toggle('focused',c===chapter));
 chooseSample(idx<0?campaign.sample:chapter.dataset.read);
}
openWithPhase();
window.addEventListener('hashchange',()=>{if(chapters.some(c=>c.dataset.stage===location.hash.slice(1)))openWithPhase()});
function offerPosition(){
 const offer=q('#oferta'),area=q('.offer-text');
 const over=area.getBoundingClientRect().bottom-offer.getBoundingClientRect().top-Math.min(innerHeight,document.documentElement.clientHeight)+14;
 offer.style.scrollMarginTop=-Math.min(area.getBoundingClientRect().top-offer.getBoundingClientRect().top-8,Math.max(0,over))+'px'
}
all('a[href="#oferta"]').forEach(a=>a.addEventListener('click',offerPosition));
window.addEventListener('resize',offerPosition);document.fonts.ready.then(offerPosition);
