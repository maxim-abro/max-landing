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
  let width, size, base, floor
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
      pup.classList.toggle('facing-left', returning)
      pup.classList.toggle('running', run > 0 && run < 1)
    }, () => {
      rest()
      status.textContent = local('Рокси принесла мяч!','Roxy brought the ball back!')
    })
  }

  function scheduleWalk() {
    clearTimeout(strollTimer)
    if (mode !== 'home' || muted || inCar || reduce.matches || document.hidden) return
    strollTimer = setTimeout(() => {
      if (document.querySelector('dialog[open],nav.open') || invite.getBoundingClientRect().bottom > 0 ||
          performance.now() - lastActivity > 24000 || yard.classList.contains('scrolling')) {
        scheduleWalk()
        return
      }
      enter('walk')
      pup.classList.add('running')
      animate(Math.min(6800, 2600 + width * 2.5), t => move(-size + (width + size) * t), leave)
    }, 18000 + Math.random() * 17000)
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
    if (mode === 'walk') summon()
    else if (mode === 'ready') stroke()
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
    if (e.key === 'Escape' && !yard.hidden && !document.querySelector('dialog[open],nav.open')) dismiss()
  })
  window.addEventListener('scroll', () => {
    activity()
    if (yard.hidden) return
    yard.classList.add('scrolling')
    clearTimeout(scrollTimer)
    scrollTimer = setTimeout(() => yard.classList.remove('scrolling'), 250)
  }, {passive:true})
  function refresh() {
    if (mode === 'walk') leave()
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
    if (inCar && !yard.hidden) leave()
    scheduleWalk()
  }, {threshold:0}).observe(trip)
  activity()
})()
