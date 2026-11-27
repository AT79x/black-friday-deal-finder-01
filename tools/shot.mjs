// Screenshot helper: drives the Playwright Chromium binary over CDP with
// node's built-in WebSocket, so a phone shot is a true 390 CSS px viewport
// (raw --window-size bottoms out wider than that in headless Chrome).
// Usage: node tools/shot.mjs <url> <width> <height> <out.png>
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";

const [url, width, height, out] = process.argv.slice(2);
const W = Number(width);
const H = Number(height);
const CHROME = process.env.CHROME ?? `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const PORT = 9333;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, [
  "--headless=new",
  "--no-sandbox",
  "--disable-gpu",
  `--remote-debugging-port=${PORT}`,
  "--user-data-dir=/tmp/cr-shot-tool",
  "about:blank",
], { stdio: "ignore" });

try {
  let version = null;
  for (let i = 0; i < 50 && !version; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) version = await res.json();
    } catch { /* not up yet */ }
    if (!version) await sleep(200);
  }
  if (!version) throw new Error("Chromium did not start its debugger");

  const created = await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const target = await created.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let id = 0;
  const pending = new Map();
  const events = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method) {
      events.push(msg.method);
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const mid = ++id;
      pending.set(mid, resolve);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: W < 600 });
  await send("Page.navigate", { url });
  for (let i = 0; i < 50 && !events.includes("Page.loadEventFired"); i++) await sleep(100);
  await sleep(900); // let the module scripts render
  const shot = await send("Page.captureScreenshot", { format: "png" });
  if (!shot.result?.data) throw new Error("no screenshot data: " + JSON.stringify(shot).slice(0, 200));
  writeFileSync(out, Buffer.from(shot.result.data, "base64"));
  console.log(`wrote ${out} (${W}x${H})`);
  ws.close();
} finally {
  chrome.kill("SIGKILL");
}
