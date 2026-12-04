import {BowArt, PickupArt} from "./HolidayArt";
import './holiday.css';

/*
  Блок на странице сертификата в праздники: сертификат под лентой с бантом.
  Всегда в стиле Americana — красная лента. Виден, только пока на <html>
  стоит data-holiday. Факты те же, что на странице:
  любой номинал, 1 год, бумажный, покупка в мастерской.
*/
const HolidayGiftCard = () => (
    <section className="holiday-only holiday-any holiday-gift" aria-label="Сертификат в подарок на Новый год">
        <div className="holiday-gift-text">
            <PickupArt/>
            <span className="holiday-gift-script">Подарок под ёлку</span>
            <h2 className="holiday-gift-title">Сертификат, который вручают в руки</h2>
            <p className="holiday-gift-lead">
                Для того, кто любит свою машину: полировка, ремонт, Bi-Led или тюнинг фар —
                на сумму, которую выберете вы. Действует год, так что можно не спешить с записью.
            </p>
        </div>

        <div className="holiday-gift-card-wrap" aria-hidden="true">
            <div className="holiday-gift-card">
                <span className="holiday-gift-card-brand">Prime Auto</span>
                <span className="holiday-gift-card-name">Подарочный сертификат</span>
                <span className="holiday-gift-card-note">мастерская автосвета · Минск</span>
                <span className="holiday-gift-ribbon-v"/>
                <span className="holiday-gift-ribbon-h"/>
                <span className="holiday-gift-bow"><BowArt/></span>
            </div>
        </div>
    </section>
);

export default HolidayGiftCard;
