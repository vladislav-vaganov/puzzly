'use strict';
const themeKey='lisyonok:theme';
const themeURL=new URL(location.href);
const choice=themeURL.searchParams.get('theme');
let savedTheme;
try {savedTheme=localStorage.getItem(themeKey)}catch{}
const meadow=(choice||savedTheme)==='meadow';
const friends={
 rebus:['Искорка','Все буквы на месте! Дай лапу!'],
 logic:['Вжик','Вот это мысль! Взлетаем!'],
 riddle:['Капля','Буль-буль-браво!'],
 trick:['Хвостик','Даже хвост от радости закрутился!'],
 math:['Фонтанчик','Всё сходится! Фонтан в твою честь!'],
 pattern:['Хрум','Глаз как у орла! А щёки как у меня?']
};
const scenes={
 logic4:{q:'На поляне показывают мультфильм. На скамейке заяц сидит правее ежа, а ёж правее мышки. Кто сидит посередине?'},
 logic7:{q:'На поляне играют в прятки. Панда Искорка водит. За пнём она нашла всех, кто прятался, — трёх зайчат и двух ежат. Сколько зверят играло вместе с водящей?',hint:'Кого ещё нужно посчитать, кроме тех, кто прятался?',why:'За пнём прятались 3 + 2 = 5 зверят. Вместе с Искоркой их шестеро.'},
 trick13:{q:'На поляне встретились Искорка, Вжик, Капля и Хвостик. Каждая пара друзей ровно один раз дала друг другу пять. Сколько всего было хлопков?',hint:'Искорка уже дала пять всем троим. Какие пары ещё не хлопали?'}
};
if(meadow){
 document.documentElement.classList.add('meadow');
 document.title='Поляна друзей · 100 головоломок';
 document.querySelector('.brand').innerHTML='<img src="art/meadow/rebus.webp" width="52" height="52" alt="">Дружки';
 document.querySelector('link[rel=icon]').href='art/meadow/rebus.webp';
 document.querySelector('meta[name=theme-color]').content='#f5fbff';
 for(const task of tasks)if(scenes[task.id])Object.assign(task,scenes[task.id])
}
if(choice==='meadow'||choice==='forest'){
 try {localStorage.setItem(themeKey,choice)}catch{}
}
const change=document.querySelector('#theme');
change.innerHTML=meadow?'<img src="fox.svg" alt="">В лес к Лисёнку':'<img src="art/meadow/rebus.webp" alt="">На поляну друзей';
change.onclick=()=>{
 const link=new URL(location.href);
 link.searchParams.set('theme',meadow?'forest':'meadow');
 link.hash='home';
 location.assign(link.href)
};
