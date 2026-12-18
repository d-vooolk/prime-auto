/*
  IndexNow (indexnow.org) — сообщить Яндексу и Bing, что страница появилась,
  изменилась или удалена, не дожидаясь, пока они перечитают sitemap.

  Зачем: Яндекс в декабре 2026 читал наш sitemap последний раз 09.10 (64 адреса
  из 160), а поисковый бот ChatGPT, который берёт индекс у Bing, ходит только
  на главную. Новая статья в день публикации — уже в очереди обхода у обоих.

  Ключ публичный по смыслу протокола: поисковик скачивает файл
  /<ключ>.txt и сверяет содержимое. Файл — public/<ключ>.txt, менять вместе.

  Вызывают: src/lib/revalidate.ts (правка, публикация, снятие статьи) и
  scripts/indexnow.mjs (все адреса sitemap или изменённые с даты — после
  деплоя). Шлём только с боевого сервера: с ноутбука разработчика пинговать
  поисковики нечем и незачем.
*/

export const INDEXNOW_KEY = "5b4e4e1d22f3b4c09288ef94cbe6da0c";

const SITE_URL = "https://prime-auto.by";
const HOST = new URL(SITE_URL).host;

// Яндекс и Bing делятся адресами с остальными участниками IndexNow, но
// по разу каждому — надёжнее: если один не перешлёт, второй всё равно узнает
const ENDPOINTS = ["https://yandex.com/indexnow", "https://www.bing.com/indexnow"];

// Ограничение протокола — 10 000 адресов за запрос
const BATCH = 10000;

/**
 * Отправить адреса. Принимает пути ("/stati/…") или полные адреса нашего сайта.
 * Возвращает ответы поисковиков; ошибки не бросает — пинг не должен ломать
 * публикацию.
 *
 * @param {string[]} paths
 * @returns {Promise<{endpoint: string, status: number | string}[]>}
 */
export async function submitIndexNow(paths) {
  const urls = [...new Set(paths.filter(Boolean).map((p) => (p.startsWith("http") ? p : `${SITE_URL}${p}`)))].filter(
    (url) => new URL(url).host === HOST,
  );
  if (!urls.length) return [];
  const results = [];
  for (let i = 0; i < urls.length; i += BATCH) {
    const body = JSON.stringify({
      host: HOST,
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
      urlList: urls.slice(i, i + BATCH),
    });
    for (const endpoint of ENDPOINTS) {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json; charset=utf-8" },
          body,
          signal: AbortSignal.timeout(20000),
        });
        results.push({ endpoint, status: response.status });
      } catch (error) {
        results.push({ endpoint, status: error instanceof Error ? error.message : String(error) });
      }
    }
  }
  return results;
}

/**
 * Пинг из приложения: в фоне, только в продакшене, итог — в лог.
 *
 * @param {string[]} paths
 */
export function notifyIndexNow(paths) {
  if (process.env.NODE_ENV !== "production") return;
  submitIndexNow(paths).then(
    (results) => console.log(`[indexnow] ${paths.join(", ")}: ${results.map((r) => `${new URL(r.endpoint).host} ${r.status}`).join(", ")}`),
    (error) => console.error("[indexnow]", error),
  );
}
