const $ = s => document.querySelector(s)
const $$ = s => [...document.querySelectorAll(s)]
const textRU = {
  callRoxy:'Позвать Рокси',petRoxy:'Погладить Рокси',homeRoxy:'Отправить Рокси домой',
  openRace:'Открыть телеметрию Формулы-1',dismiss:'Закрыть',command:'Команда',execute:'Выполнить',quick:'Быстрые команды',circuit:'Схема трассы Спа-Франкоршам',
  lapPosition:'Позиция на круге',lapRate:'Скорость воспроизведения',restartLap:'В начало круга',
  nav:'Навигация',menu:'Меню',tech:'Технологии',reset:'Сбросить',canvas:'Анимация горного пейзажа',
  timeline:'Позиция видео',previous:'Предыдущий кадр',next:'Следующий кадр',play:'Воспроизвести',pause:'Пауза',
  startTask:'Начать',finishTask:'Завершить',again:'Вернуть',copy:'Скопировать почту',copied:'Почта скопирована',title:document.title
}
for(const el of $$('[data-t]')) textRU[el.dataset.t]=el.textContent
const textEN = {
  openRace:'Open Formula 1 telemetry',dismiss:'Close',command:'Command',execute:'Run',quick:'Quick commands',circuit:'Spa-Francorchamps circuit map',
  lapPosition:'Lap position',lapRate:'Playback speed',restartLap:'Restart lap',
  telemetry:'Telemetry',reaction:'Reaction test',terminalTitle:'Terminal',secretLink:'Find Easter eggs',
  kmh:'km/h',gearLabel:'gear',gas:'Throttle',brake:'Brake',lapTime:'Lap time',simulated:'Simulation',
  raceTip:'Tap the button or press Space',lastTime:'Last start',bestTime:'Personal best',averageTime:'Last 5 avg.',
  nav:'Navigation',menu:'Menu',about:'About',projects:'Projects',stack:'Stack',contacts:'Contact',
  story:'My story',hobbies:'Hobbies',storyTag:'// Career',storyTitle:'My story',
  crmTitle:'Sales CRM',crmLead:'At Digital Economy League I built a reusable CRM table. In this demo you can customize columns, filter deals and export the results to CSV. Open a deal to try both roles in a contract review.',
  tdDates:'November 2021 – April 2024',tdName:'TDME · Morozov Trading House',
  storyStart:'I started as a frontend developer at an electrical equipment manufacturer. I migrated PHP and jQuery interfaces to Vue, built the corporate portal and helped develop a logistics platform.',
  tdMore:'We built a separate registration service for trade show visitors. I also worked on 1C, Telegram and WhatsApp integrations and SMS authentication.',
  tdDetails:'Backend and infrastructure',tdServer:'I wrote Node.js services, maintained PHP and Symfony applications, and configured Linux servers and Nginx. My frontend stack included Vue 2 and 3, Nuxt 2 and 3, Vuex and Pinia.',
  leagueDates:'April 2024 – May 2026',league:'Digital Economy League',
  storyLeague:'I designed the frontend architecture of new features in a high-traffic CRM with more than 15 modules. I built a Vue 3 component library from scratch, documented it in Storybook and shared it across projects.',
  tableImpact:'I built a reusable table with configurable columns, server-side pagination, sorting and filtering, and WebSocket exports. Development time for new screens fell by about 40–50%.',
  leagueDetails:'Documents, maps and data',leagueFlow:'I designed a document workflow with role-based access, cached reference data in IndexedDB and displayed real-time updates in OpenStreetMap and Yandex Maps.',
  leagueNet:'I built a request queue, automatic reconnection and error handling for WebSocket and STOMP. I wrote more than 100 unit and component tests with Vitest.',
  tryCrm:'Try the CRM demo',mediaDates:'Since September 2026',media:'Media',today:'Now',storyNow:'I now work as a lead developer in media, building a team Kanban board and a player for live streams and recordings.',
  seeRoute:'Explore the route',skip:'Skip to contact',driveHint:'Scroll or select a stop',
  hobbyTag:'// Hobbies',hobbyTitle:'Beyond code',driveTitle:'Road trips',
  driveText:'I drive a gray second-generation Volkswagen Tiguan. My favorite route takes me from Moscow to the Caspian Sea, then through Grozny to the spa towns of the North Caucasus.',
  route:'My favorite drive',moscow:'Moscow',volgograd:'Volgograd',elista:'Elista',makhachkala:'Makhachkala',grozny:'Grozny',kmv:'Caucasian Mineral Waters',
  racingTitle:'Formula 1',racingText:'I cheer for Red Bull Racing. Spa-Francorchamps is my favorite circuit. I named my virtual team, Roxy Racing, after my dog.',
  gamesTitle:'Video games',gamesText:'I play World of Warcraft. It even gave me an idea for a side project — an add-on and a website to track my character’s stats.',
  first:'Maxim',last:'Abrosimov',full:'Maxim Abrosimov',title:'Maxim Abrosimov — Fullstack Developer',
  petIntro:'Meet Roxy, my dog.',callRoxy:'Call Roxy',petRoxy:'Pet Roxy',homeRoxy:'Send Roxy home',throwBall:'Throw the ball',
  intro:'I build interfaces with Vue and Nuxt, write APIs with NestJS and design databases in PostgreSQL.',
  work:'My projects',talk:'Get in touch',tech:'Technologies',demoTag:'// Interactive demos',
  kanban:'Kanban board',kanbanDesc:'WebSocket updates keep the team’s board in sync. Move the card in this demo to see a sample API request and the corresponding database record.',
  player:'Stream player',playerDesc:'One player handles multiple streams and recordings. Each tab stores its own timecode. Pick a frame, switch to another recording and come back to the same moment.',
  boardTitle:'Team board',reset:'Reset',todo:'To do',progress:'In progress',done:'Done',task:'Search by tag',
  startTask:'Start',finishTask:'Finish',again:'Reopen',mountains:'Mountains',night:'Northern lights',
  canvas:'Animated mountain landscape',timeline:'Video position',previous:'Previous frame',play:'Play',pause:'Pause',next:'Next frame',
  stackTag:'// Technologies',stackTitle:'My stack',db:'Databases',toolset:'Tools',contactTag:'// Contact',contactTitle:'Let’s talk about your project',telegram:'Message on Telegram',
  repoTag:'// Open source',repoTitle:'Vue 3 component library',repoText:'TypeScript components, Storybook examples and tests with Vitest.',
  copy:'Copy email address',copied:'Email copied',top:'Back to top'
}
let lang = 'ru'
const t = key => (lang==='en'?textEN:textRU)[key]
const menu=$('.menu'),nav=$('nav')
function toggleMenu(show=false) {
  nav.classList.toggle('open',show)
  menu.setAttribute('aria-expanded',String(show))
}
menu.addEventListener('click',()=>toggleMenu(!nav.classList.contains('open')))
document.addEventListener('click',event=>{if (!menu.contains(event.target)) toggleMenu()})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')) {toggleMenu();menu.focus()}
})
$('.header').addEventListener('focusout',event=>{
  if(event.relatedTarget && !$('.header').contains(event.relatedTarget)) toggleMenu()
})
const card=$('.task'), columns=$$('.column'), advance=$('#advance')
let stage=0
function showTask(next,reset=false){
  stage=next
  const status=['todo','in_progress','done'][stage]
  const hasFocus=document.activeElement===advance
  if (card.parentElement!==columns[stage]) columns[stage].appendChild(card)
  advance.textContent=t(['startTask','finishTask','again'][stage])
  if(hasFocus)advance.focus({preventScroll:true})
  $('#request').textContent=reset?'GET /tasks/42':'PATCH /tasks/42   { status: "'+status+'" }'
  $('#record').textContent='{ id: 42, status: "'+status+'" }'
}
advance.addEventListener('click',()=>showTask((stage+1)%3))
$('#reset').addEventListener('click',()=>showTask(0,true))
card.addEventListener('dragstart',e=>{
  e.dataTransfer.effectAllowed='move'
  e.dataTransfer.setData('text/plain','WEB-42')
})
card.addEventListener('dragend',()=>columns.forEach(c=>c.classList.remove('hover')))
columns.forEach((column,index)=>{
  column.addEventListener('dragover',e=>{ e.preventDefault(); if(stage!==index) column.classList.add('hover') })
  column.addEventListener('dragleave',e=>{if(!column.contains(e.relatedTarget))column.classList.remove('hover')})
  column.addEventListener('drop',e=>{
    e.preventDefault()
    column.classList.remove('hover')
    if(e.dataTransfer.getData('text/plain')==='WEB-42')showTask(index)
  })
})
showTask(0,true)

// Two self-contained animated scenes. Each tab keeps its own playhead.
const canvas = $('canvas'), ctx = canvas.getContext('2d')
const w = canvas.width, h = canvas.height, frames = [0,0], fps=25, lastFrame=749
let stream=0, playing=false, animationID=0, startClock=0
const timeline=$('#timeline'), playButton=$('#play-toggle')
function paintScene(frame) {
  const phase=frame/750, angle=phase*Math.PI*2
  const colors = stream ? ['#070c2e','#103062','#288491','#94cdb8'] : ['#283368','#885680','#f99176','#ffdfa0']
  const grad=ctx.createLinearGradient(0,0,0,h*.88)
  colors.forEach((c,i)=>grad.addColorStop(i/3,c))
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  if(stream){
    ctx.save()
    ctx.globalCompositeOperation='screen'
    for(let i=0;i<w;i+=3){
      const offset=80*Math.sin(angle+i*.007)+23*Math.cos(i*.012-angle)
      const glow=ctx.createLinearGradient(i,-130+offset,i,180+offset)
      glow.addColorStop(0,'#00000000')
      glow.addColorStop(.68,'#32faac66')
      glow.addColorStop(.95,'#22c7a61f')
      glow.addColorStop(1,'#00000000')
      ctx.fillStyle=glow
      ctx.globalAlpha=.6+.3*Math.sin(i*.022)+.1*Math.cos(i)
      ctx.fillRect(i,0,3,h)
    }
    ctx.restore()
    for(let j=1;j<220;j++) {
      ctx.fillStyle='rgba(240,253,255,'+(.55+.42*Math.cos(j+angle))+')'
      ctx.fillRect((j*j*9.312)%w, (j*237.67)%238,1+j%2,1+j%2)
    }
  } else {
    ctx.fillStyle='#ffeab8';ctx.shadowBlur=65;ctx.shadowColor='#ffc887'
    ctx.beginPath();ctx.arc(w*.63,h*.58-102*Math.sin(phase*Math.PI),57,0,2*Math.PI);ctx.fill()
    ctx.shadowBlur=0
  }
  const mountains=stream?['#2d5a77','#203860','#122449','#0a152f','#050f22']:['#b96070','#844c70','#513e65','#302f50','#131d37']
  mountains.forEach((fill,n)=>{
    ctx.beginPath();ctx.moveTo(0,h)
    for(let x=0;x<=w;x+=2) {
      const px=x+n*213+phase*37*(n+1)
      const ridge=55*Math.sin(.009*px)+24*Math.cos(px*.024)+10*Math.sin(px*.057)+5*Math.sin(px*.16)+3*Math.cos(.92*px)
      const y=248+39*n+ridge*(1-.09*n)-45*Math.abs(2*x/w-1)
      ctx.lineTo(x,y)
    }
    ctx.lineTo(w,h);ctx.fillStyle=fill;ctx.fill()
  })
  if(!stream)for(let k=0;k<6;k++){
    const x=(phase*1220+120+k*37)%1200-60, y=87+18*Math.sin(k*14.25+angle)+k*5
    const flap=6*Math.sin(angle*24+k)
    ctx.lineWidth=2;ctx.strokeStyle='#282443';ctx.beginPath()
    ctx.moveTo(x-9,y+flap);ctx.quadraticCurveTo(x-4,y-4,x,y);ctx.quadraticCurveTo(x+4,y-4,x+9,y+flap);ctx.stroke()
  }
}
function drawFrame(next) {
  const frame=Math.max(0,Math.min(lastFrame,next))
  frames[stream]=frame
  timeline.value=frame
  const timecode=[0,0,Math.floor(frame/fps),frame%fps].map(v=>String(v).padStart(2,'0')).join(':')
  $('output').textContent=timecode
  timeline.setAttribute('aria-valuetext',timecode)
  paintScene(frame)
}
function tick(clock) {
  if(!playing)return
  const frame=Math.floor(Math.max(0,clock-startClock)*fps/1000)
  if(frame!==frames[stream])drawFrame(frame)
  if(frame>=lastFrame){setPlay(false);return}
  animationID=requestAnimationFrame(tick)
}
function setPlay(active) {
  cancelAnimationFrame(animationID)
  playing=active
  playButton.setAttribute('aria-label', t(playing?'pause':'play'))
  playButton.querySelector('use').setAttribute('href',playing?'#pause':'#play')
  if(active) {
    if(frames[stream]===lastFrame)drawFrame(0)
    startClock=performance.now()-frames[stream]*1000/fps
    animationID=requestAnimationFrame(tick)
  }
}
playButton.addEventListener('click',()=>setPlay(!playing))
timeline.addEventListener('input',()=>{setPlay(false);drawFrame(Number(timeline.value))})
$('#previous').addEventListener('click',()=>{setPlay(false);drawFrame(frames[stream]-1)})
$('#next').addEventListener('click',()=>{setPlay(false);drawFrame(frames[stream]+1)})
$$('[data-stream]').forEach((el,index)=>el.addEventListener('click',()=>{
  if(stream===index)return
  setPlay(false)
  stream=index
  $$('[data-stream]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
  drawFrame(frames[stream])
}))
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlay(false)})
$$('[data-project]').forEach(btn=>btn.addEventListener('click',()=>{
  if(btn.getAttribute('aria-pressed')==='true')return
  setPlay(false)
  $$('[data-project]').forEach(b=>{
    const chosen=b===btn
    b.setAttribute('aria-pressed',String(chosen))
    document.getElementById(b.dataset.project).hidden=!chosen
  })
  if(btn.dataset.project==='player')drawFrame(frames[stream])
}))

function setLanguage(code) {
  lang=code==='en'?'en':'ru'
  document.documentElement.lang=lang
  document.title=t('title')
  $$('[data-lang]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.lang===lang)))
  $$('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)))
  $$('[data-t]').forEach(el=>el.textContent=t(el.dataset.t))
  advance.textContent=t(['startTask','finishTask','again'][stage])
  playButton.setAttribute('aria-label',t(playing?'pause':'play'))
  try{localStorage.setItem('lang',lang)}catch{}
  document.dispatchEvent(new Event('portfolio:language'))
}
$$('[data-lang]').forEach(btn=>btn.addEventListener('click',()=>setLanguage(btn.dataset.lang)))
try{ if(localStorage.getItem('lang')==='en')setLanguage('en') }catch{}

let copiedTimer
$('#copy-mail').addEventListener('click',async()=>{
  const email=$('.mail-link a').textContent.trim()
  const feedback=$('.copy-feedback')
  try{
    await navigator.clipboard.writeText(email)
    feedback.textContent=t('copied')
  }catch{
    window.prompt(t('copy'),email);return
  }
  clearTimeout(copiedTimer)
  copiedTimer=setTimeout(()=>feedback.textContent='',2300)
})
$('#year').textContent=new Date().getFullYear()
