import test from 'node:test';
import assert from 'node:assert/strict';
import {adventureQuestions,adventureQuestionVariants} from '../src/adventure-model.js';
test('every randomized story preserves quantities and excludes the previous exact set',()=>{
 for(const level of [1,2,3]) {
  const variants=adventureQuestionVariants(level);
  assert.equal(variants.length,8);
  for(const qs of variants) {
   for(const q of qs) {
    assert.equal(q.version,4);assert.ok(q.answer>=1&&q.answer<=10);
    if(q.type==='split')assert.equal(q.answer*q.bowls,q.initial);
    if(q.type==='fill')assert.ok(q.answer>q.initial);
   }
   if(level===2){assert.equal(qs[1].initial,qs[0].answer);assert.equal(qs[2].initial,qs[1].answer);assert.ok(qs[0].answer<=8);}
   if(level===3)assert.equal(qs[0].initial+qs[0].answer,qs[1].initial);
   for(const n of [0,.2,.5,.999])assert.notDeepEqual(adventureQuestions(level,qs,()=>n),qs);
   assert.deepEqual(JSON.parse(JSON.stringify(qs)),qs,'stored questions are self-contained');
  }
 }
});


test("new runs change the displayed questions when alternatives exist across all levels", () => {
  const prompts = qs => JSON.stringify(qs.map(q => q.prompt));
  for (let level = 1; level <= 62; level++) {
    const variants = adventureQuestionVariants(level);
    for (const previous of variants) {
      const frozen = JSON.stringify(previous);
      for (const random of [0, .2, .5, .999]) {
        const next = adventureQuestions(level, previous, () => random);
        if (variants.some(qs => prompts(qs) !== prompts(previous))) {
          assert.notEqual(prompts(next), prompts(previous), `level ${level}`);
        } else {
          assert.notDeepEqual(next, previous, `level ${level}`);
        }
      }
      assert.equal(JSON.stringify(previous), frozen, "existing saved questions stay intact");
    }
  }
});
