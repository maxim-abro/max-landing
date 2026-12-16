(() => {
  // A local terminal scene. Nothing is executed or sent to a server.
  const scene = document.createElement('dialog')
  scene.id = 'outage'
  scene.setAttribute('aria-labelledby','outage-title')
  scene.setAttribute('aria-describedby','outage-message')
  scene.innerHTML = `<div class="incident-stage">
    <div class="incident-card">
      <div class="incident-bar">
        <span class="incident-status"></span><span class="incident-demo"></span>
        <button type="button" class="window-close"><svg class="icon" aria-hidden="true"><use href="#dismiss"/></svg></button>
      </div>
      <div class="incident-body">
        <div class="incident-graph" aria-hidden="true">
          <strong></strong>
          <svg viewBox="0 0 300 65" preserveAspectRatio="none">
            <path class="incident-failure" d="M0 25h28l6-7 6 12 6-24 8 41 6-22h40l6-7 6 12 6-24 8 41 6-22h36l6-7 6 12 6-24 8 41 6-22h21l7 30h72"/>
            <path class="incident-success" d="M0 55h45l7-30h35l6-7 6 12 6-24 8 41 6-22h45l6-7 6 12 6-24 8 41 6-22h45l6-7 6 12 6-24 8 41 6-22h27"/>
          </svg>
        </div>
        <div aria-live="polite">
          <h2 id="outage-title"></h2>
          <p id="outage-message"></p>
        </div>
        <div class="incident-log" aria-hidden="true"></div>
        <button type="button" class="incident-action" autofocus>
          <svg class="icon" aria-hidden="true"><use href="#restart"/></svg><span></span>
        </button>
      </div>
    </div>
    <div class="incident-lane" aria-hidden="true">
      <div class="incident-dog"></div>
    </div>
  </div>`
  const get = selector => scene.querySelector(selector)
  const local = (ru,en) => document.documentElement.lang === 'en' ? en : ru
  const log = get('.incident-log')
  const dog = get('.incident-dog')
  const sprite = document.querySelector('.pet-intro .roxy-sprite').cloneNode(true)
  sprite.querySelector('.roxy-nod').insertAdjacentHTML('beforeend',`
    <g class="incident-kit" shape-rendering="crispEdges">
      <path fill="#363448" d="M40 15h7v4h3v9H36v-9h4z"/>
      <path fill="#e9f0ff" d="M41 15h5v4h-1v-3h-3v3h-1zM36 19h14v9H36z"/>
      <path fill="#abc2d7" d="M36 26h14v2H36zM37 18h12v1H37z"/>
      <path fill="#e43f5a" d="M42 20h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/>
    </g>`)
  dog.append(sprite)
  document.body.append(scene)
  let timer
  function report(lines) {
    clearTimeout(timer)
    log.replaceChildren()
    const append = () => {
      const row = document.createElement('div')
      row.textContent = lines.shift()
      log.append(row)
      if (lines.length) timer = setTimeout(append,460)
    }
    append()
  }
  function stage(restored) {
    scene.classList.toggle('restored',restored)
    dog.className = 'incident-dog '+(restored?'happy':'running')
    get('.incident-status').textContent = restored ? 'Production / Online' : 'Production / Offline'
    get('.incident-graph strong').textContent = restored ? '200' : '503'
    get('#outage-title').textContent = restored
      ? local('Продакшн спасён','Production restored')
      : local('Продакшн упал','Production is down')
    get('#outage-message').textContent = restored
      ? local('Рокси принесла аптечку. Можно идти на выходные.','Roxy brought the first aid kit. Enjoy the weekend.')
      : local('Пятница, 17:59. Рокси зовёт на помощь. Откати релиз!','Friday, 5:59 PM. Roxy needs help. Roll back the release!')
    get('.incident-action span').textContent = restored ? local('Вернуться на сайт','Back to the site') : 'Rollback'
    get('.incident-demo').textContent = local('Симуляция','Simulation')
    get('.window-close').setAttribute('aria-label',local('Закрыть','Close'))
    report(restored
      ? ['$ rollback --stable','[OK]    API       200 OK','[OK]    Roxy      '+local('Аптечка доставлена','Kit delivered')]
      : ['$ deploy friday','[ERROR] API       503 Unavailable','[PANIC] Roxy      '+local('Гав! Гав! Гав!','Woof! Woof! Woof!')])
  }
  document.addEventListener('portfolio:outage',()=>{
    if (document.querySelector('dialog[open]')) return
    stage(false)
    scene.showModal()
    scene.scrollTop = 0
  })
  get('.incident-action').addEventListener('click',()=>{
    if (scene.classList.contains('restored')) return scene.close()
    stage(true)
    window.portfolioAwards?.track('rollback')
  })
  get('.window-close').addEventListener('click',()=>scene.close())
  scene.addEventListener('close',()=>clearTimeout(timer))
  window.addEventListener('pagehide',()=>{ if (scene.open) scene.close() })
})()
