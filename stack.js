// Exploded technical illustration. All three planes share a projected square.
const art = document.querySelector('.stack-illustration')
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')
let seed = 37533
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
const face = 'M-21 -121 Q0 -131 21 -121 L239 -12 Q263 0 239 12 L21 121 Q0 131 -21 121 L-239 12 Q-263 0 -239 -12Z'
const edge = 'M-251 0 Q-251 6 -239 12 L-21 121 Q0 131 21 121 L239 12 Q251 6 251 0'
const band = edge + 'V22 Q251 28 239 34 L21 143 Q0 153 -21 143 L-239 34 Q-251 28 -251 22Z'
const wire = 'M-251 0 Q-251 -6 -239 -12 L-21 -121 Q0 -131 21 -121 L239 -12 Q251 -6 251 0'
const stops = colors => colors.map(([x, c, opacity=1])=> `<stop offset="${x}%" stop-color="${c}" stop-opacity="${opacity}"/>`).join('')
const linear = (id,colors,coords='') => `<linearGradient id="${id}" ${coords}>${stops(colors)}</linearGradient>`
const radial = (id,colors,coords='') => `<radialGradient id="${id}" ${coords}>${stops(colors)}</radialGradient>`
const palette = [
  ['#52ffd3','#0cd8b2','#09473f','#022326','#c8fff1'],
  ['#2de8ff','#0bbded','#0b3e50','#051b2e','#cdfbff'],
  ['#749dff','#397afa','#152d54','#081730','#d0e6ff']
]
function definitions(i) {
  const [light,accent,base,dark,white]=palette[i]
  return linear('glass'+i,[[0,light,.57],[10,base,.97],[34,dark,.99],[62,base,.97],[84,dark,.93],[100,light,.76]],'x1="0" x2="95%" y1="80%" y2="10%"') +
    linear('edge'+i,[[0,white],[.5,accent],[1.6,light,.55],[4,base],[11,accent,.65],[21,base],[36,dark],[44,base],[48,accent,.64],[49.5,white,.9],[50.4,light,.68],[52,accent,.55],[57,dark],[67,base],[81,dark],[92,accent,.6],[97,base],[99,light,.55],[100,white]])+
    linear('rim'+i,[[0,white],[3,light],[15,accent],[22,white],[35,light,.6],[46,accent],[49,white],[51,white],[57,accent],[68,light,.65],[87,light],[97,accent],[100,white]])+
    radial('glow'+i,[[0,accent,.5],[38,accent,.24],[78,accent,.06],[100,accent,0]])+
    radial('shade'+i,[[0,'#000816',.97],[60,'#000916',.84],[100,base,0]])+
    linear('beam'+i,[[0,accent,0],[27,accent,.25],[50,light],[75,accent,.22],[100,accent,0]],'x1="0" x2="0" y1="0" y2="100%"')
}
const codeMark = `<g transform="matrix(1 .31 -.66 .64 0 0)">
  <path id="code" d="M-55 -38 L-101 0 L-55 38 M14 -57 L-14 57 M55 -38 L101 0 L55 38" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <use href="#code" stroke="#10ffd1" opacity=".8" filter="url(#haze)"/>
  <use href="#code" stroke="#43ffd2" filter="url(#blur)" opacity=".8"/>
  <use href="#code" stroke="#1bcdad" y="4"/>
  <use href="#code" stroke="#a3ffe8" y="2"/>
  <use href="#code" stroke="#ddfff5"/>
</g>`
function circuitry(layer) {
  // The paths sit on the plane, with short, cut corners and exposed vias.
  return repeat(4, quadrant=>`<g transform="rotate(${quadrant * 90})">
    ${repeat(layer===0 ? 6 : 13,k=>{
      const x=-144 + k * (layer===0 ? 16 : 13), y= -154 + random()*12
      const endX=x+12+random()*15, endY=y+13+random()*(layer===0?32:75)
      const r=1+random()*1.8
      return `<g opacity="${.28+random()*.55}"><path d="M${x} ${y} v${(endY-y)/3} L${endX} ${endY-7} v7" stroke-width="1" fill="none"/><circle cx="${endX}" cy="${endY}" r="${r}" fill="currentColor"/></g>`
    })}
    <path d="M-140 -133 h30 l14 14 h47 l14 -14 h26 M112 -139 h25 v26 M-143 -142 l12 12" fill="none"/>
    <path d="M83 -155 h50" stroke-width="2.6"/>
    ${repeat(17,n=>`<path d="M${-122+n*6} -163 v7" stroke-width="1.8"/>`)}
  </g>`)
}
function slab(i){
  const [light,accent,base,dark,white]=palette[i]
  const y=201 + i*119
  return `<g transform="translate(350 ${y})">
    <g class="slab plane${i}" style="color:${light}">
      <ellipse cx="0" cy="49" rx="317" ry="155" fill="url(#glow${i})" opacity=".52"/>
      <use href="#shape" transform="translate(0 25)" fill="${dark}" opacity=".72"/>
      <use href="#edge" transform="translate(0 20)" fill="none" stroke="${accent}" stroke-width="9" filter="url(#haze)"/>
      <use href="#edge" transform="translate(0 22)" fill="none" stroke="${accent}" stroke-width="4" filter="url(#blur)"/>
      <use href="#band" fill="url(#edge${i})"/>
      <use href="#band" fill="url(#bevel)"/>
      <use href="#edge" y="22" stroke="url(#rim${i})" stroke-width="1.2"/>
      <use href="#edge" y="17" stroke="${light}" opacity=".45"/>
      <use href="#edge" y="13" stroke="${light}" opacity=".17"/>
      <use href="#edge" y="4" stroke="${white}" opacity=".42"/>
      ${[-1,1].map(side=>`<g transform="scale(${side} 1)">
        <g transform="matrix(1 -.5 0 1 32 132)">
         ${repeat(33,k=>`<path d="M${k*5} 1 v${k%5===0?7:4}" stroke="${white}" stroke-opacity="${random()*.38+.13}" stroke-width=".8"/>`)}
         <path d="M138 7 h24 M167 7 h4 M175 7 h9" stroke="${light}" stroke-width="2.2"/>
         <path d="M138 7 h24 M167 7 h4 M175 7 h9" stroke="${light}" filter="url(#blur)" stroke-width="4"/>
         ${repeat(3,n=>`<circle cx="${n*7+6}" cy="7" r="1.45" fill="${white}"/>`)}
        </g>
       </g>`).join('')}
      <use href="#shape" fill="url(#glass${i})" stroke="${light}" stroke-width="1"/>
      <g clip-path="url(#cut)">
       <use href="#shape" fill="url(#reflection)" opacity="${i===0?.9:.65}"/>
       <g transform="matrix(.755 .3775 -.755 .3775 0 0)" stroke="currentColor">
         <rect x="-168" y="-168" width="336" height="336" fill="url(#mesh)" opacity=".53"/>
         <g opacity="${i===0?.4:.9}">${circuitry(i)}</g>
         <rect x="-154" y="-154" width="308" height="308" rx="14" stroke-width=".9" fill="none" opacity=".6"/>
         <rect x="-147" y="-147" width="294" height="294" rx="12" stroke-dasharray="1 5" stroke-width="2" fill="none" opacity=".75"/>
       </g>
       ${i!==0?`<ellipse cy="-39" rx="262" ry="146" fill="url(#shade${i})"/><ellipse cy="85" rx="215" ry="58" fill="url(#glow${i})"/>`:`<ellipse rx="215" ry="105" fill="url(#glow0)" opacity=".8"/>`}
       ${repeat(145,()=>`<circle cx="${random()*490-245}" cy="${random()*230-115}" r="${random()*1+.2}" fill="${white}" opacity="${random()*.58}"/>`)}
      </g>
      <use href="#shape" transform="scale(.976)" fill="none" stroke="${light}" opacity=".6"/>
      <use href="#edge" stroke="${accent}" stroke-width="8" filter="url(#blur)" opacity=".62"/>
      <use href="#edge" stroke="url(#rim${i})" stroke-width="2"/>
      <use href="#back" stroke="url(#rim${i})" stroke-width="1.35"/>
      ${i===0?codeMark:''}
      ${[[-215,0],[215,0],[0,108],[0,-108]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(1 .5)">
        <circle r="7" stroke="${light}" fill="${dark}"/><circle r="3" fill="${white}"/>
        <circle r="8" fill="${light}" filter="url(#blur)" opacity=".85"/>
      </g>`).join('')}
    </g>
  </g>`
}
function link(i){
  return `<g transform="translate(350 ${201+i*119})" class="rows" fill="${palette[i][0]}">
   ${[-215,215,-148,148,-100,100,-62,62,0].map((x,n)=>{
     const y=(n<2 ? 0 : (251-Math.abs(x))*.5-1)+23
     return `<g opacity="${n<2?.92:.65}">
       <path d="M${x} ${y} v${n<2?96:77}" stroke="${palette[i][0]}" opacity=".5" stroke-dasharray="${n<2?'3 5':'1 5'}"/>
       <g transform="translate(${x} ${y})"><g class="pulse" style="animation-delay:-${random()*3}s">
         <rect x="-1" y="-19" width="2" height="38" fill="url(#beam${i})"/><circle r="4" filter="url(#blur)"/><circle r="1.6" fill="white"/>
       </g></g>
     </g>`}).join('')}</g>`
}
const traces = repeat(4,d=>`<g transform="translate(350 415) scale(${d%2?-1:1} ${d<2?1:-1})">
  ${repeat(6,k=>{
    const sx = k*29+26, sy=151-.5*sx, l=36+Math.floor(random()*62), dx=60+random()*55
    const ex=sx+l+dx,ey=sy+l*.5
    return `<path d="M${sx} ${sy} l${l} ${l*.5} h${dx} l${k%2?40:0} ${k%2?20:0}" fill="none" stroke="#4ac9d3" stroke-width=".9" opacity="${.12+random()*.2}"/>
     <circle cx="${ex+(k%2?40:0)}" cy="${ey+(k%2?20:0)}" r="${random()*2+1.4}" fill="#46f5dd" opacity="${random()*.7+.25}"/>`
  })}
</g>`)
art.innerHTML=`<svg viewBox="0 0 700 660" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs>
   <filter id="blur" x="-60%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="3.2"/></filter>
   <filter id="haze" x="-60%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="11"/></filter>
   <path id="shape" d="${face}"/><path id="edge" fill="none" d="${edge}"/><path id="back" fill="none" d="${wire}"/>
   <path id="band" d="${band}"/><clipPath id="cut"><use href="#shape"/></clipPath>
   <pattern id="mesh" patternUnits="userSpaceOnUse" width="21" height="21">
     <path d="M0 21V0H21" stroke="#94fff4" stroke-opacity=".4" stroke-width=".8" fill="none"/>
     <circle r="1.1" fill="#92fbea" opacity=".8"/>
   </pattern>
   ${linear('reflection',[[0,'#cffffc',.38],[35,'#d7ffff',0],[58,'#b3ffff',0],[58.3,'#b3fff0',.09],[76,'#b3fff0',0],[78,'#b3fff0',.08],[90,'#b3fff0',0]],'x1="0" y1="0" x2="100%" y2="40%"')}
   ${linear('bevel',[[0,'#010b20',.15],[9,'#01030a',.43],[26,'#000006',.64],[49,'#042134',.12],[70,'#000618',.67],[95,'#070d1d',.5],[100,'#011327',.02]])}
   ${repeat(3,definitions)}
 </defs>
 <g class="board">
   ${traces}
   ${repeat(2,k=>`<use href="#shape" fill="none" stroke="#699edb" opacity="${k?.32:.18}" stroke-dasharray="${k?'4 5':'0'}" transform="translate(350 ${k?474:470}) scale(${k?1.13:1.26})"/>`)}
   ${[-1,1].map(n=>`<path d="M${350+n*251} 105V518 M${350+n*212} 88V465" stroke="#81dacb" stroke-dasharray="2 6" opacity=".27"/>`).join('')}
   <path d="M350 13V641" stroke="#7cf9f7" opacity=".22" stroke-dasharray="2 6"/>
   ${repeat(200,()=>{
     const x=Math.floor(random()*680+10), y=Math.floor(random()*612+26),r=random()
     return `<circle cx="${x}" cy="${y}" r="${r<.93?r*1.1:r*1.8}" fill="${x%2?'#4efad5':'#84dafa'}" opacity="${r*.77}"/>`
   })}
   ${[[99,103],[547,71],[640,287],[594,541],[137,547],[55,353],[350,633]].map(([x,y])=>`<path d="M${x-5} ${y}h10 m-5 -5v10" stroke="#8deedd" opacity=".66"/>`).join('')}
 </g>
 <g class="float">${slab(2)}${link(1)}${slab(1)}${link(0)}${slab(0)}</g>
</svg>`
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
if (!reduce.matches && matchMedia('(pointer: fine)').matches) {
  art.addEventListener('pointermove',e=>{
    const box=art.getBoundingClientRect()
    art.style.setProperty('--tilt-x', (e.clientX-box.left)/box.width-.5)
    art.style.setProperty('--tilt-y', (e.clientY-box.top)/box.height-.5)
  })
  art.addEventListener('pointerleave',()=>{
    art.style.setProperty('--tilt-x','0')
    art.style.setProperty('--tilt-y','0')
  })
}

