import fs from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import subset from 'subset-font'
import * as icons from 'simple-icons'
process.chdir(import.meta.dirname)
const read=p=>JSON.parse(fs.readFileSync(p)),c=read('config.json'),font=fs.readFileSync('mono.ttf')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const range=n=>Array.from({length:n},(_,i)=>i)
let seed=19
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const cached=fs.existsSync('data/github.json')&&read('data/github.json')
const sample=cached.login!==c.username
const d=sample?{commits:468,prs:32,issues:12,stars:68,repos:23,languages:{Python:43,TypeScript:28,JavaScript:19,HTML:7,CSS:3},
weeks:range(53).map(w=>range(w===52?1:7).map(i=>({date:new Date(Date.UTC(2025,0,5+w*7+i)).toISOString().slice(0,10),contributionCount:rand()<.38?0:1+Math.floor(rand()**2*12)})))}:cached
const days=d.weeks.flat()
let best=[],run=[]
for(const day of days){
 run=day.contributionCount?[...run,day]:[]
 if(run.length>best.length)best=run
}
if(!run.length)for(let i=days.length-2;i>=0&&days[i].contributionCount;i--)run.unshift(days[i])
const photo=await sharp(c.photo).rotate().resize(400,400,{position:'north'}).flatten({background:'white'}).greyscale().png().toBuffer()
const pixels=await sharp(photo).resize(40,40).greyscale().raw().toBuffer()
const glyphs='EHHVHHH UHHUHHU FGGGGGF UHHHHHU VGGUGGV VGGUGGG FGGNHHE HHHVHHH E44444E 71111HE HIKOKIH GGGGGGV HRLLHHH HPLJHHH EHHHHHE UHHUGGG EHHHLID UHHUKIH FGG E11U V444444 HHHHHHE HHHHHA4 HHHLLLA HH A4AHH HHA4444 V1248GV'.replace('GG E','GGE').replace('HH A','HHA').split(' ')
const cards=[],fonts=new Map()
for(const dark of [false,true]){
 const theme=dark?'dark':'light'
 const [bg,line,ink,mut,e,pale,mid,red,strong]= (dark?'140A0B 2E1A1C FBF3EC B79C97 24100F 5A0D12 9A1218 E1141A FE5A5E':'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(v=>'#'+v)
 let body='',chars=''
 function box(x,y,w,h=w,f=e,r=3,a=''){body+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+a+'/>'}
 function txt(x,y,s,size=24,f=ink,anchor='start'){
 chars+=s
 body+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+f+'" text-anchor="'+anchor+'">'+esc(s)+'</text>'
 }
 function motion(t,fn,k='pop'){
 body+='<g style="animation:'+k+' 12s '+t.toFixed(3)+'s infinite both">'
 fn();body+='</g>'
 }
 function logo(s,x,y,z){
 const key=s.toLowerCase().replace(/[^a-z0-9]/g,'')
 const path=key==="nodejs"?icons.siNodedotjs.path:icons['si'+key[0].toUpperCase()+key.slice(1)]?.path
 const fallback={java:'M4 10H18V16Q18 21 11 21T4 16ZM18 11H22V16H18M9 8Q6 6 10 2M14 8Q11 6 15 2',email:'M2 4H22V20H2ZM2 5L12 14L22 5',linkedin:'M4 9V21M4 3V6M10 9V21M10 14Q20 3 20 15V21',instagram:'M2 2H22V22H2ZM17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M17 6H19'}
 body+='<path transform="translate('+x+' '+y+') scale('+z/24+')" fill="'+(path?strong:'none')+'" stroke="'+(path?'none':strong)+'" stroke-width="2" d="'+(path||fallback[key]||'M8 5L1 12L8 19M16 5L23 12L16 19')+'"/>'
 }
 function title(s,w=1280,data=false){
 box(32,31,17,17,red);txt(65,50,s,29)
 if(data&&sample)txt(w-30,48,'Sample data',18,mut,'end')
 }
 async function save(id,w,h,alt,url=''){
 if(!dark)cards.push({id,w,alt,url})
 if(!fonts.has(chars))fonts.set(chars,(await subset(font,chars,{targetFormat:'woff2'})).toString('base64'))
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>
@font-face{font-family:JB;src:url(data:font/woff2;base64,${fonts.get(chars)})}text{font-family:JB,monospace}g{transform-box:fill-box;transform-origin:center}
@keyframes pop{0%,100%{opacity:0;transform:scale(.3)}3%,40%,52%,85%{opacity:1;transform:none}46%{opacity:.75;transform:scale(.85)}89%{opacity:0}}
@keyframes flip{0%,100%{opacity:0;transform:rotateY(90deg)}4%,40%,52%,85%{opacity:1;transform:none}46%{opacity:.8;transform:scale(.92)}90%{opacity:0}}
@keyframes drop{0%,100%{opacity:0;transform:translateY(-24px)}3%,40%,52%,85%{opacity:1;transform:none}46%{transform:translateY(-5px)}89%{opacity:0}}
@keyframes glow{0%,100%{opacity:0}3%,85%{opacity:1}7%{filter:brightness(1.8)}12%,40%,55%{filter:none}47%{filter:brightness(1.5)}90%{opacity:0}}
@keyframes draw{0%,100%{transform:scaleY(0)}14%,87%{transform:none}}
${c.animationMode==='always'?'':c.animationMode==='off'?'g{animation:none!important}':'@media(prefers-reduced-motion:reduce){g{animation:none!important}}'}
</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="22" stroke="${line}" stroke-width="2" fill="${bg}"/>${body}</svg>`
 fs.writeFileSync('cards/'+id+'-'+theme+'.svg',svg)
 body=chars=''
 }
 const shades=(dark?'24100F 4D1113 781217 A71920 E1393F FF7975 FFD2C8':'F1E2DD FBCDC3 F29689 DB564D B52226 790E15 38090C').split(' ')
 pixels.forEach((v,i)=>{
 const x=i%40,y=i>>0
 motion((x+Math.floor(y/40))*.017,()=>box(30+9*x,30+9*Math.floor(y/40),7.8,7.8,'#'+shades[v>245?0:Math.min(6,1+Math.floor((245-v)/41))],1.6))
 })
 const name=c.short.toUpperCase(),step=Math.min(26,800/(6*name.length))
 for(let x=0;x<Math.floor(800/step);x++)for(let y=0;y<7;y++){
 const X=437+x*step,Y=154+(y-3.5)*step
 box(X,Y,step-3,step-3,rand()<.8?e:pale)
 if(x%6<5&&(parseInt(glyphs[name.charCodeAt(Math.floor(x/6))-65]?.[y]||0,32)&(16>>(x%6))))
 motion(.3+x*step/550,()=>box(X,Y,step-3,step-3,strong),'glow')
 }
 txt(437,309,c.role,33);txt(437,366,'@'+c.username+'  /  '+c.location,25,mut)
 await save('header',1280,420,c.name+' — '+c.role+' · '+c.location)
 title('git log --graph')
 body+='<g style="transform-origin:top;animation:draw 12s infinite">'
 box(48,98,5,171,mid);body+='</g>'
 c.about.forEach(([msg,date],i)=>motion(.35*i,()=>{
 const y=110+i*57
 box(40,y-18,21,21,i?mid:red)
 txt(85,y,createHash('sha256').update(msg).digest('hex').slice(0,7),23,strong)
 if(!i)txt(211,y,'(HEAD → main)',22,strong)
 txt(i?211:409,y,msg,23);txt(1240,y,date,22,mut,'end')
 }))
 await save('about',1280,321,c.about.map(a=>a.join(' · ')).join(' / '))
 title('Tech stack')
 c.stack.forEach((s,i)=>motion(i*.1,()=>{
 const x=30+i%8*154,y=77+Math.floor(i/8)*144
 box(x,y,140,130,e,12);logo(s,x+45,y+18,50);txt(x+70,y+107,s,Math.min(20,209/s.length),ink,'middle')
 },'flip'))
 await save('stack',1280,95+144*Math.ceil(c.stack.length/8),c.stack.join(', '))
 const vals=[d.commits,d.prs,d.issues,d.stars,d.repos],labels=['Commits','PRs','Issues','Stars','Repos']
 title('GitHub stats',630,true)
 vals.forEach((v,i)=>{
 const x=83+i*116,n=v?Math.ceil(10*Math.log1p(v)/Math.log1p(Math.max(...vals))):0
 for(let j=0;j<n;j++)motion(.16*i+j*.08,()=>{for(let k=0;k<4;k++)box(x-38+19*k,282-19*j,16,16,j===n-1?strong:j>=n/2?red:mid)},'drop')
 motion(.16*i+n*.08,()=>txt(x,286-19*n,v,26,ink,'middle'))
 txt(x,337,labels[i],21,mut,'middle')
 })
 await save('stats',630,369,(sample?'Sample data · ':'')+labels.map((l,i)=>l+' '+vals[i]).join(', '))
 title('Languages',630,true)
 let langs=Object.entries(d.languages).sort((a,b)=>b[1]-a[1])
 const sum=a=>a.reduce((s,v)=>s+v[1],0),total=sum(langs)
 if(langs.length>6)langs=[...langs.slice(0,5),['Other',sum(langs.slice(5))]]
 let at=0
 const legend=[]
 langs.forEach(([s],i)=>{
 const end=Math.round(100*sum(langs.slice(0,i+1))/total),color=[strong,red,mid,pale,mut,ink][i]
 box(319,94+42*i,19,19,color);txt(350,111+42*i,s,Math.min(21,288/s.length));txt(600,111+42*i,end-at+'%',21,mut,'end')
 legend.push(s+' '+(end-at)+'%')
 for(;at<end;at++)motion(at*.018,()=>box(33+at%10*26,83+Math.floor(at/10)*26,22,22,color))
 })
 if(!total)txt(34,192,'No language data')
 await save('languages',630,369,(sample?'Sample data · ':'')+legend.join(', '))
 title('Contribution calendar',1280,true)
 const span=a=>a.length?a[0].date+' – '+a.at(-1).date:'—'
 const pitch=Math.min(16,860/d.weeks.length)
 d.weeks.forEach((week,x)=>week.forEach(day=>{
 const y=new Date(day.date).getUTCDay(),n=day.contributionCount,j=best.indexOf(day)
 const cell=color=>box(33+pitch*x,95+pitch*y,pitch-3,pitch-3,color,2)
 motion(x*.018+y*.025,()=>cell(n>8?strong:n>4?red:n>2?mid:n?pale:e))
 if(j>=0)motion(1.3+j*1.2/best.length,()=>cell(strong),'glow')
 }))
 txt(33,255,span(days),21,mut)
 ;[e,pale,mid,red,strong].forEach((color,i)=>box(780+i*20,240,16,16,color))
 const metrics=[[days.reduce((v,a)=>v+a.contributionCount,0)+' contributions',days],[run.length+' days · current',run],[best.length+' days · longest',best]]
 metrics.forEach(([s,a],i)=>{txt(935,91+78*i,s,24,i===2?strong:ink);txt(935,119+78*i,span(a),18,mut)})
 await save('streak',1280,306,(sample?'Sample data · ':'')+metrics.map(([s,a])=>s+' '+span(a)).join(', '))
 title('Selected projects')
 range(19).forEach(i=>motion(i*.06,()=>box(814+i*22,31,16,16,[pale,mid,red,strong][Math.floor(i/5)])))
 await save('projects',1280,81,'Selected projects')
 for(const [i,[name,url,desc,lang,...tags]] of c.projects.entries()){
 motion(.1,()=>txt(31,55,name,Math.min(29,925/name.length),strong),'drop')
 const lines=['']
 for(const word of desc.split(' ')){
 if(lines.at(-1).length+word.length>41)lines.push('')
 lines[lines.length-1]=(lines.at(-1)+' '+word).trim()
 }
 lines.forEach((s,j)=>txt(31,105+31*j,s,22))
 box(32,211,16,16,red);txt(60,227,lang,21)
 let x=595
 for(const t of tags.reverse()){
 const w=12*t.length+24;x-=w
 motion((595-x)/310,()=>{box(x,199,w,39,e,7);txt(x+w/2,225,t,19,mut,'middle')});x-=10
 }
 await save('project-'+i,630,266,name+' — '+desc,url)
 }
 for(const [s,url] of Object.entries(c.links)){
 motion(.15,()=>{logo(s,40,29,38);txt(98,57,s,27,url?ink:mut)},'flip')
 await save(s.toLowerCase(),305,96,s+(url?'':' (not configured)'),url)
 }
 txt(32,65,'$ git push origin main',24)
 range(29).forEach(i=>motion(i*.052,()=>box(389+i*18,48,14,14,i<18?mid:red)))
 motion(1.7,()=>txt(1245,65,'Everything up-to-date',23,strong,'end'),'drop')
 await save('footer',1280,112,'git push origin main — Everything up-to-date')
}
function markup(theme){
 let out=''
 cards.forEach(({id,w,alt,url},i)=>{
 const src='profile/cards/'+id+'-',version=createHash('sha256').update(fs.readFileSync('../'+src+'light.svg')).update(fs.readFileSync('../'+src+'dark.svg')).digest('hex').slice(0,12),width=w===1280?100:w===630?47:23
 const pic=`<picture>${theme?'':'<source media="(prefers-color-scheme: dark)" srcset="'+src+'dark.svg?v='+version+'">'}<img src="${src}${theme||'light'}.svg?v=${version}" width="${width}%" alt="${esc(alt)}"></picture>`
 if(cards[i-1]?.w!==w||w===1280||id==='project-2')out+='<p align="center">\n'
 out+=(url?'<a href="'+esc(url)+'">'+pic+'</a>':pic)+'\n'
 if(cards[i+1]?.w!==w||w===1280||id==='project-1')out+='</p>\n\n'
 })
 return out
}
fs.writeFileSync('../README.md',markup())
fs.writeFileSync('../index.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Huy · GitHub README</title><style>body{margin:0;font:16px monospace}section{padding:24px 2%}main{max-width:896px;margin:auto}#dark{background:#0d1117;color:white}a{color:inherit}p{display:flex;justify-content:space-between;margin:14px 0}p>*,picture{display:contents}img{height:auto;align-self:start}</style>`+['light','dark'].map(t=>`<section id="${t}"><main>Huy-VNNIC / README.md · <a href="#light">Light</a> / <a href="#dark">Dark</a>${markup(t)}</main></section>`).join(''))
