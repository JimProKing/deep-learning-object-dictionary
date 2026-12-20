/* 데이터 검사.  node tools/check.js [파일...]   (인자가 없으면 data/*.js 전부)
   형식 오류, 너무 긴 글, 없는 needs 를 찾는다. */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = { console, document: { addEventListener() {} }, navigator: {} };
vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f });
run(path.join(root, "assets/core.js"));
vm.runInContext("this.LAB = LAB; this.NOTES = NOTES;", ctx);

let files = process.argv.slice(2);
if (!files.length) files = fs.readdirSync(path.join(root, "data")).filter(f => f.endsWith(".js")).sort().map(f => path.join(root, "data", f));
let bad = 0;
const err = m => { bad++; console.log("  오류: " + m); };
const warn = m => console.log("  주의: " + m);

for (const f of files) {
  const before = ctx.LAB.objs.length;
  try { run(f); } catch (e) { err(path.basename(f) + " 실행 실패: " + e.message); continue; }
  const objs = ctx.LAB.objs.slice(before);
  console.log(path.basename(f) + ": 객체 " + objs.length + "개, 모듈 " + objs.reduce((n, o) => n + o.mods.length, 0) + "개");
  for (const o of objs) {
    const at = o.id;
    if (!/^[a-z0-9-]+$/.test(o.id)) err(at + ": id 형식");
    if (!ctx.LAB.group(o.g)) err(at + ": 없는 그룹 " + o.g);
    for (const k of ["name", "en", "one"]) if (!o[k]) err(at + ": " + k + " 없음");
    if (o.one && o.one.length > 70) warn(at + ": one 이 길다 (" + o.one.length + "자)");
    if (o.mods.length < 3) warn(at + ": 모듈이 " + o.mods.length + "개뿐");
    if (o.mods.length > 9) warn(at + ": 모듈이 " + o.mods.length + "개 (객체를 나눌 수 있나?)");
    if (o.ctx) {
      if (!o.ctx.key) err(at + ": ctx.key 없음");
      else if (o.ctx.key.length > 130) warn(at + ": ctx.key 가 길다 (" + o.ctx.key.length + "자)");
      if (o.ctx.fig != null && typeof o.ctx.fig !== "string") err(at + ": ctx.fig 는 문자열(HTML)");
    }
    const seen = new Set();
    for (const m of o.mods) {
      const mat = at + "/" + m.id;
      if (!m.id || !/^[a-z0-9-]+$/.test(m.id)) err(mat + ": 모듈 id 형식");
      if (seen.has(m.id)) err(mat + ": 모듈 id 중복");
      seen.add(m.id);
      if (!m.t) err(mat + ": t 없음");
      if (!m.key) err(mat + ": key 없음");
      if (m.key && m.key.length > 130) warn(mat + ": key 가 길다 (" + m.key.length + "자)");
      if (m.trap && m.trap.length > 120) warn(mat + ": trap 이 길다 (" + m.trap.length + "자)");
      if (m.fig != null && (typeof m.fig !== "string" || /undefined|NaN/.test(m.fig))) err(mat + ": fig 가 문자열이 아니거나 NaN · undefined 가 들어 있다");
      if (m.use != null) {
        if (!Array.isArray(m.use) || m.use.some(u => !Array.isArray(u) || u.length < 2 || u.length > 3 || typeof u[0] !== "string" || typeof u[1] !== "string" || (u.length === 3 && !/^https:\/\/github\.com\/[^\s'"<>]+$/.test(u[2])))) err(mat + ": use 항목은 [쓰는 곳, 설명] 또는 [쓰는 곳, 설명, https://github.com/... 주소]");
        else {
          if (m.use.length < 2 || m.use.length > 4) warn(mat + ": use 가 " + m.use.length + "개 (2~4개)");
          for (const u of m.use) { if (u[0].length > 20) warn(mat + ": use 의 쓰는 곳이 길다: " + u[0]); if (u[1].length > 75) warn(mat + ": use 설명이 길다 (" + u[1].length + "자): " + u[1].slice(0, 24)); }
        }
      }
      if (!m.ex && !m.fig) warn(mat + ": 예시(ex)도 그림(fig)도 없음");
      if (m.ex && m.ex.trim().split("\n").length > 14) warn(mat + ": ex 가 " + m.ex.trim().split("\n").length + "줄");
      if (m.ex && m.ex.trim().split("\n").some(l => l.length > 78)) warn(mat + ": ex 에 78자를 넘는 줄");
      if (!Array.isArray(m.code) || !m.code.length) { warn(mat + ": code 없음"); continue; }
      let lines = 0;
      for (const row of m.code) {
        if (!Array.isArray(row) || row.length !== 2 || typeof row[0] !== "string" || typeof row[1] !== "string") { err(mat + ": code 항목은 [코드, 해설]"); continue; }
        lines += row[0].trim().split("\n").length;
        if (/\t/.test(row[0])) err(mat + ": 코드에 탭");
        if (row[0].split("\n").some(l => l.length > 76)) warn(mat + ": 76자를 넘는 코드 줄: " + row[0].trim().slice(0, 40));
        if (row[1].length > 90) warn(mat + ": 해설이 길다 (" + row[1].length + "자): " + row[1].slice(0, 30));
      }
      if (lines > 16) warn(mat + ": 코드가 " + lines + "줄 (모듈을 쪼갤 수 있나?)");
    }
  }
}
for (const o of ctx.LAB.objs) for (const n of o.needs) if (!ctx.LAB.byId[n] && files.length > 3) err(o.id + ": needs 에 없는 객체 " + n);
for (const k of Object.keys(ctx.NOTES)) if (!ctx.LAB.byId[k] && files.length > 3) warn("손필기가 달린 객체가 아직 없다: " + k);
console.log(bad ? "\n오류 " + bad + "건" : "\n형식 오류 없음 · 객체 " + ctx.LAB.objs.length + " · 모듈 " + ctx.LAB.modCount());
process.exit(bad ? 1 : 0);
