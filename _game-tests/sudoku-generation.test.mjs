import test from 'node:test';
import assert from 'node:assert/strict';
import {rate,DIFFICULTY_LEVELS,createReasoningState,applyStep} from '../sudoku/human-solver.mjs';
import {countSolutions,validBoard,solve} from '../sudoku/solver.mjs';
import {generateRated} from '../sudoku/rated-generator.mjs';
test('public bank has eight distinct self-generated source puzzles per progressive level',async()=>{
 const {PUZZLE_BANK}=await import('../sudoku/puzzle-bank.mjs');assert.equal(PUZZLE_BANK.length,48);assert.ok(Object.isFrozen(PUZZLE_BANK));assert.equal(new Set(PUZZLE_BANK.map(p=>p.givens)).size,48);
 for(const {id} of DIFFICULTY_LEVELS){
  const pool=PUZZLE_BANK.filter(p=>p.tier===id);assert.equal(pool.length,8);
  for(const base of pool){
   assert.ok(Object.isFrozen(base));assert.match(base.givens,/^[0-9]{81}$/);assert.equal('solution' in base,false);assert.equal('trace' in base,false);
   const board=[...base.givens].map(Number),solution=solve(board),report=rate(board);assert.equal(countSolutions(board),1);assert.ok(validBoard(solution,true));assert.equal(report.rating,id);assert.ok(base.source.generator);assert.ok(Number.isInteger(base.source.seed));
   for(const r of report.reports){assert.equal(r.status,r.id===id?'solved':'stalled');let state=createReasoningState(board);for(const step of r.trace){for(const p of step.placements)assert.equal(solution[p.cell],p.digit);for(const e of step.eliminations)assert.notEqual(solution[e.cell],e.digit);state=applyStep(state,step);for(let i=0;i<81;i++)assert.ok(state.board[i]?state.board[i]===solution[i]:state.candidates[i].includes(solution[i]));}assert.deepEqual(state,r.state);}
  }
 }
});
test('six seeded levels accept only actual progressive rating and independent unique solution',()=>{
 for(const {id} of DIFFICULTY_LEVELS){
  const p=generateRated(id,{seed:42,maxAttempts:100});const report=rate(p.givens,{maxSteps:200});
  assert.equal(report.rating,id);assert.ok(validBoard(p.givens));assert.ok(validBoard(p.solution,true));assert.equal(countSolutions(p.givens),1);assert.deepEqual(solve(p.givens),p.solution);
  assert.ok(report.reports.slice(0,-1).every(r=>r.status==='stalled'));assert.equal(report.reports.at(-1).status,'solved');
  assert.equal(p.metadata.rating,id);assert.equal(p.metadata.actualClues,p.givens.filter(Boolean).length);assert.equal(p.metadata.requestedTier,id);assert.equal(p.metadata.analysisVersion,'human-v2');assert.deepEqual(p.metadata.evidence.lowerLevels,report.evidence.lowerLevels);assert.equal(p.metadata.evidence.solvedLevel,id);assert.equal('trace' in p.metadata,false);assert.deepEqual(generateRated(id,{seed:42}),p);
 }
});
test('default is intro; normal is explicit legacy alias for advanced, never a selectable unrated tier',()=>{
 assert.equal(generateRated(undefined,{seed:42}).tier,'intro');const legacy=generateRated('normal',{seed:42});assert.equal(legacy.tier,'advanced');assert.equal(legacy.metadata.rating,'advanced');assert.equal(legacy.metadata.legacyRequestedTier,'normal');
});
test('zero steps cannot yield rating; invalid tiers and budgets fail boundedly',()=>{
 for(const {id} of DIFFICULTY_LEVELS)assert.throws(()=>generateRated(id,{seed:1,maxAttempts:2,maxSteps:0}),e=>e.code==='attempts');
 assert.throws(()=>generateRated('impossible'),/Invalid tier/);assert.throws(()=>generateRated('intro',{maxAttempts:0}),RangeError);
});
test('worker request errors/timeouts preserve old state; cancelled reply cannot win',async()=>{
 const {createPuzzleRequests}=await import('../sudoku/puzzle-request.mjs');
 const workers=[],timers=[];let live={old:true};const old=live;
 const requests=createPuzzleRequests({workerFactory:()=>{const w={postMessage(){},terminate(){this.stopped=true;}};workers.push(w);return w;},setTimer:fn=>{timers.push(fn);return fn;},clearTimer:()=>{}});
 const first=requests.start({tier:'easy',seed:1});const firstOutcome=first.catch(e=>e.code);
 const second=requests.start({tier:'easy',seed:2});workers[0].onmessage({data:{puzzle:{bad:true}}});
 assert.equal(await firstOutcome,'cancelled');workers[1].onerror();await assert.rejects(second,e=>e.code==='worker');assert.equal(live,old);
 const third=requests.start({tier:'normal',seed:3});timers.at(-1)();await assert.rejects(third,e=>e.code==='timeout');assert.equal(live,old);
 const fourth=requests.start({tier:'normal',seed:4});workers.at(-1).onmessage({data:{error:'attempts'}});await assert.rejects(fourth,e=>e.code==='attempts');assert.ok(workers.every(w=>w.stopped));
 const fifth=requests.start({tier:'easy',seed:5});workers.at(-1).onmessage({data:{puzzle:{accepted:true}}});live=await fifth;assert.deepEqual(live,{accepted:true});
});
