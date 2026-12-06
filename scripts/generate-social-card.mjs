import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";

const font = async (name) =>
  (
    await readFile(new URL(`../public/fonts/${name}.woff2`, import.meta.url))
  ).toString("base64");
const logo = await readFile(
  new URL("../public/favicon.svg", import.meta.url),
  "utf8",
);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.setContent(`<!doctype html><html><head><style>
    @font-face{font-family:DM;src:url(data:font/woff2;base64,${await font("dm-sans")})}
    @font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${await font("fraunces")})}
    @font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${await font("fraunces-italic")});font-style:italic}
    *{box-sizing:border-box}body{margin:0;background:#fcfaf5;color:#244c3e;font-family:DM;padding:55px 65px;width:1200px;height:630px;overflow:hidden}
    .logo{display:flex;align-items:center;gap:14px;font:31px Fraunces}.logo svg{width:64px;height:64px}h1{font:78px/1.08 Fraunces;letter-spacing:-4px;margin:55px 0 25px}em{color:#55755e}p{font-size:22px;color:#5e6860}.bottom{position:absolute;bottom:46px;font-size:16px;letter-spacing:1px}.art{position:absolute;right:50px;top:115px;width:400px;height:400px}.art svg{width:100%;height:100%}.label{position:absolute;right:63px;bottom:87px;background:#f6c19e;padding:15px 23px;transform:rotate(-6deg);font:24px Fraunces;border-radius:6px}
  </style></head><body><div class="logo">${logo}<span>Children Universe</span></div><h1>Little people.<br>Big <em>possibilities.</em></h1><p>A little wonder. A lot of love.</p><div class="bottom">PHILADELPHIA DAYCARE · 202 492 4898</div><div class="art"><svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="145" fill="#e0e7d8"/><circle cx="200" cy="200" r="100" fill="#f6be7b"/><ellipse cx="200" cy="205" rx="185" ry="56" fill="none" stroke="#244c3e" stroke-width="5" transform="rotate(-28 200 205)"/><circle cx="171" cy="186" r="7" fill="#244c3e"/><circle cx="224" cy="186" r="7" fill="#244c3e"/><path d="M178 226q23 20 45-3" stroke="#244c3e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M322 37v35m-17-17h34M62 294v27m-14-13h28" stroke="#244c3e" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="87" r="10" fill="#ac91b9"/></svg></div><div class="label">Little minds. A whole lot of wonder.</div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: new URL("../public/social-card.png", import.meta.url).pathname,
  });
  console.log("Created public/social-card.png (1200 × 630)");
} finally {
  await browser.close();
}
