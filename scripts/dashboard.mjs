// Run from the repo root: node scripts/dashboard.mjs < profile.json
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const {data,errors}=JSON.parse(readFileSync(0,'utf8'));
assert(!errors,JSON.stringify(errors));
const {repositories:repos,contributionsCollection:{contributionCalendar:cal}}=data.user;
const weeks=cal.weeks, days=weeks.flatMap(w=>w.contributionDays);
const counts=days.map(d=>d.contributionCount);
const total=counts.reduce((a,b)=>a+b,0);
assert(total===cal.totalContributions && days.length>=365 && days.length<=372);
assert(counts.every(c=>Number.isSafeInteger(c)&&c>=0) && repos.nodes.length===repos.totalCount);
const date=days.at(-1).date;
assert(/^\d{4}-\d{2}-\d{2}$/.test(date));
let longest=0,run=0;
for(const c of counts){run=c?run+1:0;longest=Math.max(longest,run)}
const current=counts.at(-1)?run:[...counts.slice(0,-1).reverse(),0].findIndex(n=>!n);
const languages=new Map();
for(const r of repos.nodes){
  // Leave out this profile's generated assets.
  if(r.name==='luoqi1024')continue;
  for(const {node:{name},size} of r.languages.edges)
    languages.set(name,(languages.get(name)||0)+size);
}
const bytes=[...languages.values()].reduce((a,b)=>a+b,0);
const langs=[...languages].sort((a,b)=>b[1]-a[1]).slice(0,5);
langs.push(['Other',bytes-langs.reduce((s,[,n])=>s+n,0)]);
const colors=['#4ae7ff','#aa85ff','#ff65ba','#608bff','#ffb975','#7382ad'];
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const label=(x,y,val,size=18,color='#c6d4f5',extra='')=>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${extra}>${escape(val)}</text>`;
const bg='<defs><linearGradient id="bg" x2="1" y2=".6"><stop stop-color="#0b1028"/><stop offset="1" stop-color="#1b1439"/></linearGradient></defs>';
function save(name,height,alt,body,width=1000){
  writeFileSync('assets/'+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Consolas, 'Liberation Mono', monospace">
<title>${escape(alt)}</title>
${bg}<rect width="${width}" height="${height}" fill="url(#bg)" rx="14"/>
${body}
</svg>\n`);
}
const white='#f4f5ff',cyan=colors[0],pink=colors[2],muted='#a2abd1';
const bold='font-weight="bold"', right='text-anchor="end"';
const title=(x,y,n,s)=>label(x,y,n,22,cyan,bold)+label(x+48,y,s,22,white,bold);
let stats=title(32,42,'01','GITHUB STATS');
let stack=title(535,42,'02','LANGUAGES');
const divider='<path stroke="#35335a" stroke-width="2" d="M500 24v202"/>';
stats+=label(465,41,date,16,muted,right);
stack+=label(965,41,'BY SIZE',16,muted,right);
for(const [i,[v,t]] of [[total,'Contributions'],[counts.filter(Boolean).length,'Active days'],[Math.max(0,current),'Streak · days'],[longest,'Best · days']].entries()){
  const x=i%2?271:34,y=i<2?109:194;
  stats+=label(x,y,v,48,colors[i],bold)+label(x,y+26,t,19);
}
let x=535;
langs.forEach(([name,n],i)=>{
  const w=n/bytes*430;
  stack+=`<rect x="${x.toFixed(2)}" y="72" width="${w.toFixed(2)}" height="18" fill="${colors[i]}"/>`;
  x+=w;
  const left=i%2?768:535, y=130+Math.floor(i/2)*40;
  stack+=`<circle cx="${left+6}" cy="${y-6}" r="6" fill="${colors[i]}"/>`+
    label(left+22,y,name,18,white)+label(left+196,y,(100*n/bytes).toFixed(1)+'%',17,muted,right);
});
const summary=`${date} · ${total} contributions · ${longest} day best streak · public source languages`;
save('stats',248,summary,stats+divider+stack);
save('stats-mobile',488,summary,stats+
  '<path stroke="#35335a" stroke-width="2" d="M30 249h440"/>'+
  '<g transform="translate(-500 250)">'+stack+'</g>',500);

// Traverse one week at a time in a continuous S path, including empty days.
const level=['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'];
const cells=weeks.flatMap((week,w)=>week.contributionDays.map(d=>({
  w, d:d.weekday, count:d.contributionCount, level:level.indexOf(d.contributionLevel),
  step:w*7+(w%2?6-d.weekday:d.weekday)
})));
assert(cells.every(c=>c.level>=0));
const dx=936/weeks.length;
const px=w=>Math.round(32+dx*(w+.5)), py=d=>80+17*d;
const palette=['#23294a','#3e57a6','#527eff','#9069ff','#ff5bba'];
const steps=weeks.length*7, tail=11, duration=22, interval=duration/(steps+2*tail);
let snake=title(32,41,'03','CONTRIBUTION SNAKE')+label(965,41,'●  PLAY',17,pink,right);
const pts=Array.from({length:steps},(_,i)=>{
  const w=Math.floor(i/7);
  return px(w)+' '+py(w%2?6-i%7:i%7);
});
const path='M'+(px(0)-tail*17)+' '+py(0)+' L'+pts.join(' ')+
  ' '+(px(weeks.length-1)+tail*17)+' '+py(weeks.length%2?6:0);
snake+=`<defs><path id="route" d="${path}"/><clipPath id="board"><rect x="22" y="58" width="956" height="144"/></clipPath></defs>
<style>@media (prefers-reduced-motion:reduce){.moving{display:none}}</style>
<g clip-path="url(#board)">\n`;
for(const c of cells){
  const rect=`<rect x="${px(c.w)-7}" y="${py(c.d)-7}" width="14" height="14" rx="3"`;
  snake+=rect+` fill="${palette[c.level]}"/>\n`;
  if(c.count){
    const when=((tail+c.step+.45)/(steps+2*tail)).toFixed(5);
    snake+=rect+` class="moving" fill="${palette[0]}" opacity="0"><animate attributeName="opacity" calcMode="discrete" dur="${duration}s" values="0;1;0" keyTimes="0;${when};1" repeatCount="indefinite"/></rect>\n`;
  }
}
for(let i=tail-1;i>=0;i--){
  const r=i?7.5-i*.24:8;
  snake+=`<g class="moving"><animateMotion dur="${duration}s" begin="${(i*interval).toFixed(4)}s" repeatCount="indefinite" rotate="auto"><mpath href="#route"/></animateMotion><rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}" rx="4" fill="${i?cyan:'#c7fcff'}" opacity="${(1-i*.066).toFixed(2)}"/>${i?'':'<path stroke="#14132d" stroke-width="3" d="M3-5v3m0 4v3"/>'}</g>\n`;
}
snake+='</g>';
save('snake',218,'Contribution snake · '+total+' contributions',snake);

// Each calendar day is a building. Draw the back rows first.
let city=title(32,42,'04','CONTRIBUTION CITY')+label(964,41,days[0].date+' → '+date,17,muted,right);
const towers=['#343c70','#507dfd','#57e6ff','#ad7aff','#ff65ba'];
const unit=810/weeks.length;
for(let i=0;i<85;i++){
  const x=35+((i*177+73)%930),y=58+(i*251)%210;
  city+=`<circle fill="#8b9de5" opacity=".${i%6+2}" r="${i%9?0.8:1.6}" cx="${x}" cy="${y}"/>`;
}
const project=(w,d)=>[Math.round(162+w*unit-d*19),Math.round(95+w*2.65+d*10)];
for(const c of cells){
  const [x,y]=project(c.w,c.d);
  const h=c.count?Math.round(7+Math.sqrt(c.count/Math.max(...counts))*Math.min(y-58,95)):2;
  const a=Math.floor(unit)-1, top=towers[c.level];
  city+=`<g transform="translate(${x} ${y-h})" fill="${top}"><path opacity=".55" d="M-17 9l${a} 2.5v${h}l-${a}-2.5Z"/><path opacity=".82" d="M${a} 2.5l-17 9v${h}l17-9Z"/><path d="M0 0l${a} 2.5-17 9-${a}-2.5Z"/>`;
  if(c.count) {
    city+='<path d="M-17 9l14 2.5 17-9" fill="none" stroke="#f1fcff" stroke-width="1"/>';
    for(let j=16;j<h;j+=7)city+=`<path d="M-14 ${j}l8 1.4m6-1.8 10-5.3" opacity=".65" stroke="#f6ffff" stroke-dasharray="2 2" fill="none"/>`;
  }
  city+='</g>\n';
}
city+=label(33,295,'LESS',16,muted)+label(236,295,'MORE',16,muted);
towers.forEach((fill,i)=>{city+=`<rect x="${87+i*28}" y="280" width="20" height="15" rx="3" fill="${fill}"/>`});
save('city',330,'Daily contributions in 3D · '+days[0].date+' to '+date,city);
