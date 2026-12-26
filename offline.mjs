import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const core = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon.png",
  ...readdirSync("dist/assets").map((n) => "assets/" + n),
  ...[1, 2, 3, 4].map((n) => "art/hero" + n + ".webp"),
];
const hash = createHash("sha256");
hash.update(readFileSync("offline.mjs"));
for (const f of readdirSync("dist", { recursive: true, withFileTypes: true }))
  if (f.isFile()) hash.update(readFileSync(f.parentPath + "/" + f.name));
writeFileSync(
  "dist/sw.js",
  `
const prefix='wd-'+self.registration.scope+'-';const v=prefix+ '${hash.digest("hex")}'
self.oninstall=e=>e.waitUntil(caches.open(v).then(c=>c.addAll(${JSON.stringify(core)})))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==v).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
const r=e.request
if(!r.url.startsWith(self.registration.scope)||r.method!=='GET')return
e.respondWith(caches.open(v).then(async c=>{
const key=r.mode==='navigate'?self.registration.scope:r
return await c.match(key,{ignoreVary:true})||fetch(r).then(async res=>{if(res.ok&&r.url.endsWith('.webp'))await c.put(r,res.clone()).catch(()=>{});return res})
}))
}`,
);
