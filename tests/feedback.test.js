const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const ctx = {};
vm.runInNewContext(fs.readFileSync(__dirname+"/../tes.gs","utf8"),ctx);
const id = "12345678-1234-4123-8123-123456789abc";
const input = {attempt:id, stars:[null,5,2,null,1,3],difficulty:"Pas",practice:"Cukup",message:"=1+1"};
function record(tes, code="BD1", date="2026-12-14", name=" Siswa  A ") {
  const r = ["",date,"","Bintaro",code,tes,name,"","Coach"];
  if (tes === "post") r[14]=id;
  return r;
}
test("Day 1 and Day 2 ratings distinguish untouched stars from explicit five",()=>{
  const out=ctx.feedbackValues_(input,false);
  assert.equal(out[0],5);
  assert.equal(out[12],"1, 4");
  assert.equal(ctx.feedbackValues_(input,true),null);
  assert.equal(ctx.feedbackValues_({...input,stars:[...input.stars,0,5]},true),null);
  assert.equal(ctx.feedbackValues_({...input,stars:[...input.stars,5,null]},true)[12],"1, 4, 12");
});
test("Pending tests match day, name, site, date and feedback, including makeup students",()=>{
  const item={iso:"2026-12-14",branch:"Bintaro",materi:"Builder Day 1",students:["siswa a"],susulan:["B"]};
  const rows=[record("pre"),record("post","ED1"),record("post","BD1","2026-12-21")];
  const pending=()=>item.pendingTests.map(x=>x.missing.join()).join("|");
  ctx.attachTestStatus_([item],rows,new Set());
  assert.equal(pending(),"Post-test|Pre-test,Post-test");
  rows.push(record("post"));
  ctx.attachTestStatus_([item],rows,new Set());
  assert.equal(pending(),"Feedback|Pre-test,Post-test");
  const b=record("post","BD1",item.iso,"B");
  b[14]="";
  rows.push(b,record("pre","BD1",item.iso,"B"));
  ctx.attachTestStatus_([item],rows,new Set([id]));
  assert.equal(pending(),"");
});
test("Post-test required, retry cannot append twice, comments stay text",()=>{
  const rows=[], saved=[];
  const sheet = data=>({getMaxColumns:()=>22,getLastRow:()=>data.length+1,getRange:()=>({getDisplayValues:()=>data}),appendRow:r=>data.push(r)});
  ctx.feedbackSheet_=()=>sheet(saved);
  ctx.testResultSheetName=()=>"tests";
  ctx.susulanBySlot=()=>({});
  ctx.readSessionRows=()=>({rows:[]});
  ctx.nowWibStr=()=>"now";
  const ss={getSheetByName:()=>sheet(rows)};
  assert.equal(ctx.submitFeedback_(ss,input).ok,false);
  rows.push(record("post"));
  for(let i=0;i<2;i++) assert.equal(ctx.submitFeedback_(ss,input).ok,true);
  assert.equal(saved.length,1);
  assert.equal(saved[0].length,22);
  assert.equal(saved[0][15],"'=1+1");
});
