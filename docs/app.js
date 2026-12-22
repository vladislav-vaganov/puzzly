'use strict';
const topics={rebus:'Ребусы',logic:'Логика',riddle:'Загадки',trick:'Смекалка',math:'Числа',pattern:'Внимание'};
const keys=Object.keys(topics), levels=['Разминка','Посложнее','Вызов'];
const $=q=>document.querySelector(q);
const icons={
 play:'<path fill="currentColor" stroke="none" d="M5 4q0-3 3-2l14 8q2 2 0 4L8 22q-3 1-3-2Z"/>',
 arrow:'<path d="M4 12h16M13 5l7 7-7 7"/>',
 back:'<path d="M20 12H4M11 5l-7 7 7 7"/>',
 right:'<path d="m9 5 7 7-7 7"/>',
 shuffle:'<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2.5 0 4.2-2.6M14.7 8.6Q16.5 6 18 6h3m-3-3 3 3-3 3"/>',
 star:'<path fill="#ffc638" stroke="#f59e15" stroke-width="1.6" d="M10.6 2.8q1.4-2.5 2.8 0l2.2 4.7 5.2.7q2.6.4 1 2.5L18 14.5l.9 5.2q.4 2.8-2 1.5L12 18.7l-4.9 2.5q-2.4 1.3-2-1.5l.9-5.2-3.8-3.8q-1.6-2.1 1-2.5l5.2-.7Z"/><path d="M6 10l3-.5 2-4" stroke="#fff9bb" stroke-width="1.4"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q3 4 0 8m3-11q5 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m17 10 5 5m0-5-5 5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 list:'<path d="M4 6h.1M4 12h.1M4 18h.1M9 6h12M9 12h12M9 18h12"/>',
 bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9Zm1 4h4"/><path d="M9 8q0-2 2-2"/>',
 book:'<path d="M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>'
};
const icon=(name,size=22)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" aria-hidden="true">${icons[name]}</svg>`;
const main=$('main'),modal=$('dialog');
const byCat=c=>tasks.filter(t=>t.cat===c);
const get=id=>tasks.find(t=>t.id===id);
const storageKey='lisyonok:v1';
let state={},persistent=true;
try{state=JSON.parse(localStorage.getItem(storageKey))||{}}catch{persistent=false}
let done=new Set(tasks.filter(t=>state.done?.includes?.(t.id)).map(t=>t.id));
let sound=state.sound!==false, audio, lesson, pool, mode, last=state.last, filter='all',onlyNew=false;
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify({done:[...done],sound,last}))}catch{persistent=false}
}
function tone(notes){
 if(!sound)return;
 try{
  audio??=new AudioContext();audio.resume();
  notes.forEach((f,i)=>{
   let o=audio.createOscillator(),g=audio.createGain(),start=audio.currentTime+i*.095;
   o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(.001,start);g.gain.linearRampToValueAtTime(.08,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+.25);
   o.connect(g);g.connect(audio.destination);o.start(start);o.stop(start+.26)
  })
 }catch{}
}
function header(){
 $('#points').innerHTML=icon('star',27)+`<span>${done.size} <b>/ 100</b></span>`;
 $('#points').setAttribute('aria-label',`Мои звёзды, ${done.size} из 100`);
 $('#sound').innerHTML=icon(sound?'sound':'mute');
 $('#sound').title=sound?'Выключить звук':'Включить звук';
 $('#sound').setAttribute('aria-label',$('#sound').title)
}
const count=c=>byCat(c).filter(t=>done.has(t.id)).length;
function meter(c){
 const total=byCat(c).length,n=count(c);
 return `<span class="meter"><span><i style="width:${n/total*100}%"></i></span>${n} из ${total}</span>`
}
const animal=c=>`<img src="art/${meadow?'meadow/':''}${c}.webp" alt="">`;
function home(){
 main.innerHTML=`<section class="hero">
 <h1>${meadow?'Поляна друзей':'Лес головоломок'}</h1>
 <p>${meadow?'100 головоломок для детей 7–9 лет':'100 заданий для детей 7–9 лет'}</p>
 <div class="actions"><button data-act="start" class="primary">${icon('play')}${done.size===100?'Играть ещё':last||done.size?'Продолжить':'Начать игру'}</button>
 <button class="secondary" data-act="random" aria-label="Случайная задача" title="Случайная задача">${icon('shuffle')}Случайная</button></div></section>
 <div class="heading"><h2>Выбери тему</h2><a href="#all">Все задания ${icon('arrow',20)}</a></div>
 <div class="topics">${keys.map(c=>`<a href="#play/${c}/${first(c)}" class="topic ${c}">
 ${animal(c)}<div><h3>${topics[c]}</h3>${meter(c)}</div><span class="jump">${icon('right',19)}</span></a>`).join('')}</div>`
}
function sequence(c){
 if(topics[c])return byCat(c);
 return tasks
}
const first=c=>(sequence(c).find(t=>!done.has(t.id))||sequence(c)[0]).id;
function go(hash){
 if(location.hash==='#'+hash)render();
 else location.hash=hash
}
function openGame(c,id){go('play/'+c+'/'+id)}
function pickRandom(){
 let list=tasks.filter(t=>t!==lesson&&!done.has(t.id));
 if(!list.length)list=tasks.filter(t=>t!==lesson);
 openGame('random',list[Math.floor(Math.random()*list.length)].id)
}
function start(){
 let resume=get(last?.id);
 if(resume&&!done.has(resume.id))openGame(last.mode,resume.id);
 else if(resume&&topics[last.mode]&&byCat(last.mode).some(t=>!done.has(t.id)))openGame(last.mode,first(last.mode));
 else openGame('mix',first('mix'))
}
function filters(){
 return `<div class="filters">${['all',...keys].map(c=>`<button data-cat="${c}" class="${c}" aria-pressed="${filter===c}">${topics[c]||'Все'}</button>`).join('')}</div>`
}
function catalogue(sources){
 const subset=sequence(filter).filter(t=>sources||!onlyNew||!done.has(t.id));
 main.innerHTML=`<a class="back" href="#home">${icon('back',19)} На главную</a>
 <h1 class="pageTitle">${sources?'Источники заданий':'Все задания'}</h1>
 ${sources?'<p class="intro">В подборке 100 адаптаций. Для одних задач я изменила сюжет и числа, для других придумала новый пример по описанному в пособии приёму. У каждой задачи указаны источник и способ решения, который она тренирует.</p>':''}
 ${filters()}${sources?'':`<label class="only"><input type="checkbox" ${onlyNew?'checked':''}> Только нерешённые</label>`}
 <div class="entries ${sources?'sources':''}">${subset.map(t=>sources?
 `<article class="entry"><h3><a href="#play/${t.cat}/${t.id}">${t.title}</a></h3><p>${t.basis}</p> <a class="external" target="_blank" rel="noopener noreferrer" href="${t.url}">${t.source} ↗</a></article>`:
 `<a class="entry ${t.cat}" href="#play/${filter==='all'?'mix':filter}/${t.id}">${animal(t.cat)}<div><h3>${t.title}</h3><span>${topics[t.cat]} · ${levels[t.level-1]}</span></div>${done.has(t.id)?icon('star',26):icon('right',17)}</a>`
 ).join('')||'<p>Здесь уже всё решено! Сними галочку, чтобы сыграть ещё раз.</p>'}</div>`;
 if(!sources)$('.only input').onchange=e=>{onlyNew=e.target.checked;catalogue(false);$('.only input').focus()}
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const source=t=>`<details><summary>Источник для взрослых</summary>${t.basis}<br><a class="external" target="_blank" rel="noopener noreferrer" href="${t.url}">${t.source} ↗</a></details>`;
function game(c,t){
 mode=c;pool=sequence(c);lesson=t;last={id:t.id,mode};save();
 const i=pool.indexOf(t);
 main.innerHTML=`<section class="game ${t.cat}">
 <div class="gamebar"><a href="#home" class="back">${icon('back',20)} К темам</a>
 <button class="back" data-act="catalog">${icon('list',20)} Все задания</button></div>
 <div class="playcard">
 <div class="gameinfo">${animal(t.cat)}<strong>${topics[t.cat]}</strong><span>${levels[t.level-1]}</span><b>${c==='random'?'Вразброс':(i+1)+' из '+pool.length}</b></div>
 <div class="inside">
 <h1>${t.title}</h1>
 <p class="question">${t.q}</p>
 ${t.visual?`<div class="visual"><span>${t.visual}</span></div>`:''}
 <div class="answers">${shuffle([0,1,2,3]).map((v,n)=>`<button data-answer="${v}"><i>${'АБВГ'[n]}</i><span>${t.answers[v]}</span></button>`).join('')}</div>
 <div id="status" role="status"></div>
 <div id="hint" hidden>${meadow?`<strong>${friends[t.cat][0]} подсказывает</strong>`:''}${t.hint}</div>
 <div class="gameactions"><button data-act="hint" aria-expanded="false" aria-controls="hint">${icon('bulb')}Подсказка</button>
 <button data-act="skip">Пропустить ${icon('arrow',18)}</button></div>
 </div></div>${source(t)}</section>`
 if(t.answers.some(v=>v.length>11))$(".answers").classList.add("long");
 const visual=$('.visual span');
 if(visual&&t.visual.includes('\n')){
  visual.innerHTML=t.visual.split('\n').map(line=>line.trim().split(/\s+/).map(item=>'<i>'+item+'</i>').join('')).join('<br>')
 }
 fit()
}
function fit(){
 let el=$('.visual span');
 if(!el)return;
 el.style.fontSize='';
 const w=el.parentElement.clientWidth-18;
 if(el.offsetWidth>w)el.style.fontSize=Math.floor(parseFloat(getComputedStyle(el).fontSize)*w/el.offsetWidth)+'px'
}
window.addEventListener('resize',fit);
document.fonts.ready.then(fit);
function answer(btn){
 if(btn.disabled)return;
 const ok=btn.dataset.answer==='0',s=$('#status');
 btn.classList.add(ok?'good':'oops');btn.disabled=true;
 btn.querySelector('i').innerHTML=icon(ok?'check':'close',20);
 if(!ok){
  tone([330,294]);s.className='try';s.textContent='Попробуй ещё раз! Можно взять подсказку.';
  if(!$('.answers button:not(:disabled)[data-answer]:not([data-answer="0"])')&&$('#hint').hidden)hint();
 }else{
  const fresh=!done.has(lesson.id);done.add(lesson.id);save();header();
  document.querySelectorAll('.answers button').forEach(el=>el.disabled=true);
  tone([523,659,784,1047]);s.className='success';
  s.innerHTML=`<strong>${icon('star',25)} ${fresh&&done.size===100?'Все 100 звёзд собраны!':fresh?'Верно! +1 звезда':'Всё верно!'}</strong>${lesson.why}`;
  if(meadow){
   const [name,cheer]=friends[lesson.cat];
   s.insertAdjacentHTML('beforeend',`<div class="cheer">${animal(lesson.cat)}<span><b>${name}</b> · ${cheer}</span></div>`)
  }
  $('#hint').hidden=true;
  const finish=pool.every(t=>done.has(t.id));
  $('.gameactions').innerHTML=`<button data-act="home">К темам</button><button data-act="next" class="primary">${finish?'Итоги':'Дальше'} ${icon('arrow')}</button>`;
  $('[data-act=next]').focus({preventScroll:true})
 }
 $('.gameactions').scrollIntoView({block:'nearest',behavior:'instant'})
}
function hint(){
 const b=$('[data-act=hint]'),h=$('#hint');h.hidden=!h.hidden;
 b.setAttribute('aria-expanded',!h.hidden);b.innerHTML=icon('bulb')+(h.hidden?'Подсказка':'Скрыть');
 $('.gameactions').scrollIntoView({block:'nearest'})
}
function next(skip){
 if(!skip&&pool.every(t=>done.has(t.id)))return popup('finish');
 if(mode==='random')return pickRandom();
 const i=pool.indexOf(lesson),rest=pool.slice(i+1).concat(pool.slice(0,i));
 const t=rest.find(t=>!done.has(t.id))||rest[0];
 openGame(mode,t.id)
}
function popup(kind){
 const remember=persistent?'Звёзды сохраняются в этом браузере.':'Браузер блокирует сохранение. Звёзды останутся до закрытия страницы.';
 const pages={
 help:['Как играть?',`<p>Выбери тему или нажми «Начать игру», чтобы чередовать задания.</p><p>Нажми на один из четырёх ответов. Можно пробовать сколько угодно раз, заглядывать в подсказки и пропускать задачи.</p><p>За каждую решённую головоломку ты получишь одну звезду. ${remember}</p>`],
 progress:['Мои звёзды',`<div class="bigstar">${icon('star',40)} ${done.size} из 100</div>${keys.map(c=>`<a href="#play/${c}/${first(c)}" class="score ${c}">${topics[c]}${meter(c)}</a>`).join('')}<small>${remember}</small>`],
 finish:['Отличная работа!',`<p>${done.size===100?'Все 100 головоломок решены. Можешь повторить любимые!':'Все задания по этой теме решены! Выбери новую тему на главной странице.'}</p><div class="bigstar">${icon('star',40)} ${done.size} из 100</div>`],
 info:['Для взрослых',`<p>Можно решать задачи вместе с ребёнком. Предложите ему сначала объяснить ход мысли и только потом выбрать ответ.</p><p>«Разминка» знакомит с приёмом, «Посложнее» требует нескольких шагов, а «Вызов» можно разобрать вместе. Уровни условные.</p><p>Мы отбирали задачи по ясности условия, разнообразию способов решения и возможности объяснить ответ ребёнку. В карточках есть ссылки на пособия и примеры.</p><p>Имя и регистрация не нужны. ${remember}</p><a class="external" href="#sources">Открыть источники</a>`]
 };
 const [name,body]=pages[kind];
 modal.innerHTML=`<button data-act="close" class="close" aria-label="Закрыть">${icon('close')}</button><h2 id="modal-heading">${name}</h2>${body}<button class="primary" data-act="${kind==='finish'?'home':'close'}">${kind==='finish'?'К темам':'Понятно'}</button>`;
 modal.showModal();modal.scrollTop=0
}
function render(){
 modal.close();lesson=null;header();
 let [view,c,id]=location.hash.slice(1).split('/');
 const t=get(id);
 if(view==='play'&&t&&[...keys,'mix','random'].includes(c)&&sequence(c).includes(t))game(c,t);
 else if(view==='all'||view==='sources'){
  if(view==='sources')filter='all';
  catalogue(view==='sources')
 }else home();
 main.focus({preventScroll:true});window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 let btn=e.target.closest('button,a');
 if(!btn||btn.disabled)return;
 if(btn.matches('a')){modal.close();if(btn.hash===location.hash&&btn.origin===location.origin)render();return}
 if(btn.dataset.cat){
  filter=btn.dataset.cat;catalogue(location.hash==='#sources');$('button[data-cat="'+filter+'"]').focus({preventScroll:true});return
 }
 if(btn.hasAttribute('data-answer'))return answer(btn);
 switch(btn.dataset.act){
 case 'close':modal.close();break;
 case 'home':go('home');break;
 case 'start':start();break;
 case 'random':pickRandom();break;
 case 'catalog':filter='all';onlyNew=false;go('all');break;
 case 'progress':case 'help':case 'info':popup(btn.dataset.act);break;
 case 'sound':sound=!sound;save();header();tone([659,784]);break;
 case 'next':next(false);break;
 case 'skip':next(true);break;
 case 'hint':hint();break
 }
});
window.addEventListener('hashchange',render);
window.addEventListener('storage',e=>{
 if(e.key!==storageKey||!e.newValue)return;
 const s=JSON.parse(e.newValue);done=new Set([...done,...s.done]);header();
 if(!location.hash||location.hash==='#home')home()
});
render()
