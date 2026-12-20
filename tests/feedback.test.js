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

test("Slot and user IDs match a changed name without crediting another session",()=>{
  const identify=ctx.studentIndex_([{branch:"Bintaro",name:"Siswa A",id:"ID1"}]);
  const session={iso:"2026-12-14",branch:"Bintaro",materi:"Builder Day 1",students:["Siswa A"],susulan:[],slotId:"slot1"};
  const other={...session,slotId:"slot2"};
  const pre=record("pre"),post=record("post");
  for (const r of [pre,post]) {r[6]="Panggilan"; r[15]="ID1"; r[16]="slot1";}
  const absent=[];
  absent[1]="slot1";absent[5]="Siswa A";absent[6]="Tidak Hadir";absent[19]="slot2";
  ctx.attachTestStatus_([session,other],[pre,post],new Set([id]),identify,[absent]);
  assert.equal(session.pendingTests.length,0);
  assert.equal(session.attendance[0].target,"slot2");
  assert.equal(other.pendingTests.length,1);
  assert.equal(other.attendance.length,0);
});
test("Do not guess an ID or slot when more than one matches",()=>{
  const students=["1","2"].map(id=>({branch:"Bintaro",name:"Nana",id}));
  const index=ctx.studentIndex_(students);
  assert.equal(index("Bintaro","Nana"),"");
  const rows=["s1","s2"].map(slot=>({iso:"2026-12-23",students:[],v:[slot,"Bintaro","","","","Builder Day 2"]}));
  const resolve=makeup=>ctx.resolveTestSlot_(rows,makeup,"Bintaro","Builder Day 2","2026-12-23","Nana","",index);
  assert.equal(resolve({s1:["Nana"]}),"s1");
  assert.equal(resolve({s1:["Nana"],s2:["Nana"]}),"");
});

test("An absent student is only pending at the scheduled makeup slot",()=>{
  const base={iso:"2026-12-14",branch:"Bintaro",materi:"Builder Day 1",students:["A"],susulan:[],slotId:"original"};
  const next={...base,slotId:"next",students:[],susulan:["A"],iso:"2026-12-21"};
  const absent=[];
  absent[1]="original"; absent[5]="A"; absent[6]="Tidak Hadir"; absent[19]="next";
  ctx.attachTestStatus_([base,next],[],new Set(),undefined,[absent]);
  assert.equal(base.pendingTests.length,0);
  assert.equal(base.absentTests.length,1);
  assert.equal(next.pendingTests.length,1);
});
