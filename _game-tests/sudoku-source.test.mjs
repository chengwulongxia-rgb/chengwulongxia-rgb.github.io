import test from 'node:test';
import assert from 'node:assert/strict';
import * as model from '../sudoku/state.mjs';
import {generateRated,verifyBankSource} from '../sudoku/rated-generator.mjs';
import {generate,seededRandom} from '../sudoku/solver.mjs';
import {DIFFICULTY_LEVELS,rate} from '../sudoku/human-solver.mjs';
import {PUZZLE_BANK} from '../sudoku/puzzle-bank.mjs';

const expert = generateRated('expert', {seed:42});
function progressed(p=expert) {
 let s=model.createState(p);const i=s.givens.indexOf(0);
 s=model.edit(s,i,2,true);s=model.edit(s,i,s.solution[i]);
 return {...s,elapsed:12345,hints:3,paused:true};
}
function assertDemoted(saved) {
 const restored=model.validateSaved(saved);assert.ok(restored);
 assert.equal(restored.metadata.provenance,'legacy-reassessed');
 assert.equal(restored.metadata.source,undefined);
 for(const key of ['givens','solution','board','notes','history','elapsed','hints','paused'])assert.deepEqual(restored[key],saved[key],key);
 const prior=model.undo({...restored,paused:false});
 assert.deepEqual(prior.board,saved.history.at(-1).board);
 assert.deepEqual(prior.notes,saved.history.at(-1).notes);
 return restored;
}
test('schema2 nonexistent bank source is demoted without losing progress or undo',()=>{
 const s=progressed();s.metadata.source.bankId='nonexistent-bank';assertDemoted(s);
});
for(const [label,change] of [
 ['wrong tier bank',source=>{const base=PUZZLE_BANK.find(p=>p.id==='local-intro-1');Object.assign(source,{bankId:base.id,generator:base.source.generator,sourceSeed:base.source.seed});}],
 ['wrong same-tier bank',source=>{const base=PUZZLE_BANK.find(p=>p.tier==='expert'&&p.id!==source.bankId);Object.assign(source,{bankId:base.id,generator:base.source.generator,sourceSeed:base.source.seed});}],
 ['forged generator',source=>{source.generator='forged';}],
 ['wrong source seed',source=>{source.sourceSeed++;}],
 ['changed variant seed',source=>{source.variantSeed++;}],
 ['changed attempt',source=>{source.attempt++;}],
])test(`schema2 rejects ${label} without losing progress`,()=>{
 const s=progressed();change(s.metadata.source);assertDemoted(s);
});
for(const key of ['variantSeed','attempt'])for(const value of [-1,0.5,'42',null,NaN,Infinity,-Infinity,Number.MAX_SAFE_INTEGER,Number.MAX_SAFE_INTEGER+1,1e100])test(`schema2 rejects invalid ${key} ${String(value)}`,()=>{
 const s=progressed();s.metadata.source[key]=value;assertDemoted(s);
});
for(const [key,value] of [['attempt',0],['attempt',1001],['variantSeed',0x100000000]])test(`schema2 bounds ${key} at ${value}`,()=>{
 const s=progressed();s.metadata.source[key]=value;assertDemoted(s);
});
test('same correct rating is not evidence that the claimed variant produced these givens',()=>{
 const other=generateRated('expert',{seed:43});assert.equal(rate(other.givens).rating,'expert');assert.notDeepEqual(other.givens,expert.givens);
 const s=progressed(other);s.metadata.source={...expert.metadata.source};assertDemoted(s);
});
test('legacy hard re-rated easy cannot gain bank provenance through schema2 metadata',()=>{
 const p=generate('hard',seededRandom(42));assert.equal(rate(p.givens).rating,'easy');
 const s=progressed({...p,tier:'easy'});s.metadata={...s.metadata,analysisVersion:'human-v2',provenance:'verified-bank-variant',source:{...expert.metadata.source,bankId:'nonexistent-bank'}};assertDemoted(s);
});
test('valid sources survive fresh creation, JSON reload and reset across all six tiers',()=>{
 for(const {id} of DIFFICULTY_LEVELS){
  const p=generateRated(id,{seed:42});
  assert.deepEqual(verifyBankSource(p.givens,id,p.metadata.source),p.metadata.source,id);
  const s=progressed(p),restored=model.validateSaved(JSON.parse(JSON.stringify(s)));
  for(const state of [model.createState(p),restored,model.createState(restored)]){
   assert.equal(state.metadata.provenance,'verified-bank-variant',id);
   assert.deepEqual(state.metadata.source,p.metadata.source,id);
  }
 }
});
test('verified source is a canonical whitelist, not a clone of untrusted metadata',()=>{
 const s=progressed(),source={...s.metadata.source};s.metadata.source.extra={nested:['untrusted']};s.metadata.extra={untrusted:true};s.metadata.rating='intro';
 const restored=model.validateSaved(s);assert.ok(restored);assert.equal(restored.metadata.provenance,'verified-bank-variant');assert.equal(restored.metadata.rating,'expert');assert.deepEqual(restored.metadata.source,source);assert.equal(restored.metadata.extra,undefined);
 // No structured clone of a source: even non-cloneable extra data is ignored.
 s.metadata.source.extra=()=>{};assert.deepEqual(model.validateSaved(s).metadata.source,source);
});
test('missing or ill-typed source is demoted rather than discarding a valid save',()=>{
 for(const source of [undefined,null,42,'source',[],{},true]){const s=progressed();s.metadata.source=source;assertDemoted(s);}
});
test('schema1 always drops even genuine source while preserving progress and undo',()=>{
 const s=progressed(),i=s.givens.indexOf(0);s.version=1;s.history=[{i,d:0,notes:[2]}];
 const restored=model.validateSaved(s);assert.ok(restored);assert.equal(restored.metadata.provenance,'legacy-reassessed');assert.equal(restored.metadata.source,undefined);
 for(const key of ['board','notes','elapsed','hints','paused'])assert.deepEqual(restored[key],s[key]);
 const prior=model.undo({...restored,paused:false});assert.equal(prior.board[i],0);assert.deepEqual(prior.notes[i],[2]);
});
