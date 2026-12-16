// The board is real local state. The trace illustrates the corresponding service calls.
(() => {
  const panel = document.querySelector('#board')
  const el = s => panel.querySelector(s)
  const columns = [...panel.querySelectorAll('.column')]
  const input = el('#task-name')
  const db = el('#flow-db')
  const play = el('.flow-control')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const tr = (ru, en) => document.documentElement.lang === 'en' ? en : ru
  const states = ['todo','in_progress','done']
  const actions = [['Начать','Start'],['Завершить','Finish'],['Вернуть','Reopen']]
  const tasks = new Map()
  const icons = [
    'M2 4h5l5 8 5-8h5L12 21Z M7 4h3l2 3 2-3h3',
    'M4 13c0-5 3-6 8-6s8 1 8 6-4 9-8 9-8-4-8-9Zm8-6V2m0 5L7 3m5 4 5-4m-9 10h1m6 0h1m-6 4q2 2 4 0',
    'M3 7h17l-4-4M21 17H4l4 4',
    'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5m-9 5v9',
    'M3 6c0-5 18-5 18 0S3 11 3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
    'M6 4H3v16h3M18 4h3v16h-3M5 12h4l2-5 3 10 2-5h3'
  ]
  let request, step, timer, dragId
  const buttons = icons.map((path,i) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.innerHTML = '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="'+path+'"/></svg><span></span>'
    button.addEventListener('click', () => show(i,false))
    el('.flow-steps').append(button)
    return button
  })

  function trace() {
    const {method, id, status, previous, title} = request
    const name = title || tr('Поиск по тегам','Search by tag')
    const create = method === 'POST'
    const read = method === 'GET'
    const data = create ? {title:name,status} : {status}
    const result = JSON.stringify({id,title:name,status})
    const path = create ? '/tasks' : '/tasks/' + id
    const sql = db.value === 'PostgreSQL'
    const pg = read ? ['SELECT * FROM tasks WHERE id = $1',[id]]
      : create ? ['INSERT INTO tasks (title, status) VALUES ($1, $2) RETURNING *',[name,status]]
      : ['UPDATE tasks SET status = $1 WHERE id = $2 RETURNING *',[status,id]]
    const mongo = read ? 'findOne({ id: '+id+' })' : create ? 'insertOne('+result+')'
      : 'updateOne({ id: '+id+' }, { $set: '+JSON.stringify(data)+' })'
    const event = read ? 'tasks.loaded' : create ? 'task.created' : 'task.updated'
    const action = read ? 'loadTask' : create ? 'createTask' : 'moveTask'
    return [
      ['Vue 3',tr('Доска','Board'),
        read ? tr('Компонент запрашивает карточку.','The component requests the card.')
          : tr('Компонент передаёт действие в хранилище.','The component sends an action to the store.'),
        action+'('+(read ? id : create ? JSON.stringify(name) : id+', "'+status+'"')+')'],
      ['Pinia',tr('Состояние','State'),read
        ? tr('Хранилище запрашивает данные задачи.','The store requests task details.')
        : tr('Карточка меняет положение до ответа сервера.','The board updates before the server replies.'),
        'WEB-'+id+'  '+(previous || '∅')+' → '+status+'\n'+(read ? 'loading' : 'pending')+' = true'],
      ['REST',tr('HTTP-запрос','HTTP request'),tr('Клиент обращается к API.','The client calls the API.'),
        method+' '+path+(read ? '' : '\n'+JSON.stringify(data))],
      ['NestJS',tr('Контроллер','Controller'),tr('Контроллер проверяет доступ и вызывает сервис.','The controller checks access and calls the service.'),
        '@'+method[0]+method.slice(1).toLowerCase()+'('+(create ? '' : "':id'")+")\ntasksService."+
        (read ? 'findOne(id)' : create ? 'create(dto)' : 'update(id, dto)')],
      [db.value,tr('База данных','Database'),sql
        ? tr('Параметры передаются отдельно от SQL.','Parameter values are sent separately from the SQL.')
        : tr('Сервис обращается к коллекции задач.','The service accesses the tasks collection.'),
        sql ? pg[0]+';\n'+JSON.stringify(pg[1]) : 'db.tasks.'+mongo],
      [read ? 'Vue 3' : 'WS',tr('Ответ','Response'),read
        ? tr('Pinia получает данные и обновляет доску.','Pinia receives the data and renders the board.')
        : tr('Сервер подтверждает запись и оповещает команду по WebSocket.','The server confirms the write and notifies the team via WebSocket.'),
        (create ? '201 Created' : '200 OK')+' · '+event+'\n'+result]
    ]
  }
  function show(index, run) {
    clearTimeout(timer)
    step = index
    const steps = trace()
    const playing = run && step < steps.length - 1
    buttons.forEach((b,i) => {
      b.setAttribute('aria-pressed',String(i===index))
      b.classList.toggle('passed',i<index)
      b.querySelector('span').textContent = i===4 ? (db.value==='MongoDB' ? 'Mongo' : 'PG') : steps[i][0]
      b.title = steps[i][0]+' · '+steps[i][1]
      b.setAttribute('aria-label',b.title)
    })
    const [layer,title,detail,code] = steps[index]
    el('.flow-counter').textContent = '0'+(index+1)+' / 06'
    el('.flow-name').textContent = layer+' · '+title
    el('.flow-text').textContent = detail
    el('code').textContent = code
    const end = step===steps.length-1
    play.title = playing ? tr('Пауза','Pause') : end ? tr('Повторить','Replay') : tr('Продолжить','Resume')
    play.setAttribute('aria-label',play.title)
    play.querySelector('use').setAttribute('href',playing ? '#pause' : end ? '#restart' : '#play')
    timer = playing ? setTimeout(() => show(index+1,true), 1100) : null
  }
  function record(method,task,previous) {
    if (method === 'POST') window.portfolioAwards?.track('create')
    if (method === 'PATCH' && task.status === 'done') window.portfolioAwards?.track('done')
    request = {method,...task,previous}
    el('.flow-result').textContent = method+' /tasks'+(method==='POST' ? '' : '/'+task.id)+'  ·  WEB-'+task.id+' → '+task.status
    const autoplay = !reduced.matches && method !== 'GET'
    show(autoplay ? 0 : 5,autoplay)
  }

  function paint(card,task) {
    const stage = states.indexOf(task.status)
    card.querySelector('b').textContent = task.title || tr('Поиск по тегам','Search by tag')
    card.querySelector('button').textContent = tr(...actions[stage])
  }
  function move(id,stage) {
    const task = tasks.get(id)
    if (!task || states[stage] === task.status) return
    const previous = task.status
    task.status = states[stage]
    const card = el('[data-task="'+id+'"]')
    const focused = card.contains(document.activeElement)
    columns[stage].append(card)
    paint(card,task)
    if (focused) card.querySelector('button').focus({preventScroll:true})
    record('PATCH',task,previous)
  }
  function add(title) {
    const id = 42 + tasks.size
    const task = {id,title,status:'todo'}
    tasks.set(id,task)
    const card = document.createElement('div')
    card.className = 'task'
    card.dataset.task = id
    card.draggable = true
    card.innerHTML = '<div class="small mono">WEB-'+id+' <span aria-hidden="true">⠿</span></div><b></b><button type="button"></button>'
    card.querySelector('button').addEventListener('click',() => move(id,(states.indexOf(task.status)+1)%3))
    card.addEventListener('dragstart',e=>{
      dragId = id
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain','WEB-'+id)
    })
    card.addEventListener('dragend',()=>{
      dragId = null
      columns.forEach(c=>c.classList.remove('hover'))
    })
    paint(card,task)
    const col = columns[0]
    col.insertBefore(card,col.children[1] || null)
    col.scrollTop = 0
    record(title ? 'POST' : 'GET',task)
  }
  columns.forEach((col,i) => {
    col.addEventListener('dragover',e=>{
      if (!dragId) return
      e.preventDefault()
      col.classList.add('hover')
    })
    col.addEventListener('dragleave',e=>{ if (!col.contains(e.relatedTarget)) col.classList.remove('hover') })
    col.addEventListener('drop',e=>{
      e.preventDefault()
      if (dragId && e.dataTransfer.getData('text/plain')==='WEB-'+dragId) move(dragId,i)
      dragId = null
      columns.forEach(c=>c.classList.remove('hover'))
    })
  })
  el('form').addEventListener('submit',e=>{
    e.preventDefault()
    const title = input.value.trim()
    if (!title) return input.focus()
    add(title)
    input.value = ''
    input.blur()
  })
  el('#reset').addEventListener('click',()=>{
    panel.querySelectorAll('.task').forEach(card=>card.remove())
    tasks.clear()
    input.value = ''
    add('')
  })
  db.addEventListener('change',()=>show(4,false))
  play.addEventListener('click',()=>show(step===5 ? 0 : step,!timer))
  document.querySelector('[data-project="player"]').addEventListener('click',()=>show(step,false))
  function labels() {
    input.placeholder = tr('Новая задача','New task')
    input.setAttribute('aria-label',tr('Название задачи','Task title'))
    db.setAttribute('aria-label',tr('База данных','Database'))
    el('#reset').title = tr('Сбросить демо','Reset demo')
    panel.querySelectorAll('.task').forEach(card=>paint(card,tasks.get(+card.dataset.task)))
    show(step,false)
  }
  document.addEventListener('portfolio:language',labels)
  add('')
  labels()
})()
