import {seededRandom,countSolutions,solve} from './solver.mjs';
import {rate,ANALYSIS_VERSION,DIFFICULTY_LEVELS} from './human-solver.mjs';
import {PUZZLE_BANK} from './puzzle-bank.mjs';
export function ratingMetadata(givens,requestedTier,report){return {actualClues:givens.filter(Boolean).length,requestedTier,analysisVersion:report?.rating?ANALYSIS_VERSION:null,rating:report?.rating??null,evidence:report?{status:report.analysis.status,singlesStatus:report.singles.status,highestTechnique:report.analysis.highestTechnique,steps:report.analysis.trace.length,placements:report.analysis.placementCount,eliminations:report.analysis.eliminationCount,lowerLevels:report.evidence.lowerLevels.map(r=>({...r})),solvedLevel:report.evidence.solvedLevel}:null};}
const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function variant(givens,random){
 const order=()=>shuffle([0,1,2],random).flatMap(g=>shuffle([0,1,2],random).map(i=>g*3+i));
 const rows=order(),cols=order(),digits=[0,...shuffle([1,2,3,4,5,6,7,8,9],random)],transpose=random()<.5;
 return rows.flatMap(r=>cols.map(c=>digits[givens[transpose?c*9+r:r*9+c]]));
}
/** Rebuild only symmetries: no solver/rater work or untrusted loop budget.
 * This proves bank membership, not authenticity of an unsigned local save. */
export function verifyBankSource(givens,tier,source){
 if(!source||typeof source!=='object'||Array.isArray(source))return null;
 const {bankId,generator,sourceSeed,variantSeed,attempt}=source;
 if(typeof bankId!=='string'||typeof generator!=='string'||!Number.isSafeInteger(sourceSeed)||!Number.isSafeInteger(variantSeed)||variantSeed<0||variantSeed>0xffffffff||!Number.isSafeInteger(attempt)||attempt<1||attempt>1000)return null;
 const base=PUZZLE_BANK.find(p=>p.id===bankId);
 if(!base||base.tier!==tier||base.source.generator!==generator||base.source.seed!==sourceSeed)return null;
 if(!Array.isArray(givens)||givens.length!==81)return null;
 const pool=PUZZLE_BANK.filter(p=>p.tier===tier),random=seededRandom(variantSeed);
 let chosen,rebuilt;
 for(let n=1;n<=attempt;n++){
  chosen=pool[Math.floor(random()*pool.length)];
  rebuilt=variant([...chosen.givens].map(Number),random);
 }
 if(chosen.id!==bankId||!rebuilt.every((d,i)=>d===givens[i]))return null;
 return {bankId:base.id,generator:base.source.generator,sourceSeed:base.source.seed,variantSeed,attempt};
}
/** Bounded self-generated bank variants, NOT uniform or infinitely non-isomorphic.
 * Legal symmetries preserve uniqueness but can change deterministic strategy order:
 * therefore every variant is independently solved, uniqueness-checked and re-rated.
 * `normal` is an explicit legacy caller alias to advanced, absent from the UI. */
export function generateRated(requestedTier='intro',{seed=0,maxAttempts=100,maxSteps=200}={}){
 const tier=requestedTier==='normal'?'advanced':requestedTier;
 if(!DIFFICULTY_LEVELS.some(l=>l.id===tier))throw Error('Invalid tier');
 if(!Number.isSafeInteger(maxAttempts)||maxAttempts<1||maxAttempts>1000||!Number.isSafeInteger(maxSteps)||maxSteps<0||maxSteps>1000)throw RangeError('Invalid generation budget');
 const random=seededRandom(seed),pool=PUZZLE_BANK.filter(p=>p.tier===tier);
 for(let attempt=1;attempt<=maxAttempts;attempt++){
  if(!pool.length)break;
  const base=pool[Math.floor(random()*pool.length)],givens=variant([...base.givens].map(Number),random);
  if(countSolutions(givens)!==1)continue;
  const report=rate(givens,{maxSteps});
  if(report.rating!==tier)continue;
  const solution=solve(givens);if(!solution)continue;
  return {givens,solution,tier,metadata:{...ratingMetadata(givens,tier,report),provenance:'verified-bank-variant',source:{bankId:base.id,generator:base.source.generator,sourceSeed:base.source.seed,variantSeed:seed,attempt},...(requestedTier==='normal'?{legacyRequestedTier:'normal'}:{})}};
 }
 const error=Error('評級出題次數已用盡，未找到符合技巧分級的題目。');error.code='attempts';throw error;
}
