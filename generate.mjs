import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const query = `query($login:String!){
 user(login:$login){contributionsCollection{contributionCalendar{
 totalContributions weeks{contributionDays{date weekday contributionCount contributionLevel}}
 }}}
}`
const response = execFileSync('gh',['api','graphql','-f','query='+query,'-f','login=devnajmus'])
const {totalContributions:total,weeks} = JSON.parse(response).data.user.contributionsCollection.contributionCalendar
const days = weeks.flatMap((w,i)=>w.contributionDays.map(d=>({...d,i})))
assert(days.length >= 365 && days.length <= 367)
assert.equal(days.reduce((s,d)=>s+d.contributionCount,0),total)
let streak=0,best=0
for(const d of days){
 if(d.contributionCount) best=Math.max(best,++streak)
 else if(d!==days.at(-1)) streak=0
}
const palette={NONE:'#122116',FIRST_QUARTILE:'#174426',SECOND_QUARTILE:'#19743b',THIRD_QUARTILE:'#00c660',FOURTH_QUARTILE:'#00ff80'}
const step=800/weeks.length
const x=i=>+(49+i*step).toFixed(2)
const label=(a,b,t,anchor='start')=>`<text x="${a}" y="${b}" text-anchor="${anchor}">${t}</text>`
let body=''
let previous=-3
for (const d of days){
 const month=new Date(d.date).toLocaleString('en-US',{month:'short',timeZone:'UTC'})
 if((d.date.endsWith('-01') || (d===days[0] && +d.date.slice(-2)<16)) && d.i-previous>=3){
  body+=label(x(d.i),65,month)
  previous=d.i
 }
 assert(Object.hasOwn(palette,d.contributionLevel))
 body+=`<rect x="${x(d.i)}" y="${77+15*d.weekday}" width="12" height="12" rx="2.5" fill="${palette[d.contributionLevel]}"><title>${d.date} · ${d.contributionCount}</title></rect>\n`
}
const active=weeks.map(w=>w.contributionDays.reduce((s,d)=>s+d.contributionCount,0))
const peak=Math.max(...active)
const positions=active.map((n,i)=>n?i:-1).filter(i=>i>=0)
const stops=positions.filter((_,i)=>i%Math.ceil(positions.length/12)===0)
const marker=i=>`<g transform="translate(${x(i)+6} 0)">
<path stroke="#69ffe7" d="M0 80V220" opacity=".68"/><circle cy="80" r="2" fill="#aafff5"/>
<path fill="#72ffe3" stroke="#00ff90" filter="url(#glow)" d="M-24 230l12-10h24l12 10-12 10h-24Z"/>
<text y="234" fill="#064137" font-weight="bold" text-anchor="middle">${active[i]}</text></g>`
const frames=stops.map((i,j)=>`<g opacity="${j?0:1}"><animate attributeName="opacity" calcMode="discrete" values="${stops.map((_,k)=>+(k===j)).join(';')}" dur="${stops.length*1.6}s" repeatCount="indefinite"/>${marker(i)}</g>`).join('')
writeFileSync('contributions.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 290" width="880" height="290" font-family="ui-monospace,Consolas,monospace" font-size="11" fill="#88aa90">
<title>devnajmus · ${total} contributions · ${days[0].date} to ${days.at(-1).date}</title>
<defs><filter id="glow" x="-50%" y="-70%" width="200%" height="240%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<rect x="2" y="2" width="876" height="286" rx="16" fill="#090f0b" stroke="#00eca6" stroke-width="2"/>
<rect x="5" y="5" width="870" height="280" rx="14" fill="none" stroke="#00ffab" opacity=".3" filter="url(#glow)"/>
<path stroke="#1c3022" d="M4 47H876"/>
<g font-size="13"><text x="24" y="30">devnajmus@github ~ % ./contributions.sh --year</text>
<text x="855" y="30" text-anchor="end" fill="#e0ffe8" font-weight="bold"><tspan fill="#00ff87">${total.toLocaleString('en-US')}</tspan> contributions · streak <tspan fill="#00ff87">${streak}d</tspan> · best <tspan fill="#00ff87">${best}d</tspan></text></g>
${label(39,102,'Mon','end')}${label(39,132,'Wed','end')}${label(39,162,'Fri','end')}
${body}
<path d="M49 230H847" stroke="#20472c" stroke-dasharray="2 5"/>
${frames}
${label(49,270,'Weekly contributions')}${label(709,270,'Less')}
${Object.values(palette).map((c,i)=>`<rect x="${747+i*15}" y="260" width="11" height="11" rx="2" fill="${c}"/>`).join('')}
${label(827,270,'More')}
</svg>\n`)
console.log({total,streak,best,peak,days:days.length})
