// Normalized frame height unless suffixed with Seconds or Ratio.
const recoveryRules = Object.freeze({
  windowSeconds: 2.8,
  maxGapSeconds: 0.34,
  heldHeight: 0.065,
  minHipRise: 0.065,
  minShoulderRise: 0.06,
  separationRatio: 0.76,
  stableSeconds: 0.24,
})
if (typeof module !== 'undefined') module.exports = { recoveryRules }
