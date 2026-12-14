let review = null,
  original = [],
  baseFrames = [],
  attempt = 0
const reviewLabels = ['优先排查', '画面依据', '下一次怎么检查']
const results = [
  '自动分析（无需选择）',
  '成功',
  '失败 · 原因不明',
  '失败 · 向前掉杠',
  '失败 · 向后掉杠',
  '失败 · 没接住',
  '失败 · 接住后失稳',
  '失败 · 起立失败',
]
function setReview(marked = null, record = true) {
  attempt = +resultPick.value
  review =
    names[kind] === 0 && !kind.includes('Dumbbell')
      ? inspect(original, attempt, marked, mode)
      : attempt >= 2
        ? {
            t: marked ?? time,
            hit: marked ?? time,
            marked: marked != null,
            issue: '失败已记录，原因待确认',
            why: '自动失杠回溯目前适用于杠铃抓举。',
            cue: '标记失误时刻后，逐帧对比前后姿势。',
            outcome: attempt,
          }
        : null
  registerReview(review)
  timeline = original.map((f) => ({ ...f }))
  frames = baseFrames.map((f) => timeline.find((x) => x.t === f.t))
  if (review) {
    const r = review,
      near = (t) => timeline.reduce((a, b) => (Math.abs(a.t - t) <= Math.abs(b.t - t) ? a : b))
    let pivot = near(r.hit)
    pivot.a = ['失杠前复核', r.issue, r.why, r.cue]
    pivot.special = true
    if (!r.outcome) pivot.a[0] = '试举结果待确认'
    if (r.rise != null) {
      for (const f of timeline) {
        if (f.t < r.rise || f.t > r.drop + 0.55) continue
        f.special = true
        f.a =
          f.t < r.hit
            ? [
                '蹲底起身',
                '髋部已开始上升',
                '已从蹲底起身，接下来要看杠能否同步上升。',
                '留意手腕与肩的高度差。',
              ]
            : f.t < r.drop
              ? ['起身中断', r.issue, r.why, r.cue]
              : [
                  '支撑已丢失',
                  '疑似已失去头顶支撑',
                  '手腕已回到肩部附近或更低，髋高不是关键。',
                  '回看 ' + r.hit.toFixed(2) + ' 秒，检查肩上升时杠有没有跟上。',
                ]
      }
      frames = [near(r.rise), pivot, near(r.drop), ...frames]
    }
    frames = [
      ...new Set([
        pivot,
        near(r.t),
        ...(r.rise != null ? [near(r.rise), near(r.drop)] : []),
        near(r.hit - 0.4),
        near(r.t + 0.3),
        ...frames,
      ]),
    ]
      .slice(0, 8)
      .sort((a, b) => a.t - b.t)
  }
  report.hidden = !review
  if (!review && !attempt && names[kind] === 0 && !kind.includes('Dumbbell')) {
    report.hidden = false
    report.textContent = '未检测到明确的起身失杠信号。不能据此判定成功。若有漏检，可标记失杠时刻。'
  }
  if (review) {
    let r = review
    report.innerHTML =
      (r.rise != null
        ? '<button onclick="jump(review.rise)">开始起身 ' + r.rise.toFixed(2) + ' s</button><br>'
        : '') +
      '<small>' +
      (r.outcome ? '本人标记 · ' + results[r.outcome] : '系统提示 · 结果未确认') +
      '</small><h3>' +
      escapeText(r.issue) +
      '</h3><div>' +
      escapeText(r.why) +
      '</div><p>' +
      escapeText(r.cue) +
      '</p><button onclick="jump(review.hit)">看依据 ' +
      r.hit.toFixed(2) +
      ' s</button> <button onclick="jump(review.t)">' +
      (r.marked ? '标记' : '参考点') +
      ' ' +
      r.t.toFixed(2) +
      ' s</button><p class="sub">按可见手腕估算，无法区分主动放杠与被迫失杠。</p>'
  }
  if (record) {
    Object.assign(historyList[0], { frames, attempt, review })
    try {
      localStorage.liftLog = JSON.stringify(historyList)
    } catch {}
  }
  jump(review?.hit ?? time)
}
function configure() {
  original = timeline
  baseFrames = frames
  resultPick.value = trial.value
  checkResult.hidden = false
  setReview(null, false)
}
