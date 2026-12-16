(() => {
  const invite = document.querySelector('.pet-intro')
  const yard = document.querySelector('#roxy-yard')
  const pup = yard.querySelector('#roxy-pet')
  const ball = yard.querySelector('.flying-ball')
  const tools = yard.querySelector('.roxy-tools')
  const toss = yard.querySelector('#roxy-throw')
  const home = yard.querySelector('#roxy-home')
  const status = yard.querySelector('.roxy-status')
  const trip = document.querySelector('.journey-pin')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const local = (ru, en) => document.documentElement.lang === 'en' ? en : ru
  pup.append(invite.querySelector('svg').cloneNode(true))

  let mode = 'home', frame, petTimer, napTimer, scrollTimer, strollTimer
  let muted = false, inCar = false, pointer = null, lastActivity = 0
  let width, size, base, floor, sceneTimer
  let joy = 50
  function cheer(points) {
    joy = Math.min(100,joy+points)
  }
  document.addEventListener('portfolio:mood',event=>{
    const mood = joy===100 ? local('В полном восторге','Over the moon')
      : joy>=75 ? local('Хочет ещё поиграть','Ready for another game')
      : local('Рада знакомству','Happy to meet you')
    event.detail.report(mood+' · '+local('Счастье ','Happiness ')+joy+'%')
  })
  function measure() {
    width = yard.clientWidth
    size = pup.offsetWidth
    base = parseFloat(getComputedStyle(yard).paddingLeft)
    floor = yard.getBoundingClientRect().bottom
  }
  function move(x, y = 0) {
    pup.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)'
  }
  function stroke() {
    clearTimeout(petTimer)
    pup.classList.remove('happy','sleeping')
    void pup.offsetWidth
    pup.classList.add('happy')
    status.textContent = local('Рокси виляет хвостом.','Roxy is wagging her tail.')
    petTimer = setTimeout(() => {
      pup.classList.remove('happy')
      status.textContent = ''
    }, 860)
  }

  // Only moves and throws need animation frames. Cancel the previous action
  // before changing scenes, including changes to the viewport mid-throw.
  function stopMotion() {
    cancelAnimationFrame(frame)
    clearTimeout(sceneTimer)
    clearTricks()
    pup.classList.remove('running','carrying','facing-left')
    ball.setAttribute('hidden','')
    yard.classList.remove('playing','resting')
    toss.removeAttribute('aria-disabled')
  }
  function animate(duration, draw, done) {
    const start = performance.now()
    function step(now) {
      const t = Math.max(0, Math.min(1, (now - start) / duration))
      draw(t)
      if (t < 1) frame = requestAnimationFrame(step)
      else done()
    }
    step(start)
  }
  function rest(greet = true) {
    stopMotion()
    mode = 'ready'
    move(base)
    tools.hidden = false
    if (greet) stroke()
  }
  function leave() {
    stopMotion()
    mode = 'home'
    yard.hidden = true
    invite.classList.remove('away')
    clearTimeout(petTimer)
    pup.classList.remove('happy','sleeping')
    status.textContent = ''
    scheduleWalk()
  }
  function dismiss() {
    muted = true
    if (yard.contains(document.activeElement) && invite.getBoundingClientRect().bottom > 0) {
      invite.focus({preventScroll:true})
    }
    leave()
  }
  function enter(next) {
    stopMotion()
    clearTimeout(strollTimer)
    mode = next
    invite.classList.remove('sleeping')
    invite.classList.add('away')
    yard.hidden = false
    tools.hidden = true
    pup.classList.remove('sleeping')
    measure()
  }

  function summon(fromTerminal = false, focus = false) {
    muted = false
    activity()
    enter('greeting')
    if (focus) pup.focus({preventScroll:true})
    if (reduce.matches) return rest()
    // The terminal call greets the mouse first. Touch and keyboard users
    // get the same controls at ground level without needing a cursor.
    const target = fromTerminal && pointer
    const x = target ? Math.max(base, Math.min(width - size - base, target.x - size * .5)) : -size
    const y = target ? Math.min(0, Math.max(size - floor, target.y - floor - 6)) : 0
    const pause = target ? .36 : 0
    if (target) stroke()
    animate(target ? 1400 : 510, t => {
      const f = Math.max(0, (t - pause) / (1 - pause))
      pup.classList.toggle('running', f > 0)
      pup.classList.toggle('facing-left', f > 0 && x > base)
      move(x + (base - x) * f, y * (1 - f * f))
    }, rest)
  }

  function fetchBall() {
    if (mode !== 'ready') return
    measure()
    mode = 'fetch'
    clearTimeout(petTimer)
    pup.classList.remove('happy')
    const start = toss.querySelector('svg').getBoundingClientRect()
    yard.classList.add('playing')
    toss.setAttribute('aria-disabled','true')
    status.textContent = local('Рокси бежит за мячом.','Roxy is chasing the ball.')
    const finish = width - base - size
    const distance = finish - base
    const duration = Math.min(2200, 670 + distance * .85)
    const launch = start.left
    const end = finish + size * .8
    const top = Math.min(floor * .27, distance * .4, 195)
    const startY = start.bottom - floor
    if (!reduce.matches) ball.removeAttribute('hidden')
    // Throw, bounce, scoop up the ball, then carry it home.
    animate(reduce.matches ? 650 : duration * 2 + 450, t => {
      const returning = t >= .54
      const caught = t >= .49
      pup.classList.toggle('carrying', caught)
      if (reduce.matches) return
      if (!caught) {
        const f = Math.min(1, t / .41)
        const bounce = f < .72 ? f / .72 : (f - .72) / .28
        const rise = 4 * bounce * (1 - bounce) * top * (f < .72 ? 1 : .18)
        const bx = launch + (end - launch) * f
        const by = (1 - Math.min(1, f / .72)) * startY - rise
        ball.style.transform = 'translate(' + bx + 'px,' + by + 'px) rotate(' + (f * 570) + 'deg)'
      } else if (!ball.hasAttribute('hidden')) ball.setAttribute('hidden','')
      const run = returning ? 1 - (t - .54) / .46 : Math.min(1, Math.max(0, (t - .07) / .4))
      const dip = Math.max(0, 1 - Math.abs(t - .49) / .04)
      move(base + run * distance, dip * size * .13)
      trail(base + run * distance)
      pup.classList.toggle('facing-left', returning)
      pup.classList.toggle('running', run > 0 && run < 1)
    }, () => {
      cheer(15)
      window.portfolioAwards?.track('fetch')
      rest()
      status.textContent = local('Рокси принесла мяч!','Roxy brought the ball back!')
    })
  }

  const projects = document.querySelector('.intro .primary')
  const tech = [...document.querySelectorAll('.technology-strip .tech')]
  const surprise = yard.querySelector('#roxy-trick')
  let stolen, napSprite, lastPrint, printIndex=0, previousTrick
  const pick = list => list[Math.floor(Math.random()*list.length)]
  const visible = node => {
    const rect = node.getBoundingClientRect()
    return rect.top >= 42 && rect.bottom < window.innerHeight - 8
  }
  function trail(x) {
    if (reduce.matches || x<0 || x>width-size || Math.abs(lastPrint-x)<size*.74) return
    lastPrint = x
    const footprint = document.createElement('i')
    footprint.className = 'paw-print'
    footprint.style.left = (x+size*.4)+'px'
    footprint.style.bottom = (++printIndex%2 ? 3 : 12)+'px'
    yard.prepend(footprint)
    setTimeout(()=>footprint.remove(),1300)
  }
  function clearTricks() {
    stolen?.classList.remove('stolen')
    stolen = null
    napSprite?.remove()
    napSprite = null
    yard.querySelectorAll('.trophy,.paw-print,.loot').forEach(node=>node.remove())
    pup.classList.remove('racer')
    lastPrint = undefined
  }
  function finishTrick(keepPlaying) {
    if (!keepPlaying) return leave()
    yard.hidden = false
    measure()
    rest()
    if (!document.querySelector('dialog[open]')) surprise.focus({preventScroll:true})
  }
  function stroll(race, done) {
    enter('walk')
    pup.classList.toggle('racer',race)
    pup.classList.add('running')
    const duration = Math.min(6800,2600+width*2.5)
    animate(race ? duration*.7 : duration, t=>{
      const x = -size + (width+size)*t
      move(x)
      trail(x)
    },done)
  }
  function napOnButton(done) {
    enter('nap')
    yard.hidden = true
    napSprite = document.createElement('span')
    napSprite.className = 'project-nap sleeping'
    napSprite.setAttribute('aria-hidden','true')
    napSprite.append(invite.querySelector('svg').cloneNode(true))
    projects.append(napSprite)
    sceneTimer = setTimeout(done,6500)
  }
  function deliverLogo(icon, steal, done) {
    enter('delivery')
    const logo = icon.querySelector('svg')
    const gift = logo.cloneNode(true)
    gift.classList.add('loot')
    gift.setAttribute('aria-hidden','true')
    pup.append(gift)
    const bubble = document.createElement('span')
    bubble.className = 'trophy'
    bubble.textContent = icon.textContent.trim()
    bubble.hidden = true
    yard.append(bubble)
    const rect = logo.getBoundingClientRect()
    const from = rect.left + rect.width/2 - size*.12
    const y = rect.top + rect.height/2 + size*.3 - floor
    if (steal) stolen = logo
    function step(t) {
      const carrying = !steal || t>=.46
      gift.style.display = carrying ? 'block' : 'none'
      stolen?.classList.toggle('stolen',carrying)
      pup.classList.toggle('facing-left',steal ? t<.53 : t<.52)
      if (steal) {
        const f = Math.max(0,Math.min(1,(t-.53)/.47))
        const inX = width + (from-width)*Math.min(1,t/.42)
        move(inX + (width+size-from)*f, y - 6*Math.sin(f*12))
        pup.classList.toggle('running', t<.42 || t>.53)
      } else {
        const f = Math.min(1,t/.5)
        const x = width + (base-width)*f
        move(x)
        trail(x)
        bubble.hidden = t<.52
        pup.classList.toggle('running',t<.5)
      }
    }
    animate(steal ? 5200 : 5100,step,done)
  }
  function trick(name, manual = true, keepPlaying = false) {
    const done = () => finishTrick(keepPlaying)
    if (manual) {
      cheer(5)
      muted = false
      activity()
      if (name==='vue' && !visible(tech[0])) tech[0].scrollIntoView({block:'center',behavior:'instant'})
      if (name==='nap' && !visible(projects)) projects.scrollIntoView({block:'center',behavior:'instant'})
    }
    previousTrick = name
    if (name==='nap') return napOnButton(done)
    if (reduce.matches) {
      enter('walk')
      pup.classList.toggle('racer',name==='race')
      move(base)
      if (name!=='race') {
        const icon = (name==='vue' ? tech[0] : pick(tech)).querySelector('svg').cloneNode(true)
        icon.classList.add('loot')
        pup.append(icon)
      }
      sceneTimer = setTimeout(done,2400)
      return
    }
    if (name==='vue' || name==='tech') return deliverLogo(name==='vue' ? tech[0] : pick(tech),name==='vue',done)
    stroll(name==='race',done)
  }
  function chooseTrick() {
    const variants = ['race','tech']
    if (visible(tech[0])) variants.push('vue')
    if (visible(projects)) variants.push('nap')
    return pick(variants.filter(v=>v!==previousTrick))
  }
  surprise.addEventListener('click',()=>trick(chooseTrick(),true,true))
  document.addEventListener('portfolio:trick',e=>trick(e.detail))

  function scheduleWalk() {
    clearTimeout(strollTimer)
    if (mode!=='home' || muted || inCar || reduce.matches || document.hidden) return
    strollTimer = setTimeout(()=>{
      if (document.querySelector('dialog[open],nav.open') || performance.now()-lastActivity>24000) {
        scheduleWalk()
        return
      }
      trick(Math.random()<.25 ? 'walk' : chooseTrick(),false)
    }, 24000 + Math.random()*25000)
  }
  function activity() {
    lastActivity = performance.now()
    if (napTimer) return
    yard.classList.remove('resting')
    pup.classList.remove('sleeping')
    invite.classList.remove('sleeping')
    function nap() {
      const remaining = lastActivity + 26000 - performance.now()
      if (remaining > 0) {
        napTimer = setTimeout(nap,remaining)
        return
      }
      napTimer = null
      if (mode === 'home') invite.classList.add('sleeping')
      if (mode === 'ready') {
        pup.classList.add('sleeping')
        yard.classList.add('resting')
      }
    }
    napTimer = setTimeout(nap,26000)
  }

  invite.addEventListener('click', e => summon(false, !e.detail))
  document.addEventListener('portfolio:roxy', () => summon(true,true))
  pup.addEventListener('click', () => {
    if (mode === 'walk' || mode === 'delivery') summon()
    else if (mode === 'ready') {
      cheer(10)
      window.portfolioAwards?.track('pet')
      stroke()
    }
  })
  toss.addEventListener('click',fetchBall)
  home.addEventListener('click',dismiss)
  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') pointer = {x:e.clientX, y:e.clientY}
    activity()
  }, {passive:true})
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') pointer = null
    activity()
  }, {passive:true})
  document.addEventListener('keydown', e => {
    activity()
    if (e.key === 'Escape' && mode!=='home' && !document.querySelector('dialog[open],nav.open')) dismiss()
  })
  window.addEventListener('scroll', () => {
    activity()
    if (mode==='delivery' && stolen && !visible(tech[0])) leave()
    if (yard.hidden) return
    yard.classList.add('scrolling')
    clearTimeout(scrollTimer)
    scrollTimer = setTimeout(() => yard.classList.remove('scrolling'), 250)
  }, {passive:true})
  function refresh() {
    if (['walk','nap','delivery'].includes(mode)) leave()
    else if (!yard.hidden) {
      measure()
      status.textContent = ''
      rest(false)
    }
    scheduleWalk()
  }
  window.addEventListener('resize',refresh)
  reduce.addEventListener('change',refresh)
  document.addEventListener('visibilitychange',refresh)
  function labels() {
    surprise.title = local('Сюрприз от Рокси','Roxy’s surprise')
    surprise.setAttribute('aria-label',surprise.title)
    invite.title = invite.getAttribute('aria-label')
    home.title = home.getAttribute('aria-label')
    pup.title = pup.getAttribute('aria-label')
  }
  labels()
  document.addEventListener('portfolio:language',() => {
    labels()
    refresh()
  })
  new IntersectionObserver(([entry]) => {
    inCar = entry.isIntersecting
    if (inCar && mode!=='home') leave()
    scheduleWalk()
  }, {threshold:0}).observe(trip)
  activity()
})()
