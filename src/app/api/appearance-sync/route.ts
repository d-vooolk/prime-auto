import {revalidatePath} from "next/cache";
import {purgeNginxCache} from "@/lib/revalidate";
import {appearanceSyncToken} from "@/lib/appearance-sync";

/*
  Перегенерация всех страниц при смене оформления по расписанию.
  revalidatePath работает только внутри запроса, поэтому фоновый таймер
  (src/lib/appearance-sync.ts) стучится сюда сам. Токен живёт в памяти
  процесса — снаружи этот адрес ничего не сделает.
*/
export const POST = async (request: Request) => {
    const token = request.headers.get("x-sync-token");
    if (!token || token !== appearanceSyncToken()) return new Response(null, {status: 404});
    revalidatePath("/", "layout");
    purgeNginxCache();
    return Response.json({ok: true});
};
