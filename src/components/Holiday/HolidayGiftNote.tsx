import Link from "next/link";
import {NAVIGATION_URL} from "@/constants/navigation";
import {SnowflakeArt} from "./HolidayArt";
import './holiday.css';

/*
  Карточка «Подарок водителю» на первом экране главной: праздник ведёт
  к подарочному сертификату. Матовое стекло со снежинкой. Видна, только
  пока на <html> стоит data-holiday.
*/
const HolidayGiftNote = () => (
    <Link href={NAVIGATION_URL.sertifikat} className="holiday-only holiday-any holiday-note">
        <span className="holiday-note-art"><SnowflakeArt/></span>
        <span className="holiday-note-text">
            <span className="holiday-note-script">С Новым годом!</span>
            <span className="holiday-note-title">Подарок водителю — сертификат Prime Auto</span>
            <span className="holiday-note-sub">Любой номинал · действует 1 год <span aria-hidden="true">→</span></span>
        </span>
    </Link>
);

export default HolidayGiftNote;
