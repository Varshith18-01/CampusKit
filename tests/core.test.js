'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {weightedGpa,attendance,overlaps,localDate} = require('../core.js');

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
