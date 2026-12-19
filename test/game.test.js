const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const source = fs.readFileSync(new URL('../server.js', `file://${__filename}`), 'utf8');
const match = source.match(/const QUESTIONS=(\[[\s\S]*?\n\]);/);
assert.ok(match, 'question bank must be present');
const QUESTIONS = vm.runInNewContext(match[1]);
function shuffleArray(items) { const a=[...items]; for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];} return a; }
function makeRoundQuestion(source) { const options=shuffleArray(source.o.map((text,index)=>({text,index}))); return {...source,o:options.map(x=>x.text),a:options.findIndex(x=>x.index===source.a)}; }
test('all questions have four distinct options and a valid answer',()=>{
  assert.equal(QUESTIONS.length,15);
  for(const q of QUESTIONS){assert.equal(q.o.length,4);assert.equal(new Set(q.o).size,4);assert.ok(Number.isInteger(q.a)&&q.a>=0&&q.a<4);}
});
test('option shuffling preserves the correct answer and moves its position',()=>{
  const positions=new Set();
  for(let n=0;n<500;n++){const original=QUESTIONS[n%QUESTIONS.length];const shuffled=makeRoundQuestion(original);assert.equal(shuffled.o[shuffled.a],original.o[original.a]);assert.deepEqual([...shuffled.o].sort(),[...original.o].sort());positions.add(shuffled.a);}
  assert.ok(positions.size>=3,`expected answer positions to vary, got ${[...positions]}`);
});
test('question order is a permutation with no duplicates',()=>{
  const order=shuffleArray(QUESTIONS.map((_,i)=>i));
  assert.equal(order.length,QUESTIONS.length);assert.equal(new Set(order).size,QUESTIONS.length);assert.equal(JSON.stringify([...order].sort((a,b)=>a-b)),JSON.stringify(QUESTIONS.map((_,i)=>i)));
});
test('disconnect removes the player and active games accept new joins',()=>{
  assert.match(source,/r\.players\.delete\(s\.id\)/);
  assert.match(source,/if\(r\.status==='finished'\)return cb/);
  assert.doesNotMatch(source,/r\.status!=='lobby'\)return cb\(\{ok:false,error:'गेम शुरू हो चुका है/);
});
test('server controls the start/end window and answer validation',()=>{
  assert.match(source,/r\.startAt=Date\.now\(\)\+1200/);
  assert.match(source,/Date\.now\(\)<r\.startAt\|\|Date\.now\(\)>r\.timerEndsAt/);
  assert.match(source,/serverTime:Date\.now\(\)/);
  assert.match(source,/clock:sync/);
});
test('room capacity supports at least 30 players',()=>assert.match(source,/r\.players\.size>=60/));
