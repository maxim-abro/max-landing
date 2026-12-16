(() => {
  const race = document.querySelector('#racing')
  const find = selector => race.querySelector(selector)
  const local = (ru, en) => document.documentElement.lang === 'en' ? en : ru
  const tabs = [...race.querySelectorAll('[role=tab]')]
  const track = find('#race-line')
  const play = find('#lap-play')
  const seek = find('#lap-seek')
  const rate = find('#lap-rate')
  const clock = find('#lap-clock')
  const revs = find('#rpm-bar')
  const gas = find('.gas')
  const brake = find('.brake')
  const start = find('#launch')
  const lights = [...race.querySelectorAll('.starting-lights i')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let lap, position = 0, speedFactor = 1, frame = 0, lastTick = 0, playing = false

  // Spa-Francorchamps. Distances are measured along the projected SVG line
  // and scaled to the official 7,004 m lap. These are simulated instruments.
  const metres = 7004
  const splits = [2136, 4999] // About 145 m before T5 and 48 m before T15.
  const sections = [
    [0, 'Start / Finish'], [125, 'La Source'], [795, 'Eau Rouge'],
    [975, 'Raidillon'], [1280, 'Kemmel'], [2170, 'Les Combes'],
    [2430, 'Malmedy'], [2730, 'Bruxelles'], [3040, 'Jacky Ickx'],
    [3500, 'Pouhon'], [4180, 'Fagnes'], [4670, 'Campus'],
    [4930, 'Paul Frère'], [5440, 'Blanchimont'], [6440, 'Bus Stop'],
    [6760, 'Start / Finish']
  ]
  const sectionName = find('#track-section')
  const distanceReadout = find('#lap-distance')
  const sector = find('#sector')
  const trail = find('#lap-trail')
  const markers = [find('#car-dot'),find('#car-halo')]

  // Limit corner speed by curvature, then propagate braking backwards and
  // acceleration forwards across the finish line. All instruments share this clock.
  function simulateLap() {
    const n = 1200
    const length = track.getTotalLength()
    const step = metres / n
    const points = Array.from({length:n}, (_,i) => track.getPointAtLength(length*i/n))
    const at = i => points[(i+n)%n]
    const distance = (a,b) => Math.hypot(b.x-a.x,b.y-a.y)
    const acceleration = v => Math.max(1.5, 12 - 11*(v/92)**2)
    const speed = points.map((b,i) => {
      const a = at(i-6), c = at(i+6)
      const cross = Math.abs((b.x-a.x)*(c.y-b.y) - (b.y-a.y)*(c.x-b.x))
      const radius = distance(a,b)*distance(b,c)*distance(a,c)/(2*cross || 1e-8)
      const radiusMetres = radius*metres/length
      // Approximate the extra grip in fast bends without overdriving hairpins.
      const lateralLimit = Math.min(49, 18 + .22*radiusMetres)
      return Math.max(18,Math.min(92,Math.sqrt(lateralLimit*radiusMetres)))
    })
    for (let pass=0; pass<2; pass++) {
      for(let i=n-1; i>=0; i--) {
        speed[i] = Math.min(speed[i], Math.sqrt(speed[(i+1)%n]**2 + 2*step*37))
      }
      for(let i=0; i<n; i++) {
        const j=(i+1)%n
        speed[j] = Math.min(speed[j], Math.sqrt(speed[i]**2 + 2*step*acceleration(speed[i])))
      }
    }
    const times = [0]
    const pedals = speed.map((v,i) => {
      const next = speed[(i+1)%n]
      times.push(times[i] + 2000*step/(v+next))
      const force = (next*next - v*v)/(2*step)
      return force < -1 ? force/37 : Math.min(1,Math.max(0,force/acceleration(v)) + (v/92)**3)
    })
    const duration = times[n]
    function sample(time) {
      let lo = 0, hi = n
      while (hi-lo>1) {
        const mid = (lo+hi)>>1
        if(times[mid]<=time) lo=mid
        else hi=mid
      }
      const fraction = Math.min(1,(time-times[lo])/(times[hi]-times[lo]))
      const interpolate = values => values[lo]+(values[hi%n]-values[lo])*fraction
      const progress = (lo+fraction)/n
      const kmh = Math.round(interpolate(speed)*3.6)
      const ratios = [100,133,164,197,230,263,296,334]
      const gear = ratios.findIndex(limit=>kmh<=limit) + 1
      const rpm = Math.round(12400 * kmh / ratios[gear-1])
      const power = interpolate(pedals)
      // Reuse the sampled points instead of remeasuring every SVG curve each frame.
      const p=at(lo), q=at(hi)
      const point = {x:p.x+(q.x-p.x)*fraction, y:p.y+(q.y-p.y)*fraction}
      return { progress, kmh, gear, rpm, power, point }
    }
    return {duration,length,sample}
  }

  const timecode = ms => Math.floor(ms/60000) + ':' +
    String(Math.floor(ms/1000)%60).padStart(2,'0') + '.' + String(Math.floor(ms%1000)).padStart(3,'0')
  function pedal(node,amount) {
    const percent = Math.round(Math.max(0,amount)*100)+'%'
    node.querySelector('i').style.width = percent
    node.querySelector('b').textContent = percent
  }
  function drawLap() {
    const {progress,kmh,gear,rpm,power,point} = lap.sample(position)
    for (const marker of markers) {
      marker.setAttribute('cx',point.x)
      marker.setAttribute('cy',point.y)
    }
    trail.style.strokeDasharray = (progress*lap.length)+' '+lap.length
    find('#speed').textContent = kmh
    find('#gear').textContent = gear
    find('#rpm').textContent = rpm
    revs.style.width = (rpm/125)+'%'
    const travelled = Math.round(progress*metres)
    const name = sections.findLast(([start])=>travelled>=start)[1]
    sectionName.textContent = name==='Start / Finish' ? local('Старт / финиш',name) : name
    sector.textContent = travelled<splits[0] ? 'S1' : travelled<splits[1] ? 'S2' : 'S3'
    distanceReadout.textContent = travelled+' / '+metres+local(' м',' m')
    clock.textContent = timecode(position)
    pedal(gas,power)
    pedal(brake,-power)
    seek.value = Math.round(position)
    seek.setAttribute('aria-valuetext',clock.textContent)
    seek.style.setProperty('--played',(position/lap.duration*100)+'%')
  }
  function tick(now) {
    if (!playing) return
    position = (position+Math.max(0,now-lastTick)*speedFactor)%lap.duration
    lastTick = now
    drawLap()
    frame = requestAnimationFrame(tick)
  }
  function togglePlay(active) {
    cancelAnimationFrame(frame)
    playing = active
    play.setAttribute('aria-label',active ? local('Пауза','Pause') : local('Воспроизвести','Play'))
    play.querySelector('use').setAttribute('href',active ? '#pause' : '#play')
    if (active) {
      lastTick = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  play.addEventListener('click',()=>togglePlay(!playing))
  find('#lap-reset').addEventListener('click',()=>{position=0;drawLap()})
  seek.addEventListener('input',()=>{
    togglePlay(false)
    window.portfolioAwards?.track('lap')
    position = Math.min(Number(seek.value),lap.duration)
    drawLap()
  })
  rate.addEventListener('click',()=>{
    window.portfolioAwards?.track('lap')
    speedFactor = speedFactor===4 ? 1 : speedFactor*2
    rate.textContent = speedFactor+'×'
    rate.setAttribute('aria-label',local('Скорость воспроизведения','Playback speed')+' '+rate.textContent)
  })

  // Five red lights. A fixed sequence is followed by a random hold.
  // Clock the response from the animation frame that actually clears the lights.
  const pad = find('.start-pad')
  const statsKey = 'roxy-racing.starts.v1'
  let phase = 'ready', timer, lightFrame, goTime = 0
  let best = null, results = []
  const validTime = n=>Number.isSafeInteger(n) && n>0 && n<=10000
  try {
    const saved = JSON.parse(localStorage.getItem(statsKey))
    if (validTime(saved?.best)) best=saved.best
    if (Array.isArray(saved?.results)) results=saved.results.filter(validTime).slice(-5)
  } catch {}
  const format = n => n ? n+local(' мс',' ms') : '—'
  function renderStats() {
    find('#best-result').textContent = format(best)
    find('#recent-result').textContent = format(results.at(-1))
    find('#average-result').textContent = format(results.length && Math.round(results.reduce((sum,n)=>sum+n,0)/results.length))
  }
  function lit(count) {
    lights.forEach((light,i)=>light.classList.toggle('on',i<count))
  }
  function clearSequence() {
    clearTimeout(timer)
    cancelAnimationFrame(lightFrame)
    lit(0)
  }
  function message(state, title, note, action) {
    phase = pad.dataset.phase = state
    find('#signal').textContent = title
    find('#race-note').textContent = note
    start.textContent = action
  }
  function ready() {
    clearSequence()
    message('ready',local('Пять огней','Five lights'),
      local('Нажми, как только погаснут все пять огней.','React as soon as all five lights go out.'),
      local('Начать','Start'))
    renderStats()
  }
  function fail(early) {
    clearSequence()
    message('miss',early ? local('Фальстарт','False start') : local('Время вышло','Time’s up'),
      early ? local('Дождись, пока погаснут все огни.','Wait until all lights go out.') :
        local('На старт есть 10 секунд.','You have 10 seconds to react.'),
      local('Ещё раз','Try again'))
  }
  function countdown(n) {
    lit(n)
    if(n<5) {
      timer = setTimeout(()=>countdown(n+1),760)
      return
    }
    timer = setTimeout(()=>{
      lightFrame = requestAnimationFrame(()=>{
        lit(0)
        message('go',local('Старт!','Go!'),local('Жми сейчас!','React now!'),local('Поехали!','Go!'))
        goTime = performance.now()
        timer = setTimeout(()=>fail(false),10000)
      })
    },650 + Math.random()*2450)
  }
  function respond(event) {
    if (!race.open || find('#start').hidden) return
    if (phase==='waiting') return fail(true)
    if (phase!=='go') {
      message('waiting',local('Внимание…','Get ready…'),
        local('Жди, пока погаснут огни.','Wait for the lights to go out.'),
        local('Ждать…','Wait…'))
      timer = setTimeout(()=>countdown(1),450)
      return
    }
    // Use the time of input rather than the end of event dispatch.
    const now = performance.now()
    const stamp = Math.abs(now-event.timeStamp)<1000 ? event.timeStamp : now
    const delta = stamp-goTime
    if (delta<0) return fail(true)
    if (delta>10000) return fail(false)
    const time = Math.max(1,Math.round(delta))
    clearSequence()
    const record = !best || time<best
    if (record) best=time
    results = [...results.slice(-4),time]
    window.portfolioAwards?.track('race')
    try { localStorage.setItem(statsKey,JSON.stringify({best,results})) } catch {}
    message('result',format(time),record ? local('Новый личный рекорд!','New personal best!') :
      time===best ? local('Повторил рекорд!','Matched your best!') : local('До рекорда не хватило ','Off your best by ')+format(time-best),
      local('Ещё раз','Try again'))
    renderStats()
  }
  // Score on press, not release. A keyboard or assistive click has no pointer detail.
  pad.addEventListener('pointerdown',event=>{
    if(event.button!==0 || !event.isPrimary) return
    if(!event.target.closest('#launch') && phase!=='waiting' && phase!=='go') return
    event.preventDefault()
    start.focus({preventScroll:true})
    respond(event)
  })
  start.addEventListener('click',event=>{ if(event.detail===0) respond(event) })
  race.addEventListener('keydown',event=>{
    if (find('#start').hidden || event.ctrlKey || event.altKey || event.metaKey) return
    if (event.code!=='Space' && !(event.key==='Enter' && event.target===start)) return
    if (event.target!==start && event.target.closest('.window-close')) return
    event.preventDefault()
    if (!event.repeat) respond(event)
  })

  function selectPanel(id,focusTab=false) {
    togglePlay(false)
    ready()
    for(const tab of tabs) {
      const selected = tab.getAttribute('aria-controls')===id
      tab.setAttribute('aria-selected',String(selected))
      tab.tabIndex = selected ? 0 : -1
      find('#'+tab.getAttribute('aria-controls')).hidden=!selected
    }
    if(id==='telemetry') {
      lap ||= simulateLap()
      seek.max=Math.round(lap.duration)
      find('#lap-length').textContent=timecode(lap.duration)
      drawLap()
      togglePlay(!reduced.matches)
    }
    const target = (focusTab || id==='telemetry') ? find('#tab-'+id) : start
    target.focus({preventScroll:true})
    race.scrollTop=0
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>selectPanel(tab.getAttribute('aria-controls')))
    tab.addEventListener('keydown',event=>{
      const to = {ArrowLeft:1-i, ArrowRight:1-i, Home:0, End:1}[event.key]
      if(to===undefined) return
      event.preventDefault()
      selectPanel(tabs[to].getAttribute('aria-controls'),true)
    })
  })
  function openRace(id) {
    if (document.querySelector('dialog[open]')) return
    race.showModal()
    selectPanel(id)
  }
  document.querySelectorAll('[data-race]').forEach(btn=>{
    btn.addEventListener('click',()=>openRace(btn.dataset.race))
  })
  document.addEventListener('portfolio:race',event=>openRace(event.detail==='start'?'start':'telemetry'))
  function stop() {
    togglePlay(false)
    ready()
  }
  race.addEventListener('close',stop)
  document.addEventListener('visibilitychange',()=>{if(document.hidden && race.open) stop()})
  window.addEventListener('pagehide',()=>{if(race.open) stop()})
  find('.window-close').addEventListener('click',()=>race.close())
  race.addEventListener('click',event=>{
    if (event.target!==race) return
    const r = race.getBoundingClientRect()
    if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) race.close()
  })
})()
