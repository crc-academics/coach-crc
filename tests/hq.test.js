const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const ctx = {HP_BRANCH_LIST:["A","B"]};
vm.runInNewContext(fs.readFileSync(__dirname+"/../tes.gs","utf8"),ctx);
const students=["A","B"].map(branch=>({name:"Siswa",branch,id:branch+"1"}));
const day=(n,slot="s"+n,status="Hadir",track="Builder")=>["",slot,"A","",track+" Day "+n,"Siswa",status];
const filter=rows=>ctx.activeStudents_(students,rows).map(s=>s.branch).join();
test("Only two distinct attended days finish a program, including makeup",()=>{
  assert.equal(filter([day(1),day(1)]),"A,B");
  assert.equal(filter([day(1),day(1,"other")]),"A,B");
  assert.equal(filter([day(1),day(2,"s2","Tidak Hadir")]),"A,B");
  assert.equal(filter([day(1),day(2,"s2","Hadir","Engineer")]),"A,B");
  assert.equal(filter([day(1),day(2,"s2","Tidak Hadir"),day(2,"makeup")]),"B");
  assert.equal(filter([day(1),day(2),day(2,"s2","Tidak Hadir")]),"A,B");
});
test("Duplicate names with different IDs stay available",()=>{
  assert.equal(ctx.activeStudents_(students.concat({name:"Siswa",branch:"A",id:"C"}),[day(1),day(2)]).length,3);
});
test("HQ metrics count only matched session pairs and deliberate ratings",()=>{
  const s={slot:"s1",label:"Builder Day 1",branch:"A",iso:"2026-12-14",students:["Siswa","Absent"]};
  const absent=day(1,"s1","Tidak Hadir"); absent[5]="Absent";
  const results=["pre","post"].map((k,i)=>{
    const r=["",s.iso,"","A","BD1",k,"Siswa"];
    r[11]=50+i*25;r[14]=i?"p":"";return r;
  });
  const f=["p","",s.iso,"A","Builder Day 2","Siswa","Coach",5,3,5,5,5,4,"","","","",4,5,"1, 3, 4, 5, 12"];
  const d=ctx.hqMetrics_([s],students,[day(1),absent],results.concat([["","other","","A","BD1","pre","Siswa"]]),[f]);
  assert.equal(d.unmatched.length,1);
  assert.equal(d.missing.length,0);
  assert.equal(d.progress[0].join(),"Semua cabang,1,1,1,1,1,25");
  assert.equal(d.coaches[0][4],3);
  assert.equal(d.coaches[0][3],4);
  assert.equal(d.interest[0][5],1);
  assert.equal(d.interest[1][4],"—");
  assert.equal(d.materials[1][4],4);
});
