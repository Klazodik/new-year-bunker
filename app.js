'use strict';
const $=s=>document.querySelector(s), root=$('#stage'), mod=$('#modal'), box=$('#inside');
const enc=a=>String(a??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[c]));
const symbols={
 flake:Array.from({length:6},(_,i)=>`<path transform="rotate(${i*60} 12 12)" d="M12 12V1M9.6 2.8 12 5l2.4-2.2M9.2 6 12 8.5 14.8 6"/>`).join(''),
 history:'<path d="M12 6C8 3 5 3 1.5 4v15c4-1.6 7-1.1 10.5 1 4-2.1 7-2.6 10.5-1V4C19 3 16 3 12 6v14"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M9.4 9a2.7 2.7 0 1 1 4.3 2.1c-1.3 1-1.7 1.2-1.7 2.6M12 17v.2"/>',
 volume:'<path d="M11 4 5.7 9H2v6h3.7l5.3 5zM15 8c2.4 2.4 2.4 5.6 0 8M18 5c4.4 4 4.4 10 0 14"/>',
 mute:'<path d="M11 4 5.7 9H2v6h3.7l5.3 5zM16 9l6 6m0-6-6 6"/>',
 scan:'<path stroke-width="2.2" d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/>',
 image:'<rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="8" cy="8" r="1.55"/><path d="m2 17 5-5 4 4 5-6 6 7"/>',
 cards:'<rect x="3.5" y="5" width="12" height="17" rx="2" transform="rotate(-13 9.5 13.5)"/><path d="m12 4 .3-1.2a1.7 1.7 0 0 1 2-1l6.5 1.8a1.7 1.7 0 0 1 1.1 2L19 19a1.8 1.8 0 0 1-2 1"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',tick:'<path d="m4 12 5.5 5.5L20 6"/>',
 person:'<circle cx="12" cy="7" r="4"/><path d="M4 21c0-10 16-10 16 0z"/>',
 health:'<path d="M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5zM9 12h6m-3-3v6"/>',
 hobby:'<path d="M5 4h14v16H5zM9 4V2m6 2V2M5 9h14M5 15h14M11 9v6M1 7v4m22-4v4"/>',
 bag:'<path d="M4 9c0-9 16-9 16 0v10q0 2-2 2H6q-2 0-2-2zM9 3V1h6v2"/><rect x="7" y="12" width="10" height="6" rx="1"/><path d="M9 8h6"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
 edit:'<path d="m4 16 12-12 4 4L8 20l-5 1zM14 6l4 4"/>',
 users:'<circle cx="9" cy="7" r="4"/><path d="M2 21c0-10 14-10 14 0m0-18a4 4 0 0 1 0 8m2 3a7 7 0 0 1 4 7"/>',
 again:'<path d="M4 10a8 8 0 1 1 .6 6M4 4v6h6"/>',
 camera:'<path d="m3 7 4 0 2-3h6l2 3h4q1 0 1 2v10q0 1-1 1H3q-1 0-1-1V9q0-2 1-2z"/><circle cx="12" cy="13" r="4"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r=".7"/>'
};
const ic=name=>`<svg aria-hidden="true" class="${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
const btn=(a,t,ico='',css='plain',extra='')=>`<button type="button" class="${css}" data-do="${a}" ${extra}>${ico?ic(ico):''}${t}</button>`;
const names=['Здоровье','Хобби','Инвентарь','Секрет','Суперспособность','Персонаж','Происшествие'];
const icons=['health','hobby','bag','lock','bolt','person','cards'];
const order=[5,0,1,2,3,4], catOf=id=>cardSet[id].cat;
const key='new-year-bunker-v1@'+new URL('./',location.href).pathname+'@';
const playerCount=n=>n+' '+(n>4?'игроков':'игрока');
let illustrated=true,cardSet,referee,storage=key,round,records,active=0,result=null,screen=1;
let toastTimer,modalKind=null,voiceTask=null,speechSeq=0,firstCards=[];
function storageKey(k){return (k==='edition'||k==='sound'?key:storage)+k}
function read(k,d){try{return JSON.parse(localStorage.getItem(storageKey(k)))??d}catch{return d}}
function save(k,d){try{localStorage.setItem(storageKey(k),JSON.stringify(d))}catch{}}
let sound=!!read('sound',true);
function valid(r){
 return !!r&&Number.isInteger(r.event)&&cardSet[r.event]?.cat===6&&Array.isArray(r.players)
  &&(illustrated?r.players.length>=2&&r.players.length<=6:r.players.length===cardSet[r.event].count)
  &&r.players.every(p=>Array.isArray(p?.cards)&&p.cards.every(i=>Number.isInteger(i)&&i>=0&&i<150));
}
function loadEdition(useSani,initial=false){
 illustrated=useSani;
 cardSet=illustrated?saniDeck:deck;
 referee=illustrated?SaniJudge:Judge;
 names[5]=illustrated?'Профессия':'Персонаж';
 storage=key+(illustrated?'sani-':'');
 records=read('history',[]);records=Array.isArray(records)?records.filter(valid):[];
 round=read('round',null);if(!valid(round))round=null;
 active=0;screen=1;result=null;firstCards=[];
 if(illustrated&&!round){
  const staged=read('staged',[]);
  if(Array.isArray(staged))for(const id of staged){
   if(Number.isInteger(id)&&id>=0&&id<150&&!firstCards.some(i=>catOf(i)===catOf(id)))firstCards.push(id);
  }
 }
 const view=read('view',null);
 if(round){
   if(initial&&view?.step!==1)screen=2;
   if(view?.event===round.event){
     if(Number.isInteger(view.player)&&round.players[view.player])active=view.player;
     if(initial&&view.step===3&&!referee.missing(round.event,round.players).length){
       result=referee.evaluate(round.event,round.players,cardSet);
       if(result.ready)screen=3;
     }
   }
 }
}
loadEdition(read('edition','sani')!=='classic',true);
function switchEdition(useSani){
 if(useSani===illustrated)return;
 close();silence();
 save('edition',useSani?'sani':'classic');
 loadEdition(useSani);
 render();
}
function toast(msg){const t=$('#toast');clearTimeout(toastTimer);t.textContent=msg;t.hidden=false;toastTimer=setTimeout(()=>t.hidden=true,3200)}
function head(){
 $('#head').innerHTML=`<div class="brand">${ic('flake')}<span>Новогодний бедлам</span></div>
 <div class="tools">${btn('history','<span>История</span>','history','headbtn','aria-label="История"')}${btn('help','<span>Правила</span>','help','headbtn','aria-label="Правила"')}
 <button type="button" class="sound" data-do="sound" role="switch" aria-label="Озвучивать вердикт" aria-checked="${sound}" title="Озвучивать вердикт">${ic(sound?'volume':'mute')}<i class="switch"></i></button></div>`;
}
function progress(){
 $('#progress').innerHTML=['Происшествие','Команда','Вердикт'].map((l,i)=>`<button type="button" class="step ${i+1===screen?'active':i+1<screen?'past':''}" data-do="step:${i+1}" ${i+1===screen?'aria-current="step" disabled':i+1>screen&&!(i===1&&round)?'disabled':''}><span>${i+1<screen?ic('tick'):i+1}</span>${l}</button>`).join('<i class="trail"></i>');
}
function show(kind,title,html){
 modalKind=kind;
 box.innerHTML=`<div class="modalhead"><h2 id="modalName">${enc(title)}</h2>${btn('close','','x','iconbtn','aria-label="Закрыть"')}</div><div class="modalbody">${html}</div>`;
 if(!mod.open)mod.showModal();mod.scrollTop=0;
}
function close(){stopScan();modalKind=null;if(mod.open)mod.close();box.innerHTML=''}
mod.addEventListener('cancel',e=>{e.preventDefault();close()});
mod.addEventListener('click',e=>{if(e.target===mod)close()});
function render(reset=true){
 head();progress();document.body.classList.toggle('illustrated',illustrated);
 document.body.classList.toggle('busy',screen!==1);
 root.innerHTML=screen===1?startPage():screen===2?teamPage():verdictPage();
 $('#foot').innerHTML='<span class="privacy">'+ic('lock')+'Фото обрабатываются на устройстве</span><button type="button" class="phoneLink" data-do="phone"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5.5" y="1.8" width="13" height="20.4" rx="2.6"/><path d="M11 19h2M10 5h4"/></svg><span class="widePhone">Открыть на телефоне</span><span class="smallPhone">Игра на телефоне</span></button>';
 if(illustrated)save('staged',firstCards);
 save('view',round?{event:round.event,step:screen,player:active}:null);
 save('round',round);if(reset)window.scrollTo(0,0);
}
function startPage(){return `<section class="home"><div class="welcome"><h1>Что случилось?</h1>
 <p>${illustrated&&!round?'Снимите одну карту целиком. Начните с происшествия или карт первого игрока.':'Отсканируйте карточку происшествия, чтобы начать раунд.'}</p>
 <div class="editions" role="group" aria-label="Колода">
  ${btn('edition:sani','<i class="swatches" aria-hidden="true"></i>Последние сани','','edition',`aria-pressed="${illustrated}"`)}
  ${btn('edition:classic','Чёрно-белая','','edition',`aria-pressed="${!illustrated}"`)}
 </div>
 ${firstCards.length?`<div class="opening"><strong>Игрок 1 · ${firstCards.length} из 6 карт</strong>
 ${firstCards.map(id=>btn('unstage:'+id,enc(cardSet[id].text)+ic('x'),'','staged',`aria-label="Убрать карту «${enc(cardSet[id].text)}»"`)).join('')}<small>Выберите происшествие, чтобы собрать команду.</small></div>`:''}
 <div class="actions">${btn('scan','Сканировать карту','scan','mainbtn')}${btn('upload','Загрузить фото','image','secondary')}${btn('events','Выбрать из колоды','cards')}${round?btn('step:2','Продолжить раунд','again','link'):''}</div></div>
 <figure class="portrait" aria-hidden="true"><img src="detective.webp" alt=""><b class="lens"></b><span class="star s0">✴</span><span class="star s1">✴</span><span class="star s2">✴</span></figure></section>`}
function chooseEvent(id){
 if(round?.event===id){close();screen=2;render();return}
 if(round&&round.players.some(p=>p.cards.length)) {
  stopScan();show('change','Сменить происшествие?',`<p>${enc(cardSet[id].text)}. Карты первых ${illustrated?round.players.length:Math.min(round.players.length,cardSet[id].count)} игроков можно оставить.</p><div class="capture">${btn('keep:'+id,'Сохранить карты игроков','','mainbtn')}${btn('new:'+id,'Начать с пустой командой','','secondary')}${btn('close','Отмена')}</div>`);return
 }
 begin(id);
}
function begin(id,keep=false){
 close();result=null;active=0;screen=2;
 const size=illustrated?(keep?round.players.length:3):cardSet[id].count;
 round={event:id,players:Array.from({length:size},(_,i)=>keep&&round?.players[i]?round.players[i]:{name:'Игрок '+(i+1),cards:i===0?firstCards.slice():[]})};
 firstCards=[];render();
}
function resizeParty(n,confirmed=false){
 if(!illustrated||!round||n<2||n>6||!Number.isInteger(n))return;
 const players=round.players;
 if(n<players.length&&!confirmed&&players.slice(n).some((p,i)=>p.cards.length||p.name!=='Игрок '+(n+i+1))){
  show('resize','Уменьшить команду?',`<p>Из этого раунда будут убраны ${players.slice(n).map(p=>enc(p.name)).join(', ')} и их карты.</p><div class="pair">${btn('close','Отмена','','secondary')}${btn('resizeYes:'+n,'Убрать','','mainbtn')}</div>`);
  return;
 }
 if(confirmed)close();
 while(players.length<n){
   let i=players.length+1;
   while(players.some(p=>p.name==='Игрок '+i))i++;
   players.push({name:'Игрок '+i,cards:[]});
 }
 players.length=n;active=Math.min(active,n-1);result=null;render(false);
}
function showTwist(andFinish=false){
 if(!illustrated||!round)return;
 round.twist=true;render(false);
 if(andFinish)show('twist','Поворот',`<p class="twistStory">${enc(cardSet[round.event].task)}</p><p class="hint">Обсудите, как команда справится с новым условием. Можно раскрыть ещё карты.</p>
 <div class="pair">${btn('close','К команде','','secondary')}${btn('resolve','Узнать вердикт','','mainbtn')}</div>`);
}
function scenarioTools(e,players){
 if(!illustrated)return `<p class="task">${enc(e.task)}</p>`;
 return `<div class="twist">${round.twist?`<strong>Поворот</strong><p>${enc(e.task)}</p>`:btn('twist','Раскрыть поворот','bolt','link')}</div>
 <div class="party" role="group" aria-label="Размер команды"><span>Игроков</span>${[2,3,4,5,6].map(n=>btn('resize:'+n,n,'','sizeBtn',`aria-label="${playerCount(n)}" aria-pressed="${players.length===n}"`)).join('')}</div>`;
}
function holder(id){return round?.players.findIndex(p=>p.cards.includes(id))??-1}
function has(p,cat){return p.cards.some(id=>catOf(id)===cat)}
function slot(p,g){return p.cards.find(id=>catOf(id)===g)}
function needs(g,p){const meta=referee.scene(round.event);return !has(p,g)&&(g===5||meta.all.includes(g)||meta.any.includes(g)&&!round.players.some(w=>has(w,g)))}
function ready(p){return has(p,5)&&referee.scene(round.event).all.every(g=>has(p,g))}
function teamPage(){
 const {players,event}=round,e=cardSet[event],p=players[active],miss=referee.missing(event,players);
 const left=players.filter(w=>!has(w,5)).length;
 const notes=miss.filter(x=>!x.includes(illustrated?'добавьте профессию':'добавьте персонажа'));
 let what=left?`${illustrated?'Профессии':'Персонажи'} · ${players.length-left} из ${players.length}`:notes.shift()||'Команда готова к проверке';
 const tabs=players.map((v,i)=>btn('player:'+i,`<span>${enc(v.name)}</span>`,ready(v)?'tick':'',`${active===i?'selected ':''}${ready(v)?'done':''}`,`aria-pressed="${active===i}"`)).join('');
 const slots=order.map(g=>{
   const id=slot(p,g),card=cardSet[id],need=needs(g,p);
   return `<div class="slot"><button type="button" class="pick" data-do="cat:${g}">${ic(icons[g])}<span class="lines">${card?`<small>${names[g]}</small>${enc(card.text)}`:names[g]+(need?` <span class="req">${g===5||referee.scene(event).all.includes(g)?'обязательно':'нужно команде'}</span>`:'')}</span>${card?'':ic('plus')}</button>
   ${card?btn('drop:'+id,'','x','iconbtn',`aria-label="Убрать карту «${enc(card.text)}»"`):''}</div>`
 }).join('');
 const next=players.findIndex((w,i)=>i>active&&!ready(w));
 let to=next>=0?next:players.findIndex((w,i)=>i!==active&&!ready(w));
 if(to<0)to=(active+1)%players.length;
 return `<section class="workspace"><div class="case"><div class="row"><span class="lite">${ic('users')} ${illustrated?'Последние сани':'Команда из '+players.length+' игроков'}</span>${btn('change','Сменить карту','','link')}</div><h1>${enc(e.text)}</h1><p>${enc(e.story)}</p>${scenarioTools(e,players)}
 <div class="inform ${miss.length?'':'good'}">${ic(miss.length?'cards':'tick')}<div>${enc(what)}<small>${notes.length?enc(notes.join(' · ')):miss.length?(left?(illustrated?'Каждому нужна профессия. Остальные карты добавляйте по мере раскрытия.':'Начните с персонажей. Добавляйте раскрытые карты по желанию.'):'Добавьте обязательные карты, чтобы открыть вердикт.'):'Для успеха нужно набрать '+referee.threshold(event)+' из 100 баллов.'}</small></div></div>
 <div class="row">${btn('reset','Сбросить раунд','again','link')}</div></div>
 <div class="personbox"><div class="tabs${players.length>4?' many':''}">${tabs}</div><div class="insidePerson">
 <div class="row names">${btn('edit',enc(p.name)+ic('edit'),'','editname','aria-label="Изменить имя"')}<span class="count">${p.cards.length} из 6 карт</span></div>
 <div class="pair">${btn('scan','Сканировать','scan','mainbtn')}${btn('upload','Фото','image','secondary')}</div>
 <p class="hint">${illustrated?'Одна карта в кадре. Держите её вертикально, полосой вверх.':'Снимайте по одной карте или выберите её по категории.'}</p>
 <div class="slots">${slots}</div>
 ${miss.length?`<p id="requiredState">${enc(miss[0])}</p>`:''}
 <div class="roundActions ${!miss.length?'singleAction':''}">${miss.length?btn('player:'+to,'Другой игрок','person','secondary'):''}${btn('decide','Узнать вердикт','target','mainbtn',miss.length?'disabled':'')}</div></div></div></section>`
}
function editName(){
 show('edit','Имя игрока',`<form id="rename"><label for="nm">Как обращаться к игроку?</label><input id="nm" type="text" maxlength="24" autocomplete="off" value="${enc(round.players[active].name)}"><p class="warning" id="nameWarning"></p><button class="mainbtn all">Сохранить</button></form>`);
 $('#nm').focus();$('#nm').select();
 $('#rename').onsubmit=e=>{e.preventDefault();const n=$('#nm').value.trim()||'Игрок '+(active+1);
 if(round.players.some((p,i)=>i!==active&&p.name.toLowerCase()===n.toLowerCase())){$('#nameWarning').textContent='Такое имя уже есть в команде.';return}
 round.players[active].name=n;close();render(false)};
}
let filter=6;
function picker(g=6){
 if(!queue.length)stopScan();else releaseCamera();filter=g;
 show('picker',g===6?'Выберите происшествие':'Карты · '+round.players[active].name,`<input type="search" placeholder="Поиск по тексту карты" aria-label="Поиск по тексту карты" id="find" autocomplete="off">
 ${g===6?'':'<div class="filters"></div>'}<div id="options" class="list"></div>`);
 $('#find').oninput=fill;fill();
}
function norm(s){return s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim()}
function fill(){
 const query=norm($('#find').value),isEvent=filter===6;
 if(!isEvent){$('.filters').innerHTML=[...order,-1].map(g=>btn('filter:'+g,names[g]||'Все','',filter===g?'on':'',`aria-pressed="${filter===g}"`)).join('')}
 let list=cardSet.filter(d=>(d.cat===filter||(filter===-1&&d.cat!==6))&&norm([d.text,d.story,d.task].join(' ')).includes(query));
 $('#options').innerHTML=list.map(c=>{
  const owner=holder(c.id);
  const label=isEvent?`${illustrated?'':playerCount(c.count)+' · '}${enc(c.story)}`:owner>=0?'Уже у игрока «'+enc(round.players[owner].name)+'»':names[c.cat];
  return `<button type="button" class="option" data-do="select:${c.id}" ${owner>=0?'disabled':''}><span><b>${enc(c.text)}</b><small>${label}</small></span>${ic(owner>=0?'tick':'plus')}</button>`
 }).join('')||'<p class="note">Здесь совпадений нет. Попробуйте другое слово или категорию.</p>';
}
function setCard(id){
 const p=round.players[active],g=catOf(id);
 if(holder(id)>=0)return false;
 p.cards=p.cards.filter(v=>catOf(v)!==g);p.cards.push(id);save('round',round);return true;
}
function selectCard(id){
 if(id>=150)return chooseEvent(id);
 const cur=slot(round.players[active],catOf(id));
 if(cur!==undefined&&cur!==id){
  show('replace','Заменить карту?',`<p class="hint">${enc(cardSet[cur].text)}</p><p><b>${enc(cardSet[id].text)}</b></p><div class="pair">${btn('close','Отмена','','secondary')}${btn('replace:'+id,'Заменить','','mainbtn')}</div>`);return;
 }
 setCard(id);render(false);if(queue.length)nextFile();else close()
}

function silence(){
 speechSeq++;if('speechSynthesis' in window)window.speechSynthesis.cancel();voiceTask=null;
}
function say(r){
 silence();if(!sound)return;
 const seq=speechSeq,fail=()=>{if(speechSeq===seq){toast('Озвучка недоступна. Вердикт показан на экране.');voiceTask=null}};
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fail();
 try{
  const voices=speechSynthesis.getVoices(),ru=voices.find(x=>/^ru/i.test(x.lang)&&x.localService)||voices.find(x=>/^ru/i.test(x.lang));
  const msg=new SpeechSynthesisUtterance((r.success?'Команда справилась! ':'Команда не справилась. ')+r.story);
  msg.lang='ru-RU';if(ru)msg.voice=ru;msg.rate=1;msg.onerror=fail;
  msg.onend=()=>{if(seq===speechSeq)voiceTask=null};voiceTask=msg;speechSynthesis.speak(msg);
 }catch{fail()}
}
function finish(){
 const r=referee.evaluate(round.event,round.players,cardSet);
 if(!r.ready){toast(r.missing[0]);return}
 result=r;screen=3;
 const rec={...JSON.parse(JSON.stringify(round)),time:Date.now()};
 records=[rec,...records.filter(x=>x.event!==rec.event||JSON.stringify(x.players)!==JSON.stringify(rec.players))].slice(0,30);
 save('history',records);render();say(r);
}
function report(r,players){
 return `<div class="scoreBox"><div class="scoreTop"><strong>${r.score} из 100 баллов</strong><span>Порог успеха — ${r.threshold}</span></div>
 <div class="bar"><b class="${r.success?'win':'lose'}" style="width:${r.score}%"></b><span style="left:${r.threshold}%"></span></div>
 ${r.details.map((d,i)=>{
   const hero=cardSet[slot(players[i],5)],card=cardSet[d.cardId],bk=d.breakdown;
   return `<div class="contribution"><div><strong>${enc(d.name)} · ${enc(d.role)}</strong><small>${enc(hero.text)}</small>
   <p>${enc(d.reason)}</p><details><summary>${d.level===2?'Точное совпадение':d.level===1?'Помогает':'Без бонуса'} · ${enc(card.text)}</summary>
   <p class="tiny">Базовые ${bk.base} · за роль +${bk.match} · за поддержку +${bk.support} · за ${illustrated?'поворот':'условие'} +${bk.key} · за помехи −${bk.cost}</p>
   <div class="tiny">${players[i].cards.map(id=>enc(cardSet[id].text)).join(' · ')}</div></details></div><b class="points ${d.points>=r.threshold?'win':'lose'}">${d.points}</b></div>`
 }).join('')}
 <p class="hint">${enc(r.tip)}</p></div>`
}
const outcomeText=r=>r.success?'Команда справилась!':'Команда не справилась';
function verdictPage(){
 return `<section class="outcome"><div class="verdict"><div class="medal">${enc(cardSet[round.event].text)}${btn('speak','Озвучить','volume','link')}</div>
 <h1 class="${result.success?'win':'lose'}">${outcomeText(result)}</h1><p>${enc(result.story)}</p></div>
 ${report(result,round.players)}
 <div class="pair">${btn('step:2','Изменить команду','users','secondary')}${btn('fresh','Новый раунд','again','mainbtn')}</div></section>`
}
function roundHistory(){
 const body=records.map((r,i)=>{
  const v=referee.evaluate(r.event,r.players,cardSet);
  return btn('review:'+i,`<span><b>${enc(cardSet[r.event].text)}</b><small>${new Date(r.time).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · ${playerCount(r.players.length)}</small></span><b class="${v.success?'win':'lose'}">${v.success?'Успех':'Провал'} · ${v.score}</b>`,'','option');
 }).join('');
 show('history',illustrated?'История · Последние сани':'История · Чёрно-белая',body?`<div class="list">${body}</div>${btn('wipe','Очистить историю','','plain all')}`:'<p>Пока нет завершённых раундов. После первого вердикта здесь появятся состав команды, баллы и итог.</p>');
}
function review(i){
 const rec=records[i],v=referee.evaluate(rec.event,rec.players,cardSet);
 show('review',cardSet[rec.event].text,`<h3>${outcomeText(v)}</h3><p>${enc(v.story)}</p>${report(v,rec.players)}${btn('history','Все раунды','history','plain all')}`)
}
function rules(){
 if(illustrated){
   show('help','Последние сани',`<h3>1. Снимите карту</h3>
   <p>Используйте колоду с картинками из 156 карт. Положите одну вырезанную карту на тёмный стол. Поместите её целиком в рамку, цветной полосой вверх. Убедитесь, что видны рисунок и заголовок. Нажмите на совпавший текст.</p>
   <p>На последней странице PDF справа расположены шесть происшествий. Можно начать с любого из них или сначала собрать карты первого игрока.</p>
   <h3>2. Соберите команду</h3><p>Выберите от двух до шести участников. Каждому добавьте профессию. Сканируйте остальные карты по мере раскрытия. В галерее можно выбрать до шести отдельных фото одного игрока. Для ручного выбора нажмите на категорию.</p>
   <h3>3. Раскройте поворот</h3><p>Предложите свой план, откройте «Поворот» и обсудите новое условие. Затем нажмите «Узнать вердикт». Ведущий оценивает карты, разговоры он не слушает.</p>
   <h3>Как считается результат?</h3><p>Ведущий выбирает лучшее распределение ролей. У каждого 44 базовых балла. Подходящая карта даёт 14 или 30 баллов, поддержка — до 6. За решение поворота можно получить ещё 3 балла. Помехи отнимают 15 или 23 балла. Средний балл команды сравнивается с порогом происшествия.</p>
   <h3>Другая колода</h3><p>Для старых горизонтальных карт на первом шаге выберите «Чёрно-белая». Раунды и история двух колод сохраняются отдельно на этом устройстве. Фото обрабатываются в браузере.</p>${btn('close','Понятно','','mainbtn all')}`);
   return;
 }
 show('help','Как играть',`<h3>1. Выберите происшествие</h3><p>Наведите камеру на одну вырезанную карту. Подойдёт фотография из галереи или выбор из колоды вручную. Проверьте предложенный текст.</p>
 <h3>2. Соберите команду</h3><p>В зависимости от происшествия понадобятся три или четыре игрока. Откройте вкладку игрока и добавьте его персонажа. Нажмите на имя, чтобы поменять его.</p>
 <p>Сканируйте раскрытые характеристики по одной. Можно загрузить сразу до шести фотографий одного игрока. На каждой должна быть одна карта. Вручную карту можно выбрать по названию категории.</p>
 <p>Золотые пометки показывают обязательные карты. У каждого игрока может быть по одной карте каждой категории. Одна и та же карта не может принадлежать двум игрокам.</p>
 <h3>3. Защитите свой план</h3><p>Дайте команде две минуты на импровизацию. Когда все выступят, нажмите «Узнать вердикт». Ведущий оценивает только выбранные карты. Он не слушает разговоры.</p>
 <h3>Откуда берутся баллы?</h3><p>Ведущий пробует все распределения ролей и выбирает лучшее. Каждый начинает с 44 баллов. Точное совпадение с ролью даёт 30 баллов, полезная карта — 14. Дополнительная поддержка приносит до 6 баллов, выполнение условия подходящей картой — ещё 3. Одна помеха отнимает 15 баллов, несколько — 23.</p>
 <p>Итог — округлённый средний балл команды. Для каждого происшествия свой порог. Одинаковая команда получает одинаковый результат.</p>
 <h3>Если камера не видит карту</h3><p>Положите карту на тёмный стол при хорошем освещении. Держите телефон параллельно столу и поместите весь текст в рамку. Сканер рассчитан на чёрно-белый комплект из 160 карточек.</p>
 <p>Фото обрабатываются в браузере и не сохраняются приложением. История последних 30 раундов хранится на этом устройстве. Для голосового вердикта нужен доступный в браузере русский голос.</p>${btn('close','Понятно','','mainbtn all')}`);
}
function resetAsk(){
 show('reset','Сбросить раунд?',`<p>Текущий состав и выбранные карты будут сброшены. Завершённые раунды останутся в истории.</p><div class="pair">${btn('close','Отмена','','secondary')}${btn('fresh','Сбросить','','mainbtn')}</div>`)
}
function fresh(){close();silence();firstCards=[];round=null;active=0;result=null;screen=1;render()}
function move(step){
 silence();close();screen=step;
 if(screen===2&&!round)screen=1;
 if(screen===3&&!result)screen=round?2:1;
 render();
}


let stream=null,loop=0,generation=0,queue=[],batch=0,photoNo=0,source='',worker=null,pending=new Map(),seq=0;
function releaseCamera(){
 clearTimeout(loop);
 if(stream){for(const tr of stream.getTracks())tr.stop();stream=null}
}
function stopScan(){generation++;releaseCamera();queue=[];batch=0;photoNo=0;source=''}
function shutdownWorker(){
 if(worker)worker.terminate();worker=null;
 for(const fn of pending.values())fn(null);pending.clear()
}
function runMatch(img){
 const useSani=illustrated;
 const fallback=()=>{try{return useSani?scanSani(img):scanCard(img,'all')}catch{return[]}};
 if(!window.Worker)return Promise.resolve(fallback());
 try{
  if(!worker){
   worker=new Worker('worker.js');
   worker.onmessage=e=>{pending.get(e.data.id)?.(e.data.result);pending.delete(e.data.id)};
   worker.onerror=e=>{e.preventDefault();shutdownWorker()};
  }
  return new Promise(resolve=>{
   let id=++seq,timer=setTimeout(()=>{if(pending.has(id)){pending.delete(id);resolve(fallback())}},4500);
   pending.set(id,a=>{clearTimeout(timer);resolve(a??fallback())});
   worker.postMessage({id,img,illustrated:useSani});
  });
 }catch{return Promise.resolve(fallback())}
}
function canvasOf(input,fit=0){
 const iw=input.videoWidth||input.naturalWidth||input.width, ih=input.videoHeight||input.naturalHeight||input.height;
 if(!iw||!ih)throw Error('empty');
 let w=iw,h=ih;
 if(fit){w=Math.min(iw,ih*fit);h=w/fit}
 const scale=Math.min(1,930/Math.max(w,h)),c=document.createElement('canvas');
 c.width=Math.round(w*scale);c.height=Math.round(h*scale);
 const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});
 ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.imageSmoothingQuality='high';
 ctx.drawImage(input,(iw-w)/2,(ih-h)/2,w,h,0,0,c.width,c.height);
 return {canvas:c,data:ctx.getImageData(0,0,c.width,c.height)};
}
const isEvent=()=>screen===1;
const ratio=()=>illustrated?0.708:isEvent()?105/59.4:59.4/42;
const opening=()=>illustrated&&isEvent()&&!round;
const scanTitle=()=>isEvent()?(illustrated?'Последние сани':'Карта происшествия'):'Сканер · '+round.players[active].name;
const altPick=()=>btn('manual','Выбрать из колоды','cards','plain all');
const pickHint=()=>opening()?'Происшествие или карта первого игрока':isEvent()?'Происшествие':illustrated?'Профессия или характеристика':'Персонаж или характеристика';
function fileButton(kind){
 if(modalKind==='camera'){generation++;releaseCamera();show('cameraFail','Снимок карточки',`<p>Выберите готовую фотографию или вернитесь к камере.</p>${scanOptions()}`)}
 const el=$(kind==='native'?'#native':'#photos');
 el.value='';el.multiple=kind!=='native'&&(!isEvent()||opening());el.click()
}
function camFail(){
 releaseCamera();show('cameraFail','Снимок карточки',`<p>Прямой доступ к камере недоступен. Разрешите его в браузере или откройте камеру телефона кнопкой ниже.</p>
 <p class="hint">Снимите одну карту целиком на тёмном фоне.</p><div class="capture">${btn('native','Сделать фото','camera','mainbtn')}${btn('upload','Загрузить фото','image','secondary')}${altPick()}</div>`);
}
function matchStrong(a){
 return !!a[0]&&a[0].score>=(illustrated?.635:.4)&&a[0].score-(a[1]?.score||0)>=(illustrated?.048:.08);
}
function correctKind(a){return !!a[0]&&(opening()||(a[0].id>=150)===isEvent())}
async function camera(){
 stopScan();const token=generation;source='live';
 if(!navigator.mediaDevices?.getUserMedia)return camFail();
 show('camera',scanTitle(),`<p>${illustrated?'Поместите в рамку одну карту целиком, цветной полосой вверх.':pickHint()+'. Поместите одну карту в рамку, текстом вверх. Держите телефон параллельно столу.'}</p>
 <div class="view liveView" style="--ratio:${ratio()}"><video id="film" autoplay playsinline muted></video><span class="lens"></span></div>
 <div class="scanState" id="status" role="status">Ждём разрешения камеры…</div>
 <div class="capture">${btn('snap','Снять карту','camera','mainbtn','id="snapButton" disabled')}${btn('upload','Загрузить фото','image','secondary')}${altPick()}</div>`);
 try{
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false});
  if(token!==generation){s.getTracks().forEach(t=>t.stop());return}
  stream=s;const v=$('#film');v.muted=true;v.srcObject=s;
  await v.play();if(token!==generation)return;
  $('#status').textContent='Ищу карту…';$('#snapButton').disabled=false;
  let last=null;
  async function auto(){
   if(token!==generation||!stream||!v.isConnected)return;
   try{
    const shot=canvasOf(v,ratio());const arr=await runMatch(shot.data);
    if(token!==generation)return;
    const strong=matchStrong(arr);
    const used=strong&&(screen===2?holder(arr[0].id)>=0:opening()&&firstCards.includes(arr[0].id));
    const ok=strong&&correctKind(arr)&&!used;
    if(ok&&last===arr[0].id){generation++;releaseCamera();return candidates(shot.canvas,arr)}
    last=ok?arr[0].id:null;
    $('#status').textContent=ok?'Подержите неподвижно…':used?'Эта карта уже добавлена':strong&&!correctKind(arr)?'Нужна другая категория':'Ищу карту…';
   }catch{}
   if(token===generation)loop=setTimeout(auto,500)
  }
  loop=setTimeout(auto,750);
 }catch(e){if(token===generation)camFail()}
}
function snap(){
 let shot;
 try{shot=canvasOf($('#film'),ratio())}catch{camFail();return}
 releaseCamera();processShot(shot,++generation)
}
async function processShot(sh,token){
 show('wait','Сверяю с колодой…',`<div class="view shotView" style="--ratio:${ratio()}"><img alt="Карточка" src="${sh.canvas.toDataURL('image/jpeg',.84)}"></div>`);
 const arr=await runMatch(sh.data);
 if(token!==generation)return;
 candidates(sh.canvas,arr)
}
async function loadFile(f){
 if(!f||f.size>40*1024*1024)throw Error('file');
 const url=URL.createObjectURL(f);
 try{
  const img=new Image();
  await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});
  return canvasOf(img);
 }finally{URL.revokeObjectURL(url)}
}
async function nextFile(){
 if(!queue.length){close();return}
 const token=++generation;photoNo++;
 show('wait','Открываю фото…','<p>Готовлю снимок для распознавания.</p>');
 try{
  const shot=await loadFile(queue.shift());if(token!==generation)return;
  await processShot(shot,token)
 }catch{if(token===generation)show('photoErr','Фото не открылось',`<p>Выберите снимок в формате JPEG или PNG размером до 40 МБ.</p>${scanOptions()}`)}
}
function scanOptions(){
 return `<div class="pair">${btn('scan','Камера','camera','secondary')}${btn('upload','Другое фото','image','secondary')}</div>${queue.length?btn('skip','Пропустить фото','','plain all'):''}${altPick()}`
}
function filesChanged(e){
 const files=Array.from(e.target.files||[]);e.target.value='';if(!files.length)return;
 stopScan();source=e.target.id==='native'?'native':'files';queue=files.slice(0,opening()?7:isEvent()?1:6);batch=queue.length;
 if(files.length>batch)toast('Взяты первые '+batch+' фото.');nextFile();
}
$('#photos').onchange=filesChanged;$('#native').onchange=filesChanged;
function candidateButton(id,top){
 const c=cardSet[id],who=holder(id);
 const staged=opening()&&firstCards.includes(id);
 let note=names[c.cat];
 if(staged)note+=' · уже добавлена';
 else if(who>=0)note+=' · уже у игрока «'+escName(who)+'»';
 else if(c.cat===6)note+=illustrated?' · Последние сани':' · '+playerCount(c.count);
 else if(opening())note+=' · Игрок 1';
 else if(round&&slot(round.players[active],c.cat)!==undefined)note+=' · заменить текущую';
 const locked=staged||who>=0;
 return btn('accept:'+id,`<span><small class="tiny">${note}</small><b>${enc(c.text)}</b></span>${ic(locked?'tick':'plus')}`,'',top?'choice top':'choice',locked?'disabled':'');
}
function escName(i){return enc(round.players[i].name)}
function candidates(canvas,arr){
 const wrong=matchStrong(arr)&&!correctKind(arr);
 const options=arr.filter(r=>(opening()||(r.id>=150)===isEvent())&&r.score>=(illustrated?.47:.17)).slice(0,3);
 const good=matchStrong(arr)&&!wrong;
 const weak=(!options[0]||options[0].score<(illustrated?.47:.25));
 const label=opening()?'Последние сани':isEvent()?'Происшествие':escName(active);
 const title=batch>1?`Фото ${photoNo} из ${batch} · ${label}`:good?'Проверьте карту':'Сверьте с колодой';
 let hint;
 if(wrong)hint=`Это «${enc(cardSet[arr[0].id].text)}». Сейчас нужна другая карта. ${pickHint()}.`;
 else if(weak)hint=illustrated?'Карта не распознана. Снимите её крупнее на тёмном фоне. В кадре должны быть видны цветная полоса, картинка и края карты.':'Текст плохо виден. Снимите одну карту крупнее на тёмном фоне.';
 else if(!good)hint='Проверьте текст. Выберите совпадение или переснимите.';
 else if(options[0].id>=150)hint='Нажмите на карту, чтобы начать раунд.';
 else if(opening()&&firstCards.includes(options[0].id))hint='Эта карта уже у первого игрока. Снимите следующую.';
 else if(!isEvent()&&holder(options[0].id)>=0)hint='Эта карта уже в команде. Снимите следующую.';
 else if(opening())hint='Нажмите на карту, чтобы сохранить её для первого игрока. Затем отсканируйте происшествие.';
 else hint=`Нажмите на карту, чтобы добавить её игроку «${escName(active)}».`;
 const found=wrong||weak?'':candidateButton(options[0].id,true)+(options.length>1?`<details ${good?'':'open'}><summary>Другие варианты</summary>${options.slice(1).map(o=>candidateButton(o.id,false)).join('')}</details>`:'');
 show('confirm',title,`<div class="view shotView" style="--ratio:${ratio()};max-height:24dvh;margin:0 auto 15px"><img alt="Снимок карточки" src="${canvas.toDataURL('image/jpeg',.87)}"></div><p class="${good?'hint':'warning'}">${hint}</p>${found}${scanOptions()}`)
}
function acceptScan(id,force=false){
 if(id>=150){
   const queued=opening()?queue.slice():[], total=batch,index=photoNo,src=source;
   chooseEvent(id);
   if(queued.length&&screen===2){queue=queued;batch=total;photoNo=index;source=src;nextFile()}
   return;
 }
 if(opening()){
   const old=firstCards.find(i=>catOf(i)===catOf(id));
   if(!force&&old!==undefined){
    show('scanReplace','Заменить карту?',`<p>${enc(cardSet[old].text)}</p><p><strong>${enc(cardSet[id].text)}</strong></p><div class="pair">${btn('skip','Пропустить','','secondary')}${btn('force:'+id,'Заменить','','mainbtn')}</div>`);return;
   }
   firstCards=firstCards.filter(i=>i!==old);firstCards.push(id);render(false);
   if(queue.length)return nextFile();
   if(source==='live'||source==='native'){
    show('added','Карта добавлена',`<p>Игрок 1 · ${names[catOf(id)]}</p><p><b>${enc(cardSet[id].text)}</b></p><div class="capture">${btn(source==='live'?'scan':'native','Следующая карта','scan','mainbtn')}${btn('events','Выбрать происшествие','cards','secondary')}</div>`);
   }else{close();toast('Карта сохранена для первого игрока.')}
   return;
 }
 const c=cardSet[id],old=slot(round.players[active],c.cat);
 if(!force&&old!==undefined){
  show('scanReplace','Заменить карту?',`<p>${enc(cardSet[old].text)}</p><p><strong>${enc(c.text)}</strong></p><div class="pair">${btn('skip','Пропустить','','secondary')}${btn('force:'+id,'Заменить','','mainbtn')}</div>`);return
 }
 if(!setCard(id))return;
 render(false);if(queue.length)return nextFile();
 if(source!=='files'&&round.players[active].cards.length<6){
  const next=source==='live'?'scan':'native';
  show('added','Карта добавлена',`<p class="hint">${enc(round.players[active].name)} · ${names[c.cat]}</p><p><b>${enc(c.text)}</b></p><div class="capture">${btn(next,'Следующая карта','scan','mainbtn')}${btn('close','К команде','users','secondary')}</div>`)
 }else{close();toast('Карты игрока обновлены')}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&modalKind==='camera')close()});
window.addEventListener('pagehide',()=>{releaseCamera();shutdownWorker();silence()});
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-do]');if(!button||button.disabled)return;
 const [action,value]=button.dataset.do.split(':'),n=Number(value);
 switch(action){
  case 'close':close();break;
  case 'step':move(n);break;
  case 'sound':sound=!sound;save('sound',sound);head();if(!sound)silence();else if(screen===3)say(result);toast(sound?'Голосовой вердикт включён':'Озвучка выключена');break;
  case 'history':roundHistory();break;
  case 'help':rules();break;
  case 'speak':sound=true;save('sound',true);head();say(result);break;
  case 'events':picker();break;
  case 'change':move(1);break;
  case 'cat':picker(n);break;
  case 'manual':picker(isEvent()?6:-1);break;
  case 'filter':filter=n;fill();break;
  case 'select':selectCard(n);break;
  case 'new':begin(n);break;
  case 'keep':begin(n,true);break;
  case 'player':active=n;render(false);if($('.tabs').getBoundingClientRect().top<0)$('.tabs').scrollIntoView({block:'start'});break;
  case 'edit':editName();break;
  case 'replace':setCard(n);render(false);if(queue.length)nextFile();else close();break;
  case 'drop':round.players[active].cards=round.players[active].cards.filter(id=>id!==n);render(false);break;
  case 'decide':if(illustrated&&!round.twist)showTwist(true);else finish();break;
  case 'twist':showTwist();break;
  case 'resolve':close();finish();break;
  case 'resize':resizeParty(n);break;
  case 'resizeYes':resizeParty(n,true);break;
  case 'edition':switchEdition(value==='sani');break;
  case 'unstage':firstCards=firstCards.filter(i=>i!==n);render(false);break;
  case 'reset':resetAsk();break;
  case 'fresh':fresh();break;
  case 'review':review(n);break;
  case 'wipe':show('wipe','Очистить историю?',`<p>Все завершённые раунды будут удалены с этого устройства.</p><div class="pair">${btn('history','Отмена','','secondary')}${btn('wipeYes','Удалить','','mainbtn')}</div>`);break;
  case 'wipeYes':records=[];save('history',records);close();toast('История очищена');break;
  case 'scan':camera();break;
  case 'upload':fileButton('photos');break;
  case 'native':fileButton('native');break;
  case 'snap':snap();break;
  case 'accept':acceptScan(n);break;
  case 'force':acceptScan(n,true);break;
  case 'skip':nextFile();break;
 }
});
render();

