import crypto from "node:crypto";
import {getActiveAppearance, markAppearance} from "./appearance";

/*
  Смена оформления по датам (src/lib/appearance.ts). Таймер из
  src/instrumentation.ts раз в минуту сверяет, какое оформление должно быть
  сейчас, и если оно сменилось — просит сервер перегенерировать страницы
  (через /api/appearance-sync: revalidatePath вне запроса не работает).

  Первая проверка после запуска процесса обновляет страницы всегда: при
  сборке оформление могло посчитаться по пустой базе.
*/

const globalForSync = globalThis as unknown as {__appearanceSyncToken?: string; __appearanceSynced?: boolean};

export const appearanceSyncToken = (): string => {
    globalForSync.__appearanceSyncToken ??= crypto.randomBytes(24).toString("hex");
    return globalForSync.__appearanceSyncToken;
};

export const syncAppearance = (): void => {
    const changed = markAppearance(getActiveAppearance());
    if (!changed && globalForSync.__appearanceSynced) return;

    const port = process.env.PORT || "3000";
    fetch(`http://127.0.0.1:${port}/api/appearance-sync`, {
        method: "POST",
        headers: {"x-sync-token": appearanceSyncToken()},
    })
        .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            globalForSync.__appearanceSynced = true;
            if (changed) console.log("[appearance] оформление сменилось, страницы обновлены");
        })
        .catch((error) => console.error("[appearance] не удалось обновить страницы:", (error as Error).message));
};
