import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";

const font = async (name) =>
  (
    await readFile(new URL(`../public/fonts/${name}.woff2`, import.meta.url))
  ).toString("base64");
const logo = (
  await readFile(new URL("../public/branding/logo-full.webp", import.meta.url))
).toString("base64");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.setContent(`<!doctype html><html><head><style>
    @font-face{font-family:DM;src:url(data:font/woff2;base64,${await font("dm-sans")})}
    @font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${await font("fraunces")})}
    *{box-sizing:border-box}body{margin:0;background:#fcfaf5;color:#244c3e;font-family:DM;width:1200px;height:630px;display:flex;align-items:center;padding:35px 45px;gap:55px}
    img{width:535px;height:550px;object-fit:contain;border-radius:18px}h1{font:48px/1.16 Fraunces;letter-spacing:-1.5px;margin:0 0 38px}p{font-size:23px;line-height:1.65;margin:0;color:#526558}.phone{margin-top:12px;font-size:27px;color:#244c3e}
  </style></head><body><img src="data:image/webp;base64,${logo}" alt="Children Universe logo"><div><h1>A little wonder.<br>A lot of love.</h1><p>Philadelphia daycare<br>2919 S 67th St</p><p class="phone">202 492 4898</p></div></body></html>`);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
  });
  await page.screenshot({
    path: new URL("../public/social-card.png", import.meta.url).pathname,
  });
  console.log(
    "Created public/social-card.png using the supplied business logo (1200 × 630)",
  );
} finally {
  await browser.close();
}
