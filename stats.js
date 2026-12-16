(() => {
  const $ = selector => document.querySelector(selector)
  const filter = $('#filter')
  const sync = $('#sync')
  const labels = [...document.querySelectorAll('[data-en]')]
  const langButtons = document.querySelectorAll('.languages button')
  const cacheKey = 'max.stats.public.v1'
  const account = 'maxim-abro'
  const sum = counts => Object.values(counts).reduce((a,b) => a+b,0)
  const tr = (ru,en) => document.documentElement.lang === 'en' ? en : ru
  const monthName = date => new Intl.DateTimeFormat(tr('ru','en'),{
    month:'long',year:'numeric',timeZone:'UTC'
  }).format(new Date(date+'-01'))
  let data = publicSnapshot, selected, message = ''
  function node(parent, tag, text='', style='') {
    const n = document.createElement(tag)
    n.textContent = text
    if (style) n.className = style
    parent.append(n)
    return n
  }
  function valid(snapshot) {
    return typeof snapshot?.date === 'string' && snapshot.date >= publicSnapshot.date &&
      Array.isArray(snapshot.repos) && snapshot.repos.length && snapshot.repos.every(r =>
        /^[a-zA-Z0-9._-]+$/.test(r.name) && Number.isInteger(r.stars) &&
        r.commits && Object.entries(r.commits).every(([d,n]) =>
          /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isInteger(n) && n>0))
  }
  function details(month, repos, target) {
    selected = month
    const box = $('#month')
    box.replaceChildren()
    const counts = {}
    const names = []
    for (const repo of repos) {
      let count = 0
      for (const [day,n] of Object.entries(repo.commits)) {
        if (!day.startsWith(month)) continue
        counts[day] = (counts[day] || 0) + n
        count += n
      }
      if (count) names.push(repo.name+' × '+count)
    }
    node(box,'b',monthName(month))
    node(box,'span',tr('Коммитов ','Commits ')+sum(counts)+'  ·  '+tr('Дней ','Days ')+Object.keys(counts).length)
    node(box,'small',names.join('  ·  ') || tr('Коммитов не было','No commits'))
    for (const cell of document.querySelectorAll('.heatmap button')) {
      cell.setAttribute('aria-pressed',String(cell===target))
      cell.tabIndex = cell===target ? 0 : -1
    }
  }
  function heatmap() {
    const box = $('.heatmap')
    box.replaceChildren()
    const repos = data.repos.filter(r=>!filter.value || filter.value===r.name)
    const totals = {}
    for (const r of repos) for (const [date,n] of Object.entries(r.commits)) {
      const month = date.slice(0,7)
      totals[month] = (totals[month] || 0) + n
    }
    const dates = Object.keys(totals).sort()
    const until = data.date.slice(0,7)
    const first = Math.min(...data.repos.flatMap(r=>Object.keys(r.commits).map(d=>Number(d.slice(0,4)))),Number(until.slice(0,4)))
    if (!selected || selected > until) selected = dates.at(-1) || until
    const names = tr('янв фев мар апр май июн июл авг сен окт ноя дек','Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ')
    node(box,'span')
    for (const name of names) node(box,'span',name)
    const cells = []
    for (let year=first;year<=Number(until.slice(0,4));year++) {
      node(box,'span',year)
      for (let m=1;m<=12;m++) {
        const month = year+'-'+String(m).padStart(2,'0')
        if (month>until) break
        const n = totals[month] || 0
        const b = node(box,'button',n || '',n>15 ? 'l4' : n>6 ? 'l3' : n>2 ? 'l2' : n ? 'l1' : '')
        b.title = monthName(month)+' · '+tr('коммитов ','commits ')+n
        b.setAttribute('aria-label',b.title)
        b.dataset.month = month
        b.addEventListener('click',()=>details(month,repos,b))
        cells.push(b)
      }
    }
    box.onkeydown = e => {
      const delta = {ArrowDown:12,ArrowUp:-12,ArrowLeft:-1,ArrowRight:1}[e.key]
      if (!delta) return
      e.preventDefault()
      const next = cells[cells.indexOf(e.target)+delta]
      if (next) { next.focus(); next.click() }
    }
    const target = cells.find(b=>b.dataset.month===selected) || cells.at(-1)
    details(target.dataset.month,repos,target)
  }
  function feedback() {
    $('.sync-feedback').textContent = message==='error'
      ? tr('GitHub не ответил. Сохранены данные за указанную дату.','GitHub is unavailable. Showing the saved snapshot.')
      : message==='loading' ? tr('Получаю данные из открытых репозиториев…','Loading public repositories…')
      : message==='done' ? tr('Данные обновлены.','Stats refreshed.') : ''
  }
  function render() {
    const repos = [...data.repos].sort((a,b)=>sum(b.commits)-sum(a.commits))
    $('#stamp').textContent = new Date(data.date+'T00:00Z').toLocaleDateString(tr('ru-RU','en-GB'),{timeZone:'UTC'})
    $('#repo-count').textContent = repos.length
    $('#commits').textContent = repos.reduce((n,r)=>n+sum(r.commits),0)
    $('#days').textContent = new Set(repos.flatMap(r=>Object.keys(r.commits))).size
    $('#stars').textContent = repos.reduce((n,r)=>n+r.stars,0)
    const ranking = $('.ranking')
    ranking.replaceChildren()
    const choice = filter.value
    filter.setAttribute('aria-label',tr('Репозиторий','Repository'))
    filter.replaceChildren(new Option(tr('Все проекты','All projects'),''))
    for (const r of repos) {
      filter.add(new Option(r.name,r.name))
      const row = node(ranking,'a')
      row.href = 'https://github.com/'+account+'/'+encodeURIComponent(r.name)
      row.target = '_blank'
      row.rel = 'noopener noreferrer'
      node(row,'span',r.name)
      if (r.language) node(row,'small',r.language)
      node(row,'b',sum(r.commits))
      row.style.setProperty('--share', (100*sum(r.commits)/Math.max(sum(repos[0].commits),1))+'%')
    }
    if (repos.some(r=>r.name===choice)) filter.value = choice
    heatmap()
    feedback()
  }

  // Refresh only on request and replace the saved copy only after all pages succeed.
  async function pages(path, signal, emptyAllowed=false) {
    const rows = []
    for (let page=1; ; page++) {
      const url = new URL(path,'https://api.github.com')
      url.searchParams.set('per_page','100')
      url.searchParams.set('page',page)
      const response = await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
      if (emptyAllowed && response.status===409 && page===1) return []
      if (!response.ok) throw Error('HTTP '+response.status)
      const part = await response.json()
      rows.push(...part)
      if (part.length<100) return rows
    }
  }
  sync.addEventListener('click',async()=>{
    sync.disabled = true
    message = 'loading'
    feedback()
    const controller = new AbortController()
    const timeout = setTimeout(()=>controller.abort(),30000)
    try {
      const list = await pages('/users/'+account+'/repos?type=owner&sort=full_name',controller.signal)
      const repos = []
      for (const r of list) {
        if (r.private!==false || r.owner.login!==account) continue
        const commits = {}
        const rows = await pages('/repos/'+account+'/'+encodeURIComponent(r.name)+'/commits',controller.signal,true)
        for (const row of rows) {
          const day = row.commit.committer.date.slice(0,10)
          commits[day] = (commits[day] || 0) + 1
        }
        repos.push({name:r.name,language:r.language,stars:r.stargazers_count,commits})
      }
      const fresh = {date:new Date().toISOString().slice(0,10),repos}
      if (!valid(fresh)) throw Error('Missing or outdated snapshot')
      data = fresh
      try { localStorage.setItem(cacheKey,JSON.stringify(data)) } catch {}
      message = 'done'
      render()
    } catch {
      message = 'error'
      feedback()
    } finally {
      clearTimeout(timeout)
      sync.disabled = false
    }
  })
  function language(code) {
    document.documentElement.lang = code
    document.dispatchEvent(new Event('portfolio:language'))
    document.title = tr('Статистика разработчика · Максим Абросимов','Developer stats · Maxim Abrosimov')
    for (const button of langButtons) button.setAttribute('aria-pressed',String(button.lang===code))
    for (const label of labels) label.textContent = label.dataset[code]
    render()
  }
  for (const label of labels) label.dataset.ru = label.textContent
  for (const button of langButtons) button.addEventListener('click',()=>{
    try { localStorage.setItem('lang',button.lang) } catch {}
    language(button.lang)
  })
  filter.addEventListener('change',()=>{selected=null;heatmap()})
  let lang = 'ru'
  try {
    if (localStorage.getItem('lang')==='en') lang='en'
    const saved = JSON.parse(localStorage.getItem(cacheKey))
    if (valid(saved)) data=saved
  } catch {}
  language(lang)
})()
