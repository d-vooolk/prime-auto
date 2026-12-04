import {
    APPEARANCE_LABELS,
    formatMonthDay,
    getActiveAppearance,
    getAppearanceSettings,
} from "@/lib/appearance";
import {HOLIDAY_THEME_LABELS} from "@/constants/holiday";
import AppearanceForm from "@/components/admin/AppearanceForm";

export const dynamic = "force-dynamic";

const REASON = {
    manual: "закреплено вручную",
    schedule: "по расписанию",
    default: "ни один праздничный период сейчас не действует",
};

const AppearancePage = () => {
    const settings = getAppearanceSettings();
    const active = getActiveAppearance();
    const ny = settings.newyear;

    return (
        <>
            <h1 className="a-h1">Внешний вид</h1>

            <section className="a-card">
                <h2 className="a-h2">Сейчас на сайте</h2>
                <p style={{margin: 0}}>
                    <strong>{APPEARANCE_LABELS[active.key]}</strong>
                    {active.holiday ? ` — ${HOLIDAY_THEME_LABELS[active.holiday]}` : ""}
                    {" "}<span className="a-note">({REASON[active.reason]})</span>
                </p>
                {settings.mode === "auto" && ny.auto ? (
                    <p className="a-note" style={{marginBottom: 0}}>
                        Новогоднее оформление включается каждый год с {formatMonthDay(ny.from)} по {formatMonthDay(ny.to)} включительно
                        (по Минску). Смена дня подхватывается в течение минуты.
                    </p>
                ) : null}
            </section>

            <AppearanceForm value={settings} />
        </>
    );
};

export default AppearancePage;
