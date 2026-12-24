const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const rows=all('#list article'), sections=all('#list section'), topics=$('#topics'), filter=$('#filter'), search=$('#practice input[type=search]')
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')
const dialog=$('dialog')
const key='senior-php-v1-'
const tiers=['p0','p1','p2']
const tierRows=new Map(tiers.map(t=>[t,rows.filter(r=>r.dataset.tier===t)]))
const levels=$('#levels')
function setupTierHints(){
  let active, timer
  function close(){
    clearTimeout(timer)
    if(!active)return
    active.tip.hidden=true
    active.badge.classList.remove('hint-open')
    active=null
  }
  function leave(){
    clearTimeout(timer)
    timer=setTimeout(close,160)
  }
  function show(badge,tip,keyboard=false){
    close()
    active={badge,tip,keyboard}
    badge.classList.add('hint-open')
    tip.hidden=false
    const rect=badge.getBoundingClientRect()
    const left=Math.min(rect.left-10,innerWidth-tip.offsetWidth-12)
    const above=rect.top-tip.offsetHeight-8
    tip.style.left=Math.max(12,left)+'px'
    tip.style.top=(above>=10?above:rect.bottom+8)+'px'
  }
  for(const tier of tiers){
    const tip=$('#legend-'+tier).cloneNode(true)
    tip.id='hint-'+tier
    tip.className='tier-hint'
    tip.hidden=true
    tip.setAttribute('role','tooltip')
    tip.onpointerenter=()=>clearTimeout(timer)
    tip.onpointerleave=leave
    document.body.append(tip)
    for(const row of tierRows.get(tier)){
      const badge=row.querySelector('.tier')
      const control=badge.parentElement
      control.setAttribute('aria-describedby',tip.id)
      control.addEventListener('focus',()=>{
        requestAnimationFrame(()=>{
          if(control.matches(':focus-visible'))show(badge,tip,true)
        })
      })
      control.addEventListener('blur',close)
      badge.onpointerenter=e=>{
        if(e.pointerType!=='touch')show(badge,tip)
      }
      badge.onpointerleave=e=>{
        if(e.pointerType!=='touch'&&active?.badge===badge&&!active.keyboard)leave()
      }
      badge.onclick=e=>{
        e.preventDefault()
        show(badge,tip)
      }
    }
  }
  document.addEventListener('pointerdown',e=>{
    if(active&&!active.badge.contains(e.target)&&!active.tip.contains(e.target))close()
  })
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
  document.addEventListener('scroll',()=>{
    if(!active?.keyboard)return close()
    const {badge,tip}=active
    const rect=badge.getBoundingClientRect()
    if(rect.top<0||rect.bottom>innerHeight)return close()
    show(badge,tip,true)
  },true)
  window.addEventListener('resize',close)
  window.addEventListener('hashchange',()=>{if(!active?.keyboard)close()})
}
setupTierHints()
let visible=[], deck=[], index=0
function mark(row,state){
  row.dataset.state=state
  const symbol={new:'',review:'↻ ',done:'✓ '}[state]
  row.querySelector('small').textContent=symbol+row.num
  for(const b of row.querySelectorAll('button'))b.setAttribute('aria-pressed',b.value===state)
}
function save(row,state){
  mark(row,state)
  try{localStorage.setItem(key+row.id,{new:'0',review:'review',done:'1'}[state])}
  catch{$('#storage').hidden=false}
}
// Read previous standalone JD marks only when no PHP mark exists yet.
let previousJD={}
try{previousJD=JSON.parse(localStorage.getItem('senior-prep-progress-v1'))||{}}catch{}
for(const r of rows){
  const box=r.querySelector('input')
  r.id=box.id
  box.remove()
  r.num=r.querySelector('small').textContent
  r.question=r.querySelector('summary').lastChild.textContent
  r.words=norm([r.closest('section').querySelector('h2').textContent,r.question,
    ...Array.from(r.querySelectorAll('p:not(.rationale),code,.lang b'),el=>el.textContent)].join(' '))
  const jd=jdItems.get(r.dataset.jd)
  if(jd)r.words+=' '+norm(['JD','C'+jd.id.slice(2),r.num,...jd.tags].join(' '))
  const actions=document.createElement('div')
  actions.className='actions'
  actions.innerHTML='<button value="review">↻ Cần ôn lại</button><button value="done">✓ Đã nắm</button>'
  r.querySelector('details').append(actions)
  for(const b of actions.children)b.onclick=()=>{
    save(r,r.dataset.state===b.value?'new':b.value)
    render()
  }
  let state
  try{state=localStorage.getItem(key+r.id)}catch{$('#storage').hidden=false}
  if(jd&&state==null&&(previousJD[jd.id]||previousJD['review-'+jd.id])){
    save(r,previousJD[jd.id]?'done':'review')
    continue
  }
  mark(r,state==='1'?'done':state==='review'?'review':'new')
}
// Questions folded into an older duplicate keep their number: old marks and links lead to the kept one.
const mergedInto={q168:'q15',q169:'q12',q170:'q14',q171:'q8',q172:'q22',q173:'q21',q174:'q23',q175:'q25',
  q176:'q56',q177:'q65',q179:'q43',q180:'q47',q181:'q49',q182:'q51',q184:'q104',q186:'q92',q187:'q91',
  q188:'q94',q191:'q90',q192:'q81',q193:'q86',q195:'q103',q196:'q111',q197:'q107',q200:'q71',q201:'q77'}
const rowById=new Map(rows.map(r=>[r.id,r]))
const rank={new:0,review:1,done:2}
// Exports list every number up to the highest one, so gaps keep later positions stable.
const lastNumber=Math.max(...rows.map(r=>Number(r.id.slice(1))))
for(const [old,id] of Object.entries(mergedInto)){
  let state
  try{state=localStorage.getItem(key+old)}catch{}
  const value=state==='1'?'done':state==='review'?'review':'new'
  const row=rowById.get(id)
  if(row&&rank[value]>rank[row.dataset.state])save(row,value)
}
const scoreOf=list=>list.filter(r=>r.dataset.state==='done').length+'/'+list.length
function expandLabel(){
  $('#expand').textContent=visible.length && visible.every(r=>r.querySelector('details').open)?'Thu gọn':'Mở mọi lời giải'
}
function render(){
  for(const field of [topics,levels,filter])syncPicker(field)
  const words=norm(search.value.trim()).split(/\s+/)
  const level=levels.value
  const pool=tierRows.get(level)??rows
  const done=pool.filter(r=>r.dataset.state==='done').length
  $('#count').textContent=(level==='all'?'':level.toUpperCase()+' · ')+done+' / '+pool.length+' đã nắm'
  $('#percent').textContent=Math.round(done/pool.length*100)+'%'
  $('progress').max=pool.length
  $('progress').value=done
  visible=[]
  for(const r of rows){
    r.hidden=(jdView&&!matchesJD(r))||(level!=='all'&&r.dataset.tier!==level)||
      (topics.value!=='all'&&r.parentElement.dataset.topic!==topics.value)||
      (filter.value!=='all'&&filter.value!==r.dataset.state)||!words.every(w=>r.words.includes(w))
    if(!r.hidden)visible.push(r)
  }
  if(jdView){
    visible.sort((a,b)=>jdView.ids.indexOf(a.dataset.jd)-jdView.ids.indexOf(b.dataset.jd))
    setupQuiz('jd',visible)
  }
  for(const s of sections){
    s.hidden=!s.querySelector('article:not([hidden])')
    const group=pool.filter(r=>r.parentElement===s)
    const score=scoreOf(group)
    $('#phpNav a[href="#'+s.dataset.topic+'"] small').textContent=group.length?score:'—'
    s.querySelector('strong').textContent=score+' đã nắm'
  }
  const allTopics=$('#allTopics')
  allTopics.href='#'+level
  allTopics.querySelector('small').textContent=pool.length
  for(const a of all('#phpNav a')){
    if(a===allTopics?topics.value==='all':a.hash==='#'+topics.value)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
  $('#practice .line output').textContent=visible.length+' câu hỏi · '+visible.filter(r=>r.dataset.state==='done').length+' đã nắm'
  $('#empty').hidden=!!visible.length
  $('#start').disabled=$('#expand').disabled=!visible.length
  $('#nextTopic').hidden=topics.value==='all'
  $('#prev').disabled=topics.value===sections[0].dataset.topic
  $('#next').disabled=topics.value===sections.at(-1).dataset.topic
  expandLabel()
}
function refresh(){
  render()
  window.scrollTo(0,0)
}
function reset(){
  $('#jdTech').value=''
  filter.value='all'
  search.value=''
  refresh()
}
window.addEventListener('hashchange',route)
topics.onchange=()=>location.hash=topics.value==='all'?levels.value:topics.value
$('#prev').onclick=()=>location.hash=topics.options[topics.selectedIndex-1].value
$('#next').onclick=()=>location.hash=topics.options[topics.selectedIndex+1].value
search.oninput=filter.onchange=refresh
function syncLevelLink(){
  if(jdView||topics.value!=='all')return
  const hash='#'+levels.value
  links[0].href=hash
  if(location.hash!==hash)history.replaceState(null,'',hash)
}
levels.onchange=()=>{
  syncLevelLink()
  render()
}
$('#reset').onclick=()=>{
  levels.value='all'
  syncLevelLink()
  reset()
}
$('#expand').onclick=()=>{
  const open=visible.some(r=>!r.querySelector('details').open)
  visible.forEach(r=>r.querySelector('details').open=open)
  expandLabel()
}
document.addEventListener('toggle',e=>{if(e.target.closest('#list article')&&!course)expandLabel()},true)

document.addEventListener('click', async event=>{
  const button=event.target.closest('button.copy')
  if(!button)return
  const code=button.closest('.example').querySelector('code')
  try{
    await navigator.clipboard.writeText(code.textContent)
    button.textContent='Đã sao chép'
  }catch{
    const range=document.createRange()
    range.selectNodeContents(code)
    const selection=window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    button.textContent='Đã chọn mã'
  }
  setTimeout(()=>button.textContent='Sao chép',1800)
})
function card(){
  const r=deck[index]
  $('#step').textContent='CÂU '+(index+1)+' / '+deck.length
  $('#subject').textContent=r.parentElement.querySelector('h2').textContent+' · '+r.dataset.tier.toUpperCase()+' · '+r.num
  $('#prompt').textContent=r.question
  $('#answer').textContent='Hãy trả lời thành tiếng, sau đó đối chiếu với lời giải.'
  $('#rate').hidden=$('#finish').hidden=true
  $('#show').hidden=false
  $('#show').focus()
  dialog.scrollTop=0
}
function start(list){
  deck=list.slice()
  index=0
  if(!dialog.open)dialog.showModal()
  card()
}
$('#start').onclick=()=>start(visible)
$('#show').onclick=()=>{
  $('#answer').replaceChildren(deck[index].querySelector('.solution').cloneNode(true))
  $('#show').hidden=true
  $('#rate').hidden=false
  $('#again').focus({preventScroll:true})
}
const missed=()=>deck.filter(r=>r.dataset.state==='review')
function rate(state){
  save(deck[index],state)
  render()
  if(++index<deck.length)return card()
  $('#step').textContent='KẾT QUẢ'
  $('#subject').textContent=topics.selectedOptions[0].textContent+(levels.value==='all'?'':' · '+levels.value.toUpperCase())
  $('#prompt').textContent='Đã luyện xong '+deck.length+' câu'
  $('#answer').textContent=(deck.length-missed().length)+' câu đã nắm · '+missed().length+' câu cần ôn lại'
  $('#rate').hidden=true
  $('#finish').hidden=false
  $('#retry').hidden=!missed().length
  $('#back').focus()
}
$('#again').onclick=()=>rate('review')
$('#pass').onclick=()=>rate('done')
$('#retry').onclick=()=>start(missed())
$('#back').onclick=$('#close').onclick=()=>dialog.close()
let closed=[]
window.onbeforeprint=()=>{
  closed=all('main details:not([open])')
  closed.forEach(d=>d.open=true)
}
window.onafterprint=()=>closed.forEach(d=>d.open=false)
  var ACADEMY_BASIS = "Tóm tắt dựa trên dàn bài và mục tiêu khoá học trên Claude Academy (xem ngày 27/11/2026), kết hợp tài liệu API hiện hành. Đây không phải bản chép lại video bài giảng.";

  var NOTES = {
    "hello-interview": {
      title: "System Design in a Hurry: khung trả lời",
      meta: "Hello Interview · miễn phí",
      basis: "Tóm tắt theo hiểu biết của tôi về nội dung trang, chưa đối chiếu lại từng câu với bản hiện tại.",
      source: { label: "Mở Hello Interview", href: "https://www.hellointerview.com/learn/system-design" },
      sections: [
        { h: "Khung 6 bước cho buổi 45 phút", points: [
          ["Yêu cầu (~5 phút).", " Chốt 3 tính năng chính dạng “người dùng có thể…”, rồi các yêu cầu phi chức năng có con số: quy mô, độ trễ, ưu tiên consistency hay availability, độ bền dữ liệu."],
          ["Core entities (~2 phút).", " Liệt kê các thực thể chính (User, Post, Follow…). Chưa cần schema chi tiết."],
          ["API (~5 phút).", " Mỗi yêu cầu chức năng có ít nhất một endpoint. Mặc định dùng REST. Lấy danh tính người dùng từ token, không nhận từ body."],
          ["Data flow (tuỳ đề).", " Chỉ cần với hệ thống kiểu pipeline xử lý dữ liệu, ví dụ crawler hay hệ thống tổng hợp số liệu."],
          ["High-level design (~10–15 phút).", " Đi lần lượt từng API, vẽ các thành phần đủ để đáp ứng nó. Bắt đầu đơn giản, đừng tối ưu sớm."],
          ["Deep dives (~10 phút).", " Quay lại các yêu cầu phi chức năng: điểm nghẽn, cách scale, trường hợp biên, xử lý lỗi."]
        ]},
        { h: "Ước lượng nhanh", points: [
          "Chỉ ước lượng khi con số thay đổi quyết định thiết kế, ví dụ cần shard hay không, cache có vừa bộ nhớ không.",
          "Nói ra kết luận rút ra từ con số, đừng chỉ đọc phép tính."
        ]},
        { h: "Kỳ vọng theo cấp", points: [
          ["Mid-level:", " hoàn thành thiết kế tổng thể chạy được, có thể cần gợi ý để đi sâu."],
          ["Senior:", " đi nhanh qua phần tổng thể, tự chọn 2–3 điểm đi sâu quan trọng nhất và giải thích rõ trade-off."],
          ["Staff:", " dẫn dắt toàn bộ buổi, nhìn thêm từ góc vận hành, chi phí và tác động lên nhiều đội."]
        ]},
        { h: "Nên đọc tiếp trên trang", points: [
          ["Core concepts:", " scaling, CAP, caching, sharding, consistent hashing, indexing, networking."],
          ["Key technologies:", " Redis, Kafka, PostgreSQL, DynamoDB, Cassandra, Elasticsearch, API gateway, Flink."],
          ["Patterns:", " real-time updates, xử lý tranh chấp (contention), quy trình nhiều bước, scale đọc, scale ghi, file lớn, tác vụ chạy lâu."]
        ]}
      ],
      tips: [
        "Viết yêu cầu và API lên bảng trước khi vẽ. Người phỏng vấn chấm cả cách bạn chia thời gian.",
        "Ở cấp senior, đừng đợi được hỏi mới đi sâu. Hãy tự nói: “Điểm rủi ro nhất ở đây là…, tôi muốn đi sâu vào nó.”"
      ]
    },

    "platform-101": {
      title: "Claude Platform 101",
      meta: "Claude Academy · 13 bài · 1,5 giờ · 1 quiz",
      basis: ACADEMY_BASIS,
      source: { label: "Mở khoá học gốc", href: "https://academy.claude.com/courses/claude-platform-101" },
      sections: [
        { h: "Bắt đầu với API", points: [
          ["Claude Platform", " gồm API, các SDK chính thức, Console để quản lý key và theo dõi sử dụng."],
          ["Request đầu tiên:", " gọi `messages.create` với `model`, `max_tokens` và `messages`. Phản hồi là danh sách content block, cần kiểm tra `type` trước khi đọc."],
          ["Chọn model bằng eval nhỏ", " trên dữ liệu thật thay vì đoán. So chất lượng, độ trễ và chi phí cho đúng tác vụ của bạn."]
        ]},
        { h: "Agent loop, tool use và thinking", points: [
          ["Agent loop:", " gửi request → model trả `tool_use` (stop_reason là `tool_use`) → code của bạn chạy tool → gửi lại `tool_result` → lặp đến khi model trả `end_turn`."],
          "Khoá học cho viết loop bằng tay trước, sau đó dùng Tool Runner của SDK để SDK tự chạy vòng lặp.",
          ["Tool", " được mô tả bằng `name`, `description` và `input_schema` (JSON Schema). Mô tả tốt quyết định model có chọn đúng tool không."],
          ["Thinking:", " model suy nghĩ trước khi trả lời. Các model mới dùng adaptive thinking, mức độ điều chỉnh qua `effort`."]
        ]},
        { h: "Mở rộng agent", points: [
          ["Built-in tools:", " web search, web fetch, code execution chạy phía Anthropic, bạn không phải tự thực thi."],
          ["Skills:", " gói hướng dẫn và script, chỉ được nạp khi tác vụ cần."],
          ["MCP:", " chuẩn để kết nối agent với hệ thống bên ngoài."],
          ["Context management:", " context editing xoá bớt kết quả tool cũ, compaction (beta) tóm tắt phần hội thoại cũ khi chạm ngưỡng token bạn đặt (mặc định 150K, thấp hơn nhiều so với cửa sổ 1M) hoặc khi bạn chủ động gọi."]
        ]},
        { h: "Managed Agents và Claude Code", points: [
          ["Managed Agents:", " Anthropic chạy vòng lặp agent và cung cấp sandbox. Bạn tạo agent một lần (cấu hình có version), mỗi lần chạy là một session."],
          "Bài cuối hướng dẫn dùng Claude Code để viết code tích hợp API nhanh hơn."
        ]}
      ],
      tips: [
        "Phân biệt rõ ba thứ: Tool Runner (helper trong SDK, chạy loop cho tool bạn tự định nghĩa), Claude Agent SDK (bộ khung của Claude Code, có sẵn tool đọc ghi file, bash), Managed Agents (Anthropic host cả loop lẫn sandbox).",
        "Câu hỏi kiểu “vì sao agent dừng” thường xoay quanh `stop_reason`: `end_turn`, `max_tokens`, `stop_sequence`, `tool_use`, `pause_turn`, `refusal`, `model_context_window_exceeded`.",
        "Khi stream, sự kiện kết thúc là `message_stop`, còn `stop_reason` nằm trong `message_delta`. `content_block_stop` chỉ đóng một block, đừng coi đó là hết câu trả lời."
      ]
    },

    "building-api": {
      title: "Building with the Claude API",
      meta: "Claude Academy · 67 bài · 9 giờ · 8 quiz",
      basis: ACADEMY_BASIS,
      source: { label: "Mở khoá học gốc", href: "https://academy.claude.com/courses/building-with-the-claude-api" },
      sections: [
        { h: "1. Truy cập Claude qua API", points: [
          "Lấy API key và để trong biến môi trường, không viết thẳng vào code.",
          ["Multi-turn:", " API không lưu trạng thái, mỗi request phải gửi lại toàn bộ lịch sử, xen kẽ lượt `user` và `assistant`."],
          ["System prompt", " đặt vai trò và quy tắc chung cho cả cuộc hội thoại."],
          ["Temperature:", " khoá học có dạy, nhưng các model mới không còn nhận `temperature`/`top_p` (trả lỗi 400). Hãy điều khiển hành vi bằng prompt và `effort`."],
          ["Streaming", " để hiện chữ dần và tránh timeout khi đầu ra dài."],
          ["Structured data:", " nay nên dùng structured outputs (`output_config.format`). Kiểu prefill câu trả lời không còn dùng được trên model mới."]
        ]},
        { h: "2. Đánh giá prompt (eval)", points: [
          "Quy trình: viết prompt → tạo bộ test (có thể nhờ Claude sinh) → chạy → chấm điểm → sửa prompt → lặp lại.",
          ["Chấm bằng code:", " kiểm tra định dạng, JSON hợp lệ, regex, so khớp đáp án."],
          ["Chấm bằng model:", " một LLM chấm theo rubric, dùng cho câu trả lời mở."]
        ]},
        { h: "3. Kỹ thuật prompt", points: [
          "Rõ ràng và trực tiếp: nói thẳng việc cần làm, kèm bối cảnh và lý do.",
          "Cụ thể: định dạng, độ dài, tiêu chí đạt.",
          ["XML tags", " để tách dữ liệu đầu vào khỏi hướng dẫn, ví dụ `<document>…</document>`."],
          "Ví dụ mẫu (few-shot): đưa vài ví dụ đa dạng, sát với dữ liệu thật."
        ]},
        { h: "4. Tool use", points: [
          "Viết hàm tool và JSON schema, xử lý các content block trong phản hồi.",
          ["Trả kết quả:", " gửi `tool_result` kèm đúng `tool_use_id`. Lỗi thì trả `is_error: true`, đừng bỏ qua."],
          "Hội thoại nhiều lượt với tool, nhiều tool cùng lúc, streaming input của tool (fine-grained).",
          ["Tool do Anthropic định nghĩa:", " text editor tool (sửa file) và web search tool."]
        ]},
        { h: "5. RAG và agentic search", points: [
          ["Chunking:", " chia theo kích thước, theo cấu trúc tài liệu, có phần chồng lấn."],
          ["Embeddings", " cho tìm kiếm theo nghĩa, BM25 cho tìm kiếm theo từ khoá."],
          "Kết hợp nhiều chỉ mục (hybrid) rồi gộp kết quả để tăng độ chính xác."
        ]},
        { h: "6. Các tính năng của Claude", points: [
          "Extended thinking, đầu vào ảnh và PDF, citations (trích dẫn nguồn chính xác).",
          ["Prompt caching:", " cache khớp theo phần đầu của request (tools → system → messages). Tối đa 4 điểm đánh dấu, cache sống 5 phút hoặc 1 giờ, prompt quá ngắn sẽ không được cache."],
          "Code execution và Files API (tải file lên một lần, dùng lại nhiều request)."
        ]},
        { h: "7. MCP, Claude Code và agent", points: [
          ["MCP:", " xây server có tools, resources, prompts và một client gọi chúng. Dùng inspector để test."],
          "Claude Code và computer use, thêm MCP server vào Claude Code.",
          ["Workflow:", " chaining (nối các bước), routing (phân loại rồi chuyển hướng), parallelization (chạy song song)."],
          ["Agent:", " model tự chọn tool và số bước, cần quan sát môi trường sau mỗi hành động. Chọn workflow khi các bước đã biết trước."]
        ]}
      ],
      tips: [
        "Khoá này phủ phần lớn đề thi. Nên học hết và làm đủ 8 quiz.",
        "Một số bài được ghi hình trước các thay đổi API gần đây (temperature, prefill, `budget_tokens`). Khi bài giảng và tài liệu khác nhau, hãy theo tài liệu."
      ]
    },

    "tool-use": {
      title: "Tool use with the Messages API",
      meta: "Claude Academy · 9 bài · 1,5 giờ · 1 quiz",
      basis: ACADEMY_BASIS,
      source: { label: "Mở khoá học gốc", href: "https://academy.claude.com/courses/tool-use-with-the-messages-api" },
      sections: [
        { h: "Thiết kế tool để Claude chọn đúng", points: [
          "Mô tả nói rõ tool làm gì, khi nào nên dùng và khi nào không.",
          "Mỗi tham số có mô tả, tên tool phân biệt rõ, tránh nhiều tool chồng chéo chức năng."
        ]},
        { h: "Độ tin cậy và tốc độ", points: [
          ["Strict tool use:", " đặt `strict: true` trên định nghĩa tool, schema có `additionalProperties: false`. Vẫn kiểm tra quyền và điều kiện nghiệp vụ trước khi thực thi, kể cả khi input đã khớp schema."],
          ["Parallel tool calls:", " một lượt có thể chứa nhiều `tool_use`. Chỉ chạy song song các thao tác độc lập, sau đó trả tất cả `tool_result` trong một tin nhắn `user` duy nhất."],
          ["Streaming tool calls:", " `eager_input_streaming: true` cho input chảy về dần, giao diện không bị đứng. Đổi lại, bạn phải tự kiểm tra input trước khi chạy."]
        ]},
        { h: "Tool do Anthropic cung cấp", points: [
          ["Code execution:", " Claude chạy code nó viết trong sandbox."],
          ["Web search:", " giới hạn nguồn bằng `allowed_domains`."],
          ["Computer use:", " điều khiển phần mềm desktop không có API."]
        ]},
        { h: "Giảm chi phí khi dùng nhiều tool", points: [
          "Cache định nghĩa tool: giữ danh sách tool cố định và đúng thứ tự giữa các request.",
          ["Programmatic tool calling:", " Claude gọi tool từ trong code, kết quả trung gian không đổ vào context."],
          ["Tool search:", " khi có rất nhiều tool, đánh dấu `defer_loading` để chỉ nạp tool khi cần."]
        ]}
      ],
      tips: [
        "Khi dùng extended thinking, kiểm tra chế độ chọn tool được hỗ trợ. Với cấu hình chỉ hỗ trợ `auto` hoặc `none`, không thể ép `any` hoặc một tool cụ thể. `strict: true` ràng buộc input khi gọi chứ không bắt buộc gọi tool.",
        "Câu hỏi hay gặp: vì sao model ngừng gọi tool song song? Thường do trả `tool_result` tách thành nhiều tin nhắn."
      ]
    },

    "prompt-eng": {
      title: "Prompt engineering (tài liệu chính thức)",
      meta: "Anthropic Docs · đọc khoảng 1–2 giờ",
      basis: "Tóm tắt theo hiểu biết của tôi về phần prompt engineering trong tài liệu của Anthropic.",
      source: { label: "Mở tài liệu", href: "https://docs.anthropic.com" },
      sections: [
        { h: "Làm gì trước khi viết prompt", points: [
          "Định nghĩa tiêu chí thành công đo được và có một bộ test nhỏ. Không có eval thì không biết prompt mới có tốt hơn không."
        ]},
        { h: "Các kỹ thuật chính", points: [
          ["Rõ ràng, trực tiếp:", " giải thích bối cảnh, người đọc kết quả, và lý do của từng yêu cầu."],
          ["Ví dụ (multishot):", " 3–5 ví dụ đa dạng, bọc trong thẻ XML."],
          ["Cho Claude suy nghĩ:", " bật adaptive thinking và chỉnh `effort` cho bài toán khó."],
          ["XML tags:", " tách hướng dẫn, dữ liệu và định dạng đầu ra."],
          ["Vai trò trong system prompt:", " giúp giọng văn và chuyên môn ổn định."],
          ["Chia nhỏ tác vụ (prompt chaining):", " mỗi bước một prompt, dễ kiểm tra từng bước."],
          ["Context dài:", " đặt tài liệu dài lên đầu, câu hỏi ở cuối."],
          ["Định dạng đầu ra:", " cần JSON thì dùng structured outputs thay vì chỉ dặn bằng lời."]
        ]},
        { h: "Lưu ý với model mới", points: [
          "Model mới làm theo chỉ dẫn rất sát. Prompt dày đặc chữ in hoa “PHẢI”, “KHÔNG BAO GIỜ” có thể khiến model quá thận trọng.",
          "Nói điều bạn muốn model làm, thay vì chỉ liệt kê điều cấm.",
          "Giảm bịa thông tin: cho phép trả lời “không biết”, yêu cầu trích dẫn từ tài liệu."
        ]}
      ],
      tips: [
        "Đề thi hay đưa một prompt có vấn đề và hỏi cách sửa tốt nhất. Đáp án thường là thêm bối cảnh, tách dữ liệu bằng XML hoặc dùng structured outputs.",
        "Phân biệt system prompt (quy tắc chung, ổn định, nên cache) với nội dung đổi theo từng request (đặt sau)."
      ]
    },

    "mcp-intro": {
      title: "Introduction to Model Context Protocol",
      meta: "Claude Academy · 10 bài · 1 giờ · 1 quiz",
      basis: ACADEMY_BASIS,
      source: { label: "Mở khoá học gốc", href: "https://academy.claude.com/courses/introduction-to-model-context-protocol" },
      sections: [
        { h: "MCP là gì", points: [
          "Chuẩn mở để ứng dụng AI kết nối với dữ liệu và công cụ. Viết server một lần, mọi ứng dụng hỗ trợ MCP đều dùng được.",
          ["Kiến trúc:", " host (ứng dụng như Claude Code) chứa client, mỗi client giữ một kết nối tới một server. Các bên trao đổi bằng JSON-RPC."]
        ]},
        { h: "Ba loại năng lực của server", points: [
          ["Tools:", " model quyết định gọi, có thể thay đổi dữ liệu (gửi email, ghi database)."],
          ["Resources:", " dữ liệu chỉ để đọc, định danh bằng URI. Ứng dụng quyết định đưa vào context."],
          ["Prompts:", " mẫu prompt dựng sẵn, người dùng chủ động chọn (ví dụ một lệnh slash)."]
        ]},
        { h: "Xây server và client bằng Python", points: [
          ["Server:", " Python SDK có decorator `@mcp.tool()`, `@mcp.resource(\"uri\")`, `@mcp.prompt()`. Docstring và type hint trở thành mô tả và schema."],
          ["Server Inspector:", " giao diện để thử từng tool, resource, prompt mà không cần ứng dụng thật."],
          ["Client:", " liệt kê tool, gọi tool, đọc resource, lấy prompt, rồi chuyển kết quả cho Claude."]
        ]}
      ],
      tips: [
        "Câu hỏi kinh điển: dữ liệu nên là tool hay resource? Có hành động hoặc model cần tự quyết thì là tool. Chỉ cung cấp dữ liệu để đọc thì là resource.",
        "Nhớ ai điều khiển: tools do model, resources do ứng dụng, prompts do người dùng."
      ]
    },

    "mcp-advanced": {
      title: "Model Context Protocol: Advanced topics",
      meta: "Claude Academy · 11 bài · 1,5 giờ · 1 quiz",
      basis: ACADEMY_BASIS,
      source: { label: "Mở khoá học gốc", href: "https://academy.claude.com/courses/model-context-protocol-advanced-topics" },
      sections: [
        { h: "Tính năng nâng cao (theo khoá học, đúng đến đặc tả 2025-11-25)", points: [
          ["Sampling:", " server nhờ client gọi LLM hộ. Server không cần API key riêng, client giữ quyền kiểm soát và chi phí."],
          ["Notifications:", " server gửi log và tiến độ cho tác vụ chạy lâu, người dùng không phải chờ trong im lặng."],
          ["Roots:", " client cho server biết thư mục hoặc URI nào được phép truy cập, tạo ranh giới an toàn."],
          ["Đặc tả 2026-07-28:", " Sampling, Roots và Logging bị deprecated, vẫn chạy thêm ít nhất 12 tháng. Server mới nên tự gọi API LLM, nhận đường dẫn qua tham số tool hoặc cấu hình, và ghi log ra stderr. Server không còn tự gửi request về client; elicitation đi qua kết quả `InputRequiredResult`."]
        ]},
        { h: "Các loại thông điệp", points: [
          ["Request:", " có `id`, bên kia phải trả lời."],
          ["Result hoặc error:", " câu trả lời cho một request."],
          ["Notification:", " không có `id`, không cần trả lời."]
        ]},
        { h: "Transport", points: [
          ["STDIO:", " client chạy server như một tiến trình con, giao tiếp qua stdin/stdout. Chỉ dùng trên cùng máy."],
          ["Streamable HTTP:", " server là một endpoint HTTP. Phản hồi có thể là JSON hoặc stream SSE. Đến đặc tả 2025-11-25, phiên được theo dõi bằng header `Mcp-Session-Id`."],
          ["Stateless HTTP:", " với đặc tả cũ, tắt trạng thái phiên để chạy nhiều bản server sau load balancer. Đổi lại mất các tính năng cần server chủ động gửi về client như sampling hay notification theo phiên."],
          ["Đặc tả 2026-07-28:", " bỏ bước bắt tay `initialize`/`initialized` (trước đây áp dụng cho mọi transport) và bỏ session của Streamable HTTP. Client gửi phiên bản và capabilities trong `_meta` của từng request, gọi `server/discover` để biết server hỗ trợ gì. Transport HTTP+SSE cũ bị deprecated."]
        ]}
      ],
      tips: [
        "Chọn STDIO cho công cụ chạy local của một người dùng, Streamable HTTP kèm xác thực cho server dùng chung hoặc từ xa.",
        "Với SDK và server theo đặc tả cũ, một server HTTP scale ngang hay lỗi vì phụ thuộc trạng thái phiên mà không bật chế độ stateless. Từ đặc tả 2026-07-28, giao thức không còn session.",
        "Đề cương thi chỉ nêu resources, tools, prompts, chọn transport (stdio hay HTTP) và xác thực. Không cần học sâu lifecycle hay sampling."
      ]
    },

    "subagents-skills": {
      title: "Subagents và Agent Skills",
      meta: "Claude Academy · 2 khoá · 4 + 6 bài · 1 giờ 45 phút",
      basis: ACADEMY_BASIS,
      source: { label: "Mở danh sách khoá học", href: "https://academy.claude.com/courses" },
      sections: [
        { h: "Subagents: giao việc cho agent phụ", points: [
          "Subagent chạy trong context riêng và chỉ trả về bản tóm tắt, giúp context chính gọn và tập trung.",
          ["Tạo subagent:", " file Markdown trong `.claude/agents/`, frontmatter khai báo tên, mô tả (khi nào dùng), danh sách tool và model."],
          ["Thiết kế tốt:", " mô tả rõ phạm vi, chỉ cấp tool cần thiết, yêu cầu đầu ra có cấu trúc."],
          ["Nên dùng:", " tìm kiếm rộng, đọc nhiều file, review code."],
          ["Tránh:", " chia nhỏ việc cần trao đổi qua lại liên tục, hoặc tạo subagent cho việc vài bước là xong."]
        ]},
        { h: "Agent Skills: dạy quy chuẩn một lần", points: [
          ["Skill", " là thư mục có file `SKILL.md` (frontmatter `name`, `description`) cùng tài liệu và script đi kèm."],
          ["Progressive disclosure:", " lúc đầu Claude chỉ thấy mô tả, khi yêu cầu khớp mới nạp nội dung đầy đủ. Vì vậy phần mô tả quyết định skill có được dùng không."],
          "Có thể khai báo trước các tool được phép, tách skill lớn thành nhiều file.",
          "Chia sẻ qua repo hoặc plugin. Gỡ lỗi bằng trình kiểm tra và `claude --debug`."
        ]},
        { h: "Chọn cơ chế nào", points: [
          ["CLAUDE.md:", " quy ước chung, luôn được nạp."],
          ["Skills:", " quy trình chuyên biệt, nạp khi cần."],
          ["Subagents:", " việc cần context riêng."],
          ["Hooks:", " lệnh chắc chắn chạy theo sự kiện, không phụ thuộc vào việc model có nhớ hay không."],
          ["MCP:", " kết nối hệ thống bên ngoài."]
        ]}
      ],
      tips: [
        "Câu hỏi tình huống hay gặp: “muốn chắc chắn luôn chạy formatter sau khi sửa file” thì dùng hook, không dùng CLAUDE.md hay skill.",
        "Skill không được kích hoạt thường do phần `description` quá chung chung."
      ]
    },

    "effective-agents": {
      title: "Building effective agents",
      meta: "Bài viết của Anthropic · 12/2024 · đọc khoảng 20 phút",
      basis: "Tóm tắt theo hiểu biết của tôi về bài viết gốc.",
      source: { label: "Mở bài viết", href: "https://www.anthropic.com/research/building-effective-agents" },
      sections: [
        { h: "Workflow hay agent", points: [
          ["Workflow:", " LLM và tool đi theo luồng do code định sẵn. Dễ đoán, dễ kiểm soát."],
          ["Agent:", " LLM tự quyết định các bước và tool. Linh hoạt hơn nhưng tốn hơn và khó đoán hơn."],
          "Bắt đầu bằng giải pháp đơn giản nhất. Nhiều khi một lời gọi LLM có retrieval và ví dụ là đủ."
        ]},
        { h: "Các mẫu workflow", points: [
          ["Augmented LLM:", " khối nền gồm LLM cộng retrieval, tool và bộ nhớ."],
          ["Prompt chaining:", " chia thành các bước nối tiếp, có thể chèn bước kiểm tra giữa chừng."],
          ["Routing:", " phân loại đầu vào rồi chuyển tới prompt hoặc model phù hợp."],
          ["Parallelization:", " chia việc chạy song song, hoặc chạy cùng việc nhiều lần rồi bỏ phiếu."],
          ["Orchestrator-workers:", " một LLM chia việc động cho các worker rồi tổng hợp."],
          ["Evaluator-optimizer:", " một LLM tạo kết quả, một LLM khác đánh giá và góp ý, lặp đến khi đạt."]
        ]},
        { h: "Khi nào dùng agent và cách làm tốt", points: [
          "Dùng cho bài toán mở, không đoán trước được số bước.",
          "Sau mỗi bước, agent cần thông tin thật từ môi trường (kết quả tool, kết quả test). Đặt điểm dừng như số vòng tối đa, và chạy trong sandbox.",
          ["Ba nguyên tắc:", " giữ thiết kế đơn giản, minh bạch (cho thấy agent đang lập kế hoạch gì), và đầu tư vào giao diện tool."],
          ["Giao diện tool:", " viết tài liệu tool như viết cho một lập trình viên mới, thiết kế tham số sao cho khó dùng sai."]
        ]}
      ],
      tips: [
        "Domain Agents & Workflows (17%) hay hỏi chọn mẫu nào cho tình huống nào. Hãy học thuộc 5 mẫu workflow kèm một ví dụ cho mỗi mẫu.",
        "Khi đề có các bước cố định và cần độ ổn định cao, đáp án thường là workflow, không phải agent."
      ]
    },

    "mcp-spec": {
      title: "Đặc tả MCP: đọc gì để tự viết server",
      meta: "modelcontextprotocol.io",
      basis: "Tóm tắt theo hiểu biết của tôi về cấu trúc tài liệu đặc tả.",
      source: { label: "Mở đặc tả MCP", href: "https://modelcontextprotocol.io" },
      sections: [
        { h: "Các phần nên đọc", points: [
          ["Architecture:", " vai trò host, client, server."],
          ["Thống nhất phiên bản và capabilities:", " đến đặc tả 2025-11-25 làm một lần bằng bắt tay `initialize`. Từ bản 2026-07-28, client gửi phiên bản và capabilities trong `_meta` của từng request và gọi `server/discover` để biết năng lực của server."],
          ["Server features:", " tools, resources, prompts."],
          ["Client features:", " elicitation (server hỏi thêm thông tin từ người dùng, từ 2026-07-28 đi qua `InputRequiredResult`). Sampling và roots đã bị deprecated."],
          ["Transports:", " STDIO và Streamable HTTP. HTTP+SSE cũ đã bị deprecated."],
          ["Authorization:", " tuỳ chọn cho server HTTP, dựa trên OAuth 2.1."]
        ]},
        { h: "Gợi ý bài tự làm", points: [
          "Viết server có 2 tool (một đọc, một ghi) và 1 resource, chạy bằng STDIO.",
          "Kiểm tra bằng MCP Inspector, rồi thêm vào Claude Code bằng `claude mcp add`.",
          "Viết một agent gọi server STDIO qua client tự viết (`anthropic[mcp]`). MCP connector của Messages API chỉ nối tới server HTTP từ xa, nên chỉ dùng được sau bước mở rộng.",
          "Mở rộng: chuyển sang Streamable HTTP, triển khai ra ngoài rồi gọi qua MCP connector."
        ]}
      ],
      tips: [
        "Không cần học thuộc toàn bộ đặc tả. Tập trung vào ba loại năng lực của server, cách chọn transport và xác thực.",
        "Ghi chú này đối chiếu với đặc tả 2026-07-28. Khoá học và nhiều SDK vẫn mô tả bản cũ, nên khi gặp `initialize` hay session id, hiểu đó là cách làm trước bản này."
      ]
    },

    "claude-code": {
      title: "Claude Code 101 và Claude Code in Action",
      meta: "Claude Academy · 12 + 9 bài · 2,5 giờ",
      basis: ACADEMY_BASIS,
      source: { label: "Mở Claude Code 101", href: "https://academy.claude.com/courses/claude-code-101" },
      sections: [
        { h: "Claude Code 101", points: [
          "Claude Code là coding agent chạy trong terminal, IDE và desktop. Nó thu thập context, hành động, rồi kiểm tra kết quả.",
          ["Chế độ quyền:", " mặc định hỏi trước khi sửa; accept edits (tự sửa file và tự duyệt các lệnh file như `mkdir`, `mv`, `cp`, `rm`, `sed` trong thư mục làm việc); Plan Mode (chặn công cụ sửa file, nhưng lệnh shell chạy lúc lập kế hoạch vẫn có thể đổi file); auto (bộ phân loại tự duyệt thao tác an toàn); dontAsk (từ chối mọi thứ chưa được cho phép sẵn, hợp với CI); bypassPermissions (bỏ hết bước hỏi, chỉ dùng trong container cô lập)."],
          ["Quy trình:", " explore → plan → code → commit."],
          ["Quản lý context:", " `/clear` để bắt đầu lại, `/compact` để tóm tắt, `/context` để xem đang dùng bao nhiêu."],
          ["Tuỳ biến:", " CLAUDE.md (quy ước, lệnh build và test), subagents, skills, MCP, hooks."]
        ]},
        { h: "Claude Code in Action", points: [
          ["Điều khiển phiên dài:", " Plan Mode, compaction, rewind về checkpoint trước."],
          ["CLAUDE.md hiệu quả:", " ngắn, cụ thể, có lệnh chạy test để Claude tự kiểm tra."],
          ["Tự động hoá:", " tác vụ theo lịch, chạy không tương tác bằng `claude -p`, GitHub Actions và code review tự động."],
          ["Tin tưởng kết quả:", " kiểm tra phiên chạy không giám sát bằng test và review diff. Đóng gói skills, hooks, lệnh thành plugin cho cả đội."]
        ]}
      ],
      tips: [
        "Từ 7/12/2026, domain Claude Code chiếm 8% điểm. Đề hỏi cả thứ tự ưu tiên của CLAUDE.md và settings.json, chế độ headless, và cách chọn, viết, đóng gói Skill, plugin, Rules file, hook, subagent hay slash command cho một quy trình của nhóm.",
        "Phần hooks và quyền cũng liên quan tới domain Security & Safety (8%): hook và luật deny là lớp chặn tất định, vẫn hiệu lực khi model bị lừa."
      ]
    },

    "evals": {
      title: "Introduction to evals",
      meta: "Claude Academy · 4 bài · 1 giờ · 1 quiz",
      basis: ACADEMY_BASIS,
      source: { label: "Mở khoá học gốc", href: "https://academy.claude.com/courses/introduction-to-evals" },
      sections: [
        { h: "Trước khi ra mắt", points: [
          ["Đặt ngưỡng chính xác tối thiểu", " dựa trên cái giá của một lần trả lời sai."],
          ["Chọn model rẻ nhất đạt ngưỡng,", " tính theo chi phí mỗi tác vụ hoàn thành, không theo giá mỗi request."],
          ["Eval tối thiểu:", " lấy case từ dữ liệu thật của bạn, có cả ca khó và ca biên."],
          ["Chấm điểm:", " bằng code khi có đáp án xác định, bằng LLM judge với rubric rõ cho câu trả lời mở."],
          "Sửa prompt trước, chỉ nâng lên model đắt hơn khi prompt tốt nhất vẫn chưa đạt."
        ]},
        { h: "Sau khi ra mắt", points: [
          ["CI:", " một bộ eval nhỏ chặn merge khi chất lượng tụt."],
          ["Bộ eval đầy đủ:", " chạy qua Batch API để rẻ hơn 50%."],
          ["Phát hiện drift:", " lấy mẫu traffic thật hằng đêm để chấm điểm."]
        ]}
      ],
      tips: [
        "Từ 7/12/2026, domain Eval, Testing & Debugging chiếm 10%, kết hợp với Model Selection (12%): đề hay hỏi cách chứng minh một model rẻ hơn là đủ tốt. Đáp án là eval trên dữ liệu thật.",
        "Hiệu chỉnh LLM judge bằng một bộ case do người chấm (golden set) trước khi tin điểm của nó, và chạy lại eval mỗi khi đổi phiên bản model.",
        "Đề cũng đưa trace để phân loại lỗi: bịa thông tin, từ chối, làm thiếu việc, mất context, lệch định dạng. Cần tách lỗi ở tầng tích hợp (code, request) khỏi lỗi ở đầu ra của model rồi sửa đúng nguyên nhân."
      ]
    },

    "mock-exam": {
      title: "Luyện đề thi thử",
      meta: "Hướng dẫn thi CCDV-F v1.1 · hiệu lực từ 7/12/2026",
      basis: "Hình thức thi lấy từ hướng dẫn thi chính thức của Anthropic, bản hiệu lực từ 7/12/2026. Hướng dẫn có thể đổi mà không báo trước, nên tải lại bản mới nhất khi đăng ký.",
      source: { label: "Mở hướng dẫn thi chính thức", href: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf" },
      sections: [
        { h: "Hình thức thi", points: [
          "70 câu trong 120 phút, khoảng 1,7 phút mỗi câu. 10 câu là câu thử nghiệm không tính điểm và không được đánh dấu, nên phải làm hết mọi câu.",
          "Câu hỏi theo tình huống, mỗi câu ghi rõ phải chọn mấy đáp án.",
          "Cần đạt 720 trên thang 100–1000. Lệ phí $125. Bảng điểm có tỷ lệ đúng theo từng domain.",
          "Chứng chỉ có hiệu lực 12 tháng, gia hạn miễn phí bằng một bài đánh giá không giám sát trên Anthropic Partner Academy.",
          "Thi có giám sát qua Pearson, online hoặc tại trung tâm. Trượt thì chờ 14, 30, rồi 90 ngày mới thi lại, tối đa 4 lần trong 12 tháng, mỗi lần đều tính phí."
        ]},
        { h: "Chủ đề đề cương mới nêu tên", points: [
          ["Agents & Workflows:", " Claude Agent SDK và hook; chọn harness tự host hay runtime được quản lý; đọc trace để tìm lỗi agent (vòng lặp tool không dừng, subagent không cô lập, mất context)."],
          ["Applications & Integration:", " sự kiện streaming, `stop_reason`, ảnh đầu vào, Files API, retry và fallback theo loại lỗi; ghim phiên bản model, quản lý phiên bản prompt, tích hợp CI."],
          ["Prompt & Context:", " quản lý context phiên dài (compaction, cắt bớt kết quả tool, subagent, khi nào mở phiên mới); trả lời có trích dẫn và trả “không tìm thấy”; parse phòng thủ."],
          ["Model Selection:", " token, cửa sổ context, tính không tất định, adaptive thinking và `effort`; đặt nhiều breakpoint cache theo nhịp thay đổi của nội dung."],
          ["Security:", " gọi API qua server proxy thay vì nhúng key ở client; key theo workspace so với admin key; tách môi trường, xoay vòng key."],
          ["Tools & MCP:", " mô tả tool và lỗi có cấu trúc; chọn giữa built-in tool, custom tool, Skill và MCP."]
        ]},
        { h: "Cách dùng đề thử hiệu quả", points: [
          "Làm bài chẩn đoán trước để biết domain nào yếu.",
          "Ôn theo domain yếu, ưu tiên domain có tỷ trọng cao.",
          "Làm ít nhất 2 đề đầy đủ có bấm giờ.",
          "Với mỗi câu sai, ghi lại thuộc domain nào và vì sao sai.",
          "Gợi ý của tôi: chỉ đăng ký thi khi đạt ổn định khoảng 80% trên đề thử."
        ]}
      ],
      tips: [
        "Câu hỏi thật có thể khác đề thử. Dùng đề thử để luyện tốc độ và tìm lỗ hổng, đừng học thuộc đáp án.",
        "Đề thử của các trang cộng đồng như AICertGuides có thể vẫn theo đề cương cũ (53 câu). Làm thêm 3 câu mẫu trong hướng dẫn chính thức để quen dạng câu hỏi mới."
      ]
    }
  };

  var TRACKS = [
    {
      id: "system-design",
      name: "System design",
      sub: "6 tuần · 1–1,5 giờ ngày thường, 3–4 giờ cuối tuần",
      intro: "Với mỗi đề luyện, tự vẽ và trình bày trong 45 phút trước, sau đó mới đọc lời giải.",
      weeks: [
        { id: "sd1", label: "Tuần 1", title: "Khung trả lời và kiến thức nền", items: [
          { id: "sd1-1", text: "Đọc phần khung trả lời trong System Design in a Hurry", kind: "learn", note: "hello-interview" },
          { id: "sd1-2", text: "Luyện ước lượng nhanh: QPS, dung lượng, băng thông", kind: "learn" },
          { id: "sd1-3", text: "DNS, load balancer (L4 và L7), CDN", kind: "learn" },
          { id: "sd1-4", text: "Thiết kế API: REST, gRPC, phân trang, versioning", kind: "learn" },
          { id: "sd1-5", text: "URL Shortener", kind: "practice" },
          { id: "sd1-6", text: "Pastebin", kind: "practice" }
        ]},
        { id: "sd2", label: "Tuần 2", title: "Lưu trữ dữ liệu", items: [
          { id: "sd2-1", text: "SQL hay NoSQL: khi nào chọn loại nào", kind: "learn" },
          { id: "sd2-2", text: "Index (B-tree, LSM tree) và replication", kind: "learn" },
          { id: "sd2-3", text: "Sharding và consistent hashing", kind: "learn" },
          { id: "sd2-4", text: "CAP, PACELC và các mức consistency", kind: "learn" },
          { id: "sd2-5", text: "Chiến lược cache: cache-aside, write-through, invalidation", kind: "learn" },
          { id: "sd2-6", text: "Đọc DDIA (ấn bản đầu), chương 2, 3, 5, 6", kind: "learn" },
          { id: "sd2-7", text: "Ticketmaster (tranh chấp ghế, locking)", kind: "practice" }
        ]},
        { id: "sd3", label: "Tuần 3", title: "Xử lý bất đồng bộ và phân tán", items: [
          { id: "sd3-1", text: "Message queue và Kafka: partition, consumer group", kind: "learn" },
          { id: "sd3-2", text: "Idempotency và delivery semantics", kind: "learn" },
          { id: "sd3-3", text: "Rate limiting: token bucket, sliding window", kind: "learn" },
          { id: "sd3-4", text: "Distributed lock, saga và 2PC", kind: "learn" },
          { id: "sd3-5", text: "Đọc DDIA (ấn bản đầu), chương 7, 9, 11", kind: "learn" },
          { id: "sd3-6", text: "Rate Limiter", kind: "practice" },
          { id: "sd3-7", text: "Notification System", kind: "practice" }
        ]},
        { id: "sd4", label: "Tuần 4", title: "Các đề kinh điển", items: [
          { id: "sd4-1", text: "News Feed: fan-out on write và fan-out on read", kind: "practice" },
          { id: "sd4-2", text: "WhatsApp: WebSocket, trạng thái online", kind: "practice" },
          { id: "sd4-3", text: "Uber: geo index (geohash, quadtree)", kind: "practice" },
          { id: "sd4-4", text: "Dropbox: chia nhỏ file, đồng bộ", kind: "practice" },
          { id: "sd4-5", text: "YouTube: upload, transcode, streaming", kind: "practice" }
        ]},
        { id: "sd5", label: "Tuần 5", title: "Các phần đi sâu cho cấp senior", items: [
          { id: "sd5-1", text: "Độ tin cậy: SLO, retry, circuit breaker, backpressure", kind: "learn" },
          { id: "sd5-2", text: "Observability: metrics, log, tracing", kind: "learn" },
          { id: "sd5-3", text: "Multi-region, bảo mật và chi phí", kind: "learn" },
          { id: "sd5-4", text: "Đọc 3 bài engineering blog (Uber, Discord, Stripe)", kind: "learn" },
          { id: "sd5-5", text: "Ad Click Aggregator (Top-K)", kind: "practice" },
          { id: "sd5-6", text: "Job Scheduler", kind: "practice" },
          { id: "sd5-7", text: "Payment System", kind: "practice" }
        ]},
        { id: "sd6", label: "Tuần 6", title: "Phỏng vấn thử", items: [
          { id: "sd6-1", text: "Phỏng vấn thử buổi 1 (45 phút, bấm giờ)", kind: "practice" },
          { id: "sd6-2", text: "Phỏng vấn thử buổi 2", kind: "practice" },
          { id: "sd6-3", text: "Phỏng vấn thử buổi 3", kind: "practice" },
          { id: "sd6-4", text: "Phỏng vấn thử buổi 4", kind: "practice" },
          { id: "sd6-5", text: "Ôn lại các điểm yếu ghi nhận sau mỗi buổi", kind: "learn" },
          { id: "sd6-6", text: "Chuẩn bị 2–3 câu chuyện về hệ thống bạn từng thiết kế", kind: "learn" }
        ]}
      ]
    },
    {
      id: "claude-dev",
      name: "Claude Developer: Foundations",
      sub: "4 tuần · khoảng 1 giờ mỗi ngày",
      intro: "Kiểm tra đề cương trước khi chọn phần ôn trọng tâm.",
      callout: true,
      weights: [
        ["Applications & Integration", 20],
        ["Agents & Workflows", 17],
        ["Prompt & Context Engineering", 15],
        ["Model Selection & Optimization", 12],
        ["Eval, Testing & Debugging", 10],
        ["Tools & MCP", 10],
        ["Claude Code", 8],
        ["Security & Safety", 8]
      ],
      weeks: [
        { id: "cd0", label: "Trước khi bắt đầu", title: "Kiểm tra điều kiện thi", items: [
          { id: "cd0-1", text: "Đối chiếu điều kiện đăng ký và tư cách dự thi với đơn vị tổ chức", kind: "learn" },
          { id: "cd0-2", text: "Đọc hướng dẫn thi chính thức và xác nhận lại tỷ trọng các phần", kind: "learn" }
        ]},
        { id: "cd1", label: "Tuần 1", title: "Nền tảng Claude API", items: [
          { id: "cd1-1", text: "Claude Platform 101 (1,5 giờ)", kind: "learn", note: "platform-101" },
          { id: "cd1-2", text: "Building with the Claude API (9 giờ)", kind: "learn", note: "building-api" },
          { id: "cd1-3", text: "Chatbot có streaming", kind: "build" },
          { id: "cd1-4", text: "Thử nhiều model, đếm token, dùng prompt caching và Batch API", kind: "build" }
        ]},
        { id: "cd2", label: "Tuần 2", title: "Prompt engineering và tool use", items: [
          { id: "cd2-1", text: "Tool use with the Messages API (1,5 giờ)", kind: "learn", note: "tool-use" },
          { id: "cd2-2", text: "Đọc phần prompt engineering trong tài liệu chính thức", kind: "learn", note: "prompt-eng" },
          { id: "cd2-3", text: "App có 2–3 tool, structured output và xử lý lỗi", kind: "build" }
        ]},
        { id: "cd3", label: "Tuần 3", title: "Agents và MCP", items: [
          { id: "cd3-1", text: "Introduction to Model Context Protocol (1 giờ)", kind: "learn", note: "mcp-intro" },
          { id: "cd3-2", text: "Model Context Protocol: Advanced topics (1,5 giờ)", kind: "learn", note: "mcp-advanced" },
          { id: "cd3-3", text: "Introduction to subagents và Introduction to agent skills", kind: "learn", note: "subagents-skills" },
          { id: "cd3-4", text: "Đọc bài Building effective agents", kind: "learn", note: "effective-agents" },
          { id: "cd3-5", text: "Tự viết một MCP server và một agent dùng server đó", kind: "build", note: "mcp-spec" }
        ]},
        { id: "cd4", label: "Tuần 4", title: "Claude Code, bảo mật, eval và thi thử", items: [
          { id: "cd4-1", text: "Claude Code 101 hoặc Claude Code in Action", kind: "learn", note: "claude-code" },
          { id: "cd4-2", text: "Introduction to evals (1 giờ)", kind: "learn", note: "evals" },
          { id: "cd4-3", text: "Ôn bảo mật: prompt injection, guardrails, quản lý API key, hooks", kind: "learn" },
          { id: "cd4-4", text: "Làm đề thi thử", kind: "practice", note: "mock-exam" },
          { id: "cd4-5", text: "Ôn lại phần còn yếu, rồi đăng ký thi", kind: "learn" }
        ]}
      ]
    },
    ciCourse,
    mobileCourse
  ];

  var LS_KEY = "senior-prep-progress-v1";
  var STATUS_TEXT = {
    loading: "Đang tải tiến độ…",
    cloud: "Tiến độ được lưu vào tài khoản của bạn.",
    saving: "Đang lưu…",
    saved: "Đã lưu.",
    stale: "Chưa kết nối được nơi lưu. Tiến độ hiển thị có thể chưa mới nhất.",
    local: "Tiến độ chỉ lưu trên trình duyệt này.",
    error: "Không lưu được vào tài khoản. Tiến độ vẫn được giữ trên trình duyệt này."
  };

  var done = readLocal();
  var ref = null, unsub = null, saveTimer = null, saving = false, again = false, loadTimer = null, firstSnap = true;
  var itemEls = Object.create(null);
  var noteIndex = Object.create(null);   // note key -> { track, week, item }
  var openNote = null;  // { key, itemId, cb }

  function readLocal() {
    try {
      var v = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
      return v && typeof v === "object" ? v : {};
    } catch (e) { return {}; }
  }
  function writeLocal() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(done)); } catch (e) { $("#storage").hidden=false; }
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  // Text with `code` spans, built without HTML parsing.
  function rich(parent, text) {
    String(text).split("`").forEach(function (part, i) {
      if (!part) return;
      if (i % 2) parent.appendChild(el("code", null, part));
      else parent.appendChild(document.createTextNode(part));
    });
    return parent;
  }
  function point(p) {
    var li = el("li");
    if (Array.isArray(p)) {
      rich(li.appendChild(el("strong")), p[0]);
      rich(li, p[1]);
    } else {
      rich(li, p);
    }
    return li;
  }
  function setStatus(state) {
    var s = document.getElementById("status");
    s.dataset.state = state;
    s.textContent = STATUS_TEXT[state];
  }
  function allItems(track) {
    var out = [];
    track.weeks.forEach(function (w) { out = out.concat(w.items); });
    return out;
  }
  function countDone(items) {
    var n = 0;
    items.forEach(function (it) { if (done[it.id]) n++; });
    return n;
  }

  function renderNote(key) {
    var n = NOTES[key], ix = noteIndex[key];
    var view = document.getElementById("note-view");
    view.textContent = "";

    var back = el("button", "back", "← Quay lại tuần học");
    back.type = "button";
    back.addEventListener("click", function () {
      location.hash = ix.week.id;
    });
    view.appendChild(back);

    var head = el("header", "note-head");
    head.appendChild(el("p", "eyebrow", ix.track.name + " · " + ix.week.label));
    head.appendChild(el("h2", null, n.title));
    head.appendChild(el("p", "note-meta", n.meta));
    head.appendChild(el("p", "note-basis", n.basis));
    var actions = el("div", "note-actions");
    var check = el("label", "note-check");
    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.id = "note-cb";
    cb.checked = !!done[ix.item.id];
    cb.addEventListener("change", function () { toggle(ix.item.id, cb.checked); });
    check.appendChild(cb);
    check.appendChild(document.createTextNode("Đã học xong mục này"));
    actions.appendChild(check);
    var src = el("a", "source-link", n.source.label + " ↗");
    src.href = n.source.href;
    src.target = "_blank";
    src.rel = "noopener";
    actions.appendChild(src);
    if (key === "tool-use") {
      const policy = el("a", "source-link", "Tài liệu extended thinking ↗");
      policy.href = "https://platform.claude.com/docs/en/docs/build-with-claude/extended-thinking";
      actions.appendChild(policy);
    }
    head.appendChild(actions);
    view.appendChild(head);

    var secs = el("div", "note-sections");
    n.sections.forEach(function (s) {
      var box = el("section", "note-sec");
      box.appendChild(el("h3", null, s.h));
      var ul = el("ul");
      s.points.forEach(function (p) { ul.appendChild(point(p)); });
      box.appendChild(ul);
      secs.appendChild(box);
    });
    view.appendChild(secs);

    if (n.tips && n.tips.length) {
      var tips = el("aside", "tips");
      tips.appendChild(el("h3", null, "Mẹo ôn thi"));
      var tl = el("ul");
      n.tips.forEach(function (p) { tl.appendChild(point(p)); });
      tips.appendChild(tl);
      view.appendChild(tips);
    }

    openNote = { key: key, itemId: ix.item.id, cb: cb };
  }

  function toggle(id, on) {
    if (on) done[id] = true; else delete done[id];
    sync();
    writeLocal();
    if (!ref) return;
    setStatus("saving");
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 600);
  }

  function payload() {
    var copy = {};
    Object.keys(done).forEach(function (k) { copy[k] = true; });
    return { done: copy, updatedAt: new Date().toISOString() };
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function flush() {
    saveTimer = null;
    if (!ref) return;
    if (saving) { again = true; return; }
    saving = true;
    try {
      try {
        await ref.set(payload());
      } catch (e) {
        if (e && e.code === "unavailable") {
          await wait(700 + Math.random() * 800);
          await ref.set(payload());
        } else { throw e; }
      }
      if (!saveTimer) setStatus("saved");
    } catch (e) {
      goLocal("error");
    } finally {
      saving = false;
      if (again && ref) { again = false; flush(); }
    }
  }

  function goLocal(state) {
    clearTimeout(loadTimer);
    if (unsub) { try { unsub(); } catch (e) {} unsub = null; }
    ref = null;
    setStatus(state);
  }

  async function init() {
    if (!window.claude || typeof window.claude.use !== "function") { setStatus("local"); return; }
    var db = null, user = null, uid = null;
    try {
      var got = await Promise.all([window.claude.use("db"), window.claude.use("user")]);
      db = got[0]; user = got[1];
      uid = user ? await user.id() : null;
    } catch (e) {}
    if (!db || !uid) { setStatus("local"); return; }
    try { ref = db.doc("data/users/" + uid + "/progress"); }
    catch (e) { ref = null; setStatus("local"); return; }

    loadTimer = setTimeout(function () { if (ref) setStatus("stale"); }, 10000);
    unsub = ref.onSnapshot(function (snap) {
      if (!snap.metadata.fromCache) {
        clearTimeout(loadTimer);
        var s = document.getElementById("status").dataset.state;
        if (s === "loading" || s === "stale") setStatus("cloud");
      }
      if (saveTimer || saving || snap.metadata.hasPendingWrites) return;
      var data = snap.exists ? snap.data() : undefined;
      if (!snap.exists) {
        if (snap.metadata.fromCache) return;
        // First visit with an account: keep progress already ticked in this browser and save it once.
        if (firstSnap && Object.keys(done).length) {
          firstSnap = false;
          setStatus("saving");
          flush();
          return;
        }
        firstSnap = false;
        done = {};
      } else {
        firstSnap = false;
        var d = data && data.done && typeof data.done === "object" ? data.done : {};
        done = {};
        Object.keys(d).forEach(function (k) { if (d[k] === true && itemEls[k]) done[k] = true; });
      }
      writeLocal();
      sync();
    }, function () {
      goLocal("local");
    });
  }


// The original track and item identifiers are also the saved progress keys.
const guides = [
  [
    "Một đề rất rộng như thiết kế chợ trực tuyến nên bắt đầu từ đâu?",
    "Chọn một luồng chính như đặt đơn. Chốt người dùng, quy mô, yêu cầu nhất quán và việc loại khỏi phạm vi. Vẽ luồng thành công qua API và kho dữ liệu trước khi thêm cache hoặc queue. Kết thúc bằng một tình huống lỗi và cách phục hồi.",
    "Nếu chỉ còn 5 phút, quyết định kiến trúc nào cần bảo vệ nhất?",
    "88"
  ],
  [
    "10 triệu lượt đọc mỗi ngày tốn bao nhiêu băng thông?",
    "10 triệu chia 86.400 cho khoảng 116 lượt/giây. Giờ đỉnh gấp 5 là khoảng 579 lượt/giây. Mỗi phản hồi 20 kB tương đương gần 11,6 MB/s hay 93 Mb/s ở đỉnh, chưa tính header. Nếu mỗi ngày ghi 100.000 bản 2 kB, sau một năm cần khoảng 73 GB trước index và bản sao.",
    "Nếu 80% lượt đọc được CDN phục vụ, tải ở origin thay đổi thế nào?",
    "89"
  ],
  [
    "Khi truy cập trang qua CDN, DNS và load balancer tham gia ở đâu?",
    "DNS phân giải tên miền. Trình duyệt kết nối tới điểm biên CDN, nơi có thể phục vụ nội dung còn hạn. Khi cần về origin, bộ cân bằng tải L4 phân phối kết nối theo thông tin mạng và transport, còn L7 có thể định tuyến theo host hoặc path HTTP. Phải tách cache nội dung công khai khỏi phản hồi cá nhân.",
    "Điều gì xảy ra với các kết nối đang mở khi đổi bản ghi DNS?",
    "113"
  ],
  [
    "Thiết kế API danh sách đơn cho mobile và dịch vụ nội bộ như thế nào?",
    "Với mobile, dùng GET /orders?after=…&limit=20 cùng cursor ổn định. Nếu nhiều dịch vụ nội bộ cần hợp đồng kiểu rõ và streaming, cân nhắc gRPC và Protobuf. Đánh giá công cụ quan sát, khả năng tương thích client và chi phí vận hành hai giao thức.",
    "Đổi kiểu trường total khi mobile cũ chưa nâng cấp bằng cách nào?",
    "65"
  ],
  [
    "Rút gọn URL thế nào để chuyển hướng nhanh và vẫn thu hồi được liên kết?",
    "POST /links lưu mã duy nhất, URL đích và thời hạn. GET /{code} kiểm tra trạng thái, dùng cache theo mã và truy vấn DB khi miss. Mã ngẫu nhiên cần unique index và thử lại khi trùng. Dùng chuyển hướng tạm thời với chính sách cache phù hợp nếu đích có thể đổi. Ghi thống kê ngoài luồng chính.",
    "Khi khóa một liên kết, làm cách nào giới hạn thời gian cache còn phục vụ nó?",
    "91"
  ],
  [
    "Chia sẻ đoạn văn bản dung lượng lớn có hạn dùng ra sao?",
    "Lưu metadata, quyền và thời hạn trong DB, nội dung lớn ở object storage riêng tư. Kiểm tra quyền và hạn ở mỗi lần cấp quyền tải. Dọn file nền sau khi hết hạn. Khi hiển thị nội dung người dùng, trả dạng text hoặc escape đúng ngữ cảnh.",
    "URL tải còn hạn sau khi người tạo thu hồi quyền thì sao?",
    "64"
  ],
  [
    "Nên lưu đơn hàng và lịch sử click cùng loại DB không?",
    "Đơn và chi tiết đơn cần ràng buộc, transaction và báo cáo, nên hệ quan hệ thường thuận lợi. Click khối lượng lớn có thể đưa vào log sự kiện rồi tổng hợp theo truy vấn đích. Chỉ tách kho khi lưu lượng, chi phí hoặc nhu cầu truy vấn chứng minh lợi ích. NoSQL có nhiều mô hình và một số vẫn hỗ trợ transaction.",
    "Đặt mục tiêu độ trễ và truy vấn chính trước khi chọn công nghệ.",
    "53"
  ],
  [
    "Vì sao ghi nhanh nhưng đọc lịch sử lại chậm?",
    "B-tree duy trì trang có thứ tự phù hợp tìm điểm và khoảng. LSM gom ghi trong bộ nhớ, flush ra các file đã sắp xếp rồi compaction. Đọc có thể phải xét nhiều file, còn compaction tiêu thụ I/O. Replica hỗ trợ phân tải đọc nhưng có thể chưa nhận bản ghi mới.",
    "Khi compaction trùng giờ cao điểm, bạn đo chỉ số nào?",
    "52"
  ],
  [
    "Thêm một máy lưu trữ có phải chuyển tất cả key không?",
    "Hash modulo số máy có thể đổi vị trí phần lớn key khi thêm máy. Consistent hashing đặt node và key lên vòng, thêm node thường chỉ chuyển một phần khoảng key. Virtual node giúp cân bằng phân bố nhưng một key cực nóng vẫn cần xử lý riêng.",
    "Làm sao chuyển tenant giữa shard mà không mất ghi trong lúc sao chép?",
    "97"
  ],
  [
    "Khi đường truyền giữa hai vùng bị đứt, còn được phép bán ghế cuối không?",
    "Trong thời gian phân vùng mạng, CAP buộc cân nhắc giữa tính nhất quán tuyến tính và khả năng mọi node không hỏng đều đáp ứng yêu cầu. Có thể chặn ghi phía không đạt quorum để tránh bán trùng nhưng vẫn cho đọc danh mục cũ có cảnh báo. PACELC bổ sung đánh đổi giữa độ trễ và nhất quán khi mạng bình thường.",
    "Với giỏ hàng, bạn có chọn cùng mức nhất quán như lúc thu tiền không?",
    "129"
  ],
  [
    "Làm sao giữ giá sản phẩm trong cache đủ mới?",
    "Cache-aside để ứng dụng đọc DB khi miss và chủ động xóa key sau commit. Write-through ghi qua lớp cache tới kho lưu trữ trong đường ghi. Cả hai cần định nghĩa cách xử lý khi một phía lỗi, độ cũ chấp nhận được và cách chống nhiều request cùng dựng lại một key.",
    "Vẽ trường hợp một lượt đọc cũ ghi lại cache sau khi vừa xóa.",
    "92"
  ],
  [
    "Đọc DDIA về lưu trữ với mục tiêu nào?",
    "Với ấn bản đầu, chương 2 và 3 nói về mô hình dữ liệu và cách lưu, chương 5 và 6 về replication và partitioning. Chọn một truy vấn của dự án, vẽ cách DB tìm dữ liệu rồi mô tả thay đổi khi thêm replica và shard. Đối chiếu tên chương nếu đọc ấn bản khác.",
    "Ví dụ, truy vấn doanh thu theo ngày phải cộng kết quả từ mọi shard nếu dữ liệu chia theo tenant. Khi nào nên dựng bảng tổng hợp riêng?",
    "43"
  ],
  [
    "Hai người cùng bấm giữ một ghế, ai thắng?",
    "Lưu một dòng duy nhất cho mỗi ghế của suất diễn. Cập nhật có điều kiện từ trống hoặc hết hạn sang giữ chỗ và cấp mã giữ riêng. Thanh toán phải khớp mã và hạn. Nếu xác nhận đến trễ, đối soát trước khi quyết định hoàn tiền. Không giữ transaction DB suốt thời gian người mua nhập thông tin.",
    "Tự vẽ đường đi của webhook trùng sau khi ghế đã bán.",
    "129"
  ],
  [
    "Tại sao tăng từ 6 lên 12 Kafka consumer chưa chắc nhanh hơn?",
    "Với một consumer group thông thường đọc một topic 6 partition, mỗi partition chỉ được một consumer trong nhóm xử lý tại một thời điểm. Sáu consumer còn lại có thể rảnh. Chọn key theo đối tượng cần thứ tự và đo lag từng partition để tìm lệch tải.",
    "Làm gì nếu một cửa hàng chiếm 70% sự kiện?",
    "118"
  ],
  [
    "Consumer vừa ghi DB thì chết trước khi xác nhận message, chuyện gì xảy ra?",
    "Với cơ chế giao ít nhất một lần, message có thể được giao lại. Lưu event ID theo consumer cùng transaction thay đổi nghiệp vụ. Nếu xử lý bên ngoài DB, cần cơ chế chống lặp của đối tác hoặc đối soát. Commit offset trước khi ghi có nguy cơ mất tác vụ.",
    "Phân biệt gửi một lần với tạo đúng một tác dụng nghiệp vụ.",
    "94"
  ],
  [
    "Cho phép 10 lượt tức thời và thêm 2 lượt mỗi giây như thế nào?",
    "Token bucket có dung lượng 10. Khi có yêu cầu, nạp min(10, số cũ + 2 × số giây trôi qua) rồi trừ 1 nếu đủ. Cập nhật nguyên tử. Sliding window log phù hợp khi phải đếm chính xác mọi yêu cầu trong khoảng gần nhất, đổi lại cần lưu timestamp.",
    "Từ bucket rỗng sau 3,5 giây không có request, phục vụ được 7 lượt ngay. Nếu cần chờ lượt thứ 8 thì mất bao lâu?",
    "93"
  ],
  [
    "Dùng khóa phân tán có đủ để điều phối đơn hàng không?",
    "Lease hết hạn trong lúc worker bị tạm dừng có thể khiến hai worker cùng tin mình giữ khóa. Dùng fencing token tăng dần và yêu cầu nơi ghi từ chối token cũ. Saga phối hợp các bước có thể bù trừ. 2PC yêu cầu các bên hỗ trợ prepare và commit, có nguy cơ chờ khi coordinator lỗi.",
    "Phân biệt hoàn tiền với rollback một transaction DB.",
    "95"
  ],
  [
    "DDIA giúp phân tích lỗi giao dịch bằng cách nào?",
    "Theo ấn bản đầu, đọc chương 7 về transaction, 9 về consensus và 11 về stream. Lập bảng thời điểm ghi DB, phát sự kiện và xác nhận. Tại từng mốc, giả sử tiến trình chết rồi mô tả trạng thái sau khi chạy lại.",
    "Chọn một mốc có thể mất dữ liệu và một mốc có thể lặp.",
    "48"
  ],
  [
    "Thiết kế bộ giới hạn lượt gọi cho nhiều API server như thế nào?",
    "Chốt khóa theo tenant, route và người dùng. Đặt kiểm tra ở gateway hoặc middleware, lưu trạng thái chung và cập nhật nguyên tử. Khi kho đếm lỗi, endpoint đắt có thể từ chối tạm thời, còn đọc công khai có thể dùng hạn mức cục bộ thận trọng.",
    "Đo ảnh hưởng của một key nóng và tỷ lệ 429 theo route.",
    "57"
  ],
  [
    "Thiết kế dịch vụ gửi email, push và SMS như thế nào?",
    "Ghi yêu cầu cùng event ID. Tra tùy chọn người nhận, tạo tác vụ riêng theo kênh và đặt unique theo sự kiện, người nhận, kênh. Worker theo dõi hạn mức nhà cung cấp, backoff và DLQ. Phân biệt nhà cung cấp đã nhận với người dùng đã nhận.",
    "Nếu người dùng hủy đăng ký trong lúc job đang chờ, kiểm tra lại ở đâu?",
    "116"
  ],
  [
    "News Feed nên tính trước hay ghép lúc đọc?",
    "Đẩy ID bài viết vào feed người theo dõi lúc ghi giúp đọc nhanh nhưng chi phí tăng theo lượng follower. Với tài khoản rất lớn, cân nhắc ghép bài khi đọc. Loại bài trùng, kiểm tra quyền hiện tại và dùng cursor theo thời gian cùng ID.",
    "Một bài đổi quyền riêng tư sau khi fan-out được xử lý thế nào?",
    "47"
  ],
  [
    "Gửi tin nhắn khi người nhận đổi mạng giữa chừng ra sao?",
    "WebSocket giữ kênh kết nối. Server lưu message với client ID chống lặp và thứ tự theo cuộc trò chuyện. Thiết bị kết nối lại từ mốc cuối đã nhận. Presence dùng heartbeat và thời hạn, nên chỉ phản ánh trạng thái gần đúng.",
    "Tách xác nhận đã lưu, đã nhận trên thiết bị và đã đọc.",
    "56"
  ],
  [
    "Tìm tài xế gần nhất và tránh ghép hai chuyến như thế nào?",
    "Dùng ô địa lý để lọc ứng viên trong và quanh ô người dùng. Loại vị trí quá cũ rồi xếp hạng theo thời gian đến dự kiến. Việc nhận chuyến cần cập nhật có điều kiện để một tài xế chỉ nhận một chuyến đang chờ.",
    "Kiểm tra người dùng sát ranh giới hai ô.",
    "50"
  ],
  [
    "Đồng bộ tệp lớn khi đường truyền chập chờn như thế nào?",
    "Tách file thành chunk có checksum. Client gửi manifest, chỉ tải phần thiếu và có thể tiếp tục theo upload ID. Sau khi xác minh đủ chunk, công bố phiên bản mới bằng cập nhật có điều kiện. Dọn phần tải dở và kiểm tra quyền theo từng tài khoản.",
    "Hai thiết bị sửa cùng một bản gốc khi offline thì sao?",
    "115"
  ],
  [
    "Phát video trên mạng di động không ổn định như thế nào?",
    "Tách luồng tải lên khỏi phát lại. Worker chuyển mã sang nhiều bitrate, cắt đoạn và xuất manifest cho adaptive streaming. CDN phục vụ segment, player đổi bitrate theo băng thông và buffer. Công bố phiên bản khi đủ các tệp cần thiết.",
    "Theo dõi thời gian tới khung hình đầu và tỷ lệ dừng chờ.",
    "98"
  ],
  [
    "Khi một dịch vụ phụ bị chậm, bảo vệ checkout bằng cách nào?",
    "Phân bổ deadline cho từng bước, giới hạn retry ở một tầng, thêm jitter và giới hạn số request đồng thời. Khi lỗi kéo dài, ngắt tạm lời gọi và thử lại có kiểm soát. Với tác vụ ít quan trọng, trì hoãn hoặc bỏ qua theo thỏa thuận sản phẩm.",
    "Vì sao ba tầng mỗi tầng thử ba lần có thể tạo 27 lượt gọi?",
    "96"
  ],
  [
    "Tỷ lệ lỗi không đổi nhưng khách báo thanh toán chậm, điều tra gì?",
    "Tách p50, p95, p99 theo route và phiên bản. Từ trace chậm, xác định thời gian chờ pool DB, SQL, API đối tác và queue. Đối chiếu log bằng request ID và tỷ lệ hoàn tất thanh toán. Không dùng ID từng request làm nhãn metric.",
    "Làm sao phát hiện lỗi nghiệp vụ vẫn trả HTTP 200?",
    "109"
  ],
  [
    "Khi nào nên triển khai thêm vùng thứ hai?",
    "Bắt đầu từ RTO, RPO, dữ liệu được phép di chuyển và chi phí. So backup/restore, standby và active-active. Xác định nơi được quyền ghi khi mất liên kết, cách chuyển traffic, khóa quyền writer cũ và cách quay về. Diễn tập trước khi cam kết.",
    "Làm sao chứng minh thời gian phục hồi bằng số đo thật?",
    "119"
  ],
  [
    "Đọc một bài kỹ thuật của công ty lớn thế nào để áp dụng đúng?",
    "Ghi lại quy mô, nút thắt, phương án cũ, lựa chọn mới và số đo sau thay đổi. Đọc đủ ba bài rồi so điều kiện nào giống dự án của bạn. Nêu một kỹ thuật bạn sẽ chưa áp dụng vì quy mô hoặc chi phí vận hành.",
    "Nếu tải giảm 100 lần, quyết định nào sẽ khác?",
    "90"
  ],
  [
    "Tìm 10 quảng cáo nhiều click nhất trong 5 phút như thế nào?",
    "Phân vùng theo ad ID để gom đủ click của một quảng cáo, chống trùng theo event ID rồi đếm theo cửa sổ thời gian sự kiện. Hợp nhất top 10 của từng phân vùng khi mỗi quảng cáo chỉ thuộc một phân vùng. Đặt chính sách cho sự kiện đến muộn và cập nhật kết quả.",
    "Tại sao lấy top 10 cục bộ có thể sai nếu click cùng quảng cáo nằm ở nhiều shard?",
    "125"
  ],
  [
    "Lập lịch hàng triệu job mà không chạy trùng ra sao?",
    "Đánh index theo trạng thái và thời điểm chạy. Các scheduler nhận một lô đến hạn bằng transaction ngắn và đánh dấu lease. Dùng outbox để đưa vào queue. Worker xử lý lặp an toàn theo job ID và lần lịch, có cơ chế thu hồi việc hết lease.",
    "Nếu scheduler chết giữa lúc nhận và phát job, ai tiếp quản?",
    "31"
  ],
  [
    "Thanh toán bị timeout sau khi ngân hàng ghi nợ, xử lý thế nào?",
    "Giữ trạng thái chưa xác định và mã yêu cầu cũ. Tra cứu giao dịch hoặc đợi webhook đã xác minh. Ghi bút toán theo khóa duy nhất và đối soát theo kỳ. Chỉ mở yêu cầu mới khi xác nhận yêu cầu trước không thể tạo thêm khoản thu.",
    "Nếu webhook đến trước response HTTP, trạng thái nào được phép chuyển?",
    "28"
  ],
  [
    "Buổi 1 · Rút gọn liên kết",
    "Trong 45 phút, tự chốt tỷ lệ đọc/ghi, ước lượng tải, thiết kế schema và xử lý trùng mã. Sau buổi, kiểm tra mình đã giải thích được TTL, cache và liên kết bị thu hồi chưa.",
    "Dành 5 phút cuối để bảo vệ một lựa chọn có số liệu.",
    "89"
  ],
  [
    "Buổi 2 · Bán vé",
    "Vẽ hai người cùng chọn ghế và thời điểm trả tiền gần hết hạn. Tự chấm bằng ba tiêu chí gồm không bán trùng, không thu trùng và có đường xử lý thanh toán muộn.",
    "Đổi giả định sang nhiều vùng ghi đồng thời.",
    "129"
  ],
  [
    "Buổi 3 · Thông báo đa kênh",
    "Ước lượng lượng gửi đỉnh và thời gian xả hàng chờ. Giả sử kênh email ngừng 30 phút. Mô tả cách giữ SMS quan trọng hoạt động, xử lý hạn mức và tránh gửi trùng.",
    "Viết tên ba chỉ số cảnh báo cho người trực.",
    "118"
  ],
  [
    "Buổi 4 · Thanh toán",
    "Trình bày state machine, khóa chống lặp và cơ chế đối soát. Người phỏng vấn giả định mất phản hồi hoặc callback đến sai thứ tự. Tự vẽ lại đường phục hồi khi worker chết.",
    "Chốt quyết định nào cần tính nhất quán mạnh.",
    "63"
  ],
  [
    "Bạn thường mắc kẹt ở bước nào trong buổi phỏng vấn thử?",
    "Xem lại bốn buổi và ghi mỗi lỗi theo ba cột gồm dấu hiệu, nguyên nhân và bài luyện tiếp theo. Chọn một phần để nói lại trong 10 phút rồi so với lần trước. Ưu tiên lỗi làm sai dữ liệu trước lỗi trình bày.",
    "Nêu một điểm đã cải thiện bằng bằng chứng cụ thể.",
    "88"
  ],
  [
    "Cách kể về hệ thống bạn đã thiết kế?",
    "Chọn một dự án tối ưu hiệu năng, một sự cố và một quyết định có tranh luận. Mỗi câu chuyện cần bối cảnh, ràng buộc, phần bạn chịu trách nhiệm, phương án đã bỏ và kết quả có thể kiểm chứng. Chuẩn bị một sơ đồ không lộ thông tin nội bộ.",
    "Nếu làm lại ở quy mô hiện tại, bạn sẽ thay đổi gì?",
    "132"
  ]
]
const weekPick=$('#weekPick')
let course=null, week=null
const links=all('.tracks a')
const guideById={}
let guideNumber=0
for(const track of TRACKS){
  for(const w of track.weeks){
    for(const item of w.items){
      if(item.note && NOTES[item.note])noteIndex[item.note]={track,week:w,item}
      if(track===TRACKS[0])guideById[item.id]=guides[guideNumber++]
      itemEls[item.id]={}
    }
  }
}
for(const [topic,value] of TRACKS[1].weights){
  const row=el('div')
  row.append(el('span',null,topic),el('strong',null,value.toLocaleString('vi-VN')+'%'))
  $('#weights').append(row)
}
function sync(){
  for(const cb of all('#lessons input'))cb.checked=!!done[cb.value]
  if(openNote)openNote.cb.checked=!!done[openNote.itemId]
  if(!course)return
  const items=allItems(course), n=countDone(items)
  $('#count').textContent=n+' / '+items.length+' đã học'
  $('#percent').textContent=Math.round(100*n/items.length)+'%'
  $('progress').max=items.length
  $('progress').value=n
  course.weeks.forEach((w,i)=>{
    const count=countDone(w.items)+'/'+w.items.length
    $('#weeksNav').children[i].querySelector('small').textContent=count
  })
}
function lesson(item){
  const row=el('div','lesson')
  const cb=el('input')
  cb.type='checkbox'
  cb.id='cb-'+item.id
  cb.value=item.id
  cb.setAttribute('aria-label','Đã học '+item.text)
  cb.onchange=()=>toggle(item.id,cb.checked)
  const guide=guideById[item.id]
  const block=el(guide||item.body?'details':'div')
  let content=block
  if(guide){
    const [question,answer,follow,number]=guide
    block.append(el('summary',null,question))
    content=el('div','lesson-copy')
    content.append(el('span','task',item.text),el('p',null,answer),el('p',null,follow))
    const related=el('a',null,'Câu '+number+' · '+$('#q'+number).question)
    related.href='#q'+number
    content.append(related)
    block.append(content)
  }else if(item.body){
    block.append(el('summary',null,item.text))
    content=el('div','lesson-copy')
    for(const paragraph of item.body)content.append(rich(el('p'),paragraph))
    for(const {label,code} of item.examples||[]){
      const example=el('div','example'), bar=el('div','lang'), pre=el('pre')
      const copy=el('button','copy','Sao chép')
      copy.type='button'
      copy.setAttribute('aria-label','Sao chép '+label)
      bar.append(el('b',null,label),copy)
      pre.append(el('code',null,code))
      example.append(bar,pre)
      highlightExample(example)
      content.append(example)
    }
    if(item.hint){
      const followUp=el('details')
      const question=el('summary')
      question.append(rich(el('span'),item.exercise))
      followUp.append(question,rich(el('p'),item.hint))
      content.append(followUp)
    }else{
      content.append(rich(el('p'),item.exercise))
    }
    if(item.source){
      const a=el('a',null,item.source[0]+' ↗')
      a.href=item.source[1]
      a.target='_blank'
      a.rel='noopener'
      content.append(a)
    }
    block.append(content)
  }else{
    const label=el('label','plain',item.text)
    label.htmlFor=cb.id
    block.append(label)
  }
  if(item.note && NOTES[item.note]){
    const a=el('a','note-link','Đọc tóm tắt →')
    a.href='#note-'+item.note
    content.append(a)
  }
  row.id='item-'+item.id
  row.append(cb,block)
  return row
}
function showCourse(note){
  const system=course===TRACKS[0], nav=$('#weeksNav')
  nav.replaceChildren()
  weekPick.replaceChildren()
  for(const w of course.weeks){
    const a=el('a')
    a.href='#'+w.id
    a.append(el('span',null,w.id.slice(2).padStart(2,'0')),document.createTextNode(w.title),el('small'))
    if(w===week)a.setAttribute('aria-current','page')
    nav.append(a)
    weekPick.add(new Option(w.label+' · '+w.title,w.id))
  }
  weekPick.value=week.id
  syncPicker(weekPick)
  if(note){
    renderNote(note)
    sync()
    return
  }
  $('#chapter').textContent=course.name+'  /  '+week.label
  $('#heading').textContent=week.title
  $('#subtitle').textContent=system?'Tự trình bày trước khi mở gợi ý. Dành 45 phút cho mỗi đề thiết kế.':week.sub||course.sub
  $('#lessons').className='lessonBlock'
  $('#lessons').replaceChildren(...week.items.map(lesson))
  $('#earlier').disabled=week===course.weeks[0]
  $('#later').disabled=week===course.weeks.at(-1)
  $('#references').hidden=!system
  $('#weights').hidden=!course.weights
  sync()
}
function moveWeek(direction){
  const target=course.weeks[course.weeks.indexOf(week)+direction]
  if(target)location.hash=target.id
}
weekPick.onchange=()=>location.hash=weekPick.value
$('#earlier').onclick=()=>moveWeek(-1)
$('#later').onclick=()=>moveWeek(1)
function route(){
  if(mergedInto[location.hash.slice(1)])history.replaceState(null,'','#'+mergedInto[location.hash.slice(1)])
  const id=location.hash==='#priority'?'p0':location.hash.slice(1)
  if(id==='content')return
  const page=findStudy(id)
  const note=id.startsWith('note-') && Object.hasOwn(noteIndex,id.slice(5))?id.slice(5):null
  const focusQ=/^q[1-9]\d{0,2}$/.test(id)?document.getElementById(id):null
  course=page?null:note?noteIndex[note].track:TRACKS.find(t=>t.id===id||t.weeks.some(w=>w.id===id))
  const currentTab=page?links.length-1:course?TRACKS.indexOf(course)+1:0
  links.forEach((link,i)=>{
    if(i===currentTab)link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  })
  if(dialog.open)dialog.close()
  $('#help').close()
  $('#quiz').close()
  $('#quizBar').hidden=!!(note||page)
  $('#practice').hidden=$('#phpNav').hidden=topics.hidden=!!(course||page)
  $('#weeksNav').hidden=weekPick.hidden=!course&&!page
  $('#study').hidden=!page
  $('#course').hidden=!course||!!note
  $('#note-view').hidden=!note
  $('.mast').hidden=!!note
  $('#menuTitle').textContent=page?'Tài liệu ôn tập':course?'Lộ trình học':'Chủ đề'
  const fromNote=openNote?.itemId
  openNote=null
  if(page){
    links[currentTab].href=studyHash(page)
    if(study!==page)window.scrollTo(0,0)
    return showStudy(page,location.hash)
  }
  study=null
  window.scrollTo(0,0)
  if(course){
    week=note?noteIndex[note].week:course.weeks.find(w=>w.id===id)||course.weeks.find(w=>w.items.some(i=>!done[i.id]))||course.weeks[0]
    links[currentTab].href='#'+week.id
    showCourse(note)
    if(!note)setupQuiz(week.id)
    if(!note&&fromNote){
      const row=$('#item-'+fromNote)
      if(row){
        const detail=row.querySelector('details')
        if(detail)detail.open=true
        row.scrollIntoView({block:'center'})
      }
    }
    return
  }
  selectJD(id)
  if(jdView)levels.value='all'
  if(tierRows.has(id)||id==='all')levels.value=id
  if(focusQ)levels.value='all'
  topics.value=focusQ?focusQ.closest('section').dataset.topic:
    jdView||tierRows.has(id)||id==='all'?'all':sections.some(s=>s.dataset.topic===id)?id:'s1'
  links[0].href='#'+(jdView?id:topics.value==='all'?levels.value:topics.value)
  const section=sections.find(s=>s.dataset.topic===topics.value)
  $('#list').classList.toggle('multi',!section)
  $('#chapter').textContent=section?'Chủ đề '+topics.value.slice(1).padStart(2,'0')+' / '+sections.length:'PHP & Web'
  $('#heading').textContent=section?section.querySelector('h2').textContent:topics.selectedOptions[0].textContent
  if(!jdView)setupQuiz(topics.value)
  const subtitle=$('#subtitle')
  if(jdView){
    $('#heading').textContent=jdView.title
    subtitle.textContent=jdView.sub||'Chọn công nghệ hoặc mức độ ưu tiên để luyện từng câu và làm trắc nghiệm theo danh sách đã lọc.'
  }else if(section){
    const head=section.querySelector('header>div').cloneNode(true)
    head.querySelector('h2').remove()
    head.firstChild.textContent=head.firstChild.textContent.replace(/^\s*·\s*/,'')
    subtitle.replaceChildren(...head.childNodes)
  }else subtitle.textContent=rows.length+' câu hỏi phỏng vấn từ nền tảng đến vận hành hệ thống.'
  for(const r of rows)r.querySelector('details').open=r===focusQ
  reset()
  if(focusQ)focusQ.scrollIntoView({block:'start'})
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]')
  if(link && link.hash==='#content'){
    e.preventDefault()
    $('#content').focus()
    $('#content').scrollIntoView()
  }else if(link&&link.hash===location.hash){e.preventDefault();route()}
})
function theme(dark){
  document.documentElement.classList.toggle('dark',dark)
  $('#theme').setAttribute('aria-pressed',String(dark))
  $('#theme').title=dark?'Chuyển sang giao diện sáng':'Chuyển sang giao diện tối'
}
let night=matchMedia('(prefers-color-scheme:dark)').matches
try{night=JSON.parse(localStorage.getItem('senior-night'))??night}catch{}
theme(night)
$('#theme').onclick=()=>{
  night=!night
  theme(night)
  try{localStorage.setItem('senior-night',JSON.stringify(night))}catch{}
}
function glass(on){
  document.documentElement.classList.toggle('glass',on)
  $('#glass').setAttribute('aria-pressed',String(on))
  $('#glass').title=on?'Tắt hiệu ứng kính':'Bật hiệu ứng kính'
}
let clear=true
try{clear=JSON.parse(localStorage.getItem('senior-glass'))??clear}catch{}
glass(clear)
$('#glass').onclick=()=>{
  clear=!clear
  glass(clear)
  try{localStorage.setItem('senior-glass',JSON.stringify(clear))}catch{}
}
$('#guide').onclick=()=>$('#help').showModal()
$('#hideHelp').onclick=()=>$('#help').close()
$('#import').onclick=()=>$('#readFile').click()
$('#readFile').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
    if(file.size>50000)throw Error()
    const data=JSON.parse(await file.text())
    // Earlier exports follow the same question order, with fewer entries.
    // Entry i is question i + 1. Older exports are shorter and numbered the same way.
    if(!Array.isArray(data)||data.length<138||data.length>lastNumber||data.some(v=>!['new','review','done'].includes(v)))throw Error()
    let n=0
    data.forEach((v,i)=>{
      const id='q'+(i+1), row=rowById.get(mergedInto[id]||id)
      if(row&&v!=='new'&&row.dataset.state==='new'){save(row,v);n++}
    })
    if(study)showStudy(study,location.hash)
    else if(!course)render()
    $('#notice').textContent='Đã nhập tiến độ của '+n+' câu.'
  }catch{$('#notice').textContent='File không hợp lệ. Hãy chọn file JSON đã xuất từ sổ tay PHP.'}
  e.target.value=''
}

function exportProgress(){
  const states=Array.from({length:lastNumber},(_,i)=>rowById.get('q'+(i+1))?.dataset.state||'new')
  const url=URL.createObjectURL(new Blob([JSON.stringify(states)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='tien-do-php.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
}
$('#export').onclick=exportProgress
setupJD()
setupStudy()
setupPickers()
route()
init()

function setupQuiz(id,selection){
  const modal=$('#quiz'), start=$('#quizStart'), title=$('#quizTitle')
  const body=$('#quizBody'), actions=$('#quizActions'), progress=$('#quizProgress')
  const mixed=id==='all'
  const sources=selection??(course?week.items:rows.filter(row=>mixed||row.parentElement.dataset.topic===id))
  const pool=sources.map(source=>source.id)
  $('#quizBar').hidden=!pool.length
  if(!pool.length)return
  const letters='ABCD'
  const info=$('#quizInfo')
  info.textContent=pool.length+(mixed?` câu · toàn bộ ${sections.length} chủ đề`:' câu · chọn 1 đáp án mỗi câu')
  start.textContent='Bắt đầu'
  $('#quizTopic').textContent=mixed?'Tổng hợp PHP & Web':$('#heading').textContent
  $('#quizClose').onclick=()=>modal.close()
  let questions, position

  function begin(items){
    questions=items.map(sourceId=>{
      const item=quizData[sourceId]
      const options=item.slice(1,5)
      for(let i=options.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1))
        const temp=options[i]
        options[i]=options[j]
        options[j]=temp
      }
      return {sourceId,item,options,correct:options.indexOf(item[1]),choice:null}
    })
    position=0
    progress.max=questions.length
    start.textContent='Tiếp tục'
    if(!modal.open)modal.showModal()
    showQuestion()
  }

  function screen(step,heading){
    $('#quizStep').textContent=step
    title.textContent=heading
    body.replaceChildren()
    actions.replaceChildren()
    modal.scrollTop=0
    title.focus({preventScroll:true})
  }

  function action(label,handler,primary=false){
    const button=el('button',primary?'primary':null,label)
    button.onclick=handler
    actions.append(button)
    return button
  }

  function showQuestion(){
    const q=questions[position]
    const last=position===questions.length-1
    screen('Câu '+(position+1)+' / '+questions.length,q.item[0])
    function update(){
      progress.value=questions.filter(question=>question.choice!==null).length
      next.disabled=q.choice===null
      info.textContent=progress.value+' / '+questions.length+' câu đã trả lời'
    }
    const group=el('div','quizOptions')
    group.setAttribute('role','radiogroup')
    group.setAttribute('aria-labelledby','quizTitle')
    q.options.forEach((option,i)=>{
      const label=el('label'), input=el('input')
      input.type='radio'
      input.name='quizChoice'
      input.checked=i===q.choice
      input.onchange=()=>{
        q.choice=i
        update()
      }
      label.append(input,el('b',null,letters[i]),el('span',null,option))
      group.append(label)
    })
    body.append(group)
    action('Câu trước',()=>{position--;showQuestion()}).disabled=position===0
    const next=action(last?'Xem kết quả':'Câu tiếp',()=>{
      if(last)results()
      else{position++;showQuestion()}
    },true)
    update()
  }

  function results(){
    const wrong=questions.filter(q=>q.choice!==q.correct)
    const score=questions.length-wrong.length
    screen('Kết quả · '+Math.round(score/questions.length*100)+'%', 'Bạn trả lời đúng '+score+'/'+questions.length+' câu')
    start.textContent='Xem kết quả'
    info.textContent='Đúng '+score+'/'+questions.length+' câu'
    if(!wrong.length)body.append(el('p','quizRight','Chính xác tất cả! Bạn đã hoàn thành bài trắc nghiệm.'))
    questions.forEach(({sourceId,item,choice,correct,options},i)=>{
      if(choice===correct)return
      const review=el('div','quizReview')
      review.append(
        el('span','quizStatus','Câu '+(i+1)+' · Sai'),
        el('h3',null,item[0]),
        el('p','quizWrong','Bạn chọn '+letters[choice]+'. '+options[choice]),
        el('p','quizRight','Đáp án đúng '+letters[correct]+'. '+options[correct]),
        el('p',null,item[5])
      )
      const source=document.getElementById(course?'item-'+sourceId:sourceId)
      const link=el('button','quizSource',course?'Xem lại bài '+(pool.indexOf(sourceId)+1):'Xem lại câu '+sourceId.slice(1))
      link.onclick=()=>{
        modal.close()
        if(source.hidden)$('#reset').click()
        const details=source.querySelector('details')
        if(details)details.open=true
        source.querySelector('summary,input').focus({preventScroll:true})
        source.scrollIntoView({block:'center'})
      }
      review.append(link)
      body.append(review)
    })
    action('Làm lại toàn bộ',restart,!wrong.length)
    if(wrong.length)action('Luyện lại '+wrong.length+' câu sai',()=>begin(wrong.map(q=>q.sourceId)),true)
  }

  function restart(){
    begin(pool)
  }
  start.onclick=()=>{
    if(!questions)return restart()
    modal.showModal()
    title.focus({preventScroll:true})
  }
}

// The native controls still own the values, option labels and change handlers.
function syncPicker(field){
  const label=field.nextElementSibling
  const value=field.selectedOptions[0]?.label??''
  if(label.textContent!==value)label.textContent=value
}
function setupPickers(){
  const list=document.createElement('div')
  list.id='pick-list'
  list.className='pick-list'
  list.role='listbox'
  list.hidden=true
  document.body.append(list)
  let trigger,select,active,query='',lastKey=0

  function close(){
    if(!trigger)return
    trigger.setAttribute('aria-expanded','false')
    trigger.removeAttribute('aria-activedescendant')
    list.hidden=true
    trigger=null
    query=''
  }
  function highlight(index){
    list.children[active]?.classList.remove('active')
    active=Math.max(0,Math.min(index,list.childElementCount-1))
    const item=list.children[active]
    item.classList.add('active')
    trigger.setAttribute('aria-activedescendant',item.id)
    item.scrollIntoView({block:'nearest'})
  }
  function position(){
    if(!trigger)return
    const box=trigger.getBoundingClientRect()
    const top=box.bottom+8
    if(!box.width||box.bottom<=0||innerHeight-top<52)return close()
    list.style.minWidth=box.width+'px'
    list.style.maxHeight=Math.min(340,innerHeight-top-10)+'px'
    list.style.top=top+'px'
    list.style.left=Math.max(12,Math.min(box.left,innerWidth-list.offsetWidth-12))+'px'
  }
  function open(control){
    if(trigger===control)return
    close()
    trigger=control
    select=control.querySelector('select')
    if(innerHeight-control.getBoundingClientRect().bottom<190)
      control.scrollIntoView({block:'center',behavior:'instant'})
    list.setAttribute('aria-label',select.getAttribute('aria-label'))
    list.replaceChildren(...Array.from(select.options,(option,i)=>{
      const item=document.createElement('div')
      item.role='option'
      item.id='pick-option-'+i
      item.textContent=option.label
      item.setAttribute('aria-selected',String(option.selected))
      item.onpointermove=e=>{if(e.pointerType==='mouse'&&active!==i)highlight(i)}
      item.onclick=()=>choose(i)
      return item
    }))
    control.setAttribute('aria-expanded','true')
    list.hidden=false
    position()
    if(trigger)highlight(select.selectedIndex)
  }
  function choose(index){
    close()
    if(select.selectedIndex===index)return
    select.selectedIndex=index
    select.dispatchEvent(new Event('change',{bubbles:true}))
  }
  function onKey(e){
    if(e.ctrlKey||e.metaKey)return
    const key=e.key
    if(key==='Tab'||key==='Escape'){
      if(trigger&&key==='Escape')e.preventDefault()
      return close()
    }
    const typing=key.length===1&&key!==' '
    if(!typing&&!['Enter',' ','ArrowDown','ArrowUp','Home','End'].includes(key))return
    e.preventDefault()
    if(trigger&&(key==='Enter'||key===' '))return choose(active)
    open(e.currentTarget)
    if(!trigger)return
    if(key==='ArrowDown')highlight(active+1)
    if(key==='ArrowUp')highlight(active-1)
    if(key==='Home')highlight(0)
    if(key==='End')highlight(list.childElementCount-1)
    if(typing){
      query=(e.timeStamp-lastKey<700?query:'')+norm(key)
      lastKey=e.timeStamp
      const index=Array.from(select.options).findIndex(o=>norm(o.label).startsWith(query))
      if(index>=0)highlight(index)
    }
  }
  for(const field of [topics,weekPick,levels,filter]){
    const control=document.createElement('div')
    control.className='picker'
    control.role='combobox'
    control.tabIndex=0
    control.setAttribute('aria-label',field.getAttribute('aria-label'))
    control.setAttribute('aria-controls',list.id)
    control.setAttribute('aria-expanded','false')
    field.before(control)
    field.inert=true
    control.append(field,document.createElement('span'))
    control.onclick=()=>{
      control.focus({preventScroll:true})
      if(trigger===control)close()
      else open(control)
    }
    control.onkeydown=onKey
    control.onblur=close
  }
  list.onmousedown=e=>e.preventDefault()
  document.addEventListener('pointerdown',e=>{
    if(trigger&&!trigger.contains(e.target)&&!list.contains(e.target))close()
  })
  window.addEventListener('scroll',position)
  window.addEventListener('resize',position)
  window.addEventListener('hashchange',close)
}
