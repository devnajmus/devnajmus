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
const text=(x,y,size,value,color='#f3f7ff',weight=500,anchor='start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`
const muted='#b5c5e5', mint='#61f5df', gold='#ffd483'
const bars=[...months].map(([key,n],i)=>{
  const name=new Date(key+'-01').toLocaleString('en-US',{month:'short',timeZone:'UTC'})
  const x=293+(i+.5)*582/months.size
  const h=n ? 13+103*n/peak : 4
  const top=n===peak
  return `<g transform="translate(${x} 213)">
  <title>${key} · ${n}</title>
  <rect x="-12" y="-116" width="24" height="116" rx="10" fill="#b5caff" opacity=".065"/>
  <g class="bar" style="animation-delay:${i*65}ms">
  <rect x="-12" y="${-h}" width="24" height="${h}" rx="${Math.min(10,h/2)}" fill="${n ? top?'url(#sun)':'url(#ice)' : '#55688c'}"/>
${top?`<rect x="-18" y="${-h-31}" width="36" height="23" rx="10" fill="${gold}"/>`:''}
  ${text(0,-h-15,14,n,top?'#412439':n?'#e8f6ff':'#90a3c6',700,'middle')}
  </g>
  ${text(0,25,13,name,top?gold:muted,600,'middle')}
  </g>`
}).join('\n')
const waves=Array.from({length:17},(_,i)=>`<path d="M-8 ${218+i*3} C80 ${155+i*7} 143 ${337-i*5} 282 ${182+i*6}" stroke="${i<8?'#4cdce5':'#a78aff'}" opacity="${.66-i*.023}"/>`).join('')
writeFileSync('activity-pulse.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="270" viewBox="0 0 900 270" font-family="Segoe UI,Arial,sans-serif">
<title>${total} contributions · ${range}. Current streak ${streak}d. Best streak ${best}d.</title>
<defs>
  <linearGradient id="bg" x2="1" y2=".65"><stop stop-color="#162e51"/><stop offset=".5" stop-color="#101831"/><stop offset="1" stop-color="#211c48"/></linearGradient>
  <linearGradient id="ice" x2=".12" y2="1"><stop stop-color="#62ffe1"/><stop offset=".48" stop-color="#40b9ff"/><stop offset="1" stop-color="#7365ff"/></linearGradient>
  <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#ffe099"/><stop offset=".55" stop-color="#ff9377"/><stop offset="1" stop-color="#fa589a"/></linearGradient>
  <clipPath id="panel"><rect width="900" height="270" rx="22"/></clipPath>
  <clipPath id="left"><rect width="271" height="270"/></clipPath>
</defs>
<style>
@media (prefers-reduced-motion:no-preference){
 .bar{animation:rise .8s ease-out backwards}
 @keyframes rise{from{transform:scaleY(.15);opacity:0}to{transform:scaleY(1);opacity:1}}
 .light{animation:breathe 3s ease-in-out infinite}
 @keyframes breathe{50%{opacity:.28}}
}
</style>
<g clip-path="url(#panel)">
<rect width="900" height="270" fill="url(#bg)"/>
<g clip-path="url(#left)" fill="none" stroke-width="1.2">${waves}</g>
<path d="M271 0V270" stroke="#364364"/>
<path d="M29 37h6l4-9 6 18 5-12 3 3h5" fill="none" stroke="${mint}" stroke-width="2.5" stroke-linejoin="round"/>
${text(69,42,15,'GitHub activity',mint,650)}
${text(26,110,68,total.toLocaleString('en-US'),'#ffffff',750)}
${text(30,133,16,'contributions',muted)}
${text(30,174,24,streak+'d',mint,700)}
${text(151,174,24,best+'d',gold,700)}
${text(30,193,13,'Current streak',muted)}
${text(151,193,13,'Best streak',muted)}
${text(303,42,18,'Monthly contributions','#f5f8ff',650)}
${text(865,42,13,range,muted,500,'end')}
<path d="M304 97H866M304 155H866M304 213H866" stroke="#98aed7" opacity=".22" stroke-dasharray="3 6"/>
${bars}
<circle class="light" cx="241" cy="37" r="9" fill="${mint}" opacity=".12"/>
<circle cx="241" cy="37" r="3.5" fill="${mint}"/>
</g></svg>\n`)
console.log({total,range,peak,streak,best})
