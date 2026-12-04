import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, ".agents", "skills");
const target = path.join(root, "skills", "chadian-video");
const modules = [
  "creator-director",
  "creator-visual-style",
  "creator-specialized-craft",
  "creator-assets-and-ai-gen",
  "creator-production-tools",
];

const read = file => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, text.replace(/\r\n/g, "\n"), "utf8");
};

// 1. 同步五大模块源卡到安装包镜像（统一 LF，确保源卡与镜像字节一致）
for (const name of modules) {
  const src = path.join(source, name);
  const dst = path.join(target, "模块", name);
  const entrySrc = path.join(src, "模块入口.md");
  const entryBody = read(entrySrc);
  write(entrySrc, entryBody);
  write(path.join(dst, "模块入口.md"), entryBody);
  for (const item of fs.readdirSync(path.join(src, "references"), {withFileTypes: true})) {
    if (!item.isFile() || !item.name.endsWith(".md")) {
      throw Error("Review new resource type before bundling: " + item.name);
    }
    const refSrc = path.join(src, "references", item.name);
    const refBody = read(refSrc);
    write(refSrc, refBody);
    write(path.join(dst, "references", item.name), refBody);
  }
}

// 2. 用单一中文调用表同步 README / AGENTS / SKILL.md
const routes = JSON.parse(read(path.join(root, "scripts", "中文调用表.json")));
const destinations = [
  [path.join(root, "AGENTS.md"), "./.agents/skills/"],
  [path.join(root, "README.md"), "./.agents/skills/"],
  [path.join(target, "SKILL.md"), "./模块/"],
];
for (const [file, prefix] of destinations) {
  const rows = routes.map(([task, label, dest]) => {
    const normalized = dest.replace(/(^|\/)入口\.md$/, "$1模块入口.md");
    return "| " + task + " | [" + label + "](" + prefix + normalized + ") |";
  });
  const marker = /<!-- task-routes:start -->[\s\S]*?<!-- task-routes:end -->/;
  const prior = read(file);
  if (!marker.test(prior)) throw Error("Missing task routes markers: " + file);
  write(
    file,
    prior.replace(
      marker,
      ["<!-- task-routes:start -->", "| 想做什么 | 先看 |", "| --- | --- |", ...rows, "<!-- task-routes:end -->"].join("\n")
    )
  );
}

// 3. 从 AGENTS.md 生成安装包内共通规则.md，并修正顶层标题
const commonRaw = read(path.join(root, "AGENTS.md")).split("\n## 只读命中的任务入口")[0];
const commonFixed = commonRaw.replace(/^# 差点视频 Agent 入口(?=\n|$)/, "# 差点视频共通规则");
if (!commonFixed.startsWith("# 差点视频共通规则")) {
  throw Error("Failed to rewrite common rules H1 heading");
}
write(path.join(target, "共通规则.md"), commonFixed.trimEnd() + "\n");

function* walk(dir) {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(f);
    else yield f;
  }
}

// 4. 校验安装包内相对链接、越界引用、唯一安装入口与模块清单完整性
let nc = 0, nl = 0;
const bundleFiles = [...walk(target)].filter(f => f.endsWith(".md"));
const adj = new Map();
for (const file of bundleFiles) {
  nc++;
  const body = read(file);
  if (file.startsWith(path.join(target, "模块") + path.sep) && /\bAGENTS\.md\b/.test(body)) {
    throw Error("Out-of-bundle AGENTS.md mention inside module card: " + path.relative(root, file));
  }
  const neighbors = [];
  for (const m of body.matchAll(/\]\(<?([^<>()\s]+)>?\)/g)) {
    const url = m[1];
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(url)) continue;
    const resolved = path.resolve(path.dirname(file), decodeURIComponent(url.split(/[?#]/)[0]));
    if (!resolved.startsWith(target + path.sep) || !fs.existsSync(resolved)) {
      throw Error("Missing or out-of-bundle link: " + file + " -> " + url);
    }
    neighbors.push(resolved);
    nl++;
  }
  adj.set(file, neighbors);
}

// 5. BFS 校验：从 skills/chadian-video/SKILL.md 出发，包内所有 Markdown 均须可达（0 孤岛）
const skillEntry = path.join(target, "SKILL.md");
const visited = new Set([skillEntry]);
const queue = [skillEntry];
while (queue.length) {
  const cur = queue.shift();
  for (const nxt of adj.get(cur) || []) {
    if (!visited.has(nxt)) {
      visited.add(nxt);
      queue.push(nxt);
    }
  }
}
const unreachable = bundleFiles.filter(f => !visited.has(f)).map(f => path.relative(target, f));
if (unreachable.length) {
  throw Error("Unreachable island markdown(s) in bundle: " + unreachable.join(", "));
}

const actual = [...walk(root)].filter(f => path.basename(f).toUpperCase() === "SKILL.MD");
if (actual.length !== 1 || actual[0] !== skillEntry) {
  throw Error("Only skills/chadian-video/SKILL.md may be discoverable");
}

const expected = new Set(
  modules.flatMap(name => {
    const dir = path.join(target, "模块", name);
    return [
      path.join(dir, "模块入口.md"),
      ...fs.readdirSync(path.join(source, name, "references")).map(f => path.join(dir, "references", f)),
    ];
  })
);
for (const file of walk(path.join(target, "模块"))) {
  if (!expected.delete(file)) throw Error("Unexpected generated module file: " + file);
}
if (expected.size) throw Error("Generated module files missing");

console.log(
  JSON.stringify({
    markdown: nc,
    reachable: visited.size,
    islands: unreachable.length,
    localLinks: nl,
    routes: routes.length,
    modules: modules.length,
    installEntrypoints: actual.length,
  })
);
