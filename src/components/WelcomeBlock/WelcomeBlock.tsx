import Image from "next/image";
import Link from "next/link";
import './styles.css';
import {Alts} from "@/meta/alts";
import {NAVIGATION_URL} from "@/constants/navigation";
import {LINKS} from "@/constants/links";
import LeadButton from "@/components/LeadModal/LeadButton";
import TelegramIcon from "@/components/LeadModal/TelegramIcon";
import ViberIcon from "@/components/LeadModal/ViberIcon";
import HolidayGiftNote from "@/components/Holiday/HolidayGiftNote";
import YandexRatingBadge from "@/components/_HelperComponents/YandexRatingBadge/YandexRatingBadge";

/*
  Услуги — ссылками: это и короткий путь для человека, и перелинковка с главной.
  Ремонт первым: по «ремонт фар минск» Google ведёт на главную (сверка 9.11.2026).
  Зимой (декабрь–февраль) третьим — запотевание: «почему потеют фары изнутри»
  — первый запрос Яндекса по показам (срез 18.12.2026). Регулировка поднята
  на сезон техосмотра (ноябрь–февраль). С марта третье место — полировке.
*/
const SERVICES = [
    {title: 'Ремонт фар и замена стёкол', href: NAVIGATION_URL.remont},
    {title: 'Установка Bi-Led модулей', href: NAVIGATION_URL.biled},
    {title: 'Устранение запотевания', href: NAVIGATION_URL.zapotevaniye},
    {title: 'Регулировка фар перед техосмотром', href: NAVIGATION_URL.regulirovka},
    {title: 'Полировка и оклейка плёнкой', href: NAVIGATION_URL.polirovkaOkleyka},
];

/*
  Первый экран главной. Раньше под ним шла отдельная тёмная полоса
  «1000+ работ / 4 года / 100% довольных / от 2 лет гарантии» на целый экран
  вниз — «100%» ничем не подтверждено, а настоящий рейтинг с Яндекса лежал
  в самом низу. Теперь доверие — одной строкой прямо под кнопками: рейтинг
  с Яндекс Карт и число работ. Плюс адрес с графиком и второй
  способ связи — Telegram, «Оставить заявку» открывает попап, а не уводит
  к форме в конце страницы.
*/
const WelcomeBlock = () => (
    <section className="welcome-block-wrapper">
        <div className="welcome-block">
            {/* «ремонт фар» — первым: по нему поисковики ведут на главную (см. META.general) */}
            <h1 className="desktop-h1">Ремонт фар и автосвет в Минске</h1>

            <ul className="welcome-services">
                {SERVICES.map((service) => (
                    <li key={service.href}>
                        <Link href={service.href} className="welcome-service-link">
                            <Image src="/icons/plus.svg" alt="" aria-hidden="true" width={20.58} height={24.06} />
                            <span>{service.title}</span>
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="welcome-actions">
                <LeadButton className="get-lead-button">
                    <span>Оставить заявку</span>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M7 7H17M17 7V17M17 7L7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </LeadButton>
                {/* три кнопки в ряд; на телефоне «Оставить заявку» во всю ширину, а Telegram и Viber делят строку пополам */}
                <div className="welcome-messengers">
                    <a href={LINKS.telegram} target="_blank" rel="noopener noreferrer" className="welcome-tg-button" aria-label="Написать в Telegram">
                        <span>Telegram</span>
                        <TelegramIcon />
                    </a>
                    <a href={LINKS.viber} className="welcome-tg-button welcome-viber-button" aria-label="Написать в Viber">
                        <span>Viber</span>
                        <ViberIcon />
                    </a>
                </div>
            </div>

            <div className="welcome-trust">
                <YandexRatingBadge variant="compact" theme="light" />
                <div className="welcome-trust-item">
                    <span className="welcome-trust-value">1000+</span>
                    <span className="welcome-trust-label">выполненных работ</span>
                </div>
            </div>

            <address className="welcome-address">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <span>
                    Минск, Брилевский тупик, 5 · пн–пт 9:00–19:00 ·{' '}
                    <a href={LINKS.yandexMap} target="_blank" rel="noopener noreferrer">Как проехать</a>
                </span>
            </address>

            {/* в новогодние праздники — карточка «Подарок водителю», см. src/lib/appearance.ts */}
            <HolidayGiftNote/>
        </div>

        <div className="welcome-car">
            {/*
              sizes: на телефоне картинка ограничена высотой (~490 px по ширине),
              на компьютере — до 1100 px. Без sizes мобильный брал вариант w=3840.
            */}
            <Image
                src="/images/first-car.webp"
                alt={Alts.welcomeBlock.car}
                width={1100}
                height={632.3}
                sizes="(max-width: 768px) 560px, 1100px"
                className="welcome-car-image"
                priority
                fetchPriority="high"
            />
        </div>
    </section>
);

export default WelcomeBlock;
