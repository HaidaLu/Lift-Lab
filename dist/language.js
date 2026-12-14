const language = document.getElementById('language')
language.value = localStorage.liftLanguage === 'en' ? 'en' : 'zh'
const customText = new Map()
function registerReview(r) {
  if (r?.rise == null || r.drop == null) return
  const translated = recoveryText('en', r.hit, r.drop)
  for (const key of ['issue', 'why', 'cue']) customText.set(r[key], translated[key])
}
const phrases = Object.keys(english).sort((a, b) => b.length - a.length)
const matcher = new RegExp(phrases.join('|'), 'gu')
function tr(s) {
  if (language.value !== 'en' || typeof s !== 'string') return s
  if (customText.has(s)) return customText.get(s)
  return s
    .replace(matcher, (k) => english[k])
    .replaceAll('）', ')')
    .replaceAll('、', ', ')
    .replaceAll('，', ', ')
    .replaceAll('　', ' ')
}
const originals = new WeakMap()
function localize(node) {
  if (node.nodeType === 3) {
    const cached = originals.get(node)
    const raw = cached?.rendered === node.data ? cached.raw : node.data
    if (!/[\u4e00-\u9fff]/.test(raw)) return
    const rendered = tr(raw)
    originals.set(node, { raw, rendered })
    if (node.data !== rendered) node.data = rendered
  } else if (node.nodeType === 1 && !['SCRIPT', 'STYLE'].includes(node.tagName)) {
    for (const child of node.childNodes) localize(child)
  }
}
function setupLanguage() {
  for (const opt of document.querySelectorAll('#angle option')) opt.value = opt.textContent
  const apply = () => {
    document.documentElement.lang = language.value === 'en' ? 'en' : 'zh-CN'
    document.title = language.value === 'en' ? 'LiftLab · Lifting lab' : 'LiftLab · 举重分析室'
    localize(document.body)
    draw()
  }
  language.onchange = () => {
    localStorage.liftLanguage = language.value
    apply()
  }
  apply()
  new MutationObserver((records) => {
    for (const change of records) {
      if (change.type === 'characterData') localize(change.target)
      else change.addedNodes.forEach(localize)
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true })
}
