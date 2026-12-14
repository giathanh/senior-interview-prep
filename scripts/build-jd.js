// Generate offline content from the interview guide. Keep C01–C40 stable for saved progress.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..')
const md = fs.readFileSync(path.join(root, 'docs/phong-van-senior-php-20-jd.md'), 'utf8')
const jobs = {}
for (const [,id,title,url] of md.matchAll(/^\| (\d+) \| \[(.*?)\]\((https:.*?)\) \|/gm)) {
  jobs[id] = {company:title.split(' · ')[0],title,url}
}
const tech = {
  'PHP 8':[1,2,3,4,5,27,28], 'Laravel':[5,6,7,8,9,10,12,18,20,22,24,26,31,38],
  'Symfony':[2,4,11,25,27,30], 'SQL':[5,8,10,13,14,15,16,17,18,19,21,22,26,38],
  'MySQL':[8,13,14,15,16,17,18], 'PostgreSQL':[13,14,15,16,17,18], 'MongoDB':[19],
  'REST API':[6,9,10,11,12,23,32,34,35,37], 'Redis':[7,20,21,23,24,33],
  'Queue / RabbitMQ':[5,7,22,23,24,25,26,31,32], 'Microservices':[10,11,22,23,25,31],
  'PHPUnit / Pest':[3,4,6,8,9,12,26,27,38], 'Docker / CI/CD':[3,18,27,28,29,31],
  'AWS':[24,29,30,31], 'WordPress':[32,33], 'Drupal':[17,33], 'Vue / Angular':[34],
  'Next.js':[11,14,35], 'Filament':[12], 'AI':[38]
}
const weeks = []
const items = []
for (const section of md.split(/^## /m).slice(3)) {
  const group = {title:section.split('\n')[0],ids:[]}
  for (const [,code,text,refs,answer,follow] of section.matchAll(/^### C(\d+) · (.+)\n\n\*JD (.+)\*\n\n<details>\n<summary>.*<\/summary>\n\n(.+?)\n\n\*\*Hỏi tiếp\*\* — (.+)/gm)) {
    const id = 'jd'+code
    const tags = Object.keys(tech).filter(t=>tech[t].includes(Number(code)))
    const sources = refs.split(', ')
    assert(sources.every(n=>jobs[n]))
    group.ids.push(id)
    items.push({id,text:'C'+code+' · '+text,body:[answer],exercise:'Hỏi thêm — '+follow,sources,tags})
  }
  assert(group.ids.length)
  weeks.push(group)
}
for (const [,title,links,sub] of md.matchAll(/^\| (Đề [1-3] · [^|]+) \| (.+?) \| (.+?) \|$/gm)) {
  const ids = [...links.matchAll(/#c(\d+)/g)].map(m=>'jd'+m[1])
  assert.equal(new Set(ids).size,5)
  assert(ids.every(id=>items.some(item=>item.id===id)))
  weeks.push({title,ids,sub,mock:true})
}
assert.equal(Object.keys(jobs).length,20)
assert.equal(weeks.length,10)
assert.equal(new Set(items.map(i=>i.id)).size,40)
// Index by the stable C number, never by the current position in the guide.
const topics = [2,2,1,2,1, 3,3,3,6,6,6,3, 5,5,12,5,5,5,9, 9,9,9,9,9,9, 8,8,10,10,11,10, 1,6,7,15, 13,13,8,13,13]
// Scenarios that repeated an older question live in that question, which carries data-jd.
const merged = {2:15, 3:12, 4:14, 5:8, 6:22, 7:21, 8:23, 9:25, 10:56, 11:65, 13:43, 14:47, 15:49, 16:51,
  18:104, 20:92, 21:91, 22:94, 25:90, 26:81, 27:86, 29:103, 30:111, 31:107, 34:71, 35:77}
const p0 = [1,2,6,8,9,10,13,15,18,23,26,29,36,37,40]
const p2 = [4,12,17,19,30,32,33,34,35,39]
const reasons = [
  'Cần nắm vững để bảo đảm tính đúng đắn của dữ liệu và quyết định kỹ thuật thường gặp.',
  'Luyện thêm khi cần xử lý hệ thống cũ, tải lớn hoặc tình huống vận hành phức tạp.',
  'Ưu tiên khi vị trí yêu cầu công nghệ hoặc bối cảnh tương ứng.'
]
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function article(item){
  const n=Number(item.id.slice(2)), num=n+166
  const tier=p0.includes(n)?0:p2.includes(n)?2:1
  const sources=item.sources.map(key=>{
    const {company,title,url}=jobs[key]
    return `<a href="${escape(url)}" title="${escape(title)}" target="_blank" rel="noopener noreferrer">JD ${key} · ${escape(company)} ↗</a>`
  })
  return `<article data-tier="p${tier}" data-jd="${item.id}"><input type="checkbox" aria-label="Đã nắm câu ${num}" id="q${num}"><details><summary><span class="tier">P${tier}</span><small>${num}</small>${escape(item.text.split(' · ').slice(1).join(' · '))}</summary><div class="solution">
<p class="short">${escape(item.body[0])}</p>
<p class="check"><b>Hỏi thêm</b> ${escape(item.exercise.replace('Hỏi thêm — ',''))}</p>
<p class="rationale"><b>P${tier} · JD C${item.id.slice(2)}.</b> ${reasons[tier]} <span>${sources.join(' · ')}</span></p>
</div></details></article>`
}
const file=path.join(root,'index.html')
const html=fs.readFileSync(file,'utf8')
const metadata={items:items.map(({id,tags})=>({id,tags})),weeks}
const updated=html.replace(/<!-- JD data -->(?:\n<script id="jdData" type="application\/json">.*?<\/script>)?/,()=>
  '<!-- JD data -->\n<script id="jdData" type="application/json">'+JSON.stringify(metadata).replaceAll('<','\\u003c')+'</script>')
  .replace(/(<section data-topic="s(\d+)">[\s\S]*?)(?:<!-- JD start -->[\s\S]*?<!-- JD end -->\n)?<\/section>/g,(_,section,num)=>{
    const group=items.filter(q=>!merged[Number(q.id.slice(2))]&&topics[Number(q.id.slice(2))-1]===Number(num))
    return section+(group.length?'<!-- JD start -->\n'+group.map(article).join('\n')+'\n<!-- JD end -->\n':'')+'</section>'
  })
for(const [code,num] of Object.entries(merged)){
  const id='jd'+String(code).padStart(2,'0')
  assert(new RegExp('<article data-tier="p\\d" data-jd="'+id+'"><input [^>]*id="q'+num+'">').test(updated),id+' phải gắn vào câu '+num)
}
assert.equal([...updated.matchAll(/data-jd="jd\d+"/g)].length,40)
if(process.argv.includes('--check'))assert(html===updated,'Chạy node scripts/build-jd.js để đồng bộ JD')
else fs.writeFileSync(file,updated)
