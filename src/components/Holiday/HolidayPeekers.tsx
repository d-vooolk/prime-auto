'use client';

import {useEffect, useRef, useState, type CSSProperties, type ReactElement} from "react";

/*
  Персонажи, которые выглядывают из-за края экрана: Санта, олень, эльф-механик
  с фарой, снеговик, пряничный человечек, пингвин, Щелкунчик и белый медведь.
  Медленно выглядывают, полсекунды смотрят и быстро прячутся; следующий —
  через случайные 5–10 секунд (от начала предыдущего). Рисунки — свои,
  инлайн-SVG; брендовых героев (Гринч и т. п.) нет — на них чужие права.

  Включаются в админке («Внешний вид» → «Новый год» → «Персонажи
  выглядывают»): layout ставит на <html> data-holiday-peek, а праздничное
  оформление — data-holiday. Без них, при «уменьшить движение» в системе,
  на скрытой вкладке и при открытом меню/попапе персонажи не появляются.

  ?peek=now — первый выглянет сразу, для проверки.
*/

type Side = 'left' | 'right' | 'bottom';

const W = 120; // размеры рисунка в px (высота — вдоль направления выглядывания)
const H = 150;
const SHOW_MS = 1600;
const HOLD_MS = 500;
const HIDE_MS = 240;
const PEEK_MS = 50 + SHOW_MS + HOLD_MS + HIDE_MS + 100;
const INTERVAL_MS: [number, number] = [5000, 10000]; // от начала одного до начала следующего

const random = (min: number, max: number) => min + Math.random() * (max - min);

interface Peek {
    id: number;
    character: number;
    side: Side;
    /** место вдоль края, % */
    at: number;
    phase: 'hidden' | 'shown' | 'hiding';
}

/*
  Рисунок смотрит «вверх»; для выглядывания сбоку весь блок поворачивается
  вокруг левого верхнего угла, и голова смотрит в экран.
*/
const placement = (side: Side, at: number): CSSProperties => {
    switch (side) {
        case 'left':
            return {left: 0, top: `calc(${at}% - ${W / 2}px)`, '--rot': '90deg'} as CSSProperties;
        case 'right':
            return {left: '100%', top: `calc(${at}% + ${W / 2}px)`, '--rot': '-90deg'} as CSSProperties;
        default:
            return {top: '100%', left: `calc(${at}% - ${W / 2}px)`, '--rot': '0deg'} as CSSProperties;
    }
};

const HolidayPeekers = () => {
    const [peek, setPeek] = useState<Peek | null>(null);
    const last = useRef<number>(-1);

    useEffect(() => {
        const html = document.documentElement;
        if (!html.dataset.holiday || !html.dataset.holidayPeek) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const quick = /[?&]peek=now(?:&|$)/.test(location.search);
        const timers: number[] = [];
        const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

        const show = () => {
            // вкладка не видна или открыто меню/попап — попробуем позже
            if (document.hidden || document.body.style.overflow === 'hidden') {
                later(show, random(...INTERVAL_MS));
                return;
            }
            // любой, кроме того, что выглядывал только что
            let character = Math.floor(Math.random() * (CHARACTERS.length - 1));
            if (character >= last.current && last.current >= 0) character += 1;
            const sides: Side[] = window.innerWidth < 769 ? ['left', 'right'] : ['left', 'right', 'bottom'];
            const side = sides[Math.floor(Math.random() * sides.length)];
            const at = side === 'bottom' ? random(20, 80) : random(30, 75);
            last.current = character;

            const id = Date.now();
            setPeek({id, character, side, at, phase: 'hidden'});
            // кадр на то, чтобы блок встал за краем, — потом выезжает
            later(() => setPeek((p) => (p && p.id === id ? {...p, phase: 'shown'} : p)), 50);
            later(() => setPeek((p) => (p && p.id === id ? {...p, phase: 'hiding'} : p)), 50 + SHOW_MS + HOLD_MS);
            later(() => setPeek((p) => (p && p.id === id ? null : p)), PEEK_MS);
            later(show, Math.max(PEEK_MS + 300, random(...INTERVAL_MS)));
        };

        later(show, quick ? 800 : random(...INTERVAL_MS));
        return () => timers.forEach((t) => window.clearTimeout(t));
    }, []);

    if (!peek) return null;
    const Character = CHARACTERS[peek.character];

    return (
        <div
            className={`holiday-peeker holiday-peeker--${peek.phase}`}
            style={placement(peek.side, peek.at)}
            aria-hidden="true"
        >
            <Character/>
        </div>
    );
};

export default HolidayPeekers;

/* ------------------------------------------------------------------ */
/* Рисунки: 120 × 150, голова сверху, руки (копыта) — у края, y ≈ 118  */
/* ------------------------------------------------------------------ */

const Eyes = ({y = 70, dx = 13}: {y?: number; dx?: number}) => (
    <g>
        <ellipse cx={60 - dx} cy={y} rx="4.6" ry="5.6" fill="#2A2A2A"/>
        <ellipse cx={60 + dx} cy={y} rx="4.6" ry="5.6" fill="#2A2A2A"/>
        <circle cx={60 - dx + 1.6} cy={y - 2} r="1.6" fill="#fff"/>
        <circle cx={60 + dx + 1.6} cy={y - 2} r="1.6" fill="#fff"/>
    </g>
);

const Santa = () => (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {/* колпак */}
        <path d="M24 52 C26 24 54 8 82 14 C94 17 104 26 106 38 L96 40 C90 30 80 26 70 28 C58 30 46 40 44 52 Z" fill="#C8323A"/>
        <path d="M82 14 C94 17 104 26 106 38 L100 39 C96 30 90 22 80 18 Z" fill="#A3262A"/>
        <circle cx="104" cy="42" r="9" fill="#F4F7FA" stroke="#C9D6E0" strokeWidth="1.6"/>
        <rect x="18" y="46" width="84" height="16" rx="8" fill="#F4F7FA" stroke="#C9D6E0" strokeWidth="1.6"/>
        {/* лицо */}
        <ellipse cx="60" cy="78" rx="30" ry="24" fill="#F6C9A8"/>
        <circle cx="38" cy="84" r="6" fill="#F2A08A" opacity=".7"/>
        <circle cx="82" cy="84" r="6" fill="#F2A08A" opacity=".7"/>
        <Eyes y={74}/>
        <path d="M44 64 Q47 60 52 63 M68 63 Q73 60 76 64" stroke="#E9EEF2" strokeWidth="4" strokeLinecap="round" fill="none"/>
        <ellipse cx="60" cy="86" rx="6" ry="5" fill="#E9967A"/>
        {/* борода и усы */}
        <path d="M28 84 C26 110 40 132 60 134 C80 132 94 110 92 84 C86 96 76 100 60 100 C44 100 34 96 28 84 Z" fill="#F4F7FA" stroke="#C9D6E0" strokeWidth="1.6"/>
        <path d="M60 92 C52 88 42 90 38 96 C46 98 54 97 60 94 C66 97 74 98 82 96 C78 90 68 88 60 92 Z" fill="#FFFFFF" stroke="#DCE5EC" strokeWidth="1"/>
        {/* варежки на краю */}
        <ellipse cx="22" cy="122" rx="14" ry="11" fill="#C8323A"/>
        <ellipse cx="98" cy="122" rx="14" ry="11" fill="#C8323A"/>
        <rect x="10" y="126" width="24" height="7" rx="3.5" fill="#F4F7FA" stroke="#C9D6E0" strokeWidth="1.6"/>
        <rect x="86" y="126" width="24" height="7" rx="3.5" fill="#F4F7FA" stroke="#C9D6E0" strokeWidth="1.6"/>
    </svg>
);

const Deer = () => (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {/* рога */}
        <g stroke="#8A5A33" strokeWidth="5" strokeLinecap="round" fill="none">
            <path d="M42 46 C36 30 28 22 18 16 M30 26 L20 30 M36 34 L28 42"/>
            <path d="M78 46 C84 30 92 22 102 16 M90 26 L100 30 M84 34 L92 42"/>
        </g>
        {/* уши */}
        <ellipse cx="28" cy="58" rx="12" ry="6" transform="rotate(-25 28 58)" fill="#A86B3C"/>
        <ellipse cx="92" cy="58" rx="12" ry="6" transform="rotate(25 92 58)" fill="#A86B3C"/>
        <ellipse cx="28" cy="58" rx="7" ry="3" transform="rotate(-25 28 58)" fill="#E6B98F"/>
        <ellipse cx="92" cy="58" rx="7" ry="3" transform="rotate(25 92 58)" fill="#E6B98F"/>
        {/* голова и морда */}
        <ellipse cx="60" cy="76" rx="28" ry="30" fill="#A86B3C"/>
        <ellipse cx="60" cy="96" rx="20" ry="15" fill="#E6B98F"/>
        <Eyes y={70} dx={12}/>
        <circle cx="60" cy="90" r="8" fill="#D8262C"/>
        <circle cx="57" cy="87" r="2.4" fill="#FF9A9A"/>
        <path d="M54 102 Q60 106 66 102" stroke="#6E4322" strokeWidth="2" strokeLinecap="round" fill="none"/>
        {/* копыта на краю */}
        <g fill="#7A4A26">
            <path d="M12 128 C12 116 20 112 28 112 C36 112 40 118 40 128 Z"/>
            <path d="M80 128 C80 118 84 112 92 112 C100 112 108 116 108 128 Z"/>
        </g>
        <path d="M26 114 V128 M94 114 V128" stroke="#4A2C16" strokeWidth="2"/>
    </svg>
);

const Elf = () => (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {/* колпак с бубенчиком и очками-гогглами */}
        <path d="M30 56 C34 30 52 12 74 6 C70 20 78 36 92 56 Z" fill="#2E7D4F"/>
        <circle cx="74" cy="6" r="6" fill="#E3B341"/>
        <rect x="26" y="50" width="70" height="12" rx="6" fill="#C8323A"/>
        <g>
            <circle cx="47" cy="50" r="9" fill="#8FB8D0" stroke="#3A3A3A" strokeWidth="3"/>
            <circle cx="73" cy="50" r="9" fill="#8FB8D0" stroke="#3A3A3A" strokeWidth="3"/>
            <path d="M56 50 H64" stroke="#3A3A3A" strokeWidth="3"/>
        </g>
        {/* уши и лицо */}
        <path d="M32 74 L14 64 L30 84 Z" fill="#F6C9A8"/>
        <path d="M88 74 L106 64 L90 84 Z" fill="#F6C9A8"/>
        <ellipse cx="60" cy="80" rx="28" ry="24" fill="#F6C9A8"/>
        <circle cx="40" cy="88" r="5" fill="#F2A08A" opacity=".7"/>
        <circle cx="80" cy="88" r="5" fill="#F2A08A" opacity=".7"/>
        <Eyes y={76} dx={11}/>
        <path d="M50 92 Q60 100 70 92" stroke="#B5523F" strokeWidth="3" strokeLinecap="round" fill="none"/>
        <path d="M44 100 C48 98 52 98 54 100" stroke="#3A3A3A" strokeWidth="1.5" opacity=".25" fill="none"/>
        {/* фара в руках — светится */}
        <circle cx="60" cy="122" r="20" fill="#FFF3C4" opacity=".55"/>
        <rect x="40" y="108" width="40" height="26" rx="10" fill="#4A4F55"/>
        <ellipse cx="60" cy="121" rx="13" ry="9" fill="#FFF7D6"/>
        <ellipse cx="56" cy="118" rx="4" ry="2.5" fill="#FFFFFF"/>
        <ellipse cx="34" cy="122" rx="9" ry="8" fill="#F6C9A8"/>
        <ellipse cx="86" cy="122" rx="9" ry="8" fill="#F6C9A8"/>
    </svg>
);

const Snowman = () => (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {/* цилиндр */}
        <rect x="40" y="6" width="40" height="34" rx="3" fill="#2A2A2A"/>
        <rect x="40" y="29" width="40" height="7" fill="#C8323A"/>
        <rect x="27" y="38" width="66" height="8" rx="4" fill="#1E1E1E"/>
        {/* голова */}
        <circle cx="60" cy="76" r="31" fill="#F7FAFC" stroke="#C9D8E3" strokeWidth="2"/>
        <circle cx="49" cy="70" r="4.2" fill="#2A2A2A"/>
        <circle cx="71" cy="70" r="4.2" fill="#2A2A2A"/>
        <circle cx="50.5" cy="68.5" r="1.3" fill="#fff"/>
        <circle cx="72.5" cy="68.5" r="1.3" fill="#fff"/>
        <path d="M60 78 L90 84 L60 86 Z" fill="#F08A24"/>
        <path d="M66 80 L70 81 M74 82 L77 83" stroke="#C96A14" strokeWidth="1.2"/>
        {[44, 51, 59, 67, 74].map((x, i) => <circle key={x} cx={x} cy={94 + Math.abs(i - 2) * -1.6 + 2} r="2.2" fill="#2A2A2A"/>)}
        {/* шарф в полоску */}
        <rect x="28" y="104" width="64" height="13" rx="6.5" fill="#C8323A"/>
        <path d="M40 104 V117 M52 104 V117 M64 104 V117 M76 104 V117" stroke="#F4F7FA" strokeWidth="3"/>
        {/* руки-веточки на краю */}
        <g stroke="#7A4A26" strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M8 130 L30 114 M16 124 L10 114 M22 120 L24 110"/>
            <path d="M112 130 L90 114 M104 124 L110 114 M98 120 L96 110"/>
        </g>
    </svg>
);

const Gingerbread = () => (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <circle cx="60" cy="72" r="34" fill="#B86B32"/>
        {/* глазурь по краю головы */}
        <path d="M32 62 Q36 56 40 62 T48 62 T56 62 T64 62 T72 62 T80 62 T88 62" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".9" transform="translate(0 -22)"/>
        <circle cx="48" cy="66" r="5" fill="#3A1E0C"/>
        <circle cx="72" cy="66" r="5" fill="#3A1E0C"/>
        <circle cx="49.5" cy="64.5" r="1.6" fill="#fff"/>
        <circle cx="73.5" cy="64.5" r="1.6" fill="#fff"/>
        <circle cx="40" cy="80" r="5" fill="#E07A6A" opacity=".75"/>
        <circle cx="80" cy="80" r="5" fill="#E07A6A" opacity=".75"/>
        <path d="M46 82 Q60 96 74 82" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
        {/* бабочка */}
        <path d="M60 108 L46 100 L46 116 Z M60 108 L74 100 L74 116 Z" fill="#C8323A"/>
        <circle cx="60" cy="108" r="4" fill="#9E2228"/>
        {/* ручки с глазурью */}
        <g fill="#B86B32">
            <ellipse cx="22" cy="124" rx="16" ry="11"/>
            <ellipse cx="98" cy="124" rx="16" ry="11"/>
        </g>
        <path d="M12 122 L16 118 L20 122 L24 118 L28 122 M92 122 L96 118 L100 122 L104 118 L108 122" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </svg>
);

const Penguin = () => (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {/* вязаная шапка с помпоном */}
        <path d="M30 56 C30 30 44 18 60 18 C76 18 90 30 90 56 Z" fill="#C8323A"/>
        <path d="M38 30 H82 M34 40 H86" stroke="#E25A5F" strokeWidth="3" strokeDasharray="3 3"/>
        <circle cx="60" cy="14" r="9" fill="#F4F7FA" stroke="#C9D6E0" strokeWidth="1.6"/>
        <rect x="26" y="50" width="68" height="11" rx="5.5" fill="#F4F7FA" stroke="#C9D6E0" strokeWidth="1.6"/>
        {/* голова и мордочка */}
        <ellipse cx="60" cy="84" rx="33" ry="30" fill="#23272E"/>
        <path d="M60 70 C50 60 34 66 36 82 C38 98 50 108 60 108 C70 108 82 98 84 82 C86 66 70 60 60 70 Z" fill="#F7F9FB"/>
        <ellipse cx="50" cy="80" rx="4.4" ry="5.4" fill="#23272E"/>
        <ellipse cx="70" cy="80" rx="4.4" ry="5.4" fill="#23272E"/>
        <circle cx="51.5" cy="78" r="1.5" fill="#fff"/>
        <circle cx="71.5" cy="78" r="1.5" fill="#fff"/>
        <path d="M52 90 L68 90 L60 100 Z" fill="#F2A12E"/>
        <circle cx="42" cy="92" r="4" fill="#F2A08A" opacity=".6"/>
        <circle cx="78" cy="92" r="4" fill="#F2A08A" opacity=".6"/>
        {/* крылышки на краю */}
        <ellipse cx="22" cy="124" rx="16" ry="9" transform="rotate(-12 22 124)" fill="#23272E"/>
        <ellipse cx="98" cy="124" rx="16" ry="9" transform="rotate(12 98 124)" fill="#23272E"/>
    </svg>
);

const Nutcracker = () => (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        {/* высокая шапка с султаном */}
        <path d="M58 6 C54 0 66 -2 64 6 L62 14 Z" fill="#C8323A"/>
        <rect x="36" y="10" width="48" height="40" rx="8" fill="#1E1E1E"/>
        <rect x="36" y="40" width="48" height="7" fill="#D4A63A"/>
        <circle cx="60" cy="26" r="6" fill="#D4A63A"/>
        {/* лицо, белые волосы по бокам */}
        <path d="M30 52 C24 70 26 92 34 104 L40 104 L40 52 Z M90 52 C96 70 94 92 86 104 L80 104 L80 52 Z" fill="#F4F7FA" stroke="#C9D6E0" strokeWidth="1.6"/>
        <rect x="38" y="48" width="44" height="46" rx="6" fill="#F6D3B3"/>
        <circle cx="50" cy="64" r="4.6" fill="#1E1E1E"/>
        <circle cx="70" cy="64" r="4.6" fill="#1E1E1E"/>
        <circle cx="51.5" cy="62.5" r="1.5" fill="#fff"/>
        <circle cx="71.5" cy="62.5" r="1.5" fill="#fff"/>
        <path d="M44 56 H55 M65 56 H76" stroke="#1E1E1E" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="44" cy="74" r="5" fill="#E9806E" opacity=".8"/>
        <circle cx="76" cy="74" r="5" fill="#E9806E" opacity=".8"/>
        <path d="M60 68 L57 76 H63 Z" fill="#E9A98A"/>
        {/* усы и челюсть с зубами */}
        <path d="M60 78 C52 74 42 78 40 84 C48 82 54 82 60 80 C66 82 72 82 80 84 C78 78 68 74 60 78 Z" fill="#1E1E1E"/>
        <rect x="46" y="84" width="28" height="12" rx="2" fill="#FFFFFF" stroke="#BFA58C" strokeWidth="1.2"/>
        <path d="M53 84 V96 M60 84 V96 M67 84 V96" stroke="#BFA58C" strokeWidth="1"/>
        {/* мундир и перчатки на краю */}
        <rect x="34" y="100" width="52" height="18" rx="4" fill="#C8323A"/>
        <path d="M60 100 V118" stroke="#D4A63A" strokeWidth="3"/>
        <ellipse cx="22" cy="124" rx="14" ry="10" fill="#FFFFFF" stroke="#D9DEE3" strokeWidth="1.5"/>
        <ellipse cx="98" cy="124" rx="14" ry="10" fill="#FFFFFF" stroke="#D9DEE3" strokeWidth="1.5"/>
    </svg>
);

const PolarBear = () => (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <circle cx="32" cy="50" r="11" fill="#F5F7FA" stroke="#D5DEE6" strokeWidth="2"/>
        <circle cx="88" cy="50" r="11" fill="#F5F7FA" stroke="#D5DEE6" strokeWidth="2"/>
        <circle cx="32" cy="50" r="5" fill="#F2C4C4"/>
        <circle cx="88" cy="50" r="5" fill="#F2C4C4"/>
        <circle cx="60" cy="78" r="34" fill="#F5F7FA" stroke="#D5DEE6" strokeWidth="2"/>
        <ellipse cx="60" cy="92" rx="16" ry="12" fill="#FFFFFF" stroke="#E2E8EE" strokeWidth="1.5"/>
        <ellipse cx="60" cy="85" rx="7" ry="5" fill="#23272E"/>
        <path d="M60 90 V96 M54 98 Q60 102 66 98" stroke="#23272E" strokeWidth="2" strokeLinecap="round" fill="none"/>
        <circle cx="47" cy="72" r="4.2" fill="#23272E"/>
        <circle cx="73" cy="72" r="4.2" fill="#23272E"/>
        <circle cx="48.4" cy="70.6" r="1.4" fill="#fff"/>
        <circle cx="74.4" cy="70.6" r="1.4" fill="#fff"/>
        {/* шарф в клетку */}
        <rect x="28" y="106" width="64" height="12" rx="6" fill="#2E6B4A"/>
        <path d="M28 112 H92 M40 106 V118 M52 106 V118 M64 106 V118 M76 106 V118" stroke="#C8323A" strokeWidth="1.6" opacity=".8"/>
        {/* лапы на краю */}
        <g fill="#F5F7FA" stroke="#D5DEE6" strokeWidth="2">
            <ellipse cx="22" cy="124" rx="16" ry="11"/>
            <ellipse cx="98" cy="124" rx="16" ry="11"/>
        </g>
        <g fill="#5B636B">
            <circle cx="14" cy="120" r="2"/><circle cx="21" cy="118" r="2"/><circle cx="28" cy="120" r="2"/>
            <circle cx="92" cy="120" r="2"/><circle cx="99" cy="118" r="2"/><circle cx="106" cy="120" r="2"/>
        </g>
    </svg>
);

const CHARACTERS: (() => ReactElement)[] = [Santa, Deer, Elf, Snowman, Gingerbread, Penguin, Nutcracker, PolarBear];
