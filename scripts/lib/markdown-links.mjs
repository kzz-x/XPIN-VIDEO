// 本仓链接语法：内联链接/图片，以及完整、折叠和快捷引用。目标及引用定义单行；
// 支持 <含空格路径>、转义括号和可选标题。HTML 链接、多行目标/定义显式拒绝。
const blank = value => value.replace(/[^\n]/g, " ");
const escaped = (source, index) => {
  let count = 0;
  while (index > 0 && source[--index] === "\\") count++;
  return count % 2 === 1;
};
const unescape = value => value.replace(/\\([!-/:-@\[-`{-~])/g, "$1");
const referenceKey = value => unescape(value).trim().replace(/\s+/g, " ").toLowerCase();

function visibleMarkdown(source) {
  let fence = null;
  let indented = false;
  let blankBefore = true;
  let listContext = false;
  let result = source.split(/(?<=\n)/).map(line => {
    const normalized = line.replace(/^ {0,3}(?:> ?)+/, "");
    const marker = normalized.match(/^\s*(?:(?:[-+*]|\d+[.)])\s+)?(`{3,}|~{3,})([^\n]*)\n?$/);
    if (fence) {
      if (new RegExp("^\\s*" + fence.char + "{" + fence.length + ",}\\s*$").test(normalized)) fence = null;
      return blank(line);
    }
    if (marker && (marker[1][0] === "~" || !marker[2].includes("`"))) { fence = {char: marker[1][0], length: marker[1].length}; return blank(line); }
    const isBlank = /^\s*$/.test(normalized);
    const startsList = /^\s*(?:[-+*]|\d+[.)])\s+/.test(normalized);
    if (startsList) listContext = true;
    else if (!isBlank && !/^\s/.test(normalized)) listContext = false;
    if (/^(?: {4}|\t)/.test(normalized) && (indented || (blankBefore && !listContext))) {
      indented = true;
      blankBefore = isBlank;
      return blank(line);
    }
    if (!isBlank) indented = false;
    blankBefore = isBlank;
    return line;
  }).join("");
  // JS 索引按 UTF-16；用 split 保留与原字符串相同的位置。
  const chars = result.split("");
  for (let index = 0; index < result.length; index++) {
    // 按出现顺序识别代码和注释，避免行内代码里的 <!-- 吞掉后面的真实链接。
    if (result.startsWith("<!--", index) && !escaped(result, index)) {
      const close = result.indexOf("-->", index + 4);
      const end = close < 0 ? result.length : close + 3;
      for (let cursor = index; cursor < end; cursor++) if (chars[cursor] !== "\n") chars[cursor] = " ";
      index = end - 1;
      continue;
    }
    if (result[index] !== "`" || escaped(result, index)) continue;
    let end = index;
    while (result[end] === "`") end++;
    const run = result.slice(index, end);
    let close = result.indexOf(run, end);
    while (close >= 0 && (result[close - 1] === "`" || result[close + run.length] === "`")) close = result.indexOf(run, close + run.length);
    if (close < 0) { index = end - 1; continue; }
    for (let cursor = index; cursor < close + run.length; cursor++) if (chars[cursor] !== "\n") chars[cursor] = " ";
    index = close + run.length - 1;
  }
  return chars.join("");
}

function destination(input, fail) {
  if (input.includes("\n")) fail("link destinations and reference definitions must fit on one line");
  let rest = input.trim();
  let end = 0;
  let value = "";
  if (rest.startsWith("<")) {
    end = 1;
    while (end < rest.length && (rest[end] !== ">" || escaped(rest, end))) end++;
    if (end === rest.length) fail("unclosed angle-bracket link destination");
    value = rest.slice(1, end++);
  } else {
    let depth = 0;
    while (end < rest.length) {
      const char = rest[end];
      if (char === "\\" && end + 1 < rest.length) { end += 2; continue; }
      if (/\s/.test(char) && depth === 0) break;
      if (char === "(") depth++;
      if (char === ")" && --depth < 0) fail("unbalanced link destination");
      end++;
    }
    if (depth) fail("unbalanced link destination");
    value = rest.slice(0, end);
  }
  rest = rest.slice(end).trim();
  if (rest && !/^(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\((?:[^()\\]|\\.)*\))$/.test(rest)) fail("unsupported link title or destination; use <path> for spaces");
  return unescape(value).replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, name) => {
    if (name[0] === "#") {
      const number = name[1]?.toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      if (number <= 0 || number > 0x10ffff) fail("invalid numeric entity in link destination");
      return String.fromCodePoint(number);
    }
    const known = {amp: "&", lt: "<", gt: ">", quot: '"', apos: "'"};
    if (!(name in known)) fail("unsupported named entity in link; use percent encoding: " + entity);
    return known[name];
  });
}

export function markdownLinks(source, file = "Markdown") {
  let visible = visibleMarkdown(source.replace(/\r\n/g, "\n"));
  const lineAt = index => visible.slice(0, index).split("\n").length;
  const failAt = index => message => { throw Error(`${file}:${lineAt(index)}: ${message}`); };
  if (/<[a-z][^>]*\b(?:href|src)\s*=/i.test(visible)) throw Error(`${file}: HTML links/images are not supported; use Markdown links`);
  const references = new Map();
  visible = visible.replace(/^(?: {0,3}> ?)*[ \t]{0,3}\[((?:\\[^\n]|[^\]\\])+)\]:([^\n]*)/gm, (match, label, target, offset) => {
    if (label.includes("\n")) failAt(offset)("multiline reference definitions are not supported; put the label and destination on one line");
    if (!target.trim()) failAt(offset)("reference definitions must include the destination on the same line");
    const key = referenceKey(label);
    if (references.has(key)) failAt(offset)("duplicate reference definition: " + label);
    references.set(key, destination(target, failAt(offset)));
    return blank(match);
  });
  const chars = visible.split("");
  const links = [];
  function closeBracket(start) {
    let depth = 1;
    for (let index = start + 1; index < visible.length; index++) {
      if (escaped(visible, index)) continue;
      if (visible[index] === "[") depth++;
      if (visible[index] === "]" && --depth === 0) return index;
    }
    return -1;
  }
  for (let index = 0; index < visible.length; index++) {
    if (chars[index] !== "[" || escaped(visible, index)) continue;
    const end = closeBracket(index);
    if (end < 0) continue;
    const label = visible.slice(index + 1, end);
    const next = end + 1;
    if (visible[next] === "(") {
      let depth = 1, cursor = next + 1, angle = false, quote = null;
      for (; cursor < visible.length; cursor++) {
        const char = visible[cursor];
        if (escaped(visible, cursor)) continue;
        if (quote) { if (char === quote) quote = null; continue; }
        if (angle) { if (char === ">") angle = false; continue; }
        if (char === "<") angle = true;
        else if ((char === '"' || char === "'") && /\s/.test(visible[cursor - 1])) quote = char;
        else if (char === "(") depth++;
        else if (char === ")" && --depth === 0) break;
      }
      if (cursor === visible.length) failAt(index)("unclosed inline link");
      links.push({url: destination(visible.slice(next + 1, cursor), failAt(index)), line: lineAt(index)});
      for (let mask = next; mask <= cursor; mask++) if (chars[mask] !== "\n") chars[mask] = " ";
    } else if (visible[next] === "[") {
      const close = closeBracket(next);
      if (close < 0) failAt(index)("unclosed reference link");
      const key = referenceKey(visible.slice(next + 1, close) || label);
      if (!references.has(key)) failAt(index)("undefined link reference: " + key);
      links.push({url: references.get(key), line: lineAt(index)});
      for (let mask = next; mask <= close; mask++) if (chars[mask] !== "\n") chars[mask] = " ";
    } else if (references.has(referenceKey(label))) {
      links.push({url: references.get(referenceKey(label)), line: lineAt(index)});
    }
  }
  return links;
}
