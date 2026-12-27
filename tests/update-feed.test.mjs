import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeArchive, needsTranslation } from '../scripts/update-feed.mjs';

const rss = (link, title, date, extra = {}) => ({
  title, link, date, description: `${title} desc`, status: 'Launched', category: 'Compute', ...extra,
});

test('accumulates every feed item and reports only newly seen ones as added', () => {
  const existing = [
    { title: 'Old', titleKo: '이전', summaryKo: '요약', link: 'https://x/old', date: '2026-12-01T00:00:00.000Z' },
  ];
  const fresh = [
    rss('https://x/a', 'A', '2026-12-20T00:00:00.000Z'),
    rss('https://x/b', 'B', '2026-12-21T00:00:00.000Z'),
  ];
  const { merged, added } = mergeArchive(existing, fresh);
  assert.deepEqual(merged.map((it) => it.link), ['https://x/b', 'https://x/a', 'https://x/old']);
  assert.deepEqual(added.map((it) => it.link).sort(), ['https://x/a', 'https://x/b']);
  assert.ok(added.every(needsTranslation));
  assert.equal(added.find((it) => it.link === 'https://x/b').summaryKo, 'B desc');
});

test('reuses existing translations, refreshes metadata, and re-queues changed titles', () => {
  const existing = [
    { title: 'Same', titleKo: '같음', summaryKo: '번역됨', status: 'In preview', link: 'https://x/s', date: '2026-12-01T00:00:00.000Z' },
    { title: 'Before', titleKo: '이전 제목', summaryKo: '번역됨', link: 'https://x/c', date: '2026-12-01T00:00:00.000Z' },
  ];
  const fresh = [
    rss('https://x/s', 'Same', '2026-12-05T00:00:00.000Z'),
    rss('https://x/c', 'After', '2026-12-01T00:00:00.000Z'),
  ];
  const { merged, added } = mergeArchive(existing, fresh);
  const same = merged.find((it) => it.link === 'https://x/s');
  const changed = merged.find((it) => it.link === 'https://x/c');
  assert.equal(added.length, 0);
  assert.equal(merged.length, 2);
  assert.equal(same.titleKo, '같음');
  assert.equal(same.status, 'Launched');
  assert.equal(same.date, '2026-12-05T00:00:00.000Z');
  assert.ok(needsTranslation(changed));
  assert.equal(changed.summaryKo, 'After desc');
});
