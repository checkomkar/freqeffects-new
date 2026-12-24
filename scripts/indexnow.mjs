// Tells Bing (and other IndexNow search engines) that the site changed. Run after publishing: npm run indexnow
const site = 'https://freqeffects.com', key = 'ed56a7582bf4121f1a49c00016cfe8dc';
const xml = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length || !urlList.every((u) => u.startsWith(site))) throw new Error('The live sitemap does not look right, so nothing was sent.');
const live = await (await fetch(`${site}/${key}.txt`)).text();
if (live.trim() !== key) throw new Error('The key file is not on the live site yet. Publish first.');
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ host: new URL(site).host, key, urlList }) });
console.log(res.ok ? `Sent ${urlList.length} pages.` : `Refused: ${res.status} ${await res.text()}`);
process.exitCode = res.ok ? 0 : 1;
