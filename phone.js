'use strict';
(()=>{
 const link=new URL('./',location.href).href;
 const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const small=()=>window.matchMedia('(max-width:760px)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
 let promptEvent=null,installed=standalone(),offline='wait';
 const statusLabel=()=>({
   ready:'Игра сохранена на устройстве. Её можно открыть без интернета.',
   wait:'Сохраняем игру для запуска без интернета…',
   failed:'Для повторного открытия может понадобиться интернет. Пока игра открыта, можно играть без сети.'
 })[offline];
 function state(value){
   offline=value;
   const node=document.getElementById('offlineText');
   if(node){
     node.classList.toggle('saved',value==='ready');
     node.textContent=statusLabel();
   }
 }
 function update(){
   const saveButton=document.querySelector('[data-do="installPhone"]');
   if(saveButton)saveButton.hidden=installed||!promptEvent||!small();
   const guide=document.getElementById('howToAdd');
   if(guide)guide.hidden=installed;
 }
 window.addEventListener('beforeinstallprompt',event=>{
   event.preventDefault();promptEvent=event;update();
 });
 window.addEventListener('appinstalled',()=>{installed=true;promptEvent=null;update()});
 function present(){
   const q='<div class="qphone"><img src="QR-Bunker.png" width="235" height="235" alt="QR-код для запуска игры"><p>Наведите камеру телефона на код и откройте ссылку. Вход в аккаунт не нужен.</p></div>';
   const android='<h3>Android</h3><p>Откройте игру в Chrome. В меню ⋮ выберите «Добавить на главный экран» или «Установить приложение».</p>';
   const ios='<h3>iPhone и iPad</h3><p>Откройте игру в Safari. Нажмите «Поделиться», затем «На экран „Домой“» и «Добавить».</p>';
   const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   const instructions='<div id="howToAdd"><p>Добавьте игру на главный экран, чтобы запускать её одним касанием.</p>'+btn('installPhone','Установить игру','','mainbtn all','hidden')+(apple?ios+android:android+ios)+'</div>';
   const details='<p class="phoneNote">У каждого устройства свой раунд. Снимки карт обрабатываются на месте. Состав команды и результаты остаются в этом браузере.</p>';
   const actions='<div class="phoneTools">'+btn('copyGame','Скопировать ссылку','','secondary all')+'<p id="copyStatus" aria-live="polite"></p></div>';
   const status='<p id="offlineText" role="status"></p>';
   show('phone',small()?'Игра на телефоне':'Открыть на телефоне',small()
     ?instructions+status+'<details class="otherPhone" '+(installed?'open':'')+'><summary>QR-код для другого телефона</summary>'+q+'</details>'+actions+details
     :q+actions+details+'<details class="otherPhone"><summary>Как добавить значок игры на телефон</summary>'+instructions+'</details>'+status);
   update();state(offline);
 }
 async function install(){
   if(!promptEvent)return;
   try{
     const pending=promptEvent;promptEvent=null;
     await pending.prompt();const choice=await pending.userChoice;
     if(choice.outcome==='accepted')installed=true;
   }catch{}
   update();
 }
 async function copy(){
   const node=document.getElementById('copyStatus');
   if(!node)return;
   try{await navigator.clipboard.writeText(link);node.textContent='Ссылка скопирована.'}
   catch{
     node.textContent='Скопируйте ссылку';
     const field=document.createElement('input');field.value=link;field.readOnly=true;
     field.setAttribute('aria-label','Ссылка на игру');node.append(field);field.focus();field.select();
   }
 }
 document.addEventListener('click',event=>{
   const action=event.target.closest('button[data-do]')?.dataset.do;
   if(action==='phone')present();
   if(action==='copyGame')copy();
   if(action==='installPhone')install();
 });
 if(!('serviceWorker' in navigator)||!window.isSecureContext||!window.caches)return state('failed');
 const safety=setTimeout(()=>{if(offline==='wait')state('failed')},25000);
 const version='new-year-bunker@'+new URL('./',location.href).pathname+'@3';
 const dir=new URL('./',location.href);
 const launch=dir.href;
 const urls=[
  './', 'app.css', 'app.js', 'phone.js', 'deck.js', 'judge.js', 'scanner.js', 'worker.js',
  'sani-scan.js', 'sani-deck.js', 'sani-judge.js',
  'detective.webp', 'forest.webp', 'app.webmanifest', 'QR-Bunker.png',
  'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-safe.png',
  'fonts/Oswald_700Bold.woff','fonts/IBMPlexSans_400Regular.woff',
  'fonts/IBMPlexSans_700Bold.woff','fonts/Lora_400Regular.woff','fonts/Lora_700Bold.woff'
].map(path=>new URL(path,dir).href);

 async function saveGame(){
   const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   const install=reg.installing;
   if(install)install.addEventListener('statechange',()=>{
     if(install.state==='redundant'&&!reg.active)state('failed');
   });
   const cache=await caches.open(version);
   const available=new Set((await cache.keys()).map(k=>k.url));
   const todo=urls.filter(url=>!available.has(url));
   async function load(){
     while(todo.length){
       const url=todo.shift();
       const response=await fetch(url,{cache:'no-cache',redirect:'error'});
       if(!response.ok)throw Error('Missing game file '+url);
       if(url===launch){
         const html=await response.clone().text();
         if(!html.includes('id="matcher"')||!html.includes('phone.js'))throw Error('Invalid game page');
       }else if(response.headers.get('content-type')?.includes('text/html'))throw Error('Invalid file '+url);
       await cache.put(url,response);
     }
   }
   await Promise.all([load(),load(),load(),load()]);
   const keys = new Set((await cache.keys()).map(k=>k.url));
   if(!urls.every(url=>keys.has(url)))throw Error('Incomplete offline game');
   await navigator.serviceWorker.ready;
   clearTimeout(safety);
   state('ready');
 }
 saveGame().catch(error=>{console.warn('Автономная игра недоступна',error.message);state('failed')});
})();
