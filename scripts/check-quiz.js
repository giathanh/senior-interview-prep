// Run with node scripts/check-quiz.js. No browser or external packages needed.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
const bank = vm.runInNewContext(read('assets/quiz-data.js') + '\nquizData')
const ids = [...read('index.html').matchAll(/<input\b[^>]*\bid="(q\d+)"/g)].map(match => match[1])
const labels = [...read('index.html').matchAll(/id="q(\d+)"><details><summary>.*?<small>(\d+)<\/small>/g)]
assert.equal(labels.length, ids.length)
for (const [,id,label] of labels) assert.equal(Number(id),Number(label),'Sai nhãn câu '+id)
for (const file of ['assets/app.js', 'assets/ci-cd.js', 'assets/mobile.js']) {
  for (const match of read(file).matchAll(/\bid:\s*['"]((?:sd|cd|ci|mb)\d+-\d+)['"]/g)) ids.push(match[1])
}
assert.deepEqual(Object.keys(bank).sort(), ids.sort(), 'Mã trắc nghiệm phải khớp từng bài gốc')
const prompts = new Set()
for (const id of ids) {
  const item = bank[id]
  assert.ok(Array.isArray(item) && item.length === 6 && item.every(s => typeof s === 'string' && s.trim()), id)
  const [prompt, ...choices] = item.map(s => s.trim().toLowerCase())
  assert.equal(new Set(choices.slice(0, 4)).size, 4, id + ' trùng đáp án')
  assert.ok(!prompts.has(prompt), id + ' trùng câu hỏi')
  prompts.add(prompt)
}
console.log('Đã kiểm tra ' + ids.length + ' câu trắc nghiệm.')
