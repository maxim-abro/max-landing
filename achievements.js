(() => {
  const local = (ru,en) => document.documentElement.lang === 'en' ? en : ru
  const key = 'max.dev.achievements.v1'
  const secrets = ['roxy','4','wow','matrix','deploy friday']
  const badges = [
    ['help',100,'Hello, World!','Hello, World!','Выполни help в терминале.','Run help in the terminal.','M4 5l7 7-7 7m9-1h8'],
    ['create',100,'В бэклог','Backlogged','Создай задачу на канбан-доске.','Create a Kanban task.','M5 4h14v16H5zM9 12h6m-3-3v6'],
    ['story',100,'Между строк','Between the lines','Раскрой подробности в «Моей истории».','Expand a section in My story.','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
    ['stats',100,'Архивариус','Archivist','Выбери месяц в календаре на странице статистики.','Pick a month in the calendar on the stats page.','M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 16h1m5 0h1'],
    ['done',200,'Дело сделано','Shipped','Перенеси задачу в «Готово».','Move a task to Done.','M20 12a8 8 0 1 1-6-8M8 11l4 4 9-10'],
    ['sql',200,'Под капотом','Under the hood','Выбери PostgreSQL в схеме под канбаном.','Select PostgreSQL under the Kanban board.','M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0'],
    ['crm',200,'Точный запрос','Query master','Используй поиск или фильтр в CRM.','Search or filter the CRM deals.','M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6'],
    ['frame',200,'Стоп-кадр','Freeze frame','Перейди на соседний кадр в плеере.','Step one frame in the player.','M3 4v16m5-15 9 7-9 7zm13-1v16'],
    ['pet',200,'Лучший друг','Best friend','Позови Рокси и погладь её 10 раз.','Call Roxy and pet her 10 times.','M12 21 3 12C-1 6 7 1 12 7c5-6 13-1 9 5Z'],
    ['fetch',200,'Апорт!','Fetch!','Брось мяч и дождись возвращения Рокси.','Throw the ball and wait for Roxy to return.','M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM6 5q8 7 0 14m12 0q-8-7 0-14'],
    ['lap',200,'Инженер Спа','Spa engineer','Измени скорость или позицию на круге в телеметрии.','Adjust playback speed or lap position in telemetry.','M3 17a10 10 0 1 1 18 0H3zm9-4 5-5m-5 5h.01'],
    ['race',200,'Огни погасли','Lights out','Стартуй без фальстарта в игре на реакцию.','Record a clean start in the reaction game.','M4 21V4q4-2 8 0t8 0v10q-4 2-8 0t-8 0M12 4v10M4 9q4-2 8 0t8 0'],
    ['route',300,'За рулём','Road trip','Проедь все шесть остановок на Тигуане.','Visit all six stops in the Tiguan.','M7 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm0 0h9a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h9m4 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z'],
    ['secrets',300,'Охотник за пасхалками','Egg hunter','Найди все секреты терминала. Начни с hint.','Find all the terminal secrets. Start with hint.','M12 3 15 9l6 3-6 3-3 6-3-6-6-3 6-3ZM19 2v4m-2-2h4'],
    ['rollback',300,'Пятница спасена','Friday saved','Верни продакшн к жизни после пятничного релиза.','Restore production after the Friday release.','M3 4v6h6M3 10a9 9 0 1 1 2 8M12 8v5l3 2']
  ].map(([id,xp,ru,en,hintRU,hintEN,path]) => ({
    id, xp, title:()=>local(ru,en), hint:()=>local(hintRU,hintEN), path,
    goal:({pet:10,route:6,secrets:secrets.length})[id] || 1
  }))
  const ranks = [
    [1,'Стажёр','Intern'],[5,'Junior','Junior'],[10,'Middle','Middle'],
    [15,'Senior','Senior'],[20,'Team Lead','Team Lead'],[25,'Архитектор','Architect'],
    [30,'Легенда продакшена','Production legend']
  ]
  const choices = {secrets,route:[0,1,2,3,4,5]}
  const icon = path => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`
  const cup = icon('M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2v1q0 6 5 6m11-7h4v1q0 6-5 6m-5 2v6m-5 1h10')
  const check = icon('m5 12 4 4L19 6')
  const lock = icon('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3')
  const panel = document.createElement('dialog')
  panel.className = 'xp-panel'
  panel.id = 'award-dialog'
  panel.setAttribute('aria-labelledby','xp-title')
  const triggers = document.querySelectorAll('[data-awards]')
  const toast = document.createElement('div')
  toast.className = 'xp-toast'
  toast.setAttribute('role','status')
  toast.hidden = true
  document.body.append(panel,toast)
  let state = {}, filter = 'all', persistent = true
  const count = badge => choices[badge.id] ? state[badge.id].length : state[badge.id]
  const done = badge => count(badge) === badge.goal
  const experience = () => badges.reduce((total,b)=>total+(done(b) ? b.xp : 0),0)
  const level = () => Math.min(30,1+Math.floor(experience()/100))
  const has = (id,item) => state[id].includes(item)
  // Store only completed actions. XP, levels and theme eligibility are derived.
  function read() {
    if (!persistent) return
    let data
    try { data = JSON.parse(localStorage.getItem(key)) }
    catch (error) { if (!(error instanceof SyntaxError)) persistent = false }
    for (const {id,goal} of badges) {
      const value = data?.[id]
      state[id] = choices[id]
        ? choices[id].filter(item=>Array.isArray(value) && value.includes(item))
        : Number.isInteger(value) ? Math.min(goal,Math.max(0,value)) : 0
    }
    state.aurora = data?.aurora === true && level() === 30
  }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)) }
    catch { persistent = false }
    refresh()
  }
  const queue = []
  let timer
  function notify() {
    if (timer || !queue.length || document.querySelector('dialog[open]')) return
    const {badge,lvl} = queue.shift()
    const bonus = lvl===30 ? local('Тема «Полярная ночь» открыта!','Polar Night theme unlocked!') : ''
    toast.innerHTML = `<span>${cup}</span><div><small>+${badge.xp} XP · ${local('Уровень','Level')} ${lvl}</small><strong>${badge.title()}</strong>${bonus}</div>`
    toast.hidden = false
    timer = setTimeout(()=>{
      toast.hidden = true
      timer = null
      notify()
    },3000)
  }
  // Native dialogs are above the page. Wait for the last one to close.
  document.addEventListener('close',notify,true)
  function track(id,item) {
    const badge = badges.find(b=>b.id === id)
    if (!badge || done(badge)) return
    if (choices[id]) {
      if (!choices[id].includes(item) || has(id,item)) return
      state[id].push(item)
    } else state[id]++
    save()
    if (done(badge)) {
      queue.push({badge,lvl:level()})
      requestAnimationFrame(notify)
    }
  }

  function cards() {
    const items = badges.filter(b=>filter==='all' || done(b)===(filter==='earned'))
    panel.querySelector('.xp-grid').innerHTML = items.map(b=>{
      const earned = done(b)
      const tally = b.goal>1 ? `<small>${count(b)} / ${b.goal}</small>` : ''
      return `<li class="${earned?'xp-earned':''}">
        <div class="xp-badge">${icon(b.path)}</div>
        <div><h3>${b.title()}</h3><p>${b.hint()}</p>
          <div class="xp-meta">${earned?check:lock}
            <span>${earned ? local('Получено','Earned') : local('Закрыто','Locked')}</span>
            ${tally}<b>+${b.xp} XP</b>
          </div>
        </div></li>`
    }).join('') || `<li class="xp-empty">${filter==='earned'
      ? local('Начни с команды help в терминале.','Start with help in the terminal.')
      : local('Вся коллекция собрана!','Collection complete!')}</li>`
  }
  function render() {
    const lvl = level(), xp = experience()
    const rank = ranks.findLast(([n])=>n<=lvl)
    const next = ranks.find(([n])=>n>lvl)
    const total = badges.filter(done).length
    const title = r => local(r[1],r[2])
    const progress = next ? 100*(lvl-rank[0])/(next[0]-rank[0]) : 100
    const gap = next ? (next[0]-1)*100-xp : 0
    const tabs = {all:local('Все','All'),pending:local('Закрытые','Locked'),earned:local('Полученные','Earned')}
    panel.innerHTML = `<div class="xp-top"><h2 id="xp-title">${local('Мои достижения','My achievements')}</h2>
      <button type="button" class="xp-close" aria-label="${local('Закрыть','Close')}" autofocus>${icon('M6 6l12 12M6 18 18 6')}</button></div>
      <div class="xp-rank">
        <div class="xp-emblem">${cup}<b>LVL ${String(lvl).padStart(2,'0')}</b></div>
        <div class="xp-summary">
          <div><strong>${title(rank)}</strong><span>${xp} XP</span></div>
          <div class="xp-meter"><i style="width:${progress}%"></i></div>
          <p>${next ? local('До звания «'+title(next)+'» осталось '+gap+' XP',gap+' XP to '+title(next)) :
            local('Максимальный уровень достигнут','Maximum level reached')}</p>
        </div>
      </div>
      <div class="xp-prize">${next?lock:icon('M4 17 10 5l3 8 3-5 4 9z')}
        <span>${next?local('Секретная тема на 30-м уровне','Secret theme at level 30'):local('Тема «Полярная ночь»','Polar Night theme')}</span>
        ${next?'':`<button type="button" class="xp-theme" aria-pressed="${state.aurora}">${state.aurora?local('Выключить','Turn off'):local('Включить','Turn on')}</button>`}
      </div>
      <div class="xp-filter" role="group" aria-label="${local('Фильтр достижений','Filter achievements')}">
        ${Object.entries(tabs).map(([id,label])=>`<button type="button" data-filter="${id}" aria-pressed="${id===filter}">${label}</button>`).join('')}
        <span>${total} / ${badges.length}</span>
      </div>
      <ul class="xp-grid"></ul>
      <p class="xp-footnote">${persistent?local('Прогресс сохраняется в этом браузере.','Progress is saved in this browser.'):local('Хранилище недоступно. Прогресс сохранится до перезагрузки.','Storage unavailable. Progress lasts until you reload.')}</p>`
    cards()
  }
  function refresh() {
    document.documentElement.classList.toggle('polar-night',state.aurora)
    for (const trigger of triggers) {
      const label = local('Достижения','Achievements')
      trigger.hidden = false
      trigger.setAttribute('aria-controls',panel.id)
      if (trigger.classList.contains('xp-trigger')) {
        trigger.innerHTML = cup+`<span>${level()}</span>`
        trigger.title = label+' · '+local('Уровень ','Level ')+level()
        trigger.setAttribute('aria-label',trigger.title)
      } else trigger.textContent = label
    }
    if (panel.open) {
      const active = panel.querySelector('button:focus')
      const target = active?.dataset.filter ? '.xp-filter [aria-pressed=true]' :
        active?.classList.contains('xp-theme') ? '.xp-theme' : '.xp-close'
      const top = panel.scrollTop
      render()
      panel.scrollTop = top
      panel.querySelector(target)?.focus({preventScroll:true})
    }
  }
  function open() {
    if (document.querySelector('dialog[open]')) return
    filter = 'all'
    render()
    panel.showModal()
    panel.scrollTop = 0
  }
  panel.addEventListener('click',event=>{
    const button = event.target.closest('button')
    if (event.target===panel) {
      const rect = panel.getBoundingClientRect()
      if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) panel.close()
    }
    if (!button) return
    if (button.classList.contains('xp-close')) panel.close()
    if (button.dataset.filter) {
      filter = button.dataset.filter
      panel.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
      cards()
    }
    if (button.classList.contains('xp-theme') && level()===30) {
      state.aurora = !state.aurora
      save()
    }
  })
  for (const trigger of triggers) trigger.addEventListener('click',open)
  document.addEventListener('portfolio:language',refresh)
  window.addEventListener('storage',e=>{ if (e.key===key || e.key===null) { read(); refresh() } })
  window.addEventListener('pageshow',e=>{ if (e.persisted) { read(); refresh() } })
  document.querySelectorAll('.career details').forEach(el=>el.addEventListener('toggle',()=>{if (el.open) track('story')}))
  document.querySelector('#flow-db')?.addEventListener('change',e=>{if (e.target.value==='PostgreSQL') track('sql')})
  document.querySelectorAll('#previous,#next').forEach(btn=>btn.addEventListener('click',()=>track('frame')))
  document.querySelector('.heatmap')?.addEventListener('click',e=>{if (e.target.closest('[data-month]')) track('stats')})
  read()
  refresh()
  window.portfolioAwards = {track,has,open,secrets}
})()
