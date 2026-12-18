import React from "react";
import Link from "next/link";
import '@/components/_HelperComponents/ServiceExtra/styles.css';
import LeadButton from "@/components/LeadModal/LeadButton";
import {NAVIGATION_URL} from "@/constants/navigation";
import {SERVICE_HERO} from "@/constants/serviceHero";
import {REPAIR_PRICES} from "@/app/(site)/uslugi/remont-far/constants";

/*
  Блок «Ремонт фар в Минске» на главной — под «Нашими услугами» (19.12 по
  дизайну перенесли из-под первого экрана; для поиска разницы почти нет).

  По «ремонт фар минск / в минске / ремонт фар» Google и Яндекс отдают главную,
  а не /uslugi/remont-far (сверки 9.11–19.12.2026), поэтому главная и целится
  в этот запрос: title, H1 и этот блок. Абзац — «Коротко» страницы ремонта
  (serviceHero.ts), таблица — первые строки её же таблицы цен по поломкам:
  цифры правятся в одном месте. Полная таблица и подробности — на странице
  ремонта, она по-прежнему ловит «ремонт фар минск цена».
*/
const ROWS = 6;

const HomeRepair = () => (
    <section className="remont-extra remont-extra--light" aria-labelledby="home-repair-title">
        <div className="remont-extra-inner">
            <h2 className="remont-extra-title" id="home-repair-title">Ремонт фар в Минске: цены и сроки</h2>
            <p className="remont-extra-lead">{SERVICE_HERO[NAVIGATION_URL.remont].short}</p>
            <div className="remont-extra-table-wrap">
                <table className="remont-extra-table">
                    <thead>
                    <tr><th>Что случилось</th><th>Что делаем</th><th>Цена</th><th>Срок</th></tr>
                    </thead>
                    <tbody>
                    {REPAIR_PRICES.slice(0, ROWS).map((row) => (
                        <tr key={row.problem}>
                            <td><b>{row.href ? <Link href={row.href}>{row.problem}</Link> : row.problem}</b></td>
                            <td>{row.work}</td>
                            <td className="remont-extra-nowrap">{row.price}</td>
                            <td className="remont-extra-nowrap">{row.time}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            <p>
                <Link href={NAVIGATION_URL.remont}>Все цены на ремонт фар и как проходит работа →</Link>
            </p>
            <LeadButton className="remont-extra-button" message="Хочу узнать цену ремонта фары, прикреплю фото.">
                Прислать фото и узнать цену
            </LeadButton>
        </div>
    </section>
);

export default HomeRepair;
