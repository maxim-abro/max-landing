(() => {
  const panel = document.querySelector('#terminal')
  const trigger = document.querySelector('.terminal-trigger')
  const screen = panel.querySelector('.shell-screen')
  const input = panel.querySelector('#command')
  const log = panel.querySelector('.shell-log')
  const shortcuts = panel.querySelector('.shell-shortcuts')
  const local = (ru,en) => document.documentElement.lang === 'en' ? en : ru
  const read = selector => document.querySelector(selector).textContent.trim()
  const rows = selector => [...document.querySelectorAll(selector)]
  const intro = () => read('.intro .lead')
  const description = () => ({
    about:local('Обо мне','About me'),skills:local('Мой стек','Technology stack'),
    experience:local('Карьера','Career'),projects:local('Интерактивные проекты','Interactive demos'),
    'roxy help':local('Проделки Рокси','Roxy’s tricks'),
    achievements:local('Мои достижения и уровень','My achievements and level'),
    stats:local('Статистика разработчика','Developer stats'),
    github:'GitHub',contact:local('Контакты','Contact details'),resume:local('Скачать резюме в TXT','Download résumé as TXT'),
    f1:local('Телеметрия болида','Race telemetry'),start:local('Игра на реакцию','Reaction game'),
    hint:local('Подсказка к пасхалке','Easter egg clue'),
    clear:local('Очистить экран','Clear screen'),exit:local('Закрыть терминал','Close terminal')
  })
  const commands = ['help','whoami','history',...Object.keys(description())]
  const history = []
  let index = 0, draft = '', rainTimer, rain, greeted = false
  const clues = {
    roxy:()=>local('Как зовут собаку Макса? Ответ есть в названии гоночной команды.','What’s the name of Max’s dog? Look at the racing team name.'),
    '4':()=>local('Введи номер болида Roxy Racing.','Enter the Roxy Racing car number.'),
    wow:()=>local('Три буквы любимой игры Макса в Азероте.','The three-letter abbreviation for Max’s favorite game set in Azeroth.'),
    matrix:()=>local('Как по-английски называется фильм с Нео и зелёным дождём из кода?','Name the movie with Neo and the falling green code.'),
    'deploy friday':()=>local('Самый рискованный день для релиза. Введи deploy и название этого дня по-английски.', 'The riskiest day for a release. Type deploy followed by the name of that weekday.')
  }
  const secrets = window.portfolioAwards?.secrets || Object.keys(clues)
  const found = () => secrets.filter(key=>window.portfolioAwards?.has('secrets',key))
  const score = () => found().length+' / '+secrets.length
  function element(tag, parent, text, style) {
    const node = document.createElement(tag)
    if (style) node.className = style
    if (text!==undefined) node.textContent = text
    parent.append(node)
    return node
  }
  function line(text,style='shell-line') {
    return element('div',log,text,style)
  }
  function keyButton(parent,cmd,label=cmd) {
    const button = element('button',parent,label)
    button.type = 'button'
    button.dataset.cmd = cmd
    return button
  }
  function link(parent, text, href) {
    const a=element('a',parent,text)
    a.href=href
    if (href.startsWith('#')) a.addEventListener('click',()=>panel.close())
    else { a.target='_blank'; a.rel='noopener noreferrer' }
    return a
  }
  function welcome() {
    greeted=true
    const name=element('div',log,undefined,'shell-welcome')
    const mark=element('img',name)
    mark.src='assets/mark.svg'
    mark.alt=''
    mark.width=42
    mark.height=36
    element('strong',name,read('[data-t="full"]'))
    element('span',name,'Fullstack Developer')
    line(local('Введи help или выбери команду ниже.','Type help or select a command below.'))
    line(local('↑ ↓  история    Tab  дополнить    Esc  выйти','↑ ↓  history    Tab  complete    Esc  close'),'shell-muted')
  }
  function hint() {
    const known = found()
    const next = secrets.find(key=>!known.includes(key))
    line(local('Пасхалки  ','Easter eggs  ')+score(),'shell-success')
    if (known.length) {
      const row = line(local('Повторить  ','Replay  '))
      for (const key of known) {
        keyButton(row,key)
        row.append('  ')
      }
    }
    if(!next) {
      line(local('Все секреты найдены. Добро пожаловать в команду Roxy Racing!','Secrets unlocked. Welcome to Roxy Racing!'))
      keyButton(line(),'start',local('На старт','Go racing'))
      return
    }
    const p=line(clues[next]()+' ')
    const reveal=element('button',p,local('Показать ответ','Show answer'))
    reveal.type='button'
    reveal.addEventListener('click',()=>{
      const answer=keyButton(p,next)
      reveal.remove()
      answer.focus({preventScroll:true})
    })
  }
  function stopRain() {
    clearTimeout(rainTimer)
    rain?.remove()
    rain=null
  }
  function codeRain() {
    stopRain()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    rain=element('div',panel,undefined,'code-rain')
    rain.setAttribute('aria-hidden','true')
    const chars='1040<>/ロキシー+='
    for(let i=0;i<32;i++) {
      const col=element('span',rain,Array.from({length:15},()=>chars[Math.floor(Math.random()*chars.length)]).join(''))
      col.style.animationDelay=Math.random()*1.7+'s'
      col.style.animationDuration=2.2+Math.random()*1.5+'s'
    }
    rainTimer=setTimeout(stopRain,5600)
  }
  function unlock(key) {
    if(!found().includes(key)) {
      window.portfolioAwards?.track('secrets',key)
      line(local('Секрет найден  ','Secret found  ')+score(),'shell-success')
    }
    if (key==='deploy friday') {
      panel.close()
      document.dispatchEvent(new Event('portfolio:outage'))
    }
    if (key==='roxy') {
      const row = line(undefined,'roxy-egg')
      const dog=element('img',row)
      dog.src='assets/roxy.svg'
      dog.alt=local('Рокси','Roxy')
      dog.width=84
      dog.height=64
      element('span',row,local('Гав! Я Рокси. В честь меня назвали гоночную команду.','Woof! I’m Roxy. They named the racing team after me.'))
      panel.close()
      document.dispatchEvent(new Event('portfolio:roxy'))
    }
    if (key==='4') {
      line(local('№ 4 · Любимое число Макса. Твой пропуск на старт готов!','No. 4 · Max’s favorite number. You’re cleared for the grid!'))
      keyButton(line(),'start',local('Проверить реакцию','Test your reflexes'))
    }
    if (key==='wow') {
      line(local('Получен эпический предмет','Epic item acquired'),'shell-purple')
      line(local('«Перчатки безупречного ревью»\n+42 к внимательности · +4 к терпению','“Gloves of Flawless Code Review”\n+42 attention · +4 patience'))
    }
    if (key==='matrix') {
      line(local('Ты видишь код. Код видит тебя.','You see the code. The code sees you.'),'shell-success')
      codeRain()
    }
  }
  // The text résumé is assembled only from information already on the public page.
  let resumeURL
  function resume() {
    const content = [
      read('[data-t="full"]')+' · Fullstack Developer', intro(),
      ...rows('.stack-table>div').map(row=>row.querySelector('h3').textContent+' — '+row.querySelector('p').textContent),
      ...rows('.career li').reverse().map(li=>[...li.querySelectorAll('.dates,h3,p')].map(e=>e.textContent).join('\n')),
      ...rows('#contact .actions a').map(a=>a.href.replace(/^mailto:/,''))
    ].join('\n\n')
    const a=element('a',line(),local('Скачать резюме · TXT','Download résumé · TXT'))
    resumeURL ||= URL.createObjectURL(new Blob(['\ufeff',content],{type:'text/plain;charset=utf-8'}))
    a.href=resumeURL
    a.download='Maxim-Abrosimov.txt'
    a.click()
  }
  function goRace(section) {
    panel.close()
    document.dispatchEvent(new CustomEvent('portfolio:race',{detail:section}))
  }
  function printResult(cmd) {
    if(Object.hasOwn(clues,cmd)) return unlock(cmd)
    if (/^sudo(?: |$)/.test(cmd)) {
      const row = line(undefined,'roxy-egg startled')
      const dog = document.querySelector('.pet-intro .roxy-sprite').cloneNode(true)
      row.append(dog)
      element('span',row,local('Ой! Без sudo, пожалуйста. Командую здесь я!','Eek! No sudo, please. I’m in charge here!'))
      return
    }
    const trick = /^roxy (vue|tech|race|nap)$/.exec(cmd)
    if (trick) {
      panel.close()
      document.dispatchEvent(new CustomEvent('portfolio:trick',{detail:trick[1]}))
      return
    }
    switch(cmd) {
      case 'achievements':
        panel.close()
        window.portfolioAwards?.open()
        break
      case 'help': {
        window.portfolioAwards?.track('help')
        const list=line(undefined,'shell-help')
        for (const [command,meaning] of Object.entries(description())) {
          keyButton(list,command)
          element('span',list,meaning)
        }
        break
      }
      case 'roxy mood':
        document.dispatchEvent(new CustomEvent('portfolio:mood',{detail:{report:text=>line(text,'shell-success')}}))
        break
      case 'roxy help': {
        const list = line(undefined,'shell-help')
        for (const [command,ru,en] of [
          ['roxy','Позвать Рокси','Call Roxy'], ['roxy vue','Стащить логотип','Steal the logo'],
          ['roxy mood','Проверить настроение','Check her mood'],
          ['roxy tech','Принести технологию','Fetch a technology'],['roxy nap','Вздремнуть','Take a nap'],
          ['roxy race','На старт в шлеме','Race with the helmet on'],['sudo','Кто здесь главный?','Who is in charge?']
        ]) {
          keyButton(list,command)
          element('span',list,local(ru,en))
        }
        break
      }
      case 'whoami':
        line(read('[data-t="full"]')+' · Fullstack Developer')
        line(local('Болею за Red Bull, езжу на Кавказ, пишу на Vue.','I cheer for Red Bull, drive to the Caucasus and build with Vue.'))
        break
      case 'about':
        line(intro())
        line(read('[data-t="storyNow"]'))
        line(read('[data-t="petIntro"]'))
        link(line(),read('#story-title'),'#story')
        break
      case 'skills':
        for(const row of rows('.stack-table>div')) {
          const p=line()
          element('b',p,row.querySelector('h3').textContent+'  ')
          p.append(row.querySelector('p').textContent)
        }
        break
      case 'experience':
        for(const li of rows('.career li').reverse()) {
          line(li.querySelector('.dates').textContent+' · '+li.querySelector('h3').textContent,'shell-success')
          line(li.querySelector('p').textContent)
        }
        link(line(),read('#story-title'),'#story')
        break
      case 'projects':
        link(line(),read('#crm-title'),'#crm')
        for(const b of rows('[data-project]')) {
          const a=link(line(),b.querySelector('.project-title').textContent,'#'+b.dataset.project)
          a.addEventListener('click',()=>b.click())
        }
        link(line(),read('.repo h3'),document.querySelector('.repo a').href)
        break
      case 'stats':
        panel.close()
        location.assign('stats.html')
        break
      case 'github':
        link(line(),'github.com/maxim-abro',document.querySelector('.header .github').href)
        link(line(),'maxim-abro/max-landing','https://github.com/maxim-abro/max-landing')
        break
      case 'contact':
        for(const a of rows('#contact .actions a')) link(line(),a.textContent.trim(),a.href)
        break
      case 'resume': resume(); break
      case 'start': case 'lights out': goRace('start'); break
      case 'f1': case 'box box': goRace('telemetry'); break
      case 'hint': hint(); break
      case 'history': line(history.map((h,i)=>(i+1)+'  '+h).join('\n')); break
      case 'clear': stopRain(); log.replaceChildren(); break
      case 'exit': panel.close(); break
      default: {
        const p=line(local('Не знаю такой команды. Попробуй ','Unknown command. Try '))
        keyButton(p,'help')
      }
    }
  }
  function run(raw) {
    const text=raw.trim()
    if(!text) return
    if(history.at(-1)!==text) history.push(text)
    if(history.length>50)history.shift()
    index=history.length
    draft=input.value=''
    const p=line(undefined,'shell-echo')
    element('span',p,'max@dev ~ $ ')
    p.append(text)
    // Only the fixed set of portfolio commands is available. Input is always text.
    printResult(text.toLowerCase().replace(/\s+/g,' '))
    while(log.childElementCount>100) log.firstElementChild.remove()
    if(panel.open) {
      input.focus({preventScroll:true})
      screen.scrollTop=screen.scrollHeight
    }
  }
  function openShell(showHint=false) {
    if(document.querySelector('dialog[open]')) return
    panel.showModal()
    if (!greeted) welcome()
    if(showHint) run('hint')
    input.focus({preventScroll:true})
    screen.scrollTop=screen.scrollHeight
  }
  function init() {
    trigger.title=local('Терминал · Ё / ~','Terminal · ~')
    if (resumeURL) {
      URL.revokeObjectURL(resumeURL)
      resumeURL = null
    }
    shortcuts.replaceChildren()
    for(const cmd of ['help','whoami','skills','projects','stats','achievements','f1','hint','clear']) keyButton(shortcuts,cmd)
    log.replaceChildren()
    greeted=false
  }
  panel.querySelector('form').addEventListener('submit',e=>{e.preventDefault();run(input.value)})
  panel.addEventListener('click',event=>{
    const command=event.target.closest('[data-cmd]')
    if(command) run(command.dataset.cmd)
    else if(event.target===panel) {
      const bounds=panel.getBoundingClientRect()
      if(event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom) panel.close()
    }
  })
  input.addEventListener('keydown',event=>{
    if(event.isComposing) return
    if (event.key==='ArrowDown' || event.key==='ArrowUp') {
      event.preventDefault()
      if(index===history.length)draft=input.value
      index=Math.min(history.length,Math.max(0,index+(event.key==='ArrowUp'?-1:1)))
      input.value=history[index]??draft
      input.setSelectionRange(input.value.length,input.value.length)
    } else if (event.key==='Tab' && !event.shiftKey && input.value.trim()) {
      const matches=commands.filter(cmd=>cmd.startsWith(input.value.trim().toLowerCase()))
      if(matches.length===1 && matches[0]!==input.value) {
        event.preventDefault()
        input.value=matches[0]
      }
    } else if (event.key==='l' && event.ctrlKey) {
      event.preventDefault()
      run('clear')
    }
  })
  trigger.addEventListener('click',()=>openShell())
  document.querySelector('#secret-link').addEventListener('click',()=>openShell(true))
  panel.querySelector('.window-close').addEventListener('click',()=>panel.close())
  panel.addEventListener('close',stopRain)
  document.addEventListener('keydown',event=>{
    if(event.repeat || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return
    if(event.code!=='Backquote' && !['~','`','ё','Ё'].includes(event.key)) return
    if (panel.open) {
      event.preventDefault()
      panel.close()
    } else if (!event.target.isContentEditable && !event.target.closest('input,textarea,select,dialog')) {
      event.preventDefault()
      openShell()
    }
  })
  document.addEventListener('portfolio:language',init)
  init()
})()
