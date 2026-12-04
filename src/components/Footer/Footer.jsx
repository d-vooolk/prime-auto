import Image from "next/image";
import './styles.css';
import {Alts} from "@/meta/alts";
import Link from "next/link";
import React from "react";
import NavigateBar from "@/components/_HelperComponents/NavigateBar/NavigateBar.jsx";
import SvgComponent from "../_HelperComponents/SvgComponent/SvgComponent.jsx";
import {SVG_NAMES} from "../_HelperComponents/SvgComponent/constants.js";
import {LINKS} from "../../constants/links.js";
import {NAVIGATION_URL} from "../../constants/navigation.js";
import { CONTACTS_DATA } from "../../constants/contactsData.js";
import YandexRatingBadge from "../_HelperComponents/YandexRatingBadge/YandexRatingBadge";
import HolidayFooter from "@/components/Holiday/HolidayFooter";

const Footer = () => {
    return (
        <footer>
            {/* в новогодние праздники — лес, гирлянда и поздравление, см. src/lib/appearance.ts */}
            <HolidayFooter/>
            <div className="footer-inform-wrapper">
                <Link href={NAVIGATION_URL.home}>
                    <Image
                        className="logo-standard"
                        src="/dark-logo.svg"
                        alt={Alts.footer.logo}
                        width={132}
                        height={40}
                    />
                    {/* в праздники — логотип с тростью-леденцом вместо «t», см. holiday.css */}
                    <Image
                        className="logo-newyear"
                        src="/dark-logo-newyear.svg"
                        alt={Alts.footer.logo}
                        width={132}
                        height={40}
                    />
                </Link>
                <nav className="footer-nav">
                    <NavigateBar/>
                </nav>
                <div className="footer-contacts">
                    <Image
                        src="/icons/phone.svg"
                        width={40}
                        height={40}
                        alt={Alts.header.phone}
                    />
                    <div className="footer-phones-wrapper">
                        <Link className="footer-phone-link" href={`tel:${CONTACTS_DATA.phone1}`}>{ CONTACTS_DATA.phone1 }</Link>
                    </div>
                </div>
            </div>

            <hr className="footer-divider"/>

            <div className="footer-full-info-wrapper">
                <div className="footer-full-info-name">Prime Auto</div>
                {/* Рейтинг с Яндекс Карт — на каждой странице, как у конкурентов */}
                <YandexRatingBadge />
                <div className="footer-full-info-email">
                    <div>Email</div>
                    <div>
                        <Link href="mailto:info@prime-auto.by">
                            info@prime-auto.by
                        </Link>
                    </div>
                </div>
                <div className="footer-full-info-unp">
                    <div>ООО &#34;Первый Автосвет&#34;</div>
                    <div>УНП 193897412</div>
                </div>
                {/*
                  Внутри ссылок только inline-svg, поэтому доступного имени у них не было —
                  Lighthouse ругался на "Links must have discernible text". Плюс rel
                  раньше по ошибке лежал внутри target и не работал.
                */}
                <div className="footer-full-info-social">
                    <Link
                        href={LINKS.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Prime Auto в Instagram"
                    >
                        <SvgComponent name={SVG_NAMES.instagram}/>
                    </Link>
                    <Link
                        href={LINKS.tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Prime Auto в TikTok"
                    >
                        <SvgComponent name={SVG_NAMES.tiktok}/>
                    </Link>
                    <Link
                        href={LINKS.youTube}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Prime Auto на YouTube"
                    >
                        <SvgComponent name={SVG_NAMES.youTube}/>
                    </Link>
                    <Link
                        href={LINKS.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Prime Auto в Facebook"
                    >
                        <SvgComponent name={SVG_NAMES.facebook}/>
                    </Link>
                </div>
            </div>

            <div className="footer-copyright-wrapper">
                <span>© 2024 Prime auto. Все права защищены</span>
                <span className="footer-extra-links">
                    <Link href={NAVIGATION_URL.about}>О мастерской</Link>
                    <Link href={NAVIGATION_URL.sertifikat}>Подарочный сертификат</Link>
                    <Link href={NAVIGATION_URL.obuchenie}>Обучение ремонту фар</Link>
                </span>
                <span>
                    <Link
                        className="conf-polic"
                        href={NAVIGATION_URL.confidencePolicy}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Политика конфиденциальности
                    </Link>
                </span>
            </div>
        </footer>
    )
}

export default Footer;