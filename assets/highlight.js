// Only decorate example blocks. The quiz clones these nodes, and copying uses textContent.
function highlightExample(block) {
  const label = block.querySelector('.lang b').textContent.split(' ')[0].toLowerCase()
  const language = ({vue:'markup', shell:'bash', dockerfile:'docker'})[label] || label
  const code = block.querySelector('pre code')
  const grammar = Prism.languages[language]
  let html = code.innerHTML
  if (grammar) {
    code.classList.add('language-' + language)
    html = Prism.highlight(code.textContent, grammar, language)
  }
  // Keep real newlines for copying and preserve Prism tokens spanning multiple lines.
  code.innerHTML = html.split('\n').map((line, index) =>
    `<span class="line-number" aria-hidden="true" data-line="${index + 1}"></span>${line}`
  ).join('\n')
}

document.querySelectorAll('#list .example').forEach(highlightExample)
