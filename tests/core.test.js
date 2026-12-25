'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {weightedGpa,attendance,termAttendance,validSubject,logClass,overlaps,localDate} = require('../core.js');

test('GPA uses credits as weights',()=>assert.equal(weightedGpa([9,8,10],[3,4,2]),79/9));
test('GPA accepts valid zero and ten values',()=>assert.equal(weightedGpa([0,10],[1,1]),5));
test('GPA rejects empty or mismatched arrays',()=>{assert.equal(weightedGpa([],[]),null);assert.equal(weightedGpa([9,8],[3]),null)});
test('GPA rejects invalid or zero-credit input',()=>{for(const g of [-1,11,NaN,Infinity])assert.equal(weightedGpa([g],[1]),null);assert.equal(weightedGpa([8],[0]),null)});
test('Attendance exact threshold',()=>assert.deepEqual(attendance(75,100,75),{percent:75,required:0,safeAbsences:0,meetsTarget:true}));
test('Attendance recovery',()=>assert.deepEqual(attendance(60,100,75),{percent:60,required:60,safeAbsences:0,meetsTarget:false}));
test('Attendance safe absences',()=>assert.deepEqual(attendance(80,100,75),{percent:80,required:0,safeAbsences:6,meetsTarget:true}));
test('Attendance rejects inconsistent totals and invalid targets',()=>{for(const pair of [[1,0,75],[5,4,75],[1.5,4,75],[1,4,100],[-1,4,75]])assert.equal(attendance(...pair),null)});
test('Timetable allows adjacent classes',()=>assert.equal(overlaps({day:'Monday',time:'09:00',end:'10:00'},{day:'Monday',time:'10:00',end:'11:00'}),false));
test('Timetable rejects overlapping classes on same day',()=>assert.equal(overlaps({day:'Monday',time:'09:00',end:'10:00'},{day:'Monday',time:'09:30',end:'11:00'}),true));
test('Separate weekdays never overlap',()=>assert.equal(overlaps({day:'Monday',time:'09:00',end:'10:00'},{day:'Tuesday',time:'09:30',end:'11:00'}),false));
test('Date uses local day and pads month and day',()=>assert.equal(localDate(new Date(2026,0,2,23,30)),'2026-01-02'));

test('Six of the final seven classes are needed even though three in a row reach 75% today', () => {
  assert.equal(attendance(18, 25, 75).required, 3);
  assert.deepEqual(termAttendance(18, 25, 75, 7),
    {needed: 6, reachable: true, bestPercent: 78.125});
});

test('A short term can make the target impossible', () => {
  assert.deepEqual(termAttendance(12, 20, 75, 5),
    {needed: 7, reachable: false, bestPercent: 68});
  // The nearest hundredth is misleading at this boundary.
  assert.equal(termAttendance(749999, 999999, 75, 0).reachable, false);
});

test('A fixed plan supports the first class, a secured target and the final result', () => {
  assert.equal(termAttendance(0, 0, 75, 0), null);
  assert.equal(termAttendance(0, 0, 75, 7).needed, 6);
  assert.equal(termAttendance(9, 9, 75, 3).needed, 0);
  assert.deepEqual(termAttendance(3, 4, 75, 0), {needed: 0, reachable: true, bestPercent: 75});
  assert.equal(termAttendance(2, 4, 75, 0).reachable, false);
  assert.equal(termAttendance(0, 0, 99, 1000000).needed, 990000);
});

test('Term forecast agrees with enumerating every possible outcome for small courses', () => {
  for (let total = 0; total <= 12; total++) {
    for (let attended = 0; attended <= total; attended++) {
      for (let left = 0; left <= 10; left++) {
        if (!total && !left) continue;
        for (const target of [1, 50, 66, 67, 75, 80, 90, 99]) {
          const plan = termAttendance(attended, total, target, left);
          let first = 0;
          while (first <= left && (attended + first) * 100 < target * (total + left)) first++;
          assert.equal(plan.reachable, first <= left);
          if (plan.reachable) assert.equal(plan.needed, first);
        }
      }
    }
  }
});

test('Reject invalid counts, out-of-range targets and invalid remaining classes', () => {
  for (const args of [[1, 0, 75, 1], [-1, 3, 75, 1], [1, 3, 0, 1], [1, 3, 100, 1],
    [1, 3, 79.5, 1], [1, 3, 75, -1], [1, 3, 75, 0.5], [1, 3, 75, '7'],
    [1, 3, 75, null], [1, 3, 75, Infinity], [0, 999999, 75, 2]]) {
    assert.equal(termAttendance(...args), null);
  }
});

test('Old backups keep open-ended tracking and malformed plans are refused', () => {
  const old = {title: 'DBMS', att: 0, total: 0, target: 75};
  assert.equal(validSubject(old), true);
  assert.deepEqual(logClass(old, true), {...old, att: 1, total: 1});
  assert.equal(validSubject({...old, remaining: 0}), true);
  for (const remaining of [-1, 1.5, '0', null, 1000001]) {
    assert.equal(validSubject({...old, remaining}), false);
  }
  assert.equal(validSubject({...old, title: '  '}), false);
  assert.equal(logClass({...old, total: 1000000}, false), null);
});

test('A mark consumes one scheduled class without mutating the previous record', () => {
  const start = Object.freeze({title: 'Java', att: 2, total: 3, target: 75, remaining: 2});
  const present = logClass(start, true);
  const absent = logClass(present, false);
  assert.deepEqual(present, {...start, att: 3, total: 4, remaining: 1});
  assert.deepEqual(absent, {...start, att: 3, total: 5, remaining: 0});
  assert.deepEqual(logClass(absent, true), {...start, att: 4, total: 6, remaining: 0});
});
