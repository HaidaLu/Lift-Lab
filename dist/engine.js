const { recoveryText: formatRecovery } =
  typeof module !== 'undefined' ? require('./config/coaching.js') : { recoveryText }
const limits =
  typeof module !== 'undefined' ? require('./config/rules.js').recoveryRules : recoveryRules
// Look for loss of overhead separation while the athlete is still rising.
// Use the wrist inside the picture if the opposite arm leaves the frame.
function recovery(rows, marked) {
  const data = rows
    .filter((f) => f.legs && f.upper && f.visible)
    .map((f) => {
      const hands = [f.q[0], f.q[5]].filter(
        ([x, y]) => x > 0.04 && x < 0.96 && y > 0.02 && y < 0.98,
      )
      const w = hands.length ? hands.reduce((s, p) => s + p[1], 0) / hands.length : null
      return { ...f, w, h: w == null ? null : f.shoulder - w }
    })
    .filter((f) => f.w != null)
  for (let i = 3; i < data.length; i++) {
    const f = data[i],
      next = data[i + 1]
    if (
      !next ||
      next.t - f.t > 0.32 ||
      next.h > 0.04 ||
      f.h > 0.035 ||
      (marked != null && Math.abs(marked - f.t) > 0.55)
    )
      continue
    const seg = data.slice(0, i).filter((x) => f.t - x.t <= limits.windowSeconds)
    const held = seg.filter((x) => x.h > limits.heldHeight)
    if (held.length < 3 || f.t - held.at(-1).t > 0.5) continue
    const bottom = held.reduce((a, b) => (a.hip > b.hip ? a : b))
    const ascent = seg.filter((x) => x.t >= bottom.t)
    if (
      ascent.length < 3 ||
      ascent.some((x, k) => k && x.t - ascent[k - 1].t > limits.maxGapSeconds)
    )
      continue
    if (
      bottom.hip - f.hip < limits.minHipRise ||
      bottom.shoulder - f.shoulder < limits.minShoulderRise
    )
      continue
    const peak = ascent.filter((x) => x.h > 0.06 && x.hip - f.hip < 0.04)
    if (peak.length >= 3 && peak.at(-1).t - peak[0].t > limits.stableSeconds) continue
    const last = ascent.at(-1)
    if (last.hip - f.hip < 0.012 && last.shoulder - f.shoulder < 0.012) continue
    const start = ascent.find((x) => bottom.hip - x.hip > 0.018) || bottom
    const slip =
      ascent.find(
        (x) => x.t >= start.t && x.h < bottom.h * limits.separationRatio && x.hip - f.hip > 0.01,
      ) || last
    return {
      rise: start.t,
      hit: slip.t,
      t: marked ?? f.t,
      drop: f.t,
      marked: marked != null,
      ...formatRecovery('zh', slip.t, f.t),
      exercise: '',
    }
  }
}
function inspect(rows, outcome, marked, angle) {
  if (!rows.length) return null
  if (outcome !== 1 && outcome !== 5) {
    const result = recovery(rows, marked)
    if (result) return { ...result, outcome }
  }
  const usable = rows.filter((f) => f.visible && f.legs && f.upper !== false)
  const height = (f) => f.shoulder - f.wrist
  const top = usable.reduce((a, f) => (!a || height(f) > height(a) ? f : a), null)
  const drop =
    top &&
    usable.find(
      (f, i) =>
        f.t > top.t &&
        height(f) < 0.025 &&
        usable[i + 1] &&
        height(usable[i + 1]) < 0.025 &&
        usable[i + 1].t - f.t < 0.31,
    )
  const down = drop && usable.filter((f) => f.t >= top.t && f.t < drop.t && f.hip > f.knee - 0.04)
  const standing =
    drop &&
    usable.filter((f) => f.t >= top.t && f.t < drop.t && height(f) > 0.09 && f.hip < f.knee - 0.08)
  const stable =
    standing &&
    standing.some(
      (f, i) => standing[i + 3] && standing[i + 3].t - f.t < 0.7 && standing[i + 3].t - f.t > 0.28,
    )
  const possible = top && height(top) > 0.085 && drop && !stable && down.length
  if (outcome === 1 || (!outcome && !possible)) return null
  const t = marked ?? drop?.t ?? top?.t ?? rows[0].t
  const prior = usable.filter((f) => f.t < t && t - f.t <= 1.2)
  const elevated = prior.filter((f) => height(f) > 0.07)
  const ref =
    elevated.at(-1) ||
    prior.at(-1) ||
    rows.reduce((a, b) => (Math.abs(a.t - t) < Math.abs(b.t - t) ? a : b))
  const pair = (fn) =>
    prior.find((f, i) => i > 0 && f.t - prior[i - 1].t < 0.3 && fn(f) && fn(prior[i - 1]))
  let issue = '原因待确认',
    why = '失杠前缺少连续的有效姿态，无法定位失误。',
    cue = '暂停在刚失去控制的一刻，点击标记失杠。',
    hit = ref,
    exercise = ''
  if (prior.length >= 3) {
    if (!elevated.length) {
      issue = '先查翻杠和接杠衔接'
      why = '这段采样未见双腕明显高过肩，不能断定拉力不足。'
      cue = '逐帧看杠到最高点时，身体是否已开始下潜。'
    } else {
      issue = '先查接杠后是否稳住'
      why = '手腕曾高于肩，但无法确认肘已锁定或杠已接稳。'
      cue = '回看双肘伸直与杠开始下落的先后顺序。'
      const rising = pair((f) => height(f) > 0.07 && f.hip > f.knee - 0.04)
      if (rising) {
        issue = '先查蹲底支撑'
        why = '连续两帧髋接近或低于膝，双腕还在肩上方。'
        cue = '看手臂先松，还是起身后杠才偏离支撑位置。'
      }
      const tilt = angle === '正面' && pair((f) => height(f) > 0.07 && f.diff > 0.07)
      if (tilt) {
        hit = tilt
        issue = '可能先出现左右支撑不均'
        why = '连续两帧双腕高度差超过画面高度的 7%，未必是杠倾斜。'
        cue = '检查镜头是否水平，再看哪侧手肘先弯曲。'
        exercise = 'PVC Overhead Squat'
      }
      const offset = (f) => (f.q[0][0] + f.q[5][0] - f.q[10][0] - f.q[11][0]) / 2
      const drift =
        angle === '侧面' && pair((f) => f.feet && height(f) > 0.07 && Math.abs(offset(f)) > 0.09)
      if (drift) {
        hit = drift
        issue = '可能先出现支撑位置偏移'
        why = '连续两帧腕与踝的水平偏差超过画面宽度的 9%。'
        cue = '核对杠心与脚中部，确认偏移在掉杠之前还是之后。'
      }
      if (!tilt && !drift && [3, 4].includes(outcome)) {
        issue = '先查接杠时杠是否偏' + (outcome === 3 ? '前' : '后')
        why = '掉杠方向来自你的标记，腕部位置不能证明杠的轨迹。'
        cue = '侧拍对比接杠前后，找杠心首次偏离脚中部的画面。'
      }
      if (!tilt && !drift && outcome === 5) {
        issue = '先查翻杠后是否及时撑住'
        why = '腕已抬高，但看不出杠是否在肘伸直前就下落。'
        cue = '慢放比较杠开始下降和双肘伸直的先后。'
      }
      if (!tilt && !drift && outcome === 7) {
        issue = '先区分起身停滞和支撑失稳'
        why = '采样能看到腕部抬高，无法据此认定腿部力量不足。'
        cue = '比较髋停止上升与双肘开始弯曲，哪一个更早。'
      }
    }
  }
  if (outcome && stable && marked == null) {
    issue = '请先确认失杠时刻'
    why = '腕部回落前有一段站立支撑，可能是正常放杠。'
    cue = '请暂停在首次失控的画面，重新标记失杠时刻。'
    exercise = ''
  }
  if (!outcome) {
    exercise = ''
    issue = '疑似未站稳就放杠，请确认'
    why = '检测到屈膝后双腕回落，未找到持续站立支撑。'
    cue = '正常放杠也会出现这个信号，请选择试举结果。'
  }
  return { t, marked: marked != null, hit: hit.t, issue, why, cue, exercise, outcome }
}
if (typeof module !== 'undefined') module.exports = { recovery, inspect }
