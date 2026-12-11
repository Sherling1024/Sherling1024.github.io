/**
 * 线上 / 本地首页一致性闭环测试（只测首页渲染，不涉及业务逻辑）
 *
 * 做法：同一个无头 Edge 会话里，用相同视口分别打开线上与本地首页，
 *       1) 比对关键计算样式（字体、字号、栅格、留白、页脚位置）
 *       2) 整页截图做逐字节比较（同浏览器同视口，渲染一致时 PNG 字节相同）
 *
 * 用法：
 *   node deploy/check-parity.mjs
 *   node deploy/check-parity.mjs --local http://localhost:4321 --live https://sherling1024.github.io
 *   VIEWPORTS=1600x1000,1366x1000,1680x960 node deploy/check-parity.mjs
 *
 * 退出码：0 = 全部一致；1 = 有不一致（会打印差异字段并保存截图到 .shots/parity/）。
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const arg = (name, fallback) => {
  const i = process.argv.indexOf("--" + name);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};

const LOCAL = arg("local", "http://localhost:4321");
const LIVE = arg("live", "https://sherling1024.github.io");
const VIEWPORTS = (process.env.VIEWPORTS || "1600x1000,1366x1000,1680x960")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)
  .map((s) => s.split("x").map(Number));

const EDGE = process.env.EDGE_BIN || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const PORT = 9341;
const OUT = resolve(".shots/parity");
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn(EDGE, ["--headless=new", "--no-sandbox", "--disable-gpu",
  `--remote-debugging-port=${PORT}`, "--user-data-dir=D:\\Temp\\edge-parity", "about:blank"], { stdio: "ignore" });

let version;
for (let i = 0; i < 60; i++) {
  try { version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); break; } catch { await sleep(250); }
}
if (!version) { console.error("无法启动 Edge 调试端口"); process.exit(2); }

const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let msgId = 0;
const pending = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
};
const send = (method, params = {}) => new Promise((res, rej) => {
  const id = ++msgId;
  pending.set(id, (m) => (m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result)));
  ws.send(JSON.stringify({ id, method, params }));
});

const styleExpr = `(() => {
  const one = (sel, props) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const o = { rect: [r.x, r.y, r.width, r.height].map((n) => Math.round(n)).join(",") };
    for (const k of props) o[k] = cs[k];
    return o;
  };
  return JSON.stringify({
    iw: innerWidth, ih: innerHeight, dpr: devicePixelRatio, zoom: visualViewport ? visualViewport.scale : null,
    bodyFont: getComputedStyle(document.body).fontSize,
    bodyFamily: getComputedStyle(document.body).fontFamily,
    h1: one("h1", ["fontSize", "lineHeight", "fontWeight", "letterSpacing"]),
    wrap: one(".wrap", ["width"]),
    grid: one(".home-grid", ["gridTemplateColumns", "gap"]),
    foot: one(".site-foot", ["paddingTop"]),
    main: one("main", ["justifyContent"]),
    docH: document.documentElement.scrollHeight
  });
})()`;

await send("Page.enable");
const results = {};
let failures = 0;

for (const [w, h] of VIEWPORTS) {
  const tag = `${w}x${h}`;
  for (const [name, base] of [["live", LIVE], ["local", LOCAL]]) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: `${base}/?parity=${Date.now()}` });
    await sleep(1800);
    const st = await send("Runtime.evaluate", { expression: styleExpr, returnByValue: true });
    const shot = await send("Page.captureScreenshot", { format: "png" });
    const buf = Buffer.from(shot.data, "base64");
    writeFileSync(`${OUT}/${name}-${tag}.png`, buf);
    results[`${name}-${tag}`] = { style: JSON.parse(st.result.value), hash: createHash("sha256").update(buf).digest("hex") };
  }
  const live = results[`live-${tag}`], local = results[`local-${tag}`];
  const styleEqual = JSON.stringify(live.style) === JSON.stringify(local.style);
  const pixelEqual = live.hash === local.hash;
  if (!styleEqual) {
    failures++;
    const keys = new Set([...Object.keys(live.style), ...Object.keys(local.style)]);
    for (const k of keys) {
      const a = JSON.stringify(live.style[k]), b = JSON.stringify(local.style[k]);
      if (a !== b) console.log(`  [${tag}] style diff ${k}: live=${a} local=${b}`);
    }
  }
  if (!pixelEqual) failures++;
  console.log(`${tag}  style=${styleEqual ? "SAME" : "DIFF"}  pixels=${pixelEqual ? "SAME" : "DIFF"}  (${live.hash.slice(0, 12)} vs ${local.hash.slice(0, 12)})`);
}

ws.close();
proc.kill();
if (failures) {
  console.error(`\nFAIL：${failures} 处不一致，截图在 ${OUT}`);
  process.exit(1);
}
console.log(`\nPASS：${VIEWPORTS.length} 个视口下线上首页与本地首页逐字节一致，截图在 ${OUT}`);
