import React from "react";
import Link from "next/link";
import '@/components/_HelperComponents/ServiceExtra/styles.css';
import LeadButton from "@/components/LeadModal/LeadButton";
import {NAVIGATION_URL} from "@/constants/navigation";
import {REPAIR_PRICES} from "@/app/(site)/uslugi/remont-far/constants";

/*
  Дополнительные разделы страницы «Ремонт фар» — под точку роста
  «ремонт фар в минске» (528 показов за 28 дней, 6-е место, CTR 0,2%) и
  кластер «восстановление фар» (~200 показов, 5–9 место), которого на
  странице почти не было. Таблица цен по поломкам — REPAIR_PRICES в constants.ts
  (она же на главной).
*/

/*
  Сравнение «ремонт / новая оригинальная / аналог» таблицей, а не текстом:
  нейросети и сниппеты берут таблицы дословно. Цифры — те же, что в REPAIR_PRICES
  и в колонке «Ремонт или новая фара» ниже.
*/
const COMPARISON: {option: string; price: string; light: string; when: string}[] = [
    {option: "Ремонт родной фары", price: "работа 150–200 руб. за фару + стекло; трещины — 4 руб. за 1 см шва", light: "родная оптика с правильной светотеневой границей", when: "мутное или разбитое стекло, трещины, сломанные крепления, не горит ДХО, вода внутри"},
    {option: "Новая оригинальная фара", price: "сотни и тысячи рублей, LED и адаптивные — дороже", light: "как с завода", when: "разрушена силовая часть корпуса или посадочные места — ремонт не удержится"},
    {option: "Аналог («китай»)", price: "дешевле ремонта", light: "часто хуже родной, бывают проблемы на техосмотре", when: "не советуем, если родную фару можно отремонтировать"},
];

const STEPS = [
    {title: "Осмотр и смета", text: "Смотрим фару, называем, что делать и сколько стоит — до начала работ. Если ремонт невыгоден, скажем сразу."},
    {title: "Снятие фары", text: "Без снятия бампера — от 50 руб. за обе фары, с бампером — 100 руб., с колёсами и подкрылками — 200 руб."},
    {title: "Разборка с прогревом", text: "Фару вскрываем, прогревая герметик, — так не ломаются защёлки и стекло."},
    {title: "Ремонт", text: "Меняем стекло, завариваем трещины, восстанавливаем крепления, чиним ДХО и электрику."},
    {title: "Сборка и проверка", text: "Собираем на бутиловом или полиуретановом герметике и проверяем на герметичность."},
    {title: "Регулировка и выдача", text: "Ставим фару на место, регулируем свет на стене по ГОСТ и отдаём машину."},
];

const RemontExtra = () => (
    <>
        <section className="remont-extra remont-extra--light">
            <div className="remont-extra-inner">
                <h2 className="remont-extra-title">Сколько стоит ремонт фары: ориентиры по поломкам</h2>
                <p className="remont-extra-lead">
                    Точную смету называем после осмотра — по фото можно прикинуть заранее. Цены за работу на одну фару,
                    запчасти (стекло, модуль) — отдельно, подбираем под вашу машину.
                </p>
                <div className="remont-extra-table-wrap">
                    <table className="remont-extra-table">
                        <thead>
                        <tr><th>Что случилось</th><th>Что делаем</th><th>Цена</th><th>Срок</th></tr>
                        </thead>
                        <tbody>
                        {REPAIR_PRICES.map((row) => (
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
                <LeadButton className="remont-extra-button" message="Хочу узнать цену ремонта фары, прикреплю фото.">
                    Прислать фото и узнать цену
                </LeadButton>
            </div>
        </section>

        <section className="remont-extra">
            <div className="remont-extra-inner">
                <h2 className="remont-extra-title">Ремонт, новая фара или аналог: сравнение</h2>
                <div className="remont-extra-table-wrap">
                    <table className="remont-extra-table">
                        <thead>
                        <tr><th>Вариант</th><th>Сколько стоит</th><th>Как светит</th><th>Когда выбирать</th></tr>
                        </thead>
                        <tbody>
                        {COMPARISON.map((row) => (
                            <tr key={row.option}>
                                <td><b>{row.option}</b></td>
                                <td>{row.price}</td>
                                <td>{row.light}</td>
                                <td>{row.when}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <section className="remont-extra remont-extra--light">
            <div className="remont-extra-inner">
                <h2 className="remont-extra-title">Как проходит ремонт фары</h2>
                <ol className="remont-extra-steps">
                    {STEPS.map((step, index) => (
                        <li key={step.title}>
                            <span className="remont-extra-step-number">{index + 1}</span>
                            <div>
                                <div className="remont-extra-step-title">{step.title}</div>
                                <p>{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>

        <section className="remont-extra">
            <div className="remont-extra-inner remont-extra-columns">
                <div>
                    <h2 className="remont-extra-title">Ремонт или новая фара</h2>
                    <p>
                        Новая оригинальная фара на современную машину стоит сотни и тысячи рублей, особенно светодиодная
                        или адаптивная. Ремонт стекла, корпуса и креплений обходится в разы дешевле и сохраняет родную
                        оптику с правильной светотеневой границей. Аналоги и «китай» дешевле ремонта, но часто светят
                        хуже и не проходят техосмотр.
                    </p>
                    <p>
                        Новую фару советуем, когда разрушена силовая часть корпуса или посадочные места: тогда ремонт
                        не держит. Это видно на осмотре — скажем честно.{" "}
                        <Link href={`${NAVIGATION_URL.articles}/remont-fary-ili-novaya-detal-kak-poschitat-vygodu-na-svoey-mashine`}>
                            Как посчитать выгоду на своей машине →
                        </Link>
                    </p>
                </div>
                <div>
                    <h2 className="remont-extra-title">Восстановление фар: что это</h2>
                    <p>
                        «Восстановлением» называют две разные работы. Если фара просто помутнела и пожелтела —
                        достаточно <Link href={NAVIGATION_URL.polirovkaOkleyka}>полировки и оклейки плёнкой</Link>:
                        прозрачность возвращается за день. Если стекло сточено прошлыми полировками, в сколах или
                        разбито, сломаны крепления, не горит ДХО — это ремонт: меняем стекло, восстанавливаем корпус
                        и электронику.
                    </p>
                    <p>
                        Не знаете, что нужно вашей фаре, — пришлите фото: подскажем, хватит полировки или нужен ремонт.
                    </p>
                </div>
            </div>
        </section>
    </>
);

export default RemontExtra;
