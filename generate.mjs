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
const months = new Map()
for (const d of days) {
  const key = d.date.slice(0,7)
  months.set(key, (months.get(key) || 0) + d.contributionCount)
}
const peak = Math.max(1,...months.values())
const date = d => new Date(d.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const range = date(days[0])+' – '+date(days.at(-1))
const txt = (x,y,size,value,color='#192947',weight=500,anchor='start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`
const bars = [...months].map(([key,count],i)=>{
  const name = new Date(key+'-01').toLocaleDateString('en-US',{month:'short', timeZone:'UTC'})
  const x = 277 + (i+.5)*584/months.size
  const h = count ? 9 + 117*count/peak : 4
  const color = !count ? '#d7dfeb' : count===peak ? 'url(#violet)' : 'url(#blue)'
  return `<g transform="translate(${x} 202)">
    <title>${key} · ${count}</title>
    <g class="bar" style="animation-delay:${i*65}ms">
      <rect x="-12" y="${-h}" width="24" height="${h}" rx="${Math.min(h/2,9)}" fill="${color}"/>
      ${txt(0,-h-9,13,count,count===peak?'#693cda':'#415575',700,'middle')}
    </g>
    ${txt(0,24,12,name,'#526685',500,'middle')}
  </g>`
}).join('\n')
writeFileSync('monthly-activity.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="880" height="256" viewBox="0 0 880 256" font-family="Segoe UI,Arial,sans-serif">
<title>${total} contributions · ${range}. Current streak ${streak}d. Best streak ${best}d.</title>
<defs>
  <linearGradient id="paper" x2="1" y2=".4"><stop stop-color="#e4f5ff"/><stop offset=".36" stop-color="#f7faff"/><stop offset="1" stop-color="#f3f1ff"/></linearGradient>
  <linearGradient id="blue" x2=".15" y2="1"><stop stop-color="#38c7ef"/><stop offset="1" stop-color="#3462e9"/></linearGradient>
  <linearGradient id="violet" x2=".15" y2="1"><stop stop-color="#b084ff"/><stop offset="1" stop-color="#5b39db"/></linearGradient>
</defs>
<style>
@media (prefers-reduced-motion:no-preference){
  .bar{animation:rise .75s cubic-bezier(.22,.85,.3,1) backwards}
  @keyframes rise{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}
}
</style>
<rect x=".5" y=".5" width="879" height="255" rx="22" fill="url(#paper)" stroke="#d9e3f4"/>
<path d="M252 30V226" stroke="#d2deef"/>
<g transform="translate(28 28)" fill="url(#blue)"><rect y="8" width="4" height="8" rx="2"/><rect x="7" y="3" width="4" height="13" rx="2"/><rect x="14" width="4" height="16" rx="2"/></g>
${txt(56,42,15,'GitHub activity','#28497b',650)}
${txt(26,113,68,total.toLocaleString('en-US'),'#173063',750)}
${txt(29,139,16,'contributions','#455f82')}
${txt(29,199,26,streak+'d','#1d5ac5',700)}
${txt(134,199,26,best+'d','#6841cb',700)}
${txt(29,221,13,'Current streak','#465d7d')}
${txt(134,221,13,'Best streak','#465d7d')}
${txt(287,41,15,'By month','#24395b',650)}
${txt(849,41,13,range,'#526685',500,'end')}
<path d="M286 88H851M286 126H851M286 164H851M286 202H851" stroke="#d9e1ef" stroke-dasharray="3 5"/>
${bars}
</svg>\n`)
console.log({total,streak,best,range,monthly:[...months.values()]})
