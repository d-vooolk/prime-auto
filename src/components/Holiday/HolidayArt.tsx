/*
  Рисунки для новогоднего оформления — инлайн-SVG без запросов к серверу.
  Цвета задаются в holiday.css через currentColor и CSS-переменные.
*/

/* Пикап 50-х с ёлкой в кузове — для стиля «Vintage Americana» */
export const PickupArt = () => (
    <svg className="holiday-art holiday-art-pickup" viewBox="0 0 236 104" aria-hidden="true">
        <defs>
            <linearGradient id="holiday-beam" x1="0" x2="1">
                <stop offset="0" stopColor="#FFE7A3" stopOpacity=".85"/>
                <stop offset="1" stopColor="#FFE7A3" stopOpacity="0"/>
            </linearGradient>
        </defs>
        {/* снег */}
        <path d="M0 98 Q60 92 118 97 T236 96 L236 104 L0 104 Z" fill="#FFFFFF" opacity=".9"/>
        {/* свет фары */}
        <path d="M190 62 L236 46 L236 80 Z" fill="url(#holiday-beam)"/>
        {/* ёлка в кузове, макушкой назад */}
        <path
            d="M4 44 L20 40 L17 36 L36 34 L32 29 L56 28 L52 23 L78 23 L76 19 L98 22 L100 52 L80 53 L83 50 L58 51 L61 48 L36 49 L39 46 L18 48 Z"
            fill="#2F5D3A"
        />
        <path d="M18 44 L96 36" stroke="#C9A227" strokeWidth="1.4" opacity=".8"/>
        {/* кузов, кабина, капот */}
        <path
            d="M16 82 L16 52 L100 52 L102 32 Q103 26 110 26 L134 26 Q141 26 143 33 L148 51 L176 53 Q188 55 190 66 L190 82 Z"
            fill="#9E2B25"
        />
        <path d="M108 32 L133 32 L139 49 L108 49 Z" fill="#F6ECD9" opacity=".9"/>
        <path d="M16 60 L190 60" stroke="#7E211C" strokeWidth="1.5"/>
        {/* крылья над колёсами */}
        <path d="M30 82 A22 22 0 0 1 74 82 Z" fill="#7E211C"/>
        <path d="M130 82 A22 22 0 0 1 174 82 Z" fill="#7E211C"/>
        {/* колёса */}
        <circle cx="52" cy="84" r="14" fill="#262626"/>
        <circle cx="52" cy="84" r="6" fill="#E8DFCF"/>
        <circle cx="152" cy="84" r="14" fill="#262626"/>
        <circle cx="152" cy="84" r="6" fill="#E8DFCF"/>
        {/* фара и бампер */}
        <circle cx="184" cy="63" r="4.5" fill="#FFE7A3"/>
        <rect x="184" y="74" width="10" height="6" rx="2" fill="#CFC6B8"/>
        <rect x="10" y="74" width="8" height="6" rx="2" fill="#CFC6B8"/>
    </svg>
);

/* Бант — цвет ленты из --holiday-ribbon */
export const BowArt = () => (
    <svg className="holiday-art holiday-art-bow" viewBox="0 0 120 84" aria-hidden="true">
        <path d="M60 40 L38 82 L50 78 L56 84 L62 44 Z" fill="var(--holiday-ribbon-dark)"/>
        <path d="M60 40 L82 82 L70 78 L64 84 L58 44 Z" fill="var(--holiday-ribbon-dark)"/>
        <path d="M60 38 C40 8 6 10 10 30 C13 46 40 46 60 40 Z" fill="var(--holiday-ribbon)"/>
        <path d="M60 38 C80 8 114 10 110 30 C107 46 80 46 60 40 Z" fill="var(--holiday-ribbon)"/>
        <path d="M58 37 C44 20 22 18 20 28" stroke="var(--holiday-ribbon-light)" strokeWidth="2" fill="none" opacity=".7"/>
        <path d="M62 37 C76 20 98 18 100 28" stroke="var(--holiday-ribbon-light)" strokeWidth="2" fill="none" opacity=".7"/>
        <rect x="52" y="30" width="16" height="18" rx="5" fill="var(--holiday-ribbon-dark)"/>
    </svg>
);

/* Снежинка-кристалл — для стиля «Иней и свет» */
const ARMS = [0, 60, 120, 180, 240, 300];

export const SnowflakeArt = () => (
    <svg className="holiday-art holiday-art-flake" viewBox="-30 -30 60 60" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
            {ARMS.map((angle) => (
                <g key={angle} transform={`rotate(${angle})`}>
                    <path d="M0 0 V-26"/>
                    <path d="M0 -10 L-6 -16 M0 -10 L6 -16"/>
                    <path d="M0 -18 L-4 -22 M0 -18 L4 -22"/>
                </g>
            ))}
        </g>
        <circle r="3" fill="currentColor"/>
    </svg>
);
