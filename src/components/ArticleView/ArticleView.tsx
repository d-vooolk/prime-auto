import React from "react";
import Link from "next/link";
import ArticleContent from "@/components/ArticleContent/ArticleContent";
import JsonLd from "@/components/_HelperComponents/JsonLd/JsonLd";
import {imageSize} from "@/lib/article-body";
import type {ArticleRecord} from "@/lib/articles";
import {faqJsonLd} from "@/utils/seo";
import {categoryCover, categoryOf, categoryPath} from "@/constants/articleCategories";
import {parseArticleBody} from "@/lib/article-body";
import {SERVICE_HERO} from "@/constants/serviceHero";
import LeadButton from "@/components/LeadModal/LeadButton";
import {ARTICLE_EXPERT} from "@/constants/team";
import {NAVIGATION_URL} from "@/constants/navigation";
import {LINKS} from "@/constants/links";

/** Дата в подписи под заголовком — человекочитаемо, в разметке остаётся ISO */
export const formatArticleDate = (ms: number) =>
    new Date(ms).toLocaleDateString('ru-RU', {day: 'numeric', month: 'long', year: 'numeric'});

/*
  Вопросы-ответы — в колонке статьи и в её стиле. Общий тёмный FaqBlock
  растягивается на всю ширину экрана и рядом с узкой колонкой текста
  смотрелся чужеродно. Раскрытие на <details> — работает без JavaScript.
*/
const ArticleFaq = ({items}: {items: ArticleRecord['faq']}) => {
    if (!items.length) return null;
    return (
        <section className="article-faq" aria-labelledby="article-faq-title">
            <JsonLd data={faqJsonLd(items.map((item) => ({question: item.q, answer: item.a})))} />
            <h2 className="article-faq-title" id="article-faq-title">Частые вопросы</h2>
            <div className="article-faq-list">
                {items.map((item) => (
                    <details className="article-faq-item" key={item.q}>
                        <summary className="article-faq-question">{item.q}</summary>
                        <div className="article-faq-answer">{item.a}</div>
                    </details>
                ))}
            </div>
        </section>
    );
};

/* Оглавление: разделы статьи (h2) ссылками на якоря; можно свернуть */
const ArticleToc = ({body}: {body: string}) => {
    const items = parseArticleBody(body).filter((block) => block.type === "h2") as {type: "h2"; text: string; id: string}[];
    if (items.length < 4) return null;
    return (
        <details className="article-toc" open>
            <summary className="article-toc-title">Содержание</summary>
            <ol>
                {items.map((item) => (
                    <li key={item.id}><a href={`#${item.id}`}>{item.text.replace(/\*\*/g, "")}</a></li>
                ))}
            </ol>
        </details>
    );
};

/*
  Вторая ссылка в карточке услуги — для статей, где читатель часто уже
  сделал то, о чём статья, и ему нужна другая услуга. Статья о законности
  Bi-Led — первая по трафику, а обращений с неё в 10 раз меньше, чем со
  статьи «Bi-LED линзы что это» (срез 18.12.2026): её читают те, у кого
  линзы уже стоят и впереди техосмотр.
*/
const CARD_EXTRA: Record<string, {href: string; text: string}> = {
    'bi-led-v-fary-v-belarusi-kogda-eto-zakonno-a-kogda-net': {
        href: NAVIGATION_URL.regulirovka,
        text: 'Bi-Led уже стоит? Регулировка перед техосмотром — 50 руб., около 15 минут →',
    },
};

/* Карточка услуги рубрики в середине статьи: цена «от», срок и запись */
const ArticleServiceCard = ({href, title, extra}: {href: string; title: string; extra?: {href: string; text: string}}) => {
    const hero = SERVICE_HERO[href];
    return (
        <aside className="article-service-card">
            <div className="article-service-card-label">Не хотите разбираться сами?</div>
            <div className="article-service-card-title">{title} в Prime Auto</div>
            {hero && <p className="article-service-card-text">{hero.lead}</p>}
            {hero && (
                <ul className="article-service-card-facts">
                    {hero.facts.slice(0, 2).map((fact) => <li key={fact.label}><b>{fact.value}</b> {fact.label}</li>)}
                </ul>
            )}
            <div className="article-service-card-actions">
                <LeadButton className="article-service-card-button" message={`Прочитал статью на сайте, интересует: ${title.toLowerCase()}.`}>
                    Записаться
                </LeadButton>
                <Link href={href} className="article-service-card-link">Цены и подробности →</Link>
            </div>
            {extra && <Link href={extra.href} className="article-service-card-extra">{extra.text}</Link>}
        </aside>
    );
};

/*
  Призыв в конце статьи. Карточка в середине продаёт услугу рубрики, а
  дочитавший до конца часто не уверен, его ли это случай. Самый короткий
  путь — фото фары в мессенджер: из поиска пишут в Telegram и Viber чаще,
  чем оставляют заявку. Клики по ссылкам считаются целями сами
  (src/utils/analytics.js).
*/
const ArticlePhotoCta = ({title}: {title: string}) => (
    <aside className="article-photo-cta">
        <div className="article-photo-cta-title">Не уверены, что с вашей фарой?</div>
        <p className="article-photo-cta-text">
            Пришлите фото или короткое видео фары — мастер подскажет, что с ней, и сориентирует по цене.
        </p>
        <div className="article-photo-cta-actions">
            <a href={LINKS.telegram} className="article-photo-cta-button" target="_blank" rel="noopener noreferrer">Telegram</a>
            <a href={LINKS.viber} className="article-photo-cta-button">Viber</a>
            <LeadButton className="article-photo-cta-lead" message={`Прочитал статью «${title}», хочу показать фару мастеру.`}>
                Оставить заявку
            </LeadButton>
        </div>
    </aside>
);

/**
 * Статья: заголовок, обложка, аннотация, оглавление, текст с карточкой услуги
 * в середине, призыв прислать фото, вопросы-ответы и ссылки по теме. Одна и та же на сайте и в
 * предпросмотре админки.
 */
const ArticleView = ({article}: {article: ArticleRecord}) => {
    const category = categoryOf(article);
    // без своей обложки — обложка рубрики (декоративная, поэтому пустой alt)
    const coverSrc = article.cover || categoryCover(category.slug);
    const cover = imageSize(coverSrc);
    return (
        <article className="article-body">
            <h1 className="article-h1">{article.title}</h1>
            <p className="article-meta">
                <time dateTime={new Date(article.updatedAt).toISOString()}>
                    Обновлено {formatArticleDate(article.updatedAt)}
                </time>
                {' · '}
                <Link href={categoryPath(category.slug)} className="article-meta-category">{category.name}</Link>
            </p>
            {/* Кто стоит за фактами: Google и нейросети больше доверяют тексту с живым специалистом */}
            <p className="article-expert">
                Цены и факты — со слов мастерской. Эксперт:{' '}
                <Link href={`${NAVIGATION_URL.about}#${ARTICLE_EXPERT.slug}`}>
                    {ARTICLE_EXPERT.shortName}
                </Link>, {ARTICLE_EXPERT.role.toLowerCase()} Prime Auto
                {ARTICLE_EXPERT.experience ? `, ${ARTICLE_EXPERT.experience}` : ''}
            </p>

            {coverSrc && (
                <figure className="article-cover">
                    {/* обложка — первый экран, поэтому без lazy и с высоким приоритетом */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={coverSrc}
                        alt={article.cover ? (article.coverAlt || article.title) : ''}
                        width={cover?.width}
                        height={cover?.height}
                        fetchPriority="high"
                    />
                </figure>
            )}

            {article.excerpt && <p className="article-excerpt">{article.excerpt}</p>}

            <ArticleToc body={article.body} />

            <ArticleContent
                body={article.body}
                middle={<ArticleServiceCard href={category.service.href} title={category.service.title} extra={CARD_EXTRA[article.slug]} />}
            />

            <ArticlePhotoCta title={article.title} />

            <ArticleFaq items={article.faq} />

            {article.related.length > 0 && (
                <aside className="article-related">
                    <h2 className="article-related-title">По теме статьи</h2>
                    <ul>
                        {article.related.map((link) => (
                            <li key={link.href}>
                                <Link href={link.href}>{link.title}</Link>
                            </li>
                        ))}
                    </ul>
                </aside>
            )}
        </article>
    );
};

export default ArticleView;
