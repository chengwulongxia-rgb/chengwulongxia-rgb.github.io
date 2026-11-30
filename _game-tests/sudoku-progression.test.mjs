import test from 'node:test';
import assert from 'node:assert/strict';
import {DIFFICULTY_LEVELS,rate,analyze,createReasoningState,nextStep,applyStep} from '../sudoku/human-solver.mjs';
import {generate,seededRandom,countSolutions,solve,validBoard} from '../sudoku/solver.mjs';
// Actual search captures, not clue-count labels. First five came from the old
// hard generator; hard came from seeded random MRV completion + unique digging.
const samples=[
 ['intro',3,'500010000086000000000308709100093400030005800700000960900007300010000007402030096'],
 ['easy',1,'008000010750009020003804000000006053007003000501008740804000900600002407000007060'],
 ['medium',28,'000040010010000500430128000040260000509003120020009300000010060900507000104090000'],
 ['advanced',16,'052000090347600500000000030000050600069010003503000210000008005035400061600020000'],
 ['hard',null,'010000000090000640000106200001070060600480000070000090400002900009060800000508070'],
 ['expert',25,'000010506007300209290070400709000030840000790000590000080040920000000650000006001'],
];
for(const [rank,[id,seed,text]] of samples.entries())test(`${id}: every lower cap stalls, own cap solves, all traces retain independent MRV solution`,()=>{
 const board=Array.from(text,Number),solution=solve(board),before=[...board];
 if(seed!==null)assert.deepEqual(board,generate('hard',seededRandom(seed)).givens);
 assert.equal(countSolutions(board),1);assert.ok(validBoard(solution,true));
 const result=rate(board);assert.equal(result.rating,id);assert.equal(result.reports.length,rank+1);
 assert.deepEqual(result.reports.map(r=>r.id),DIFFICULTY_LEVELS.slice(0,rank+1).map(l=>l.id));
 assert.deepEqual(result.reports.map(r=>r.status),[...Array(rank).fill('stalled'),'solved']);
 assert.deepEqual(result.evidence.lowerLevels,DIFFICULTY_LEVELS.slice(0,rank).map(l=>({id:l.id,status:'stalled'})));
 for(const [i,report] of result.reports.entries()){
  const techniques=DIFFICULTY_LEVELS[i].techniques;
  assert.deepEqual(analyze(board,{techniques}).trace,report.trace);
  let state=createReasoningState(board);
  for(const step of report.trace){
   assert.ok(techniques.includes(step.technique));assert.deepEqual(nextStep(state,{techniques}),step);
   for(const p of step.placements)assert.equal(p.digit,solution[p.cell]);
   for(const e of step.eliminations)assert.notEqual(e.digit,solution[e.cell]);
   const previous=state;state=applyStep(state,step);
   for(let cell=0;cell<81;cell++)if(!state.board[cell]){
    assert.ok(state.candidates[cell].includes(solution[cell]));
    assert.ok(state.candidates[cell].every(d=>previous.candidates[cell].includes(d)));
   }
  }
  assert.deepEqual(state,report.state);
 }
 assert.deepEqual(result.analysis.state.board,solution);assert.deepEqual(board,before);
 assert.deepEqual(result,rate(board));
});
test('budget exhaustion at expert never becomes an expert rating',()=>{
 const board=Array.from(samples.at(-1)[2],Number),result=rate(board,{maxSteps:22});
 assert.equal(result.rating,null);assert.deepEqual(result.reports.map(r=>r.status),['stalled','stalled','stalled','stalled','stalled','budget-exceeded']);
 assert.equal(result.analysis.status,'budget-exceeded');assert.equal(result.evidence.solvedLevel,null);
});
