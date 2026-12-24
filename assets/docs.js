// Study chapters. The text comes from assets/on-tap.js, reading marks have their own storage key.
const studyKey='senior-docs-v1'
const studyById=new Map(studyPages.map(page=>[page.id,page]))
const studyHash=page=>'#on-tap'+(page.id&&'/'+page.id)
const studyLabel=page=>!page.id?'Mục lục':page.number?page.title:'Tổng quan '+page.part
let studyRead={}
try{
  const saved=JSON.parse(localStorage.getItem(studyKey))
  if(saved&&typeof saved==='object')studyRead=saved
}catch{}
let study=null // the open page, null outside this tab
let studyReturn=null // where the reader left a chapter to open a question

function findStudy(id){
  const match=id.match(/^on-tap(?:\/([\w-]+))?(?:\/([\w-]+))?$/)
  return match?studyById.get(match[1]??'')??studyById.get(''):null
}
function syncStudy(){
  const chapters=studyPages.filter(page=>page.number)
  const read=chapters.filter(page=>studyRead[page.id]).length
  $('#count').textContent=read+' / '+chapters.length+' chương đã đọc'
  $('#percent').textContent=Math.round(100*read/chapters.length)+'%'
  $('progress').max=chapters.length
  $('progress').value=read
  for(const a of all('#weeksNav a[data-page]')){
    const isRead=!!studyRead[a.dataset.page]
    a.querySelector('small').textContent=isRead?'✓':''
    a.querySelector('small').setAttribute('aria-label',isRead?'Đã đọc':'')
  }
  const button=$('#studyMark')
  if(button)button.setAttribute('aria-pressed',String(!!studyRead[study.id]))
}
function showStudyNav(){
  const nav=$('#weeksNav')
  nav.replaceChildren()
  weekPick.replaceChildren()
  let part=''
  for(const page of studyPages){
    if(page.part!==part)nav.append(el('div','railTitle',part=page.part))
    const a=el('a')
    a.href=studyHash(page)
    a.dataset.page=page.id
    const mark=page.number?String(page.number).padStart(2,'0'):'∷'
    a.append(el('span',null,mark),document.createTextNode(studyLabel(page)),el('small'))
    if(page===study)a.setAttribute('aria-current','page')
    nav.append(a)
    weekPick.add(new Option((page.number?mark+' · ':'')+studyLabel(page),studyHash(page).slice(1)))
  }
  weekPick.value=studyHash(study).slice(1)
  syncPicker(weekPick)
  const rail=$('.rail'), current=nav.querySelector('[aria-current]')
  rail.scrollTop=current.offsetTop-rail.clientHeight/2
}
function studyContents(view){
  const heads=Array.from(view.querySelectorAll('h2'))
  const box=el('details','docToc'), list=el('ul')
  box.append(el('summary',null,'Nội dung trong trang này'),list)
  box.open=innerWidth>740
  for(const head of heads){
    const item=el('li',head.className), a=el('a',null,head.textContent)
    a.href='#'+head.id
    item.append(a)
    list.append(item)
  }
  return box
}
function studySteps(){
  const steps=el('div','docSteps'), at=studyPages.indexOf(study)
  if(study.number){
    const button=el('button',null,'✓ Đã đọc xong')
    button.id='studyMark'
    button.onclick=()=>{
      if(studyRead[study.id])delete studyRead[study.id]
      else studyRead[study.id]=true
      try{localStorage.setItem(studyKey,JSON.stringify(studyRead))}catch{$('#storage').hidden=false}
      syncStudy()
    }
    steps.append(button)
  }
  for(const [page,before,after] of [[studyPages[at-1],'← ',''],[studyPages[at+1],'',' →']]){
    if(!page)continue
    const a=el('a',null,before+studyLabel(page)+after)
    a.href=studyHash(page)
    steps.append(a)
  }
  return steps
}
function showStudy(page,hash){
  const view=$('#study')
  const isNew=study!==page
  study=page
  if(isNew){
    $('#chapter').textContent='Tài liệu ôn tập'+(page.part&&'  /  '+page.part)+(page.number?' · Chương '+page.number:'')
    $('#heading').textContent=page.title
    $('#subtitle').textContent=page.id?'':'Đọc để nắm kiến thức, rồi bấm số câu ở dòng Luyện để tự kiểm tra.'
    view.innerHTML=page.html
    view.querySelectorAll('.example').forEach(highlightExample)
    if(page.id)view.prepend(studyContents(view))
    view.append(studySteps())
    showStudyNav()
  }
  for(const a of view.querySelectorAll('a.ask'))a.dataset.state=rowById.get(a.hash.slice(1))?.dataset.state??'new'
  syncStudy()
  const back=studyReturn?.hash===hash?studyReturn.y:null
  studyReturn=null
  if(back!==null)window.scrollTo(0,back)
  else document.getElementById(hash.slice(1))?.scrollIntoView({block:'start'})
}
function setupStudy(){
  $('#study').addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]')
    if(a&&!a.hash.startsWith('#on-tap'))studyReturn={hash:location.hash,y:scrollY}
  })
  // Lead each question back to the chapters that explain it.
  for(const [id,places] of Object.entries(studyRefs)){
    const line=el('p','docRefs','Đọc trong tài liệu: ')
    places.forEach((place,i)=>{
      const page=studyById.get(place.split('/')[0]), a=el('a',null,page.title)
      a.href='#on-tap/'+place
      line.append(i?' · ':'',a)
    })
    rowById.get(id).querySelector('.actions').before(line)
  }
}
