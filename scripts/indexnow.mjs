#!/usr/bin/env node
/*
  IndexNow для страниц из sitemap: node scripts/indexnow.mjs [--all | --changed | --since ГГГГ-ММ-ДД]

  --changed (по умолчанию; так зовёт deploy.sh после переключения) — адреса,
    у которых дата в sitemap не раньше прошлого запуска. Дата запуска — в
    var/indexnow-last.txt; при первом запуске — все адреса.
  --all — все адреса sitemap (разово, когда поисковики отстали).
  --since — изменённые с указанной даты.

  Статьи сюда не нужны: о них сообщает сам сайт при публикации и правке
  (src/lib/revalidate.ts). Скрипт — для страниц из кода, которые меняются
  деплоем: у них дата в sitemap — поле updated в src/app/sitemap.ts.
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { submitIndexNow } from "../src/lib/indexnow.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STATE_FILE = path.join(ROOT, "var", "indexnow-last.txt");
const SITEMAP = "https://prime-auto.by/sitemap.xml";

const args = process.argv.slice(2);
const today = new Date().toISOString().slice(0, 10);
let since = "";
if (args.includes("--since")) since = args[args.indexOf("--since") + 1] ?? "";
else if (!args.includes("--all")) since = fs.existsSync(STATE_FILE) ? fs.readFileSync(STATE_FILE, "utf8").trim() : "";

const xml = await (await fetch(SITEMAP, { signal: AbortSignal.timeout(30000) })).text();
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
  loc: block.match(/<loc>(.*?)<\/loc>/)?.[1] ?? "",
  lastmod: block.match(/<lastmod>(.*?)<\/lastmod>/)?.[1]?.slice(0, 10) ?? "",
}));
const urls = entries.filter((entry) => entry.loc && (!since || entry.lastmod >= since)).map((entry) => entry.loc);

const stamp = new Date().toISOString();
if (!urls.length) {
  console.log(`${stamp} IndexNow: изменённых адресов нет (с ${since || "начала"}, в sitemap ${entries.length})`);
} else {
  const results = await submitIndexNow(urls);
  console.log(
    `${stamp} IndexNow: ${urls.length} из ${entries.length} адресов (с ${since || "начала"}) — ` +
      results.map((r) => `${new URL(r.endpoint).host} ${r.status}`).join(", "),
  );
  // 200 и 202 — приняли; остальное — повторим в следующий раз, дату не двигаем
  if (!results.every((r) => r.status === 200 || r.status === 202)) process.exit(1);
}
fs.writeFileSync(STATE_FILE, `${today}\n`);
