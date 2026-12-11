import test from "node:test";
import assert from "node:assert/strict";
import { actionScene } from "../src/story-math-art.js";
test("solved wolf action keeps aim, same payload and walking pose after success",()=>{
 for(const level of [33,34,42]){
  const svg=actionScene(level,0,{route:"launch",type:"add",answer:6,right:2},{hit:true,aim:30},{free:false});
  assert.match(svg,/data-story="aim"/);assert.match(svg,/data-wolf-state="walk"/);
  assert.match(svg,/>6<\/text>/);assert.doesNotMatch(svg,/opacity="0"/);
 }
});
test("successful rabbit supply remains a completed delivery",()=>{
 const svg=actionScene(35,0,{route:"launch",type:"missing",answer:4,right:4},{hit:true,aim:30},{free:false});
 assert.doesNotMatch(svg,/data-story="aim"/);assert.doesNotMatch(svg,/data-wolf/);
});
