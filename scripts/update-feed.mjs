// @ts-nocheck
/**
 * Azure 서비스 업데이트 RSS의 전체 항목을 수집해 docs/updates/ 아래에 계속 누적합니다.
 *   - all.json              누적 아카이브 (link 기준 중복 제거, 최신순, 검색용)
 *   - daily/YYYY-MM-DD.json 그날 새로 수집된 항목 (같은 날 여러 번 실행 시 병합)
 *   - updates.json          누적 아카이브의 최신 MAX_ITEMS건 (사이트 피드 표시용)
 *
 * - 번역: MyMemory 무키(no API key) 번역 API. 이미 번역된 항목은 재사용하고,
 *   신규/미번역 항목만 실행당 TRANSLATE_LIMIT건까지 번역합니다(무료 한도 보호).
 *   남은 미번역 항목은 다음 실행에서 이어서 번역합니다.
 *   선택적으로 MYMEMORY_EMAIL 환경변수를 주면 일일 번역 한도가 상향됩니다.
 * - 실행: GitHub Actions (매일) 또는 로컬(`node scripts/update-feed.mjs`)
 *
 * 번역에 실패해도 원문(영문)으로 폴백하여 항상 유효한 JSON을 생성합니다.
 */

import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const FEED_URL = 'https://www.microsoft.com/releasecommunications/api/v2/azure/rss';
const MAX_ITEMS = 5;
const TRANSLATE_LIMIT = Number(process.env.FEED_TRANSLATE_LIMIT) || 30;

const KNOWN_STATUS = ['Launched', 'In preview', 'In development', 'Retirements'];

const __dirname = dirname(fileURLToPath(import.meta.url));
const UPDATES_DIR = join(__dirname, '..', 'docs', 'updates');
const OUT_PATH = join(UPDATES_DIR, 'updates.json'); // 최신 스냅샷 (사이트 피드 표시용)
const ALL_PATH = join(UPDATES_DIR, 'all.json'); // 누적 아카이브 (검색용)
const DAILY_DIR = join(UPDATES_DIR, 'daily'); // 날짜별 스냅샷

/** 간단한 엔터티 디코딩 (RSS 텍스트용) */
function decode(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/<[^>]+>/g, '') // 남은 HTML 태그 제거
    .replace(/\s+/g, ' ')
    .trim();
}

function pick(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
  return m ? decode(m[1]) : '';
}

function pickAll(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'gi');
  const out = [];
  let m;
  while ((m = re.exec(block)) !== null) out.push(decode(m[1]));
  return out;
}

/** RSS XML → 항목 배열 */
export function parseFeed(xml) {
  const items = [];
  const re = /<item\b[\s\S]*?<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const block = m[0];
    const rawTitle = pick(block, 'title');
    const link = pick(block, 'link');
    const description = pick(block, 'description');
    const pubDate = pick(block, 'pubDate');
    const categories = pickAll(block, 'category');

    // 상태 배지 (Launched / In preview 등)
    const status = categories.find((c) => KNOWN_STATUS.includes(c)) || '';
    // 제품 영역: 상태가 아닌 첫 카테고리
    const category = categories.find((c) => !KNOWN_STATUS.includes(c)) || '';
    // 제목 앞의 "[Launched]" 같은 접두어 제거
    const title = rawTitle.replace(/^\[[^\]]+\]\s*/, '').trim();

    const date = pubDate ? new Date(pubDate) : null;
    items.push({
      title,
      status,
      category,
      link,
      description,
      date: date && !isNaN(date) ? date.toISOString() : new Date().toISOString(),
    });
  }
  return items;
}

class QuotaError extends Error {}

/** MyMemory(무키) 단일 텍스트 번역. 미번역 시 빈 문자열, 한도 초과 시 QuotaError */
async function mmTranslate(text) {
  const q = String(text || '').slice(0, 480); // MyMemory 세그먼트 길이 제한(~500자)
  if (!q) return '';
  const email = process.env.MYMEMORY_EMAIL || ''; // 있으면 일일 한도 상향
  const url =
    `https://api.mymemory.translated.net/get?langpair=en|ko&q=${encodeURIComponent(q)}` +
    (email ? `&de=${encodeURIComponent(email)}` : '');
  const res = await fetch(url, { headers: { 'User-Agent': 'azure-solution-hub-feed/1.0' } });
  if (res.status === 429) throw new QuotaError('MyMemory quota exceeded (HTTP 429)');
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const j = await res.json();
  const t = j?.responseData?.translatedText;
  if (/MYMEMORY WARNING/i.test(t || '')) throw new QuotaError(t);
  if (!t || /QUERY LENGTH LIMIT/i.test(t)) return '';
  return t;
}

const keyOf = (it) => it.link || `${it.title}|${it.date}`;
const byDateDesc = (a, b) => new Date(b.date) - new Date(a.date);

/** 아직 한국어로 번역되지 않은(원문 폴백) 항목인지 */
export const needsTranslation = (it) => !it.titleKo || it.titleKo === it.title;

/**
 * 기존 아카이브에 RSS 항목을 병합합니다.
 * - 메타데이터(상태·분류·날짜)는 최신 RSS 값으로 갱신
 * - 원문 제목이 그대로면 기존 번역을 재사용, 바뀌었으면 원문으로 되돌려 재번역 대상으로
 * @returns {{ merged: object[], added: object[] }} added = 이번에 처음 수집된 항목
 */
export function mergeArchive(existing, fresh) {
  const byKey = new Map(existing.map((it) => [keyOf(it), it]));
  const added = [];
  for (const f of fresh) {
    const k = keyOf(f);
    const prev = byKey.get(k);
    const keep = prev && prev.title === f.title;
    const next = {
      title: f.title,
      titleKo: keep ? prev.titleKo : f.title,
      summaryKo: keep ? prev.summaryKo : f.description,
      status: f.status,
      category: f.category,
      link: f.link,
      date: f.date,
    };
    if (!prev) added.push(next);
    byKey.set(k, next);
  }
  return { merged: [...byKey.values()].sort(byDateDesc), added };
}

/** 미번역 항목을 최신순으로 최대 limit건 번역(제자리 갱신). 번역된 건수 반환 */
async function translatePending(items, limit) {
  const targets = items.filter(needsTranslation).slice(0, limit);
  let done = 0;
  for (const it of targets) {
    try {
      const titleKo = await mmTranslate(it.title);
      const summaryKo = await mmTranslate(String(it.summaryKo || '').slice(0, 300));
      if (titleKo) it.titleKo = titleKo;
      if (summaryKo) it.summaryKo = summaryKo;
      if (titleKo) done++;
    } catch (err) {
      console.warn(`[translate] "${it.title}" failed:`, err.message);
      if (err instanceof QuotaError) break;
    }
  }
  return done;
}

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return null;
  }
}

const writeJson = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + '\n', 'utf8');

async function main() {
  console.log('[feed] fetching', FEED_URL);
  const res = await fetch(FEED_URL, {
    headers: { 'User-Agent': 'azure-solution-hub-feed/1.0' },
  });
  if (!res.ok) throw new Error(`Feed HTTP ${res.status}`);
  const fresh = parseFeed(await res.text());
  // 빈 응답으로 기존 데이터를 덮어쓰지 않도록 중단
  if (!fresh.length) throw new Error('Feed returned no items');
  console.log(`[feed] parsed ${fresh.length} items`);

  await mkdir(DAILY_DIR, { recursive: true });

  const prevAll = await readJson(ALL_PATH);
  const existing = Array.isArray(prevAll?.items) ? prevAll.items : [];
  const { merged, added } = mergeArchive(existing, fresh);

  const translatedNow = await translatePending(merged, TRANSLATE_LIMIT);
  const pending = merged.filter(needsTranslation).length;
  const now = new Date().toISOString();

  // 1) 누적 아카이브
  await writeJson(ALL_PATH, { generatedAt: now, source: FEED_URL, count: merged.length, items: merged });

  // 2) 그날 새로 수집된 항목 (같은 날 재실행 시 병합)
  const day = now.slice(0, 10);
  const dailyPath = join(DAILY_DIR, `${day}.json`);
  if (added.length) {
    const prevDaily = await readJson(dailyPath);
    const dayMap = new Map((prevDaily?.items || []).map((it) => [keyOf(it), it]));
    for (const it of added) dayMap.set(keyOf(it), it);
    const dayItems = [...dayMap.values()].sort(byDateDesc);
    await writeJson(dailyPath, { generatedAt: now, source: FEED_URL, count: dayItems.length, items: dayItems });
  }

  // 3) 사이트 표시용 최신 스냅샷
  const latest = merged.slice(0, MAX_ITEMS);
  await writeJson(OUT_PATH, {
    generatedAt: now,
    source: FEED_URL,
    translated: latest.some((it) => !needsTranslation(it)),
    translatedBy: 'mymemory',
    items: latest,
  });

  console.log(
    `[feed] ${added.length} new, ${merged.length} total, ` +
      `translated ${translatedNow} this run, ${pending} pending translation` +
      (added.length ? `, wrote ${dailyPath}` : '')
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}