// Turn docs/on-tap/*.md into assets/on-tap.js so the chapters also open from a local file.
// Run: node scripts/build-docs.js            Check only: node scripts/build-docs.js --check
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..')
const source = path.join(root, 'docs/on-tap')
const target = path.join(root, 'assets/on-tap.js')
const site = 'https://giathanh.github.io/senior-interview-prep/#'
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
const questions = new Map([...index.matchAll(/id="(q\d+)"><details><summary>.*?<\/small>(.*?)<\/summary>/g)].map(m => [m[1], m[2]]))

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
// The anchor GitHub gives a heading, used by links inside the Markdown files.
const githubSlug = text => text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}_\- ]/gu, '').replace(/ /g, '-')
// Accent-free anchors keep the address bar readable.
const siteSlug = text => githubSlug(text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')).replace(/-+/g, '-')

const names = fs.readdirSync(source).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3))
const chapters = names.filter(n => /^\d\d-/.test(n)).sort()
const order = ['README', 'backend', 'frontend', ...chapters]
assert.deepEqual([...order].sort(), [...names].sort(), 'Tên file không theo quy ước')

const texts = {}
const anchors = {}
const titles = {}
for (const name of order) {
  let text = fs.readFileSync(path.join(source, name + '.md'), 'utf8').replace(/\r/g, '')
  // The site draws its own previous/next buttons.
  text = text.replace(/^(?:---\n\n)?\[Mục lục\]\(README\.md\).*$/gm, '')
  const [, title] = text.match(/^# (.+)\n/)
  titles[name] = title.replace(/`/g, '')
  text = text.replace(/^# .+\n/, '')
  texts[name] = text
  anchors[name] = new Map()
  for (const [, title] of text.replace(/^```[^]*?^```$/gm, '').matchAll(/^#{1,3} (.+)$/gm)) {
    const id = siteSlug(title)
    assert(id && ![...anchors[name].values()].includes(id), `${name}: trùng tiêu đề ${title}`)
    anchors[name].set(githubSlug(title), id)
  }
}

const page = name => name === 'README' ? 'on-tap' : 'on-tap/' + name
const asked = new Map() // question id -> chapter id -> first section that links to it
let section = ''
function link(name, label, href) {
  if (href.startsWith(site)) {
    const id = href.slice(site.length)
    if (!/^q\d+$/.test(id)) {
      assert(index.includes(`"${id}"`) || index.includes(`"#${id}"`), `${name}: không có mục ${id}`)
      return `<a href="#${id}">${label}</a>`
    }
    assert(questions.has(id), `${name}: không có câu ${id}`)
    if (/^\d/.test(name)) {
      if (!asked.has(id)) asked.set(id, new Map())
      if (!asked.get(id).has(name)) asked.get(id).set(name, name + (section && '/' + section))
    }
    return `<a class="ask" href="#${id}" title="${questions.get(id).replace(/"/g, '&quot;')}">${label}</a>`
  }
  if (/^https:\/\//.test(href)) return `<a href="${escape(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
  if (href.startsWith('../')) return `<a href="docs/${escape(href.slice(3))}">${label}</a>`
  const [, file, anchor] = href.match(/^(?:([\w-]+)\.md)?(?:#(.+))?$/) ?? assert.fail(`${name}: liên kết lạ ${href}`)
  const to = file ?? name
  if (label === href) label = {README: 'Mục lục', backend: 'Tổng quan Backend', frontend: 'Tổng quan Frontend'}[to] ?? titles[to]
  assert(texts[to], `${name}: không có file ${href}`)
  if (!anchor) return `<a href="#${page(to)}">${label}</a>`
  assert(anchors[to].has(anchor), `${name}: không có đề mục ${href}`)
  return `<a href="#${page(to)}/${anchors[to].get(anchor)}">${label}</a>`
}
function inline(name, text) {
  const kept = []
  const keep = html => `\u0000${kept.push(html) - 1}\u0000`
  let html = text.replace(/(`+)(.+?)\1/g, (_, ticks, code) => keep(`<code>${escape(code.trim())}</code>`))
  html = html.replace(/\\([\\`*_|[\]#<>])/g, (_, char) => keep(escape(char)))
  html = escape(html)
  html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => link(name, label, href.replace(/&amp;/g, '&')))
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(?<![\w*])\*([^*\s][^*]*)\*(?![\w*])/g, '<em>$1</em>')
  assert(!html.includes('**'), `${name}: chữ đậm chưa đóng: ${text}`)
  while (html.includes('\u0000')) html = html.replace(/\u0000(\d+)\u0000/g, (_, i) => kept[i])
  return html
}
const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'))

const labels = {php: 'PHP', js: 'JavaScript', ts: 'TypeScript', vue: 'Vue', sql: 'SQL', json: 'JSON', css: 'CSS', html: 'HTML', bash: 'Bash', text: 'Text'}
function render(name) {
  const lines = texts[name].split('\n')
  const out = []
  let i = 0
  section = ''
  const isBlock = line => !line.trim() || /^(#{1,6} |```|\||> |- |\d+\. |---$)/.test(line)
  while (i < lines.length) {
    const line = lines[i]
    let match
    if (!line.trim() || line === '---') { i++; continue }
    if ((match = line.match(/^```(\w+)$/))) {
      const code = []
      for (i++; lines[i] !== '```'; i++) {
        assert(i < lines.length, `${name}: khối mã chưa đóng`)
        code.push(lines[i])
      }
      i++
      assert(labels[match[1]], `${name}: ngôn ngữ lạ ${match[1]}`)
      out.push(`<div class="example"><div class="lang"><b>${labels[match[1]]}</b><button class="copy">Sao chép</button></div><pre tabindex="0"><code>${escape(code.join('\n'))}</code></pre></div>`)
    } else if ((match = line.match(/^(#+) (.+)$/))) {
      assert(match[1].length <= 3, `${name}: đề mục quá sâu`)
      // The page title is the only h1, so a later "# Chặng 1" becomes a styled h2.
      const level = Math.max(2, match[1].length)
      const part = match[1] === '#' ? ' class="part"' : ''
      const id = anchors[name].get(githubSlug(match[2]))
      if (level === 2) section = id
      out.push(`<h${level}${part} id="${page(name)}/${id}">${inline(name, match[2])}</h${level}>`)
      i++
    } else if (line.startsWith('|')) {
      const rows = []
      while (lines[i]?.startsWith('|')) rows.push(cells(lines[i++]))
      assert(rows[1].every(c => /^:?-+:?$/.test(c)), `${name}: bảng thiếu dòng phân cách`)
      assert(rows.every(r => r.length === rows[0].length), `${name}: bảng lệch cột: ${line}`)
      const row = (tag, r) => '<tr>' + r.map(c => `<${tag}>${inline(name, c)}</${tag}>`).join('') + '</tr>'
      out.push(`<div class="table" tabindex="0"><table><thead>${row('th', rows[0])}</thead><tbody>${rows.slice(2).map(r => row('td', r)).join('')}</tbody></table></div>`)
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line)
      const start = ordered ? parseInt(line, 10) : 1
      const marker = ordered ? /^\d+\. (.*)$/ : /^- (.*)$/
      const items = []
      while (i < lines.length && (match = lines[i].match(marker))) {
        const text = [match[1]]
        for (i++; i < lines.length && !isBlock(lines[i]); i++) text.push(lines[i].trim())
        items.push(text.join(' '))
      }
      const task = items.every(t => t.startsWith('[ ] '))
      const tag = ordered ? 'ol' : 'ul'
      out.push(`<${tag}${start > 1 ? ` start="${start}"` : ''}${task ? ' class="tasks"' : ''}>` +
        items.map(t => `<li>${inline(name, task ? t.slice(4) : t)}</li>`).join('') + `</${tag}>`)
    } else if (line.startsWith('> ')) {
      const text = []
      while (lines[i]?.startsWith('> ')) text.push(lines[i++].slice(2))
      out.push(`<blockquote><p>${inline(name, text.join(' '))}</p></blockquote>`)
    } else {
      const text = []
      do text.push(lines[i++].trim()); while (i < lines.length && !isBlock(lines[i]))
      const html = inline(name, text.join(' '))
      out.push(`<p${html.startsWith('<strong>Luyện:</strong>') ? ' class="asks"' : ''}>${html}</p>`)
    }
  }
  return out.join('\n')
}

// Each overview opens its own half of the chapters.
const firstFrontend = Number(texts.README.match(/\| Chương \| 1–\d+ \| (\d+)–\d+ \|/)[1])
const reading = ['README', 'backend', ...chapters.slice(0, firstFrontend - 1), 'frontend', ...chapters.slice(firstFrontend - 1)]
const pages = reading.map(name => {
  const number = /^\d\d-/.test(name) ? Number(name.slice(0, 2)) : 0
  return {
    id: name === 'README' ? '' : name,
    title: titles[name],
    number,
    part: name === 'README' ? '' : name === 'frontend' || number >= firstFrontend ? 'Frontend' : 'Backend',
    html: render(name),
  }
})
const refs = Object.fromEntries([...asked].sort((a, b) => a[0].slice(1) - b[0].slice(1)).map(([id, places]) => [id, [...places.values()]]))
const output = '// Generated by scripts/build-docs.js from docs/on-tap. Do not edit.\n' +
  'const studyPages=' + JSON.stringify(pages, null, 1) + '\nconst studyRefs=' + JSON.stringify(refs) + '\n'
if (process.argv.includes('--check')) {
  assert(fs.existsSync(target) && fs.readFileSync(target, 'utf8') === output, 'assets/on-tap.js đã cũ. Chạy node scripts/build-docs.js')
} else fs.writeFileSync(target, output)
console.log(`Đã ${process.argv.includes('--check') ? 'kiểm tra' : 'tạo'} ${chapters.length} chương và ${pages.length - chapters.length} trang tổng quan.`)
