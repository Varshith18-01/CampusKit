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
  function validCounts(attended, total, target) {
    return [attended, total, target].every(Number.isSafeInteger) &&
      0 <= attended && attended <= total && total <= 1000000 &&
      1 <= target && target <= 99;
  }
  function attendance(attended, total, target) {
    if (!validCounts(attended, total, target) || total === 0) return null;
    // Integer arithmetic avoids rounding a class count up at exact thresholds.
    const deficit = target * total - 100 * attended;
    return { percent: 100 * attended / total,
      required: Math.max(0,Math.ceil(deficit / (100-target))),
      safeAbsences: Math.max(0,Math.floor(-deficit / target)),
      meetsTarget: deficit <= 0 };
  }
  // A fixed end date is a different question from reaching the target
  // immediately. Every scheduled class goes in the final denominator.
  function termAttendance(attended, total, target, remaining) {
    if (!validCounts(attended, total, target) ||
        !Number.isSafeInteger(remaining) || remaining < 0) return null;
    const finalTotal = total + remaining;
    if (finalTotal < 1 || finalTotal > 1000000) return null;
    const needed = Math.max(0, Math.ceil(target * finalTotal / 100) - attended);
    return {
      needed,
      reachable: needed <= remaining,
      bestPercent: 100 * (attended + remaining) / finalTotal
    };
  }
  function validSubject(s) {
    if (!s || typeof s.title !== 'string' || !s.title.trim() || s.title.length > 100 ||
        !validCounts(s.att, s.total, s.target)) return false;
    // Older records and open-ended plans have no remaining count.
    return s.remaining === undefined ||
      (Number.isSafeInteger(s.remaining) && s.remaining >= 0 && s.total + s.remaining <= 1000000);
  }
  function logClass(subject, present) {
    if (!validSubject(subject) || typeof present !== 'boolean' || subject.total >= 1000000) return null;
    const next = { ...subject, att: subject.att + Number(present), total: subject.total + 1 };
    if (next.remaining > 0) next.remaining--;
    return next;
  }
  function overlaps(a,b) {
    return a.day === b.day && a.time < b.end && b.time < a.end;
  }
  function localDate(date = new Date()) {
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  return {weightedGpa,attendance,termAttendance,validSubject,logClass,overlaps,localDate};
});
