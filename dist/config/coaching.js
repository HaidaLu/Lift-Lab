// Local coaching templates. Keep {hit} and {drop} in both evidence strings.
// Times are seconds. Do not infer the bar path or strength from wrist landmarks.
const coaching = {
  recovery: {
    zh: {
      issue: '疑似起身时失去头顶支撑',
      why: '{hit} 秒附近肩髋还在上升，手腕却没跟上。{drop} 秒已接近肩高。',
      cue: '先查起身时杠是否偏离支撑位置。侧拍对比杠心与脚中部，不能据此认定腿力不足。',
    },
    en: {
      issue: 'Possible loss of overhead support on ascent',
      why: 'At {hit} s the hips and shoulders rise faster than the wrists. By {drop} s the wrists are near shoulder height.',
      cue: 'Check the bar against the midfoot from the side. This view cannot establish leg weakness.',
    },
  },
}
function recoveryText(lang, hit, drop) {
  const { issue, why, cue } = coaching.recovery[lang]
  return {
    issue,
    why: why.replaceAll('{hit}', hit.toFixed(2)).replaceAll('{drop}', drop.toFixed(2)),
    cue,
  }
}
if (typeof module !== 'undefined') module.exports = { recoveryText, coaching }
