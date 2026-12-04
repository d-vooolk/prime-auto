import {PickupArt} from "./HolidayArt";
import './holiday.css';

/* Праздничная шапка страницы 404: пикап с ёлкой «свернул не туда» */
const Holiday404 = () => (
    <div className="holiday-only holiday-any holiday-404" aria-hidden="true">
        <PickupArt/>
        <span className="holiday-404-script">Кажется, свернули не туда</span>
    </div>
);

export default Holiday404;
