'use strict';
// Shared, dependency-free academic calculations (browser and Node).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CampusMath = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  function weightedGpa(points, credits) {
    if (!Array.isArray(points) || !Array.isArray(credits) || !points.length ||
        points.length !== credits.length || !points.every(x => Number.isFinite(x) && x >= 0 && x <= 10) ||
        !credits.every(x => Number.isFinite(x) && x > 0)) return null;
    const sum = credits.reduce((a,b) => a+b, 0);
    const result = points.reduce((a,b,i) => a+b*credits[i], 0) / sum;
    return Number.isFinite(result) ? result : null;
  }
  function attendance(attended, total, target) {
    if (![attended,total,target].every(Number.isSafeInteger) ||
        attended < 0 || total < 1 || attended > total || target < 1 || target > 99 ||
        total > 1000000) return null;
    // Integer arithmetic avoids rounding a class count up at exact thresholds.
    const deficit = target * total - 100 * attended;
    return { percent: 100 * attended / total,
      required: Math.max(0,Math.ceil(deficit / (100-target))),
      safeAbsences: Math.max(0,Math.floor(-deficit / target)),
      meetsTarget: deficit <= 0 };
  }
  function overlaps(a,b) {
    return a.day === b.day && a.time < b.end && b.time < a.end;
  }
  function localDate(date = new Date()) {
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  return {weightedGpa,attendance,overlaps,localDate};
});
