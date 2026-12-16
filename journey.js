(() => {
  const section = document.querySelector('#journey')
  const pin = section.querySelector('.journey-pin')
  const strip = section.querySelector('.route-track')
  const stops = section.querySelector('.route-stops')
  const road = strip.querySelector('.asphalt')
  const car = road.querySelector('.car-marker')
  const scenes = section.querySelector('.scenes')
  const card = section.querySelector('.city-card')
  const places = [
    ['moscow', 'Москва', 'Moscow', 'Кремль и собор Василия Блаженного', 'The Kremlin and St. Basil’s Cathedral'],
    ['volgograd', 'Волгоград', 'Volgograd', 'Мамаев курган · «Родина-мать зовёт!»', 'Mamayev Kurgan · The Motherland Calls'],
    ['elista', 'Элиста', 'Elista', 'Золотая обитель Будды Шакьямуни', 'Golden Abode of Buddha Shakyamuni'],
    ['makhachkala', 'Махачкала', 'Makhachkala', 'Вид с Тарки-Тау на Каспийское море', 'The Caspian Sea from Mount Tarki-Tau'],
    ['grozny', 'Грозный', 'Grozny', 'Мечеть «Сердце Чечни» и Грозный-Сити', 'Heart of Chechnya Mosque and Grozny City'],
    ['kmv', 'Кавминводы', 'Kavminvody', 'Пятигорск · беседка «Эолова арфа»', 'Pyatigorsk · Aeolian Harp pavilion']
  ]
  const last = places.length - 1
  const pad = n => String(n).padStart(2, '0')
  let current = -1
  const buttons = places.map(([id], index) => {
    const img = new Image(1122, 462)
    img.alt = ''
    img.decoding = 'async'
    img.fetchPriority = 'low'
    img.src = 'assets/route/' + id + '.webp'
    scenes.append(img)
    const button = document.createElement('button')
    button.type = 'button'
    button.addEventListener('click', () => travel(index))
    stops.append(button)
    return button
  })

  function show(index, refresh = false) {
    if (current === index && !refresh) return
    const language = document.documentElement.lang === 'en' ? 2 : 1
    const place = places[index]
    const direction = index < current ? -1 : 1
    current = index
    if (visible) window.portfolioAwards?.track('route', current)
    strip.style.setProperty('--progress', index * 100 / last + '%')
    // The SVG tyres are 46 units across in a 300-unit viewBox.
    if (!refresh && car.offsetWidth) {
      const travel = road.offsetWidth * index / last
      const circumference = Math.PI * car.offsetWidth * 46 / 300
      strip.style.setProperty('--turn', travel / circumference + 'turn')
    }
    buttons.forEach((button, i) => {
      button.classList.toggle('visited', i < index)
      if (i === index) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
      const name = places[i][language]
      button.textContent = i === last && language === 1 ? 'КМВ' : name
      button.setAttribute('aria-label', name)
      scenes.children[i].className = i === index ? 'here' : i < index ? 'past' : 'ahead'
    })
    card.style.setProperty('--direction', direction)
    card.innerHTML = '<div><span class="mono">' + pad(index + 1) + ' / ' + pad(places.length) +
      '</span><h3>' + place[language] + '</h3><p>' + place[language + 2] + '</p></div>'
  }

  // Scroll distance belongs only to the pinned section. Native scrolling also
  // handles touch, trackpads, keyboard and leaving the start/end of the route.
  const interval = () => Math.max(1, (section.offsetHeight - pin.offsetHeight) / last)
  function travel(index) {
    const top = window.scrollY + section.getBoundingClientRect().top
    window.scrollTo({ top:top + interval() * index, behavior:'instant' })
    show(index)
  }
  stops.addEventListener('keydown', event => {
    const i = buttons.indexOf(event.target)
    const next = {Home:0, End:last, ArrowLeft:i-1, ArrowRight:i+1}[event.key]
    if (next === undefined) return
    event.preventDefault()
    const to = Math.max(0, Math.min(last, next))
    buttons[to].focus({preventScroll:true})
    travel(to)
  })

  // Only count stops while the illustration is actually on screen.
  let visible = false
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.35
    if (visible && current >= 0) window.portfolioAwards?.track('route', current)
  }, {threshold:0.35}).observe(scenes)

  let pending = false
  function sync() {
    pending = false
    const offset = -section.getBoundingClientRect().top
    const progress = offset / interval()
    // Leave room to see both endpoints before the sticky panel releases.
    show(Math.max(0, Math.min(last, Math.round(progress))))
  }
  function queueSync() {
    if (!pending) requestAnimationFrame(sync)
    pending = true
  }
  window.addEventListener('scroll', queueSync, {passive:true})
  window.addEventListener('resize', queueSync)
  window.addEventListener('pageshow', queueSync)
  document.addEventListener('portfolio:language', () => {
    show(current, true)
    queueSync()
  })
  sync()
})()
