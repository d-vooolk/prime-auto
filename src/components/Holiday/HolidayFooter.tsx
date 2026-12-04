import Link from "next/link";
import {NAVIGATION_URL} from "@/constants/navigation";
import {getAppearanceSettings} from "@/lib/appearance";
import './holiday.css';

/*
  Верх футера в праздники: поздравление, график работы и ссылка на
  сертификат. Кромка над ним — по стилю (holiday.css). График задаётся
  в админке («Внешний вид» → «Новый год»); пока поле пустое, строки нет —
  часы работы не выдумываем.
*/
const HolidayFooter = () => {
    let schedule = "";
    try {
        schedule = getAppearanceSettings().newyear.schedule;
    } catch {
        // база недоступна — без графика
    }

    return (
        <div className="holiday-only holiday-any holiday-footer">
            <div className="holiday-footer-greeting">
                <span className="holiday-footer-script">С наступающим!</span>
                {schedule ? <span className="holiday-footer-schedule">{schedule}</span> : null}
                <Link href={NAVIGATION_URL.sertifikat} className="holiday-footer-link">
                    Сертификат в подарок <span aria-hidden="true">→</span>
                </Link>
            </div>
        </div>
    );
};

export default HolidayFooter;
