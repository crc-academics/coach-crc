const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const source = require("node:fs").readFileSync(__dirname + "/../code.gs", "utf8");

function run(ids) {
  let output;
  const dest = {
    getLastRow: () => ids.length + 2, getMaxRows: () => 100, getMaxColumns: () => 26,
    getRange(row, col) {
      return {
        isBlank: () => false,
        getDisplayValues() {
          if (row === 3) return ids.map(id => [id]);
          if (col === 21) return [Array.from({length:6}, (_,i) => "Student " + (i+1))];
          return [{0:"Kode Sesi",10:"Status Kehadiran",19:"Timestamp Submit"}];
        },
        setValues(rows) { output = rows; }
      };
    }
  };
  const values = ["A","B"].map(id => {
    const r = Array(30).fill("");
    r[10] = id; r[9] = "Coach " + id + " (62123)"; r[14] = "Student " + id;
    r[20] = "Hadir"; r[28] = "=text";
    return r;
  });
  const ctx = {
    CONFIG:{}, buildCoachIndex:()=>({byName:{}}), normalizeWaNumber:v=>v,
    readHpTableRowsDetailed:()=>({
      sheet:{getRange:()=>({getDisplayValues:()=>values,getFormulas:()=>[[""],[""]]})},
      rows:values.map((r,idx)=>({idx,slot:{slotId:r[10]}}))
    })
  };
  vm.runInNewContext(source.slice(source.indexOf("function coachNameFromCell"),source.indexOf("function writeCoachesToSchedule")),ctx);
  ctx.mirrorClassData_({getSheetByName:()=>dest});
  return output;
}
test("Match by slot ID, append new slots and preserve literal notes",()=>{
  const rows=run(["B"]);
  assert.equal(rows[0][8],"Coach B");
  assert.equal(rows[0][9],"'62123");
  assert.equal(rows[0][10],"Hadir");
  assert.equal(rows[0][18],"'=text");
  assert.equal(rows[0][20],"Student B");
  assert.equal(rows[1][0],"A");
});
test("Stop on duplicate or unknown destination slots",()=>{
  assert.throws(()=>run(["B","B"]),/data lama/);
  assert.throws(()=>run(["X"]),/data lama/);
});
