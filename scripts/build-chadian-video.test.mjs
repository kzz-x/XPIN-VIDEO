import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {createHash} from "node:crypto";
import {markdownLinks} from "./lib/markdown-links.mjs";

const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const card = ".agents/skills/creator-visual-style/references/排版与可读性.md";
const mirror = "skills/chadian-video/模块/creator-visual-style/references/排版与可读性.md";
const run = (root, args = [], nodeArgs = []) => spawnSync(process.execPath, [...nodeArgs, "scripts/build-chadian-video.mjs", ...args], {cwd: root, encoding: "utf8"});
const write = (root, file, content) => { const dest = path.join(root, file); fs.mkdirSync(path.dirname(dest), {recursive: true}); fs.writeFileSync(dest, content); };
const edit = (root, file, transform) => write(root, file, transform(fs.readFileSync(path.join(root, file), "utf8")));
function fixture(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "chadian-build-test-"));
  const root = path.join(temp, "repo");
  t.after(() => fs.rmSync(temp, {recursive: true, force: true}));
  fs.cpSync(repository, root, {recursive: true, filter: file => !path.relative(repository, file).split(path.sep).some(part => [".git", "node_modules"].includes(part) || part.startsWith(".chadian-video-build-"))});
  const initialized = run(root);
  assert.equal(initialized.status, 0, initialized.stderr);
  return root;
}
function snapshot(root, includeTimes = true) {
  const result = {};
  function walk(dir, prefix = "") {
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      const key = prefix + entry.name;
      const file = path.join(dir, entry.name);
      const stat = fs.lstatSync(file, {bigint: true});
      const value = entry.isSymbolicLink() ? "link:" + fs.readlinkSync(file) : entry.isDirectory() ? "directory" : createHash("sha256").update(fs.readFileSync(file)).digest("hex");
      result[key] = includeTimes ? [value, String(stat.mtimeNs)] : value;
      if (entry.isDirectory()) walk(file, key + "/");
    }
  }
  walk(root);
  return result;
}
function updateAuthoredLinks(root, transform) {
  for (const file of Object.keys(snapshot(root, false))) {
    if (file.startsWith("skills/")) continue;
    if (file.endsWith(".md") || file === "scripts/中文调用表.json") edit(root, file, transform);
  }
}
function failedWithoutWrites(root, args = []) {
  const before = snapshot(root);
  const result = run(root, args);
  assert.notEqual(result.status, 0, result.stdout);
  assert.deepEqual(snapshot(root), before);
  return result;
}

test("基线检查与重复构建幂等，并保留人工文件", t => {
  const root = fixture(t);
  const before = snapshot(root);
  const expectedMarkdown = Object.keys(before).filter(file => file.startsWith("skills/chadian-video/") && file.endsWith(".md")).length;
  const expectedRoutes = JSON.parse(fs.readFileSync(path.join(root, "scripts/中文调用表.json"), "utf8")).length;
  for (const args of [["--check"], [], ["--check"]]) {
    const result = run(root, args);
    assert.equal(result.status, 0, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.markdown, expectedMarkdown);
    assert.equal(report.routes, expectedRoutes);
    assert.equal(report.modules, 5);
    assert.equal(report.installEntrypoints, 1);
    assert.equal(report.changedFiles, 0);
    assert.equal(report.removedFiles, 0);
    assert.deepEqual(snapshot(root), before);
  }
});

test("源卡改名清理旧镜像，保留 SKILL 和客户端元数据", t => {
  const root = fixture(t);
  const human = ["skills/chadian-video/SKILL.md", "skills/chadian-video/agents/openai.yaml"];
  const before = human.map(file => fs.readFileSync(path.join(root, file)));
  fs.renameSync(path.join(root, card), path.join(root, card.replace("排版与可读性", "排版与可读性新版")));
  updateAuthoredLinks(root, text => text.replaceAll("排版与可读性.md", "排版与可读性新版.md"));
  failedWithoutWrites(root, ["--check"]);
  const result = run(root);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.existsSync(path.join(root, mirror)), false);
  assert.equal(fs.existsSync(path.join(root, mirror.replace("排版与可读性", "排版与可读性新版"))), true);
  human.forEach((file, index) => assert.deepEqual(fs.readFileSync(path.join(root, file)), before[index]));
  assert.equal(run(root, ["--check"]).status, 0);
});

test("删源卡并移除引用后清理旧镜像", t => {
  const root = fixture(t);
  const beforeCount = JSON.parse(run(root, ["--check"]).stdout).markdown;
  fs.unlinkSync(path.join(root, card));
  updateAuthoredLinks(root, text => text.replace(/\[([^\]]+)\]\([^\n)]*排版与可读性\.md\)/g, "$1"));
  const result = run(root);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.existsSync(path.join(root, mirror)), false);
  assert.equal(JSON.parse(result.stdout).markdown, beforeCount - 1);
});

test("--check 对源卡、镜像、导航、共通规则及残留文件均只读报错", async t => {
  const mutations = [
    ["源卡", root => edit(root, card, text => text + "\n新规则。\n")],
    ["镜像", root => edit(root, mirror, text => text + "\n镜像漂移。\n")],
    ["路由", root => edit(root, "README.md", text => text.replace("| 只改标题、参数、位置或已有一处 |", "| 路由漂移 |"))],
    ["共通规则", root => edit(root, "skills/chadian-video/共通规则.md", text => text + "\n漂移。\n")],
    ["旧卡", root => write(root, mirror.replace("排版与可读性", "历史残留"), "# 历史生成卡\n")],
    ["缺失卡", root => fs.unlinkSync(path.join(root, mirror))],
  ];
  for (const [name, mutate] of mutations) await t.test(name, child => {
    const root = fixture(child);
    mutate(root);
    assert.match(failedWithoutWrites(root, ["--check"]).stderr, /out of sync/);
  });
});

test("全仓内联与引用式坏链接阻止构建，候选失败不写文件", async t => {
  const cases = [
    ["README.md", "\n[坏导航](./不存在.md)\n"],
    ["视觉风格/README.md", "\n[坏导航][bad]\n\n[bad]: ./不存在.md\n"],
    [card, "\n[坏卡][bad]\n\n[bad]: ./不存在.md\n"],
    ["README.md", "---\n[坏导航](./不存在.md)\n", true],
    ["README.md", "\n[manual\\]]\n\n[manual\\]]: ./missing-review-file.md\n"],
    ["README.md", "\n`<!--` [坏导航](./不存在.md) `-->`\n"],
  ];
  for (const [file, content, prepend] of cases) await t.test(file, child => {
    const root = fixture(child);
    edit(root, file, text => prepend ? content + text : text + content);
    assert.match(failedWithoutWrites(root).stderr, /missing or out-of-scope link/);
  });
});

test("代码示例不当成链接；.git 和 node_modules 排除", t => {
  const root = fixture(t);
  edit(root, "README.md", text => text + '\n`[例](./缺失.md)`\n\n```md\n[例][bad]\n[bad]: ./缺失.md\n```\n\n    [例](./缺失.md)\n');
  write(root, ".git/坏链接.md", "[例](./缺失.md)");
  write(root, "node_modules/example/SKILL.md", "[例](./缺失.md)");
  assert.equal(run(root, ["--check"]).status, 0);
});

test("不清理生成区里的未知人工目录或符号链接", async t => {
  await t.test("人工目录", child => {
    const root = fixture(child);
    write(root, "skills/chadian-video/模块/人工备份/素材.txt", "保留");
    assert.match(failedWithoutWrites(root).stderr, /Unmanaged entry/);
  });
  for (const name of [".git", "node_modules"]) await t.test("生成区内的 " + name, child => {
    const root = fixture(child);
    write(root, "skills/chadian-video/模块/creator-director/" + name + "/人工文件.txt", "保留");
    edit(root, card, text => text + "\n触发重建。\n");
    assert.match(failedWithoutWrites(root).stderr, /Unmanaged entry/);
  });
  await t.test("符号链接", child => {
    const root = fixture(child);
    const outside = path.join(path.dirname(root), "outside.md");
    fs.writeFileSync(outside, "外部文件");
    try {
      fs.symlinkSync(outside, path.join(root, mirror.replace("排版与可读性", "外部链接")), "file");
    } catch (error) {
      if (["EPERM", "EACCES", "ENOTSUP"].includes(error.code)) { child.skip("当前系统不允许创建符号链接：" + error.code); return; }
      throw error;
    }
    assert.match(failedWithoutWrites(root).stderr, /Symlink/);
    assert.equal(fs.readFileSync(outside, "utf8"), "外部文件");
  });
});

test("写入阶段出错时回滚已替换的模块并清理暂存", t => {
  const root = fixture(t);
  edit(root, card, text => text + "\n触发镜像变化。\n");
  edit(root, "AGENTS.md", text => text.replace("## 开工与收尾", "## 开工与收尾\n\n触发共通规则变化。"));
  const preload = "scripts/simulate-write-failure.mjs";
  write(root, preload, 'import fs from "node:fs"; import path from "node:path"; const rename = fs.renameSync; fs.renameSync = (from, to) => { if (path.basename(from).startsWith("new-") && to.endsWith("共通规则.md")) throw Error("simulated rename failure"); return rename(from, to); };');
  const before = snapshot(root, false);
  const result = run(root, [], ["--import", "./" + preload]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /simulated rename failure/);
  assert.deepEqual(snapshot(root, false), before);
});

test("受支持的链接语法和明确拒绝的边界", () => {
  const links = markdownLinks('[内联](<a b.md> "标题")\n[完整][REF]\n[ref][]\n[ref]\n\n[ref]: ./a.md\n');
  assert.deepEqual(links.map(link => link.url), ["a b.md", "./a.md", "./a.md", "./a.md"]);
  assert.throws(() => markdownLinks('[坏][ref]\n\n[ref]:\n ./a.md\n'), /same line/);
  assert.throws(() => markdownLinks('[坏][multi ref]\n\n[multi\n ref]: ./a.md\n'), /multiline reference definitions/);
  assert.throws(() => markdownLinks('<a href="./a.md">链接</a>'), /HTML links/);
  assert.throws(() => markdownLinks('[坏][未定义]'), /undefined link reference/);
  assert.deepEqual(markdownLinks('`<!--`\n[真实链接](./a.md)').map(link => link.url), ["./a.md"]);
  assert.deepEqual(markdownLinks('`<!--` [真实链接](./a.md) `-->`').map(link => link.url), ["./a.md"]);
  assert.deepEqual(markdownLinks('```[代码示例](./不存在.md)```\n[真实链接](./a.md)').map(link => link.url), ["./a.md"]);
  assert.deepEqual(markdownLinks('---\n[真实链接](./a.md)\n').map(link => link.url), ["./a.md"]);
  assert.deepEqual(markdownLinks('[manual\\]]\n\n[manual\\]]: ./missing-review-file.md\n').map(link => link.url), ["./missing-review-file.md"]);
});

test("中文细分入口直达真实章节，失效或歧义必须拒绝", t => {
  const root = fixture(t);
  const table = "scripts/中文调用表.json";
  const rows = JSON.parse(fs.readFileSync(path.join(root,table),"utf8"));
  const target = rows.find(r=>r[3]==="PR 工程与序列定位");
  assert.ok(target);
  for(const file of ["AGENTS.md","README.md","skills/chadian-video/SKILL.md"]){
    assert.match(fs.readFileSync(path.join(root,file),"utf8"),/\.md#pr-工程与序列定位\)/);
  }
  const dest=".agents/skills/"+target[2];
  const original=fs.readFileSync(path.join(root,dest),"utf8");
  write(root,dest,original.replace("## "+target[3],"## 旧标题"));
  assert.match(failedWithoutWrites(root).stderr,/Missing or ambiguous route heading/);
  write(root,dest,original+"\n## "+target[3]+"\n");
  assert.match(failedWithoutWrites(root).stderr,/Missing or ambiguous route heading/);
});
