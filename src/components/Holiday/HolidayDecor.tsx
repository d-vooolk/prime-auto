import './holiday.css';

/*
  Кромка инея под шапкой на всех страницах. Видна, только пока на <html>
  стоит data-holiday (см. layout.js и src/lib/appearance.ts).
*/
const HolidayDecor = () => (
    <div className="holiday-decor" aria-hidden="true">
        <div className="holiday-only holiday-st-frost holiday-frost-strip"/>
    </div>
);

export default HolidayDecor;
