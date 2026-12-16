(() => {
  const panel = document.querySelector('#crm-demo')
  const get = selector => panel.querySelector(selector)
  const tr = (ru, en) => document.documentElement.lang === 'en' ? en : ru
  const examples = [
    ['Северный порт','Northern Port',1250,0,1,0],
    ['Точка света','Point of Light',480,1,2,1],
    ['Атлас Медиа','Atlas Media',920,2,0,0],
    ['Спектр','Spectrum',2350,3,3,3],
    ['Маяк Логистика','Beacon Logistics',680,0,2,2],
    ['Парк систем','Systems Park',840,3,1,0],
    ['Орбита','Orbit',1780,2,0,0],
    ['Метроном','Metronome',350,0,1,1],
    ['Терра Групп','Terra Group',2240,1,3,3],
    ['Контур Юг','South Outline',540,1,1,2],
    ['Северная линия','Northern Line',3250,0,2,1],
    ['Полюс Про','Pole Pro',750,2,1,0],
    ['Зелёный город','Green City',160,3,0,0],
    ['Вектор М','Vector M',1280,2,2,1],
    ['Широта','Latitude',970,1,3,3],
    ['Бюро Сфера','Sphere Bureau',410,3,2,1],
    ['Золотой мост','Golden Bridge',1640,2,1,0],
    ['Модуль Сервис','Module Service',250,0,0,0],
    ['Лаборатория 17','Lab 17',560,1,2,2],
    ['Линия связи','Signal Line',2100,3,3,3]
  ]
  const managers = () => tr(['Анна С.','Денис К.','Ирина В.','Павел Ю.'],['Anna S.','Denis K.','Irina V.','Pavel Y.'])
  const stages = () => tr(['Заявка','Переговоры','Договор','Завершена'],['New','Negotiation','Contract','Won'])
  const statuses = () => tr(['Черновик','На согласовании','На доработке','Согласован'],['Draft','In review','Needs changes','Approved'])
  const labels = () => tr({
    name:'Клиент', stage:'Этап сделки', amount:'Сумма', owner:'Менеджер', status:'Договор', id:'Номер', date:'Создана'
  },{
    name:'Client', stage:'Stage', amount:'Amount', owner:'Sales rep', status:'Contract', id:'Deal ID', date:'Created'
  })
  const data = examples.map(([ru,en,amount,owner,stage,status],i) => ({
    id:1048-i, name:() => tr(ru,en), amount:amount*1000, owner, stage, status,
    date:Date.UTC(2026,9,28-i), log:[], initialStage:stage
  }))
  const formatMoney = n => new Intl.NumberFormat(tr('ru-RU','en-US')).format(n) + ' ₽'
  const value = (row,k) => ({
    name:row.name(), id:'#'+row.id, amount:formatMoney(row.amount), owner:managers()[row.owner],
    stage:stages()[row.stage], status:statuses()[row.status], date:new Date(row.date).toLocaleDateString(tr('ru-RU','en-GB'),{timeZone:'UTC'})
  })[k]
  const icons = {
    search:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
    filters:'<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
    columns:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
    csv:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    doc:'<path d="M6 2h8l5 5v15H5V2zM13 2v6h6M9 12h6m-6 4h6"/>'
  }
  const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`
  const defaults = ['name','stage','amount','owner','status']
  const allKeys = Object.keys(labels())
  let visible = defaults.slice()
  try {
    const saved = JSON.parse(localStorage.getItem('portfolio.crm.columns'))
    if (Array.isArray(saved) && saved.includes('name')) visible = allKeys.filter(k=>saved.includes(k))
  } catch {}
  const pageSize = 5
  let page = 0, order = '', direction = 1, filtered = []
  const fields = ['stage','owner','minimum','maximum']
  function select(key, options) {
    return `<label>${labels()[key]}<select id="deal-${key}"><option value="">${tr('Все','All')}</option>${options.map((label,i)=>`<option value="${i}">${label}</option>`).join('')}</select></label>`
  }
  function shell() {
    const search = tr('Клиент, номер или менеджер','Client, ID or sales rep')
    const hint = matchMedia('(max-width: 370px)').matches ? tr('Поиск сделок','Find deals') : search
    const previous = [...panel.querySelectorAll('input:not([type=checkbox]), select')].map(el=>[el.id,el.value])
    panel.innerHTML = `
      <div class="crm-head"><strong>${tr('Сделки','Deals')}</strong><span>${tr('Вымышленные данные','Fictional data')}</span></div>
      <div class="crm-tools">
        <label class="deal-search">${icon('search')}<input type="search" id="deal-query" placeholder="${hint}" aria-label="${search}"></label>
        <button class="tool" data-toggle="filters" aria-expanded="false" aria-controls="deal-filters">${icon('filters')}${tr('Фильтры','Filters')}<span id="filter-count"></span></button>
        <button class="tool" data-toggle="columns" aria-expanded="false" aria-controls="deal-columns">${icon('columns')}${tr('Колонки','Columns')}</button>
        <button class="tool" id="deal-csv" title="${tr('Скачать выборку в CSV','Export results to CSV')}">${icon('csv')}CSV</button>
      </div>
      <div id="deal-filters" class="deal-panel" hidden>
        ${select('stage',stages())}${select('owner',managers())}
        <label>${tr('Сумма от, ₽','Min amount, ₽')}<input id="deal-minimum" type="number" min="0" inputmode="numeric" placeholder="0"></label>
        <label>${tr('Сумма до, ₽','Max amount, ₽')}<input id="deal-maximum" type="number" min="0" inputmode="numeric" placeholder="${tr('Без лимита','No limit')}"></label>
        <button class="plain" data-clear>${tr('Сбросить','Reset')}</button>
      </div>
      <div id="deal-columns" class="deal-panel" hidden>
        ${allKeys.slice(1).map(key=>`<label><input type="checkbox" value="${key}" ${visible.includes(key)?'checked':''}>${labels()[key]}</label>`).join('')}
        <button class="plain" id="default-columns">${tr('По умолчанию','Defaults')}</button>
      </div>
      <div class="deals-scroll" tabindex="0" role="region" aria-label="${tr('Таблица сделок','Deals table')}">
        <table><thead></thead><tbody></tbody></table>
      </div>
      <div class="deal-foot">
        <div class="deal-total" role="status"></div>
        <button class="plain" data-clear hidden>${tr('Сбросить','Clear')}</button>
        <div class="pages" role="group" aria-label="${tr('Страницы','Pages')}"></div>
      </div>`
    for (const [id,val] of previous) get('#'+id).value = val
    render()
  }

  function cell(row,k) {
    const text = value(row,k)
    if (k === 'name') return `<button class="deal-open" aria-haspopup="dialog">${text}</button>`
    if (k === 'stage') return `<span class="deal-stage s${row.stage}">${text}</span>`
    if (k === 'status') return `<span class="deal-status s${row.status}">${icon('doc')}${text}</span>`
    return text
  }
  function render() {
    const focus = document.activeElement
    const key = focus?.dataset.sort, number = focus?.dataset.page
    const q = get('#deal-query').value.toLowerCase().trim().replaceAll('ё','е')
    const [stage,owner,min,max] = fields.map(k=>get('#deal-'+k).value)
    const active = [stage,owner,min,max].filter(Boolean).length
    filtered = data.filter(row => {
      const match = [row.name(), '#'+row.id, managers()[row.owner], String(row.amount)]
        .some(v => v.toLowerCase().replaceAll('ё','е').includes(q))
      return match && (stage==='' || row.stage===+stage) && (owner==='' || row.owner===+owner)
        && row.amount>=Number(min) && (max==='' || row.amount<=Number(max))
    })
    if (order) filtered.sort((a,b) => direction * (['name','owner'].includes(order)
      ? value(a,order).localeCompare(value(b,order),document.documentElement.lang)
      : a[order]-b[order]))
    const size = filtered.length, pages = Math.ceil(size/pageSize)
    page = Math.max(0, Math.min(page,pages-1))
    const start = page * pageSize, end = Math.min(start+pageSize,size)
    get('#filter-count').textContent = active || ''
    get('.deal-foot [data-clear]').hidden = !(q || active)
    get('#deal-csv').disabled = !size
    get('thead').innerHTML = '<tr>' + visible.map(k=>{
      const sorted = order === k ? (direction===1 ? 'ascending' : 'descending') : 'none'
      return `<th scope="col" class="col-${k}" aria-sort="${sorted}"><button data-sort="${k}">${labels()[k]}<i></i></button></th>`
    }).join('') + '</tr>'
    get('tbody').innerHTML = filtered.slice(start,end).map(row=>
      `<tr data-row="${row.id}">${visible.map(k=>`<td class="col-${k}">${cell(row,k)}</td>`).join('')}</tr>`
    ).join('') || `<tr><td class="no-deals" colspan="${visible.length}">${tr('Таких сделок нет','No matching deals')} <button class="plain" data-clear>${tr('Очистить поиск и фильтры','Clear search and filters')}</button></td></tr>`
    const sum = filtered.reduce((acc,row)=>acc+row.amount,0)
    get('.deal-total').innerHTML = `<span>${size ? (start+1)+'–'+end : 0} ${tr('из','of')} ${size}</span> <b>${formatMoney(sum)}</b>`
    get('.pages').innerHTML = pages<=1 ? '' : Array.from({length:pages},(_,i)=>
      `<button data-page="${i}" ${i===page?'aria-current="page"':''}>${i+1}</button>`).join('')
    if (key) get('[data-sort="'+key+'"]')?.focus({preventScroll:true})
    if (number) get('[data-page="'+number+'"]')?.focus({preventScroll:true})
  }
  function updateColumns() {
    visible = ['name', ...[...panel.querySelectorAll('input:checked')].map(input=>input.value)]
    if (!visible.includes(order)) order = ''
    try { localStorage.setItem('portfolio.crm.columns',JSON.stringify(visible)) } catch {}
    render()
  }
  function exportRows() {
    const lines = [visible.map(k=>labels()[k]), ...filtered.map(row=>visible.map(k=>k==='amount'?row[k]:value(row,k)))]
    const csv = lines.map(cells=>cells.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
    const link = document.createElement('a')
    link.href = url
    link.download = 'deals.csv'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(url),2000)
  }

  panel.addEventListener('input',event=>{
    if (event.target.type==='checkbox') return updateColumns()
    if (event.target.value.trim()) window.portfolioAwards?.track('crm')
    page = 0
    render()
  })
  panel.addEventListener('click',event=>{
    const row = event.target.closest('tr[data-row]')
    if (row) return openContract(data.find(r => r.id===Number(row.dataset.row)))
    const btn = event.target.closest('button')
    if (!btn) return
    const {toggle,sort,page:to} = btn.dataset
    if (toggle) {
      panel.querySelectorAll('[data-toggle]').forEach(control=>{
        const block = get('#deal-'+control.dataset.toggle)
        block.hidden = control!==btn || !block.hidden
        control.setAttribute('aria-expanded',String(!block.hidden))
      })
    } else if (btn.id === 'deal-csv') exportRows()
    else if (btn.id === 'default-columns') {
      panel.querySelectorAll('input[type="checkbox"]').forEach(el=>el.checked=defaults.includes(el.value))
      updateColumns()
    } else if (btn.hasAttribute('data-clear')) {
      for (const k of fields.concat('query')) get('#deal-'+k).value = ''
      page = 0
      render()
    } else if (sort) {
      direction = order===sort ? -direction : 1
      order = sort
      page = 0
      render()
    } else if (to!==undefined) {
      page = Number(to)
      render()
    }
  })

  // A role-based document workflow. Records and history live only in this tab.
  const dialog = document.createElement('dialog')
  dialog.className = 'contract'
  dialog.setAttribute('aria-labelledby','contract-title')
  document.body.append(dialog)
  let selected, role
  function openContract(row) {
    selected = row
    role = row.status===1 ? 1 : 0
    paintDialog()
    dialog.showModal()
  }
  function paintDialog() {
    const {status,id,name,amount,log,owner} = selected
    const roles = tr(['Менеджер','Руководитель'],['Sales rep','Team lead'])
    const actions = tr(['','Отправил на согласование','Вернул на доработку','Согласовал договор'],['','Submitted for review','Requested changes','Approved contract'])
    const canSubmit = role===0 && (status===0 || status===2)
    const canReview = role===1 && status===1
    const messages = [
      role===0
        ? tr('Договор готов к отправке руководителю.','The contract is ready for review.')
        : tr('Менеджер должен отправить договор на согласование.','The sales rep needs to submit the contract.'),
      role===0
        ? tr('Переключись на роль руководителя, чтобы проверить договор.','Switch to Team lead to review the contract.')
        : tr('Проверь сумму и прими решение.','Check the amount and review the contract.'),
      role===0
        ? tr('Руководитель просит уточнить сроки поставки в договоре.','The team lead asked you to clarify delivery dates.')
        : tr('Договор возвращён. Переключись на роль менеджера, чтобы уточнить сроки поставки.','Contract returned. Switch to Sales rep to clarify delivery dates.'),
      tr('Договор согласован. Сделка завершена.','Contract approved. Deal closed.')
    ]
    const message = messages[status]
    dialog.innerHTML = `
      <div class="contract-top"><span class="mono">${tr('Договор','Contract')} #${id}</span><button data-close aria-label="${tr('Закрыть','Close')}">${icon('close')}</button></div>
      <h3 id="contract-title">${name()}</h3>
      <div class="deal-meta">${formatMoney(amount)} · ${managers()[owner]} · ${statuses()[status]}</div>
      <div class="roles" role="group" aria-label="${tr('Роль','Role')}">${roles.map((name,i)=>`<button data-role="${i}" aria-pressed="${role===i}">${name}</button>`).join('')}</div>
      <div class="decision" role="status"><p>${message}</p>
      ${canSubmit ? `<button class="tool accept" data-action="1">${status===2?tr('Уточнить сроки и отправить повторно','Clarify dates and resubmit'):tr('Отправить на согласование','Submit for review')}</button>` : ''}
      ${canReview ? `<button class="tool accept" data-action="3">${tr('Согласовать','Approve')}</button><button class="tool" data-action="2">${tr('Вернуть на доработку','Request changes')}</button>` : ''}
      </div>
      ${log.length ? `<ol class="approval-log">${log.map(action=>`<li>${roles[action===1?0:1]} · ${actions[action]}</li>`).join('')}</ol>` : ''}
      <div class="contract-foot"><span>${tr('Демо в браузере','In-browser demo')}</span><button class="plain" data-restart>${tr('Начать заново','Start over')}</button></div>`
  }
  dialog.addEventListener('click',event=>{
    if (event.target===dialog) {
      const b = dialog.getBoundingClientRect()
      if (event.clientX<b.left || event.clientX>b.right || event.clientY<b.top || event.clientY>b.bottom) dialog.close()
      return
    }
    const button = event.target.closest('button')
    if (!button) return
    if (button.hasAttribute('data-close')) return dialog.close()
    if (button.hasAttribute('data-restart')) {
      Object.assign(selected,{status:0, stage:Math.min(1,selected.initialStage),log:[]})
      role = 0
    } else if (button.dataset.role!==undefined) role = +button.dataset.role
    else {
      const action = +button.dataset.action
      if (role===0 && (selected.status===0 || selected.status===2) && action===1 ||
          role===1 && selected.status===1 && (action===2 || action===3)) {
        selected.status = action
        selected.stage = action===3 ? 3 : 2
        selected.log.push(action)
      } else return
    }
    paintDialog()
    dialog.querySelector('[data-role="'+role+'"]').focus({preventScroll:true})
  })
  dialog.addEventListener('close',()=>{
    render()
    const source = get('[data-row="'+selected.id+'"] .deal-open') || get('#deal-query')
    source.focus({preventScroll:true})
  })
  document.addEventListener('portfolio:language',shell)
  shell()
})()
