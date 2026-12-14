// JD views select existing PHP rows. They never own a second copy of progress.
const jdData=JSON.parse(document.getElementById('jdData').textContent)
const jdItems=new Map(jdData.items.map(item=>[item.id,item]))
let jdView=null
function setupJD(){
  const tech=$('#jdTech')
  const tags=new Set(jdData.items.flatMap(item=>item.tags))
  for(const tag of [...tags].sort((a,b)=>a.localeCompare(b,'vi')))tech.add(new Option(tag,tag))
  tech.onchange=refresh
  $('#jdReset').onclick=()=>$('#reset').click()
}
function selectJD(id){
  jdView=null
  if(id==='senior-php-jd'||id==='jd0'){
    jdView={title:'40 tình huống thực tế',ids:jdData.items.map(item=>item.id)}
  }else if(/^jd([1-9]|10)$/.test(id)){
    jdView=jdData.weeks[Number(id.slice(2))-1]
  }
  for(const link of all('.jdMeta a')){
    if(jdView&&link.hash==='#'+id)link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  $('#jdTools').hidden=!jdView
  $('#jdMock').hidden=!jdView?.mock
  $('#jdFilters').hidden=!!jdView?.mock
  for(const field of all('.jdScore'))field.remove()
  if(!jdView?.mock)return
  $('#jdScoreTotal').textContent='Đã chấm 0/5 câu · 0/15 điểm'
  jdView.ids.forEach((code,index)=>{
    const row=$('article[data-jd="'+code+'"]')
    const score=el('select','jdScore')
    score.setAttribute('aria-label','Tự chấm câu '+row.num)
    score.add(new Option('Câu '+(index+1)+' trong đề · Tự chấm',''))
    for(let i=0;i<=3;i++)score.add(new Option(i+' điểm',i))
    score.onchange=()=>{
      const scores=all('.jdScore').filter(s=>s.value!=='')
      $('#jdScoreTotal').textContent='Đã chấm '+scores.length+'/5 câu · '+scores.reduce((sum,s)=>sum+Number(s.value),0)+'/15 điểm'
    }
    row.querySelector('.actions').before(score)
  })
}
function matchesJD(row){
  const item=jdItems.get(row.dataset.jd)
  if(!item||!jdView.ids.includes(item.id))return false
  const tech=$('#jdTech').value
  return !tech||item.tags.includes(tech)
}
