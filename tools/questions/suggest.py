"""Вопросы людей из подсказок Google и Яндекса — бесплатная замена AnswerThePublic.

python3 suggest.py [out.json]

Перебирает темы сайта × вопросительные слова («как», «почему», «можно ли»…) и
«тема + буква», собирает подсказки Google (gl=by) и Яндекса (Минск, lr=157).
На выходе — JSON {подсказка: {"engines": [...], "seeds": [...]}}. Повторный
запуск продолжает с кеша (.cache.json рядом), уже собранное не запрашивается.
"""
import json, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

SEEDS = [
    "фары", "фара", "фар", "фарах", "линзы в фарах", "би лед", "bi led", "би лед линзы",
    "полировка фар", "бронепленка на фары", "ксенон", "блок розжига", "дхо", "ходовые огни",
    "задний фонарь", "задние фонари", "стоп сигнал", "противотуманки", "птф",
    "регулировка фар", "корректор фар", "светодиодные лампы в фары", "лед лампы",
    "запотевает фара", "конденсат в фаре", "вода в фаре", "стекло фары", "корпус фары",
    "матричные фары", "адаптивные фары", "лазерные фары", "ангельские глазки",
    "американские фары", "техосмотр фары", "ремонт фар", "замена фары", "герметик фар",
    "ближний свет", "дальний свет", "галоген",
]
PREFIXES = [
    "как", "почему", "что", "что делать если", "сколько", "можно ли", "нужно ли", "зачем",
    "где", "какие", "какой", "чем", "когда", "стоит ли", "законно ли", "отчего", "своими руками",
    "или", "vs", "лучше",
]
LETTERS = "абвгдежзиклмнопрстуфхцчшэюя"

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, ".cache.json")
UA = {"user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Firefox/130.0"}


def fetch(url):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=15) as r:
                return json.loads(r.read().decode("utf8", "replace"))[1]
        except Exception:
            time.sleep(2 + attempt * 3)
    return []


def google(q):
    return fetch("https://suggestqueries.google.com/complete/search?client=firefox&hl=ru&gl=by&q="
                 + urllib.parse.quote(q))


def yandex(q):
    return fetch("https://suggest.yandex.by/suggest-ff.cgi?uil=ru&lr=157&part=" + urllib.parse.quote(q))


def queries():
    for s in SEEDS:
        yield s, s
        for p in PREFIXES:
            yield s, f"{s} {p}" if p in ("своими руками", "или", "vs", "лучше") else f"{p} {s}"
        for ch in LETTERS:
            yield s, f"{s} {ch}"


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "suggestions.json")
    cache = json.load(open(CACHE, encoding="utf8")) if os.path.exists(CACHE) else {}
    todo = [(s, q) for s, q in queries()]
    jobs = [(name, fn, q) for _, q in todo for name, fn in (("google", google), ("yandex", yandex))
            if f"{name}|{q}" not in cache]

    def run(job):
        name, fn, q = job
        return f"{name}|{q}", fn(q)

    # параллельно, но понемногу: Яндекс отвечает 1–2 с, по одному запросу сбор шёл бы час
    with ThreadPoolExecutor(6) as pool:
        for n, (key, value) in enumerate(pool.map(run, jobs)):
            cache[key] = value
            if n % 200 == 0:
                json.dump(cache, open(CACHE, "w", encoding="utf8"), ensure_ascii=False)
                print(f"{n}/{len(jobs)}", flush=True)
    json.dump(cache, open(CACHE, "w", encoding="utf8"), ensure_ascii=False)

    result = {}
    for seed, q in todo:
        for name in ("google", "yandex"):
            for s in cache.get(f"{name}|{q}", []):
                s = s.strip().lower()
                e = result.setdefault(s, {"engines": [], "seeds": []})
                if name not in e["engines"]:
                    e["engines"].append(name)
                if seed not in e["seeds"]:
                    e["seeds"].append(seed)
    json.dump(result, open(out, "w", encoding="utf8"), ensure_ascii=False, indent=0)
    print(f"подсказок: {len(result)} → {out}")


if __name__ == "__main__":
    main()
