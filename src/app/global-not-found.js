import "./(site)/globals.css";
import Footer from "@/components/Footer/Footer";
import Header from "@/components/Header/Header.jsx";
import MobileHeader from "@/components/_Mobile/MobileHeader/MobileHeader.jsx";
import Custom404 from "./(site)/not-found";
import HolidayDecor from "@/components/Holiday/HolidayDecor";
import {HOLIDAY_PREVIEW_SCRIPT} from "@/constants/holiday";
import {holidayHtmlAttributes} from "@/lib/appearance";
import HolidayPeekers from "@/components/Holiday/HolidayPeekers";

/*
  404 для адресов, которые не совпали ни с одним маршрутом.

  У сайта и админки теперь разные корневые layout — (site)/layout.js и
  admin/layout.tsx, — и общего, в котором Next рендерил бы 404, больше нет.
  Эта страница собирается без layout, поэтому шапку и подвал подключает сама.
  Внутри раздела сайта notFound() по-прежнему отдаёт (site)/not-found.js.
*/

export {metadata} from "./(site)/not-found";

// новогоднее оформление — как в (site)/layout.js
const GlobalNotFound = () => (
    <html lang="ru" {...holidayHtmlAttributes()} suppressHydrationWarning>
    <body id="page-start">
    <script dangerouslySetInnerHTML={{__html: HOLIDAY_PREVIEW_SCRIPT}} />
    <Header/>
    <MobileHeader/>
    <HolidayDecor/>
    <HolidayPeekers/>
    <Custom404/>
    <Footer/>
    </body>
    </html>
);

export default GlobalNotFound;
