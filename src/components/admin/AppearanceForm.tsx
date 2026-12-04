"use client";

import {useRouter} from "next/navigation";
import {useState, useTransition} from "react";
import {saveAppearanceAction, type ActionResult} from "@/app/admin/actions";
import type {AppearanceSettings, MonthDay} from "@/lib/appearance";

const SCHEDULE_MAX = 200; // как в src/lib/appearance.ts
import {HOLIDAY_THEME_LABELS, HOLIDAY_THEMES, type HolidayTheme} from "@/constants/holiday";

const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const MODES: {value: AppearanceSettings["mode"]; label: string; hint: string}[] = [
    {value: "auto", label: "Автоматически", hint: "Праздничное оформление включается по своим датам, в остальное время — стандартное."},
    {value: "standard", label: "Всегда стандартный", hint: "Расписание не действует, пока не вернёте «Автоматически»."},
    {value: "newyear", label: "Всегда новогодний", hint: "Например, чтобы включить раньше срока."},
];

const DatePicker = ({label, value, onChange}: {label: string; value: MonthDay; onChange: (value: MonthDay) => void}) => (
    <label className="a-field" style={{margin: 0}}>
        <span className="a-label">{label}</span>
        <span className="a-row" style={{flexWrap: "nowrap"}}>
            <select className="a-input" style={{width: 76}} value={value.day}
                    onChange={(event) => onChange({...value, day: Number(event.target.value)})}>
                {Array.from({length: DAYS_IN_MONTH[value.month - 1]}, (_, i) => i + 1).map((day) => (
                    <option key={day} value={day}>{day}</option>
                ))}
            </select>
            <select className="a-input" style={{width: 140}} value={value.month}
                    onChange={(event) => {
                        const month = Number(event.target.value);
                        // 31 января → февраль: число не больше, чем дней в месяце
                        onChange({month, day: Math.min(value.day, DAYS_IN_MONTH[month - 1])});
                    }}>
                {MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
            </select>
        </span>
    </label>
);

const AppearanceForm = ({value}: {value: AppearanceSettings}) => {
    const router = useRouter();
    const [form, setForm] = useState(value);
    const [result, setResult] = useState<ActionResult | null>(null);
    const [pending, startTransition] = useTransition();
    const ny = form.newyear;
    const setNy = (patch: Partial<AppearanceSettings["newyear"]>) => setForm({...form, newyear: {...ny, ...patch}});

    const save = () => startTransition(async () => {
        const res = await saveAppearanceAction(form);
        setResult(res);
        if (res.ok) router.refresh();
    });

    return (
        <>
            <section className="a-card">
                <h2 className="a-h2">Режим</h2>
                {MODES.map((mode) => (
                    <label key={mode.value} className="a-field" style={{display: "flex", gap: 8, alignItems: "flex-start"}}>
                        <input type="radio" name="appearance-mode" checked={form.mode === mode.value}
                               onChange={() => setForm({...form, mode: mode.value})} style={{marginTop: 3}} />
                        <span>
                            <span className="a-label" style={{margin: 0}}>{mode.label}</span>
                            <span className="a-hint">{mode.hint}</span>
                        </span>
                    </label>
                ))}
            </section>

            <section className="a-card">
                <h2 className="a-h2">Стандартный</h2>
                <p className="a-note" style={{marginBottom: 0}}>
                    Обычное оформление сайта. Действует всё время, кроме дней праздничных периодов, —
                    своих дат у него нет.
                </p>
            </section>

            <section className="a-card">
                <h2 className="a-h2">Новый год</h2>

                <label className="a-field" style={{display: "flex", gap: 8, alignItems: "center"}}>
                    <input type="checkbox" checked={ny.auto} onChange={(event) => setNy({auto: event.target.checked})} />
                    <span className="a-label" style={{margin: 0}}>Включать автоматически каждый год</span>
                </label>

                <div className="a-row" style={{gap: 20, marginBottom: 6, opacity: ny.auto ? 1 : .5}}>
                    <DatePicker label="С" value={ny.from} onChange={(from) => setNy({from})} />
                    <DatePicker label="По (включительно)" value={ny.to} onChange={(to) => setNy({to})} />
                </div>
                <p className="a-note">
                    Период может переходить через Новый год: «с 1 декабря по 14 января». Даты — по Минску,
                    повторяются каждый год.
                </p>

                <label className="a-field">
                    <span className="a-label">График в праздники</span>
                    <input className="a-input" maxLength={SCHEDULE_MAX} value={ny.schedule}
                           placeholder="Например: 31 декабря — до 15:00, 1–2 января — выходные"
                           onChange={(event) => setNy({schedule: event.target.value})} />
                    <span className="a-hint">Строка в футере рядом с «С наступающим!». Пусто — строки нет.</span>
                </label>

                <label className="a-field" style={{display: "flex", gap: 8, alignItems: "center"}}>
                    <input type="checkbox" checked={ny.peekers} onChange={(event) => setNy({peekers: event.target.checked})} />
                    <span className="a-label" style={{margin: 0}}>Персонажи выглядывают</span>
                    <a href="/?holiday=frost&peek=now" target="_blank" rel="noreferrer" className="a-note" style={{margin: 0}}>
                        посмотреть ↗
                    </a>
                </label>
                <p className="a-note" style={{marginTop: -8}}>
                    Санта, олень, эльф-механик, снеговик, пряничный человечек, пингвин, Щелкунчик и белый медведь
                    по очереди выглядывают из-за края экрана — каждые 5–10 секунд. «Посмотреть» — первый выглянет сразу.
                </p>

                <span className="a-label">Стиль</span>
                {HOLIDAY_THEMES.map((theme: HolidayTheme) => (
                    <label key={theme} className="a-field" style={{display: "flex", gap: 8, alignItems: "center", marginBottom: 8}}>
                        <input type="radio" name="newyear-style" checked={ny.style === theme} onChange={() => setNy({style: theme})} />
                        <span>{HOLIDAY_THEME_LABELS[theme]}</span>
                        <a href={`/?holiday=${theme}`} target="_blank" rel="noreferrer" className="a-note" style={{margin: 0}}>
                            посмотреть ↗
                        </a>
                    </label>
                ))}
                <p className="a-note" style={{marginBottom: 0}}>
                    «Посмотреть» открывает сайт с оформлением только у вас, ничего не меняя. Блок на странице
                    подарочного сертификата — в стиле Americana.
                </p>
            </section>

            <button type="button" className="a-btn a-btn-primary" disabled={pending} onClick={save}>
                {pending ? <span className="a-spin" /> : null} Сохранить
            </button>
            {result ? (result.ok
                ? <p className="a-success">{result.message}</p>
                : <p className="a-error" role="alert">{result.error}</p>) : null}
        </>
    );
};

export default AppearanceForm;
