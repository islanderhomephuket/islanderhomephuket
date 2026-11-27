// Tell Bing (and the other IndexNow engines) which URLs exist or changed.
// ChatGPT search draws on Bing's index, and Bing never had the sitemap.
//   node scripts/indexnow.mjs            -> every URL in the live sitemap
//   node scripts/indexnow.mjs /rent/x …  -> just these paths (after a publish)
import { readdirSync, readFileSync } from "node:fs";

const HOST = "www.islanderhomephuket.com";
const keyFile = readdirSync(new URL("../public/", import.meta.url)).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error("IndexNow key file missing from public/");
const key = readFileSync(new URL(`../public/${keyFile}`, import.meta.url), "utf8").trim();

let urls = process.argv.slice(2).map((p) => `https://${HOST}${p.startsWith("/") ? p : `/${p}`}`);
if (urls.length === 0) {
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

for (let i = 0; i < urls.length; i += 10000) {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList: urls.slice(i, i + 10000) }),
  });
  console.log(`IndexNow: ${urls.slice(i, i + 10000).length} URLs -> HTTP ${res.status} ${await res.text()}`);
}
