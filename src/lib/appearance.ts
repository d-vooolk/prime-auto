import {getSetting, setSetting} from "./db";
import {HOLIDAY_THEMES, type HolidayTheme} from "@/constants/holiday";

/*
  Внешний вид сайта — правится в админке («Внешний вид»).

  Есть стандартное оформление и сезонные: пока одно, «Новый год». У
  сезонного свой период «с дд.мм по дд.мм», он повторяется каждый год
  (может переходить через Новый год: с 1 декабря по 14 января). Когда ни
  один период не действует — стандартное. Режим можно и закрепить вручную:
  «всегда стандартный» или «всегда новогодний».

  Даты — по Минску. Страницы сайта собраны заранее, поэтому при смене
  оформления их нужно перегенерировать: после сохранения в админке это
  делает действие, при наступлении даты — фоновый таймер
  (syncAppearance из src/instrumentation.ts).
*/

export interface MonthDay {
    day: number;
    month: number;
}

export interface SeasonalSettings {
    auto: boolean;
    from: MonthDay;
    to: MonthDay;
}

export type AppearanceKey = "standard" | "newyear";

export interface AppearanceSettings {
    /** auto — по расписанию, иначе закреплённое оформление */
    mode: "auto" | AppearanceKey;
    newyear: SeasonalSettings & {
        style: HolidayTheme;
        /** график работы в праздники — строкой в футере; пусто — строки нет */
        schedule: string;
        /** изредка выглядывают Санта, олень и эльф (HolidayPeekers) */
        peekers: boolean;
    };
}

export const APPEARANCE_LABELS: Record<AppearanceKey, string> = {
    standard: "Стандартный",
    newyear: "Новый год",
};

export const DEFAULT_APPEARANCE: AppearanceSettings = {
    mode: "auto",
    newyear: {auto: true, from: {day: 1, month: 12}, to: {day: 14, month: 1}, style: "frost", schedule: "", peekers: true},
};

const SETTINGS_KEY = "appearance";
const LAST_KEY = "appearance_last";

export const SCHEDULE_MAX = 200;

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const isValidMonthDay = (value: unknown): value is MonthDay => {
    const v = value as MonthDay;
    return Boolean(v) && Number.isInteger(v.month) && v.month >= 1 && v.month <= 12
        && Number.isInteger(v.day) && v.day >= 1 && v.day <= DAYS_IN_MONTH[v.month - 1];
};

/** Проверка того, что пришло из формы; строка с ошибкой или null */
export const validateAppearance = (value: AppearanceSettings): string | null => {
    if (!value || !["auto", "standard", "newyear"].includes(value.mode)) return "Неизвестный режим";
    const ny = value.newyear;
    if (!ny) return "Нет настроек «Новый год»";
    if (!isValidMonthDay(ny.from) || !isValidMonthDay(ny.to)) return "Неверная дата периода «Новый год»";
    if (ny.schedule !== undefined && (typeof ny.schedule !== "string" || ny.schedule.length > SCHEDULE_MAX)) {
        return `График в праздники — не длиннее ${SCHEDULE_MAX} символов`;
    }
    return null;
};

export const getAppearanceSettings = (): AppearanceSettings => {
    try {
        const saved = JSON.parse(getSetting(SETTINGS_KEY) ?? "null") as AppearanceSettings | null;
        if (saved && !validateAppearance(saved)) {
            const ny = saved.newyear;
            return {
                ...saved,
                newyear: {
                    ...ny,
                    auto: Boolean(ny.auto),
                    // стили бывали и другие — неизвестный заменяем на действующий
                    style: HOLIDAY_THEMES.includes(ny.style) ? ny.style : DEFAULT_APPEARANCE.newyear.style,
                    schedule: ny.schedule ?? "",
                    peekers: ny.peekers ?? DEFAULT_APPEARANCE.newyear.peekers,
                },
            };
        }
    } catch {
        // испорченная запись — работаем по умолчанию
    }
    return DEFAULT_APPEARANCE;
};

export const saveAppearanceSettings = (value: AppearanceSettings): void => {
    setSetting(SETTINGS_KEY, JSON.stringify(value));
};

/** Сегодняшние месяц и число по Минску */
const minskMonthDay = (now: Date): MonthDay => {
    const parts = new Intl.DateTimeFormat("en-GB", {timeZone: "Europe/Minsk", day: "numeric", month: "numeric"}).formatToParts(now);
    const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    return {day: get("day"), month: get("month")};
};

const key = (value: MonthDay) => value.month * 100 + value.day;

export const inPeriod = (today: MonthDay, from: MonthDay, to: MonthDay): boolean => {
    const t = key(today);
    const a = key(from);
    const b = key(to);
    // период через Новый год: с декабря по январь
    return a <= b ? t >= a && t <= b : t >= a || t <= b;
};

export interface ActiveAppearance {
    key: AppearanceKey;
    /** стиль новогоднего оформления, если оно включено */
    holiday: HolidayTheme | null;
    /** почему включено именно это — для админки */
    reason: "manual" | "schedule" | "default";
}

export const getActiveAppearance = (now: Date = new Date()): ActiveAppearance => {
    let settings: AppearanceSettings;
    try {
        settings = getAppearanceSettings();
    } catch {
        // база недоступна (например, при сборке без каталога var) — стандартное
        return {key: "standard", holiday: null, reason: "default"};
    }

    const ny = settings.newyear;
    if (settings.mode === "newyear") return {key: "newyear", holiday: ny.style, reason: "manual"};
    if (settings.mode === "standard") return {key: "standard", holiday: null, reason: "manual"};
    if (ny.auto && inPeriod(minskMonthDay(now), ny.from, ny.to)) return {key: "newyear", holiday: ny.style, reason: "schedule"};
    return {key: "standard", holiday: null, reason: "default"};
};

/**
 * Атрибуты для <html> сайта: data-holiday — стиль, если праздничное
 * оформление включено; data-holiday-peek — если персонажи разрешены
 * (ставится и вне праздников, чтобы работал предпросмотр ?holiday=…).
 */
export const holidayHtmlAttributes = (): Record<string, string | undefined> => {
    const active = getActiveAppearance();
    let peek = false;
    try {
        peek = getAppearanceSettings().newyear.peekers;
    } catch {
        // база недоступна — без персонажей
    }
    return {
        "data-holiday": active.holiday ?? undefined,
        "data-holiday-peek": peek ? "1" : undefined,
    };
};

/** Короткая подпись текущего оформления: «newyear:lights» или «standard» */
const signature = (active: ActiveAppearance) => (active.holiday ? `${active.key}:${active.holiday}` : active.key);

/**
 * Запомнить, какое оформление сейчас на сайте. true — если оно изменилось
 * с прошлого раза и страницы пора перегенерировать.
 */
export const markAppearance = (active: ActiveAppearance = getActiveAppearance()): boolean => {
    const current = signature(active);
    if (getSetting(LAST_KEY) === current) return false;
    setSetting(LAST_KEY, current);
    return true;
};

export const formatMonthDay = (value: MonthDay): string =>
    `${value.day} ${["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"][value.month - 1]}`;
