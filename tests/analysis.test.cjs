const test = require('node:test'),
  assert = require('node:assert/strict')
const { inspect, recovery } = require('../dist/engine')
const { coaching, recoveryText } = require('../dist/config/coaching')
function row(t, hip, shoulder, wrist) {
  const q = Array.from({ length: 12 }, (_, i) => [i === 0 ? 0.35 : 0.65, wrist])
  return {
    t,
    hip,
    shoulder,
    wrist,
    q,
    knee: 0.94,
    upper: true,
    legs: true,
    visible: true,
    feet: true,
    diff: 0,
  }
}
// Rounded, synthetic landmarks. No source frames or personal logs.
const missed = [
  [6.28, 0.89, 0.71, 0.62],
  [6.4, 0.88, 0.71, 0.62],
  [6.53, 0.88, 0.71, 0.61],
  [6.65, 0.86, 0.69, 0.59],
  [6.77, 0.84, 0.67, 0.57],
  [6.9, 0.83, 0.66, 0.56],
  [7.02, 0.81, 0.64, 0.56],
  [7.15, 0.76, 0.6, 0.55],
  [7.27, 0.71, 0.52, 0.55],
  [7.4, 0.7, 0.54, 0.58],
].map((r) => row(...r))
const auto = (rows) => inspect(rows, 0, null, '正面')
test('A2 ascent fails before standing even when hips appear above knees', () => {
  const r = auto(missed)
  assert.deepEqual([r.rise, r.hit, r.drop], [6.65, 7.15, 7.27])
  assert.match(r.why, /7.15.*7.27/)
})
test('A2 clipped wrist uses the visible hand', () => {
  let data = structuredClone(missed)
  for (const f of data) f.q[0] = [-0.02, 0.2]
  assert.equal(auto(data).hit, 7.15)
})
test('A2 wording is independent of landmarks', () => {
  const prior = coaching.recovery.zh.issue
  try {
    coaching.recovery.zh.issue = 'custom'
    assert.equal(auto(missed).issue, 'custom')
    assert.equal(auto(missed).hit, 7.15)
  } finally {
    coaching.recovery.zh.issue = prior
  }
  for (const lang of ['en', 'zh']) assert.match(recoveryText(lang, 7.148, 7.27).why, /7.15.*7.27/)
})
test('A3 stable hold then release is not a miss', () => {
  const held = [
    ...missed.slice(0, 6),
    ...Array.from({ length: 7 }, (_, i) => row(7 + i * 0.125, 0.68, 0.5, 0.38)),
  ]
  assert.equal(auto(held), null)
  assert.equal(auto([...held, row(8, 0.68, 0.5, 0.6), row(8.13, 0.68, 0.5, 0.7)]), null)
})
test('A3 no decision with missing poses or a single high hip', () => {
  for (const a of [[], [missed[0]], missed.map((f) => ({ ...f, visible: false }))])
    assert.equal(auto(a), null)
  assert.ok(
    !recovery(
      missed.filter((f) => f.t < 6.55 || f.t > 7.1),
      null,
    ),
  )
})
test('A3 manual success overrides; unrelated timestamps do not reuse the recovery', () => {
  assert.equal(inspect(missed, 1, null, '正面'), null)
  assert.equal(inspect(missed, 3, 2, '侧面').t, 2)
  assert.equal(inspect(missed, 7, 7.3, '正面').marked, true)
})
test('Directional reports preserve uncertainty and do not infer weakness', () => {
  for (let outcome = 2; outcome <= 7; outcome++) {
    const r = inspect(missed, outcome, 6.8, '正面')
    assert.equal(r.outcome, outcome)
    assert.ok(r.why && r.cue)
  }
})
test('A3 separate left-right asymmetry from a side-view offset', () => {
  const tilted = missed.slice(0, 5).map((f) => ({ ...f, diff: 0.1 }))
  assert.match(inspect(tilted, 6, 6.8, '正面').issue, /左右/)
  assert.match(inspect(tilted, 6, 6.8, '侧面').issue, /偏移/)
  assert.doesNotMatch(inspect(tilted, 6, 6.8, '斜前方').issue, /左右|偏移/)
})
test('A3 no overhead wrist evidence does not imply insufficient pull', () => {
  const low = missed.map((f) => row(f.t, f.hip, f.shoulder, f.shoulder + 0.04))
  assert.match(inspect(low, 5, 7.27, '正面').why, /不能断定/)
})
test('A3 distinguish a low release from standing after overhead support', () => {
  const squat = Array.from({ length: 5 }, (_, i) => row(1 + i * 0.12, 0.91, 0.7, 0.56))
  const release = [row(1.7, 0.91, 0.7, 0.72), row(1.8, 0.91, 0.7, 0.8)]
  assert.match(auto([...squat, ...release]).issue, /放杠/)
  assert.match(inspect([...squat, ...release], 6, 1.7, '正面').issue, /蹲底/)
  const stable = [
    ...squat,
    ...Array.from({ length: 6 }, (_, i) => row(1.6 + i * 0.12, 0.7, 0.55, 0.42)),
    row(2.4, 0.7, 0.55, 0.56),
    row(2.52, 0.7, 0.55, 0.6),
  ]
  assert.equal(auto(stable), null)
  assert.match(inspect(stable, 2, null, '正面').why, /正常放杠/)
})
test('A3 self-reported direction remains separate from observed evidence', () => {
  const first = missed.slice(0, 5)
  for (const [code, label] of [
    [3, '偏前'],
    [4, '偏后'],
  ]) {
    const r = inspect(first, code, 6.8, '正面')
    assert.ok(r.issue.endsWith(label))
    assert.match(r.why, /标记/)
  }
  assert.match(inspect(first, 7, 6.8, '正面').issue, /起身停滞/)
})
