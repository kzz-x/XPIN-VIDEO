import {createHash} from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {markdownLinks} from "./lib/markdown-links.mjs";

const root = fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
const bundle = "skills/chadian-video";
const generated = bundle + "/模块/";
const modules = ["creator-director", "creator-visual-style", "creator-specialized-craft", "creator-assets-and-ai-gen", "creator-production-tools"];
const excluded = new Set([".git", "node_modules"]);
const absolute = rel => path.join(root, ...rel.split("/"));
const text = (files, file) => {
  if (!files.has(file)) throw Error("Missing required file: " + file);
  return files.get(file).toString("utf8").replace(/\r\n/g, "\n");
};

// 不跟随符号链接；只在后面的明确生成范围内写入。
function inventory() {
  const files = new Map();
  const directories = new Set([""]);
  function walk(rel) {
    for (const entry of fs.readdirSync(absolute(rel), {withFileTypes: true})) {
      const key = rel ? rel + "/" + entry.name : entry.name;
      // 生成树内不能隐藏同名目录：整体替换前必须把其中的不明内容报出来。
      if (excluded.has(entry.name) && !key.startsWith(generated)) continue;
      if (entry.isSymbolicLink()) throw Error("Symlink is not supported; refusing to read or replace: " + key);
      if (entry.isDirectory()) { directories.add(key); walk(key); }
      else if (entry.isFile()) files.set(key, fs.readFileSync(absolute(key)));
      else throw Error("Unsupported filesystem entry: " + key);
    }
  }
  walk("");
  return {files, directories};
}

function assertManagedTree(snapshot) {
  // 历史生成目录只包含这五个模块和直接 Markdown 卡片；不删除不明人工目录或资产。
  for (const key of [...snapshot.files.keys(), ...snapshot.directories]) {
    if (!key.startsWith(generated)) continue;
    const [name, part, file, ...extra] = key.slice(generated.length).split("/");
    const directory = snapshot.directories.has(key);
    const valid = modules.includes(name) && !extra.length && (directory
      ? (!part || (part === "references" && !file))
      : ((part === "模块入口.md" && !file) || (part === "references" && file?.endsWith(".md"))));
    if (!valid) throw Error("Unmanaged entry inside generated modules; move or review it first: " + key);
  }
}

function candidateFor(snapshot) {
  assertManagedTree(snapshot);
  const files = new Map(snapshot.files);
  for (const key of files.keys()) if (key.startsWith(generated)) files.delete(key);
  for (const name of modules) {
    const source = ".agents/skills/" + name + "/";
    const entry = source + "模块入口.md";
    text(files, entry);
    files.set(generated + name + "/模块入口.md", files.get(entry));
    for (const [key, bytes] of snapshot.files) {
      if (!key.startsWith(source) || key === entry) continue;
      const remainder = key.slice(source.length);
      if (!/^references\/[^/]+\.md$/.test(remainder)) throw Error("Review new resource type before bundling: " + key);
      // 原始字节复制，不重写源卡；现有 LF 保持 LF，镜像与源卡始终一致。
      files.set(generated + name + "/" + remainder, bytes);
    }
  }
  const routes = JSON.parse(text(files, "scripts/中文调用表.json"));
  if (!Array.isArray(routes) || !routes.length) throw Error("Route table must be a nonempty array");
  for (const row of routes) {
    if (!Array.isArray(row) || ![3,4].includes(row.length) || row.some(value => typeof value !== "string" || !value || /[\r\n]/.test(value))) throw Error("Invalid route row");
    row[2] = row[2].replace(/(^|\/)入口\.md$/, "$1模块入口.md");
    if (/[\\\s?#<>()]/.test(row[2]) || path.posix.normalize(row[2]) !== row[2] || !modules.includes(row[2].split("/")[0]) || !files.has(".agents/skills/" + row[2])) throw Error("Invalid route destination: " + row[2]);
  }
  // 可选第四列为真实二级标题，解析时仅接受本表使用的字符。
  for (const row of routes) {
    if (row.length !== 4) continue;
    const part = row[3];
    if (!/^[a-zA-Z0-9\u4e00-\u9fff （）、]+$/.test(part)) throw Error("Invalid section: " + part);
    const slug = title => title.toLowerCase().replace(/[（）、]/g, "").replace(/ +/g,"-");
    const titles = text(files, ".agents/skills/" + row[2]).split("\n").filter(line => line.startsWith("## ")).map(line=>line.slice(3).trim());
    if (!titles.includes(part) || titles.filter(t=>slug(t)===slug(part)).length!==1) throw Error("Missing or ambiguous route heading: " + part);
    row[2] += "#" + slug(part);
  }
  const escape = value => value.replace(/([\\|\[\]])/g, "\\$1");
  for (const [file, prefix] of [["AGENTS.md", "./.agents/skills/"], ["README.md", "./.agents/skills/"], [bundle + "/SKILL.md", "./模块/"]]) {
    const before = text(files, file);
    const start = "<!-- task-routes:start -->", end = "<!-- task-routes:end -->";
    if (before.split(start).length !== 2 || before.split(end).length !== 2 || before.indexOf(start) > before.indexOf(end)) throw Error("Expected one task route block: " + file);
    const rows = routes.map(([task, label, dest]) => `| ${escape(task)} | [${escape(label)}](${prefix}${dest}) |`);
    files.set(file, Buffer.from(before.replace(/<!-- task-routes:start -->[\s\S]*?<!-- task-routes:end -->/, [start, "| 想做什么 | 先看 |", "| --- | --- |", ...rows, end].join("\n"))));
  }
  const agents = text(files, "AGENTS.md");
  const boundary = "\n## 只读命中的任务入口";
  if (!agents.includes(boundary)) throw Error("Missing common rules boundary in AGENTS.md");
  const common = agents.split(boundary)[0].replace(/^# 差点视频 Agent 入口(?=\n|$)/, "# 差点视频共通规则");
  if (!common.startsWith("# 差点视频共通规则\n")) throw Error("Failed to rewrite common rules heading");
  files.set(bundle + "/共通规则.md", Buffer.from(common.trimEnd() + "\n"));
  const sha = data => createHash("sha256").update(data).digest("hex");
  const stamp = bundle + "/version.sha256";
  const keys = [...files.keys()].filter(k => k.startsWith(bundle + "/") && k !== stamp).sort();
  files.set(stamp, Buffer.from(sha(keys.map(k => sha(files.get(k)) + "  " + k.slice(bundle.length + 1) + "\n").join("")) + "\n"));
  return {files, routes};
}

function validate(files, routes, originalDirectories) {
  const directories = new Set([...originalDirectories].filter(key => !key.startsWith(generated)));
  for (const key of files.keys()) {
    for (let parent = path.posix.dirname(key); parent !== "."; parent = path.posix.dirname(parent)) directories.add(parent);
  }
  const markdown = [...files.keys()].filter(file => file.toLowerCase().endsWith(".md"));
  const packageMarkdown = markdown.filter(file => file.startsWith(bundle + "/"));
  const adjacency = new Map();
  let allLinks = 0, packageLinks = 0;
  for (const file of markdown) {
    const body = text(files, file);
    if (file.startsWith(generated) && /\bAGENTS\.md\b/.test(body)) throw Error("Out-of-bundle AGENTS.md mention inside module card: " + file);
    const neighbors = [];
    for (const {url, line} of markdownLinks(body, file)) {
      if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(url)) continue;
      let relative;
      try { relative = decodeURIComponent(url.split(/[?#]/)[0]); }
      catch { throw Error(`${file}:${line}: malformed URL encoding: ${url}`); }
      if (relative.includes("\\") || relative.includes("\0") || relative.startsWith("/")) throw Error(`${file}:${line}: use a relative file path with forward slashes: ${url}`);
      const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(file), relative));
      const inBundle = file.startsWith(bundle + "/");
      if (resolved === ".." || resolved.startsWith("../") || (!files.has(resolved) && !directories.has(resolved)) || (inBundle && resolved !== bundle && !resolved.startsWith(bundle + "/"))) throw Error(`${file}:${line}: missing or out-of-scope link: ${url}`);
      neighbors.push(resolved);
      allLinks++;
      if (inBundle) packageLinks++;
    }
    adjacency.set(file, neighbors);
  }
  const skill = bundle + "/SKILL.md";
  const entries = [...files.keys()].filter(file => path.posix.basename(file).toUpperCase() === "SKILL.MD");
  if (entries.length !== 1 || entries[0] !== skill) throw Error("Only skills/chadian-video/SKILL.md may be discoverable");
  const visited = new Set([skill]);
  const queue = [skill];
  for (let i = 0; i < queue.length; i++) {
    for (const next of adjacency.get(queue[i]) || []) if (!visited.has(next)) { visited.add(next); queue.push(next); }
  }
  const islands = packageMarkdown.filter(file => !visited.has(file));
  if (islands.length) throw Error("Unreachable island markdown(s) in bundle: " + islands.join(", "));
  return {markdown: packageMarkdown.length, reachable: packageMarkdown.filter(file => visited.has(file)).length, islands: 0, localLinks: packageLinks, repositoryMarkdown: markdown.length, repositoryLocalLinks: allLinks, routes: routes.length, modules: modules.length, installEntrypoints: entries.length};
}

function changes(before, after) {
  const changed = [...after.keys()].filter(key => !before.has(key) || !before.get(key).equals(after.get(key)));
  const removed = [...before.keys()].filter(key => !after.has(key));
  return {changed, removed};
}

function publish(snapshot, candidate, delta) {
  const current = inventory();
  const concurrent = changes(snapshot.files, current.files);
  if (concurrent.changed.length || concurrent.removed.length || [...snapshot.directories].some(dir => !current.directories.has(dir)) || [...current.directories].some(dir => !snapshot.directories.has(dir))) throw Error("Repository changed during validation; retry from the current files");
  const moduleChanged = [...delta.changed, ...delta.removed].some(key => key.startsWith(generated));
  const operations = [];
  // 所有验证已经完成。暂存与备份在同一文件系统，失败按相反顺序回滚。
  const stage = fs.mkdtempSync(path.join(root, ".chadian-video-build-"));
  let cleanup = true;
  try {
    function prepare(destination, writeStage) {
      const staged = path.join(stage, "new-" + operations.length);
      const backup = path.join(stage, "old-" + operations.length);
      writeStage(staged);
      operations.push({destination, staged, backup, saved: false, installed: false});
    }
    if (moduleChanged) prepare(absolute(generated.slice(0, -1)), staged => {
      fs.mkdirSync(staged);
      for (const [key, bytes] of candidate) if (key.startsWith(generated)) {
        const destination = path.join(staged, ...key.slice(generated.length).split("/"));
        fs.mkdirSync(path.dirname(destination), {recursive: true});
        fs.writeFileSync(destination, bytes);
      }
    });
    for (const key of delta.changed.filter(key => !key.startsWith(generated))) {
      prepare(absolute(key), staged => {
        fs.writeFileSync(staged, candidate.get(key));
        if (fs.existsSync(absolute(key))) fs.chmodSync(staged, fs.statSync(absolute(key)).mode & 0o777);
      });
    }
    for (const operation of operations) {
      if (fs.existsSync(operation.destination)) {
        if (fs.lstatSync(operation.destination).isSymbolicLink()) throw Error("Refusing to replace a symlink: " + operation.destination);
        fs.renameSync(operation.destination, operation.backup);
        operation.saved = true;
      }
      fs.renameSync(operation.staged, operation.destination);
      operation.installed = true;
    }
  } catch (error) {
    for (const operation of operations.reverse()) {
      try {
        if (operation.installed) fs.rmSync(operation.destination, {recursive: true, force: true});
        if (operation.saved) fs.renameSync(operation.backup, operation.destination);
      } catch (rollbackError) {
        cleanup = false;
        error.message += `; rollback failed (${rollbackError.message}); recovery retained at ${stage}`;
      }
    }
    throw error;
  } finally {
    if (cleanup) fs.rmSync(stage, {recursive: true, force: true});
  }
}

try {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== "--check")) throw Error("Usage: node scripts/build-chadian-video.mjs [--check]");
  const check = args.includes("--check");
  const snapshot = inventory();
  const candidate = candidateFor(snapshot);
  const report = validate(candidate.files, candidate.routes, snapshot.directories);
  const delta = changes(snapshot.files, candidate.files);
  if (check && (delta.changed.length || delta.removed.length)) throw Error("Generated content is out of sync (no files written):\n" + [...delta.changed.map(file => "  update: " + file), ...delta.removed.map(file => "  remove: " + file)].join("\n"));
  if (!check && (delta.changed.length || delta.removed.length)) publish(snapshot, candidate.files, delta);
  console.log(JSON.stringify({...report, mode: check ? "check" : "build", changedFiles: delta.changed.length, removedFiles: delta.removed.length}));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
