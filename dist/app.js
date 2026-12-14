const $ = (id) => document.getElementById(id),
  ctx = cv.getContext('2d'),
  green = '#c4fa53',
  T = [11.638, 12.205, 12.405, 12.605, 12.972, 13.538, 14.605, 15.94]
const groups = [
  [
    'Snatch|Hang Snatch|Squat Snatch|Power Snatch|Hang Power Snatch|Muscle Snatch|Dumbbell Snatch',
    'Tall Snatch|练习快速转肘进入杠下',
    'Snatch Balance|练习接杠时双手同步上撑',
    'Overhead Squat|练习头顶支撑下的蹲起控制',
  ],
  [
    'Clean|Hang Clean|Squat Clean|Power Clean|Hang Power Clean|Muscle Clean|Dumbbell Clean',
    'Tall Clean|练习快速翻肘',
    'Front Squat|保持前架稳定',
    'Hang Power Clean|练习伸展与接杠衔接',
  ],
  [
    'Split Jerk|Push Jerk|Power Jerk|Push Press|Strict Press|Shoulder to Overhead|Dumbbell Push Press',
    'Strict Press|控制头顶支撑',
    'Jerk Dip|练习直立下蹲',
    'Tall Jerk|练习进入杠下的时机',
  ],
  [
    'Clean & Jerk|Clean and Press|Cluster|Thruster|Dumbbell Thruster|Wall Ball',
    'Front Squat|控制蹲底和起身',
    'Push Press|练习腿部驱动与推举衔接',
    'Paused Thruster|分段检查前架与推举',
  ],
  [
    'Back Squat|Front Squat|Air Squat|Goblet Squat|Dumbbell Squat',
    'Tempo Squat|放慢下降，观察左右膝盖',
    'Pause Squat|控制底部平衡',
    'Box Squat|练习一致的下蹲高度',
  ],
  [
    'Deadlift|Sumo Deadlift|Romanian Deadlift|Clean Pull|Snatch Pull|Kettlebell Swing|Sumo Deadlift High Pull|Dumbbell Deadlift',
    'Hip Hinge|学习髋部折叠',
    'Paused Deadlift|过膝前短暂停顿',
    'Tempo Deadlift|控制下降过程',
  ],
  [
    'Overhead Squat|Snatch Balance|Drop Snatch',
    'PVC Overhead Squat|检查双手高度',
    'Pause Overhead Squat|保持底部支撑',
    'Tall Snatch|练习主动撑杠',
  ],
]
let names = {},
  historyList = JSON.parse(localStorage.liftLog || '[]')
groups.forEach(([s], i) =>
  s.split('|').forEach((n) => {
    names[n] = i
    type.add(new Option(n, n))
  }),
)
type.value = 'Hang Snatch'
const sample = T.map((t, i) => ({
  t,
  p: points[i],
  a: [
    [
      '悬垂准备',
      '双臂基本伸直，杠在膝盖附近。',
      '正面看不清杠与小腿之间的距离。',
      '保持长臂启动，下次用侧面机位核对。',
    ],
    ['爆发伸展', '髋和膝都在伸展。', '正面难以判断有没有前跳。', '侧拍时保留脚尖和杠铃两端。'],
    ['翻肘下潜', '双膝已经开始弯曲。', '双肘仍在翻转，这是过渡阶段。', '伸展后主动钻到杠下。'],
    [
      '接杠高度',
      '双臂已接近伸直。',
      '接杠时髋高于膝，力量抓允许高接。',
      '若练全蹲抓，接稳后连贯下蹲。',
    ],
    [
      '接杠后下蹲',
      '髋部继续下降，双手保持支撑。',
      '高接后下蹲不一定代表下潜慢。',
      '比较接杠前后两帧，看下蹲有无停顿。',
    ],
    [
      '左右平衡',
      '下蹲时仍能撑住杠。',
      '画面右侧握点略高，观察是否反复出现。',
      '先核对两手握距，再同时向上撑杠。',
    ],
    [
      '底部稳定',
      '握点高度差比上一帧小。',
      '一次倾斜不足以判断单侧力量。',
      '用轻杠练习蹲底停顿，再平稳站起。',
    ],
    ['起立完成', '双腿伸直，杠在头顶。', '保持支撑直到站稳。', '回看第 4、5 帧，比较接杠和蹲底。'],
  ][i],
}))
const verdicts = [
  '可以保持',
  '伸展正常',
  '转换正常',
  '看训练目标',
  '下降正常',
  '建议复核',
  '可以保持',
  '站起正常',
]
sample.forEach((f, i) => {
  f.a = [f.a[0], verdicts[i], [f.a[1], f.a[2]].join(''), f.a[3]]
})
sample[3].a = [
  '接杠高度',
  '高接本身不算错',
  '力量抓允许高接。全蹲抓还要看接杠后是否连续下蹲。',
  '若练全蹲抓，接稳后继续下蹲。',
]
const labels = ['这一点做对了吗？', '判断依据', '下一步']
let timeline = sample
function nearest() {
  return timeline.reduce((a, b) => (Math.abs(a.t - time) <= Math.abs(b.t - time) ? a : b))
}
function tone(s) {
  return /无法|难以|待确认|看目标/.test(s)
    ? '#c2cbd5'
    : /复核|可能|留意|训练目标|需确认/.test(s)
      ? '#ffbc63'
      : green
}
let frames = sample,
  kind = 'Hang Snatch',
  weight = 35,
  demo = true,
  idx = 3,
  time = T[3],
  show = true,
  playing = false,
  model,
  mode = '正面',
  busy = false
const start = () => (demo ? T[0] : 0),
  end = () => (demo ? T[7] : vid.duration)
function text(c, s, x, y, n, color = '#fff') {
  c.font = 'bold ' + n + 'px Arial,sans-serif'
  c.fillStyle = color
  c.fillText(tr(s), x, y, c.canvas.width - x - 12)
}
function line(c, a, b, w, col) {
  c.beginPath()
  c.moveTo(...a)
  c.lineTo(...b)
  c.strokeStyle = col
  c.lineWidth = w
  c.stroke()
}
function dot(c, a, r, col) {
  c.beginPath()
  c.arc(...a, r, 0, 7)
  c.fillStyle = col
  c.fill()
}
function draw() {
  const c = ctx
  c.fillStyle = '#0c1014'
  c.fillRect(0, 0, 1000, 612)
  let l = timeline.filter((f) => f.t <= time).pop() || frames[0],
    r = timeline.find((f) => f.t >= time) || l
  let q
  if (demo) {
    let g = c.createRadialGradient(500, 290, 5, 500, 290, 530)
    g.addColorStop(0, '#283940')
    g.addColorStop(1, '#0e1419')
    c.fillStyle = g
    c.fillRect(0, 0, 1000, 612)
    for (let x = 0; x < 1000; x += 50) line(c, [x, 0], [x, 612], 1, '#ffffff0d')
    for (let y = 0; y < 612; y += 50) line(c, [0, y], [1000, y], 1, '#ffffff0d')
    c.setLineDash([6, 8])
    line(c, [500, 0], [500, 612], 1, '#ffffff55')
    c.setLineDash([])
    let p = l.p.map((a, i) => a + ((r.p[i] - a) * (time - l.t)) / (r.t - l.t || 1))
    q = Array.from({ length: 12 }, (_, i) => [
      500 + (p[2 * i] - 120) * 1.75,
      p[i * 2 + 1] * 1.65 - 4,
    ])
    let mid = (i, j) => q[i].map((x, k) => (x + q[j][k]) / 2),
      s = mid(2, 3),
      h = mid(6, 7)
    c.lineCap = 'round'
    line(c, s, h, 91, '#506372')
    line(c, q[2], q[3], 52, '#647988')
    line(c, q[6], q[7], 50, '#34444f')
    dot(c, [s[0], s[1] - 47], 32, '#91a4af')
    for (let [a, b] of [
      [0, 1],
      [1, 2],
      [3, 4],
      [4, 5],
      [6, 8],
      [7, 9],
      [8, 10],
      [9, 11],
    ])
      line(c, q[a], q[b], a >= 6 ? 39 : 28, '#718797')
    for (let k of [10, 11])
      line(c, q[k], [q[k][0] + (k == 10 ? -27 : 27), q[k][1] + 8], 19, '#9bafbb')
    c.save()
    c.translate(...mid(0, 5))
    c.rotate(Math.atan2(q[5][1] - q[0][1], q[5][0] - q[0][0]))
    line(c, [-335, 0], [335, 0], 10, '#cdd7de')
    for (let d of [-1, 1]) {
      c.fillStyle = green
      c.fillRect(267 * d - 17, -68, 34, 136)
      c.fillStyle = '#71835a'
      c.fillRect(292 * d - 6, -56, 12, 112)
    }
    c.restore()
  } else {
    let scale = Math.min(1000 / vid.videoWidth, 612 / vid.videoHeight),
      w = vid.videoWidth * scale,
      h = vid.videoHeight * scale
    c.drawImage(vid, (1000 - w) / 2, (612 - h) / 2, w, h)
    let f = time - l.t < r.t - time ? l : r
    if (Math.abs(time - f.t) < 0.18)
      q = f.q?.map(([x, y]) => [500 + (x - 0.5) * w, 306 + (y - 0.5) * h])
  }
  if (q && show) {
    for (let [i, j] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 6],
      [3, 7],
      [6, 7],
      [6, 8],
      [8, 10],
      [7, 9],
      [9, 11],
    ])
      line(c, q[i], q[j], 4, green)
    q.forEach((a) => {
      dot(c, a, 9, '#122421')
      dot(c, a, 6, green)
    })
  }
  text(c, demo ? '●  2D  SIMULATION' : '●  LOCAL VIDEO', 28, 43, 21, green)
  text(c, time.toFixed(2) + ' s', 851, 43, 23)
  text(c, demo ? '手工关键帧插值' : mode + ' · 估算姿态', 28, 583, 20, '#b3c2ca')
  seek.value = (1000 * (time - start())) / (end() - start())
  clock.textContent = time.toFixed(2) + ' / ' + end().toFixed(2) + 's'
}
function rec(n, flag = false) {
  let a = groups[names[n]].slice(1)
  if (flag) a.unshift('PVC Press|用轻杆练习双手同步上撑')
  return a
    .slice(0, 3)
    .map(
      (s, i) =>
        '<article><i>0' +
        (i + 1) +
        '</i><strong>' +
        s.split('|')[0] +
        '</strong>' +
        s.split('|')[1] +
        '</article>',
    )
    .join('')
}
function panel() {
  const near = nearest(),
    gap = Math.abs(near.t - time)
  idx = frames.indexOf(near)
  const f =
    gap > (demo ? 0.62 : 0.18)
      ? {
          t: time,
          a: [
            '未采样',
            '暂时无法判断',
            '当前画面离有效姿态采样点太远。',
            '点击上方编号查看已识别的关键帧。',
          ],
        }
      : near
  lift.textContent = kind + ' · ' + weight + ' kg'
  tag.textContent = demo ? '35 kg 示例' : '本机视频'
  count.textContent = frames.length + ' 个标记'
  tabs.innerHTML = frames
    .map(
      (f, i) =>
        '<button class="' +
        (i === idx ? 'active' : '') +
        '" onclick="go(' +
        i +
        ')">0' +
        (i + 1) +
        '</button>',
    )
    .join('')
  stamp.textContent =
    '对应采样 ' + f.t.toFixed(2) + ' s' + (gap > 0.01 && f === near ? ' · 最近帧' : '')
  phase.textContent = f.a[0]
  notes.innerHTML = f.a
    .slice(1)
    .map(
      (s, i) =>
        '<div class="note"><b>' +
        (f.special ? reviewLabels : labels)[i] +
        '</b><div>' +
        escapeText(s) +
        '</div></div>',
    )
    .join('')
  notes.firstChild.style.color = tone(f.a[1])
  notes.firstChild.style.fontWeight = 'bold'
  notes.firstChild.querySelector('b').style.color = 'inherit'
  drills.innerHTML =
    review?.rise != null
      ? '<article style="grid-column:1/-1"><strong>Pause Overhead Squat · 停顿过顶深蹲</strong>用 PVC 杆模拟蹲底起身，侧拍观察肩和杆能否同步上升。优先比较起身前半段。</article>'
      : review
        ? '<article style="grid-column:1/-1">' +
          (review.exercise
            ? review.exercise + ' · 仅在确认左右支撑不均后，用轻杆复核。'
            : '先确认失误发生在哪个阶段，再决定是否需要专项练习。') +
          '</article>'
        : rec(
            kind,
            frames.some((f) => f.flag),
          )
  foot.textContent = demo
    ? '示例来自 35 kg 悬垂抓举的 8 个手工标注姿势。动画为二维插值，时间对应原片。'
    : '按单次动作抽帧估算，姿态点仅在采样附近显示。推荐依据动作类别和腕高差提示。记录仅保存在当前浏览器。'
}
function pause() {
  playing = false
  vid.pause()
  play.textContent = '▶'
}
function jump(t) {
  pause()
  time = Math.max(start(), Math.min(end(), t))
  if (!demo) vid.currentTime = time
  panel()
  draw()
}
function go(i) {
  idx = i
  panel()
  jump(frames[i].t)
}
vid.onseeked = () => {
  if (!demo && !busy) draw()
}
seek.oninput = () => jump(start() + ((end() - start()) * seek.value) / 1000)
prev.onclick = () => jump(time - 1 / 30)
next.onclick = () => jump(time + 1 / 30)
bones.onclick = () => {
  show = !show
  bones.textContent = (show ? '✓ ' : '') + '骨架'
  draw()
}
rate.onchange = () => (vid.playbackRate = parseFloat(rate.value))
play.onclick = () => {
  if (playing) return pause()
  if (time >= end() - 0.02) jump(start())
  playing = true
  play.textContent = 'Ⅱ'
  let last = performance.now()
  if (!demo) {
    rate.onchange()
    vid.play()
  }
  function tick(now) {
    if (!playing) return
    time = demo
      ? Math.min(end(), time + ((now - last) * parseFloat(rate.value)) / 1000)
      : vid.currentTime
    last = now
    draw()
    panel()
    if (time >= end() || (!demo && vid.ended)) pause()
    else requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
panel()
draw()
function waitEvent(v, e, fn) {
  return new Promise((ok, no) => {
    let id = setTimeout(() => no(Error('视频解码超时')), 12000)
    v['on' + e] = () => {
      clearTimeout(id)
      ok()
    }
    v.onerror = () => {
      clearTimeout(id)
      no(Error('浏览器无法读取，请换用 H.264 MP4'))
    }
    fn()
  })
}
function analyze(rows, n, angle) {
  const g = names[n],
    one = /Dumbbell|Kettlebell/.test(n)
  const low = rows.reduce((a, b) => (a.hip > b.hip ? a : b)),
    high = rows.reduce((a, b) => (a.wrist < b.wrist ? a : b))
  const picks = [rows[0], low, high, rows.at(-1), rows.reduce((a, b) => (a.diff > b.diff ? a : b))]
  for (let k = 1; k < 7 && new Set(picks).size < 7; k++)
    picks.push(rows[Math.floor((rows.length * k) / 7)])
  timeline = rows.map((f, i) => {
    let up = f.wrist < f.shoulder - 0.05,
      flag = !one && angle === '正面' && f.diff > 0.115 && up && [0, 2, 3, 6].includes(g)
    const before = rows[Math.max(0, i - 1)],
      after = rows[Math.min(rows.length - 1, i + 1)]
    const continuous = after.t - before.t < 0.65
    const rising = continuous && before.wrist - after.wrist > 0.022
    const descending = continuous && after.hip - before.hip > 0.018
    const deep = f.hip > f.knee + 0.015,
      tall = f.hip < f.knee - 0.04
    const power = n.includes('Power'),
      squat =
        g === 4 ||
        [
          'Overhead Squat',
          'Squat Clean',
          'Squat Snatch',
          'Thruster',
          'Dumbbell Thruster',
          'Cluster',
        ].includes(n)
    const result = (...a) => ({ ...f, flag: false, a })
    if (!f.legs || !f.visible)
      return result(
        '姿态识别',
        '暂时无法判断',
        '髋、膝或手腕的识别不够稳定。',
        '换到关节无遮挡的一帧，或从斜前方重拍。',
      )
    if (flag)
      return {
        ...result(
          '左右支撑',
          '建议复核双手高度',
          '正面看双腕高低差明显，但这不能直接证明杠铃倾斜。',
          '先摆正镜头并核对握距，再看连续几帧是否仍有高低差。',
        ),
        flag: true,
      }
    if (f === low && squat) {
      if (angle !== '侧面')
        return result(
          '下蹲最低点',
          '深度待确认',
          '这个角度看不清髋折痕与膝顶，不能仅凭骨架判深度。',
          '侧拍最低点，让髋折痕和膝盖上缘同时入镜。',
        )
      if (tall)
        return result(
          '下蹲最低点',
          '可能蹲得偏浅',
          '最低采样点的髋仍明显高于膝，实际最低点可能落在两帧之间。',
          '逐帧查看最低点，确认髋折痕能否低于膝顶。',
        )
      if (deep)
        return result(
          '下蹲最低点',
          '深度看起来合适',
          '侧面估算髋已低于膝，符合全蹲方向。',
          '保持这一深度，起身时留意双脚是否稳定。',
        )
    }
    if (power && [0, 1].includes(g) && up && deep)
      return result(
        '接杠深度',
        '建议复核接杠高度',
        '力量抓或力量翻看首次接稳的位置，后续下蹲不代表接得过低。',
        '倒回首次接稳的画面，看当时大腿是否还在水平以上。',
      )
    if ([0, 1, 3, 5].includes(g) && rising && !up && tall)
      return result(
        '向上提拉',
        '正常，不用刻意压低髋',
        '手腕正在上移，髋高于膝符合提拉阶段的姿势。此时不评蹲深。',
        '保持自然伸展，别为了让髋低于膝而提前下蹲。',
      )
    if (g === 5 && tall)
      return result(
        '髋部位置',
        '髋高于膝并非错误',
        '髋伸类动作没有全蹲深度要求，单看髋高无法评估动作质量。',
        '侧拍髋部后移和伸展，比较每次动作路径。',
      )
    if (descending && squat && tall)
      return result(
        '下蹲途中',
        '正常，还没到最低点',
        '髋仍在下降，途中高于膝不代表蹲浅。',
        '继续回放到最低点，再核对蹲深。',
      )
    if (up && [0, 2, 3, 6].includes(g) && angle === '正面' && !one && f.diff < 0.045)
      return result(
        '双手高度',
        '双手高度基本一致',
        '双腕已高于肩，左右高度接近。这里只评价对称性。',
        '保持双手同步，再看站稳前是否出现一侧下沉。',
      )
    if (up && g === 0 && tall && !one && !n.includes('Muscle'))
      return result(
        '头顶支撑',
        '高接本身不算错',
        '力量抓允许高接。全蹲抓还需要看后续下降是否连贯。',
        '回看双臂伸直后，髋部是否顺势下降。',
      )
    if (tall && f !== low)
      return result(
        '髋部位置',
        '无需仅因髋高而纠正',
        '髋高于膝在准备或起身时很常见，单帧不能证明蹲浅。',
        squat ? '选下蹲最低点核对深度。' : '对比前后两帧，先确认处于提拉、接杠还是起身。',
      )
    return result(
      '动作衔接',
      '暂时无法判断',
      '这一帧不足以确认动作阶段，不能凭髋膝高低判错。',
      [
        '回看翻肘和接杠的衔接。',
        '回看接杠时双肘是否同步向前。',
        '比较双臂伸直和站稳的时间。',
        '分别查看蹲起和上举。',
        '侧拍最低点再评估深度。',
        '侧拍髋部伸展。',
        '回看下蹲时双手是否保持同步。',
      ][g],
    )
  })
  const chosen = timeline.filter((f, i) => picks.includes(rows[i]))
  const pull = timeline.find((f) => f.a[0] === '向上提拉')
  if (pull && !chosen.includes(pull) && chosen.length < 8) chosen.push(pull)
  return chosen.sort((a, b) => a.t - b.t)
}
run.onclick = async () => {
  if (!file.files[0]) return (msg.textContent = '请先选择视频')
  if (!kg.value || +kg.value < 0) return (msg.textContent = '请填写重量')
  pause()
  run.disabled = true
  let v = document.createElement('video')
  v.muted = true
  v.playsInline = true
  v.preload = 'auto'
  try {
    msg.textContent = '正在读取视频…'
    await waitEvent(v, 'loadeddata', () => (v.src = URL.createObjectURL(file.files[0])))
    if (v.duration > 60 || v.duration < 0.5) throw Error('请选择 0.5–60 秒的单次动作')
    msg.textContent = '正在加载本地姿态模型…'
    if (!document.createElement('canvas').getContext('webgl2'))
      throw Error('当前浏览器无法运行 WebGL 2，请启用硬件加速或换用新版浏览器。')
    if (!model) {
      const m = await import('./vision_bundle.mjs')
      model = await m.PoseLandmarker.createFromOptions(
        {
          wasmLoaderPath: new URL('vision_wasm_internal.js', location.href).href,
          wasmBinaryPath: new URL('vision_wasm_internal.wasm', location.href).href,
        },
        { baseOptions: { modelAssetPath: 'pose.task' }, runningMode: 'IMAGE' },
      )
    }
    const rows = [],
      N = Math.min(210, Math.ceil(v.duration * 8))
    for (let i = 0; i < N; i++) {
      msg.textContent = '正在识别姿态　' + (i + 1) + ' / ' + N
      await waitEvent(v, 'seeked', () => (v.currentTime = ((i + 0.5) * v.duration) / N))
      let a = model.detect(v).landmarks[0]
      if (!a) continue
      let ids = [15, 13, 11, 12, 14, 16, 23, 24, 25, 26, 27, 28]
      if (ids.filter((k) => a[k].visibility > 0.45).length < 8) continue
      let q = ids.map((k) => [a[k].x, a[k].y]),
        avg = (i, j) => (q[i][1] + q[j][1]) / 2
      rows.push({
        q,
        feet: [27, 28].every((k) => a[k].visibility > 0.6),
        upper: [11, 12].every((k) => a[k].visibility > 0.6),
        legs: [23, 24, 25, 26].every((k) => a[k].visibility > 0.5),
        visible: Math.min(a[15].visibility, a[16].visibility) > 0.65,
        t: v.currentTime,
        hip: avg(6, 7),
        knee: avg(8, 9),
        shoulder: avg(2, 3),
        wrist: avg(0, 5),
        diff: Math.min(a[15].visibility, a[16].visibility) > 0.65 ? Math.abs(q[0][1] - q[5][1]) : 0,
      })
    }
    if (rows.length < 4) throw Error('未识别到足够姿态，请确保全身入镜')
    let src = v.src
    URL.revokeObjectURL(vid.src)
    await waitEvent(vid, 'loadeddata', () => (vid.src = src))
    demo = false
    kind = type.value
    weight = +kg.value
    mode = angle.value
    frames = analyze(rows, kind, mode)
    time = frames[0].t
    configure()
    historyList.unshift({
      kind,
      weight,
      mode,
      attempt,
      review,
      date: new Date().toLocaleDateString(),
      frames,
    })
    historyList = historyList.slice(0, 50)
    try {
      localStorage.liftLog = JSON.stringify(historyList)
    } catch {}
    dlg.close()
    msg.textContent = ''
    navTo(0)
    if (!review) go(0)
  } catch (e) {
    msg.textContent = e.message
    console.error(e)
  } finally {
    run.disabled = false
  }
}
function navTo(i) {
  pause()
  document.querySelectorAll('nav button').forEach((b, j) => b.classList.toggle('on', i === j))
  $('title').textContent = ['动作分析', '训练记录', '动作库'][i]
  work.hidden = !!i
  other.hidden = !i
  if (i === 1)
    other.innerHTML =
      '<p>本机最近 50 次分析 · 仅保存点评，不保存原视频</p><button onclick="historyList=[];localStorage.removeItem(\'liftLog\');navTo(1)">清空记录</button>' +
      historyList
        .map(
          (r) =>
            '<article><details><summary>' +
            escapeText(r.date) +
            '　' +
            escapeText(r.kind) +
            '　' +
            Number(r.weight) +
            ' kg　' +
            escapeText(r.mode) +
            ' · ' +
            (results[r.attempt] || '未标记') +
            '</summary>' +
            r.frames
              .map((f) => '<p>' + f.t.toFixed(2) + 's　' + f.a.map(escapeText).join(' · ') + '</p>')
              .join('') +
            '</details></article>',
        )
        .join('')
  if (i === 2)
    other.innerHTML =
      '<p class="sub">点击动作观看示范。播放时会连接 YouTube，训练视频仍留在本机。</p>' +
      groups
        .map(
          ([s], j) =>
            '<article><strong>' +
            ['抓举', '翻站', '上挺与推举', '组合动作', '深蹲', '髋伸与硬拉', '头顶支撑'][j] +
            '</strong>' +
            s
              .split('|')
              .map(
                (n) =>
                  '<button data-move="' +
                  n +
                  '" style="margin:5px" onclick="showDemo(this.dataset.move)">▶ ' +
                  n +
                  '</button>',
              )
              .join('') +
            '</article>',
        )
        .join('')
}
document.querySelectorAll('nav button').forEach((b, i) => (b.onclick = () => navTo(i)))
save.onclick = async () => {
  if (!window.MediaRecorder || !out.captureStream) return alert(tr('请换用支持视频录制的浏览器'))
  pause()
  busy = true
  let old = time,
    oldIdx = idx
  document.body.style.pointerEvents = 'none'
  try {
    let stream = out.captureStream(20),
      mime = ['video/mp4;codecs=avc1.42E01E', 'video/webm;codecs=vp8', 'video/mp4'].find((m) =>
        MediaRecorder.isTypeSupported(m),
      ),
      recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : {}),
      parts = [],
      c = out.getContext('2d')
    recorder.ondataavailable = (e) => parts.push(e.data)
    recorder.onstop = () => {
      let a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob(parts, { type: recorder.mimeType }))
      a.download = 'LiftLab.' + (recorder.mimeType.includes('mp4') ? 'mp4' : 'webm')
      a.textContent = '下载点评视频'
      a.style.color = green
      save.after(a)
      a.click()
      stream.getTracks().forEach((x) => x.stop())
    }
    const c0 = out.getContext('2d')
    save.textContent = '生成慢放中，请保持页面打开'
    if (!demo) {
      vid.currentTime = 0
      vid.playbackRate = 0.5
      await vid.play()
    }
    recorder.start()
    let base = performance.now()
    while (true) {
      time = demo ? Math.min(end(), start() + (performance.now() - base) / 2000) : vid.currentTime
      draw()
      c0.fillStyle = '#10151a'
      c0.fillRect(0, 0, 720, 1080)
      text(c0, kind + '   ' + weight + ' kg', 24, 53, 30, green)
      c0.drawImage(cv, 0, 80, 720, 441)
      text(c0, '0.5×   动作回放', 24, 634, 42, green)
      text(c0, review ? review.issue : '接下来逐帧查看动作点评', 24, 712, 34)
      if (
        time >= end() ||
        (!demo && vid.ended) ||
        performance.now() - base > 3000 * (end() - start()) + 5000
      )
        break
      await new Promise((ok) => setTimeout(ok, 50))
    }
    vid.pause()
    for (let [j, f] of frames.entries()) {
      save.textContent = '正在生成　' + (j + 1) + ' / ' + frames.length
      time = f.t
      if (!demo && Math.abs(vid.currentTime - time) > 0.001)
        await waitEvent(vid, 'seeked', () => (vid.currentTime = time))
      draw()
      c.fillStyle = '#10151a'
      c.fillRect(0, 0, 720, 1080)
      text(c, kind + '   ' + weight + ' kg', 24, 53, 30, green)
      c.drawImage(cv, 0, 80, 720, 441)
      text(c, f.a[0] + '    ' + time.toFixed(2) + ' s', 24, 579, 36)
      f.a.slice(1).forEach((s, k) => {
        text(
          c,
          (f.special ? reviewLabels : labels)[k],
          24,
          650 + k * 140,
          30,
          [tone(f.a[1]), '#ffb95a', '#82ccff'][k],
        )
        wrapNote(c, tr(s), 693 + k * 140)
      })
      await new Promise((ok) => setTimeout(ok, 3900))
    }
    recorder.stop()
  } catch (e) {
    alert(tr('导出失败，请尝试 Chrome 浏览器'))
  } finally {
    busy = false
    document.body.style.pointerEvents = ''
    save.textContent = '↓　导出点评视频'
    idx = oldIdx
    jump(old)
    vid.onseeked = () => {
      if (!busy) draw()
    }
  }
}

for (let sel of [trial, resultPick]) results.forEach((v, i) => sel.add(new Option(v, i)))
resultPick.onchange = () => setReview(review?.marked && +resultPick.value >= 2 ? review.t : null)
markMiss.onclick = () => {
  if (+resultPick.value < 2) resultPick.value = 2
  setReview(time)
}
dlg.addEventListener('close', () => (trial.value = 0))

function escapeText(s) {
  return String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
function wrapNote(c, s, y) {
  const en = language.value === 'en'
  const tokens = en ? s.split(/(?<= )/) : Array.from(s)
  const size = en ? 23 : 29
  c.font = 'bold ' + size + 'px Arial,sans-serif'
  let line = '',
    row = 0
  for (const token of tokens) {
    if (row < 2 && line && c.measureText(line + token).width > 668) {
      text(c, line, 24, y + row * 34, size)
      row++
      line = ''
    }
    line += token
  }
  text(c, line, 24, y + row * 34, size)
}
historyList.forEach((r) => registerReview(r.review))
setupLanguage()
