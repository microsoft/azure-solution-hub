/* ============================================================
   Solution Hub — 새 디자인 (v2) · Microsoft Fluent 2
   기존 메인(main.js)과 같은 데이터·규칙을 사용합니다.
   - 매니페스트: solutions.md / workshops.md / updates(all.json → updates.json)
   - 태그·필터: ResourceTags (classify · createFilter · searchText)
   - 워크샵 메타데이터: WorkshopData (catalog.json · 레포 설명 보완)
   - 검색: 약어집(SEARCH_SYNONYMS) 확장 + 태그 칩(AND) + 유형 탭
   ============================================================ */
(function () {
  'use strict';

  // docs 루트까지의 상대 경로 (홈: '../', 아카이브: '../../'). <body data-base>로 지정
  const BASE = document.body.dataset.base || '../';
  const LATEST = 5; // 홈에는 최신 5건만 노출 (updates.json과 동일 기준)
  const SRC = {
    solutions: BASE + 'solutions/solutions.md',
    workshops: BASE + 'workshops/workshops.md',
    updates: BASE + 'updates/updates.json',
    allUpdates: BASE + 'updates/all.json',
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isHttp = (u) => /^https?:\/\//i.test(u || '');
  const norm = (t) => String(t).trim().toLowerCase();
  const Tags = window.ResourceTags;
  const WD = window.WorkshopData;

  /* ---------------- Fluent icons ---------------- */
  const FI = window.FluentIcons || {};
  const fi = (name) => `<span class="fi" aria-hidden="true"><svg viewBox="0 0 24 24">${FI[name] ? `<path d="${FI[name]}"/>` : ''}</svg></span>`;
  document.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = `<svg viewBox="0 0 24 24">${FI[el.dataset.icon] ? `<path d="${FI[el.dataset.icon]}"/>` : ''}</svg>`;
    el.setAttribute('aria-hidden', 'true');
  });

  // 매니페스트 icon 키 → Fluent 아이콘
  const ICON_KEYS = {
    cloud: 'cloud',
    ai: 'brain_circuit',
    data: 'database',
    security: 'shield',
    app: 'code',
    modernwork: 'apps',
  };
  const CATEGORY_ICON = {
    '클라우드 & 인프라': 'cloud',
    'AI & 데이터': 'ai',
    '보안 & 거버넌스': 'security',
    '앱 혁신 & DevOps': 'app',
    '모던 워크 & 협업': 'modernwork',
  };

  // 카드 상단 분류 헤더: [카테고리 아이콘] 카테고리 / 자료 유형  ·  (오른쪽) 상태
  function cardHead({ iconKey, category, kind, aside = '' }) {
    return `<div class="card-head">
      <span class="ch-ico">${fi(ICON_KEYS[iconKey] || 'cloud')}</span>
      <span class="ch-text"><span class="ch-cat">${esc(category || '기타')}</span><span class="ch-kind">${esc(kind)}</span></span>
      ${aside ? `<span class="ch-aside">${aside}</span>` : ''}
    </div>`;
  }

  function parseDate(s) {
    if (!s) return null;
    const d = new Date(String(s).trim().replace(' ', 'T'));
    return isNaN(d) ? null : d;
  }
  function fmtDate(d) {
    if (!d) return '';
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
  }
  const linkAttrs = (it) => (it.external ? ' target="_blank" rel="noopener"' : '');

  /* ---------------- Parsers (main.js와 동일한 매니페스트 규칙) ---------------- */
  function parseSolutions(text) {
    const items = [];
    let cur = null;
    text.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (!line || (line.startsWith('#') && !line.startsWith('### '))) return;
      if (line.startsWith('### ')) {
        cur = { title: line.slice(4).trim(), slug: '', tag: '', icon: '', summary: '', category: '', date: '', url: '', image: '', workshops: [] };
        items.push(cur);
        return;
      }
      if (!cur || Tags.readField(cur, line)) return;
      const ws = line.match(/^workshop\s*:\s*(.+)$/i);
      if (ws) {
        const parts = ws[1].split('|');
        const url = (parts[1] || parts[0]).trim();
        const label = parts.length > 1 ? parts[0].trim() : '';
        if (isHttp(url) && cur.workshops.length < 2) cur.workshops.push({ label: label || url, url });
        return;
      }
      const meta = line.match(/^(slug|tag|icon|url|category|date|image)\s*:\s*(.+)$/i);
      if (meta) cur[meta[1].toLowerCase()] = meta[2].trim();
      else cur.summary += (cur.summary ? ' ' : '') + line;
    });
    return items.filter((it) => it.slug || it.url).map((it) => {
      const slug = (it.slug || '').replace(/[^A-Za-z0-9_-]/g, '');
      const out = Tags.classify(it);
      out.type = 'solution';
      out.href = slug ? `${BASE}solution.html?slug=${encodeURIComponent(slug)}` : it.url;
      out.external = !slug && isHttp(it.url);
      out._date = parseDate(it.date);
      out.icon = ICON_KEYS[it.icon] ? it.icon : (CATEGORY_ICON[it.category] || 'cloud');
      out.searchExtra = `${it.tag} ${Tags.searchText(out)}`;
      return out;
    }).sort((a, b) => (b._date || 0) - (a._date || 0));
  }

  function parseWorkshops(text) {
    const list = [];
    let cat = '워크샵';
    let ws = null;
    const flush = () => { if (ws) list.push(ws); ws = null; };
    const start = (title, badges = []) => { ws = { title, badges, description: '', links: [], folder: '', category: cat, date: '' }; };

    text.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (!line) return;
      if (line.startsWith('## ')) { flush(); cat = line.slice(3).trim(); return; }
      if (line.startsWith('### ')) {
        flush();
        let title = line.slice(4).trim();
        const badges = [];
        const paren = title.match(/\(([^)]*)\)\s*$/);
        if (paren) {
          title = title.slice(0, paren.index).trim();
          paren[1].split('/').map((s) => s.trim()).filter(Boolean).forEach((b) => badges.push(b));
        }
        start(title, badges);
        return;
      }
      if (line.startsWith('#')) return;
      if (/^(included|ref)\s*:/i.test(line)) return;
      const fm = line.match(/^folder\s*:\s*([A-Za-z0-9_-]+)\s*$/i);
      if (fm) { if (!ws) start(fm[1]); ws.folder = fm[1]; return; }
      const dm = line.match(/^date\s*:\s*(\d{4}-\d{2}-\d{2})\s*$/i);
      if (dm) { if (ws) ws.date = dm[1]; return; }
      if (ws && Tags.readField(ws, line.replace(/^tag\s*:/i, 'tags:'))) return;

      const parts = line.split('|');
      const urlMatch = parts[0].match(/https?:\/\/github\.com\/[^\s)\]]+/i);
      if (urlMatch) {
        const info = urlMatch[0].match(/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
        if (!info) return;
        const label = parts[0].slice(0, urlMatch.index).replace(/^[-*]\s*/, '').replace(/[[\]*]/g, '').replace(/[:：]\s*$/, '').trim();
        const link = { label, repo: info[2].replace(/\.git$/, ''), url: urlMatch[0] };
        const extra = parts.slice(1).map((p) => p.trim()).filter(Boolean);
        if (!ws) { start(label || link.repo); ws.links.push(link); extra.forEach((b) => ws.badges.push(b)); flush(); return; }
        ws.links.push(link);
        extra.forEach((b) => ws.badges.push(b));
        return;
      }
      if (ws) {
        const clean = line.replace(/^[-*]\s*/, '').replace(/\*\*/g, '').trim();
        if (clean) ws.description += (ws.description ? ' ' : '') + clean;
      }
    });
    flush();
    return list;
  }

  // catalog.json 메타데이터(표준화 워크샵) 반영 후 분류 — main.js load()와 동일한 순서
  function finalizeWorkshops(list, catalog) {
    return list.map((w) => {
      const metadata = WD ? WD.findMetadata(catalog, w.folder, w.links[0] && w.links[0].url) : null;
      if (metadata) {
        w.title = metadata.title;
        w.description = metadata.description;
        w.badges = WD.metadataBadges(metadata);
        w.metadata = metadata;
      }
      const out = Tags.classify(w, metadata || {});
      out.type = 'workshop';
      out.summary = out.description;
      out._date = parseDate(w.date || (metadata && metadata.last_updated));
      out.href = w.folder ? `${BASE}workshop.html?slug=${encodeURIComponent(w.folder)}` : (w.links[0] ? w.links[0].url : '#');
      out.external = !w.folder;
      out.icon = CATEGORY_ICON[w.category] || 'app';
      out.searchExtra = `${Tags.searchText(out)} ${(out.badges || []).join(' ')}`;
      return out;
    }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  const STATUS = {
    'Launched': { label: '출시', cls: 'launched' },
    'In preview': { label: '미리 보기', cls: 'preview' },
    'In development': { label: '개발 중', cls: 'dev' },
    'Retirements': { label: '지원 종료', cls: 'retire' },
  };
  const STATUS_ORDER = ['출시', '미리 보기', '개발 중', '지원 종료', '업데이트'];
  const OTHER_AREA = '기타';
  // RSS 분류 표기 흔들림 보정 (예: Feature / Features)
  const AREA_ALIAS = { feature: 'Features' };
  function normUpdate(it) {
    const st = STATUS[it.status] || { label: '업데이트', cls: 'neutral' };
    const d = parseDate(it.date);
    const raw = String(it.category || '').trim();
    const area = AREA_ALIAS[raw.toLowerCase()] || raw || OTHER_AREA;
    // 번역은 실행당 일부만 진행되므로(update-feed.mjs) 원문 그대로인 항목을 구분
    const translated = !!it.titleKo && it.titleKo !== it.title;
    return {
      type: 'update',
      title: it.titleKo || it.title || '',
      titleEn: it.title || '',
      summary: it.summaryKo || '',
      translated,
      st,
      area,
      category: area === OTHER_AREA ? '' : area,
      href: isHttp(it.link) ? it.link : '#',
      external: true,
      _date: d,
      tags: [],
      searchExtra: `${it.category || ''} ${fmtDate(d)}`,
    };
  }

  /* ---------------- State ---------------- */
  const WS_STEP = 9;
  const UPD_STEP = 12;
  const DAY = 864e5;
  const state = {
    solutions: [], workshops: [], updates: [],
    wsShown: WS_STEP, updStatus: '', updArea: '', updShown: UPD_STEP,
    hiddenTags: new Set(), // 카테고리·레벨·실행 방식·인더스트리처럼 필터로 이미 노출되는 값
  };
  let solFilters = null;
  let wsFilters = null;

  // 기존 사이트 '인기 태그'와 같은 기준의 태그 목록
  function topicTagsOf(it) { return (it.tags || []).filter((t) => !state.hiddenTags.has(t)); }
  function computeHiddenTags() {
    const all = [...state.solutions, ...state.workshops];
    state.hiddenTags = new Set(all.flatMap((it) => ['category', 'level', 'execution', 'industries'].flatMap((f) => it.facets[f] || [])));
  }

  // 카드 태그 칩: 헤더·배지에 이미 보이는 분류(카테고리·레벨·실행 방식·인더스트리)는 제외.
  // 마크업은 ResourceTags 칩과 같아 클릭 시 해당 섹션 태그 필터로 동작합니다.
  function cardChips(filters, it, max = 6) {
    const tags = topicTagsOf(it);
    if (!tags.length) return '';
    const sel = filters.selection.tags;
    const ordered = tags.slice().sort((a, b) => sel.has(b) - sel.has(a));
    const chip = (t) => `<button type="button" class="ws-card-tag${sel.has(t) ? ' active' : ''}" data-resource-facet="tags" data-resource-value="${esc(t)}" aria-pressed="${sel.has(t)}">${esc(t)}</button>`;
    const rest = ordered.length - max;
    return `<div class="ws-card-tags">${ordered.slice(0, max).map(chip).join('')}${rest > 0 ? `<span class="ws-card-more">+${rest}</span>` : ''}</div>`;
  }

  /* ---------------- Badges ---------------- */
  function badgeHtml(b) {
    if (/^(L\s*\d00|입문|중급|고급|전문가)/i.test(b)) return `<span class="badge lv">${esc(b)}</span>`;
    if (/(시간|분|hours?|mins?)\s*$/i.test(b)) return `<span class="badge">${fi('timer')}${esc(b)}</span>`;
    if (/^검증 \d/.test(b)) return `<span class="badge ok">${esc(b)}</span>`;
    if (/재검증 필요|검증일 미등록|초안|보관됨/.test(b)) return `<span class="badge warn">${esc(b)}</span>`;
    return `<span class="badge">${esc(b)}</span>`;
  }

  /* ---------------- Renderers ---------------- */
  function countBy(items, fn) {
    const m = new Map();
    items.forEach((it) => [].concat(fn(it)).filter(Boolean).forEach((v) => m.set(v, (m.get(v) || 0) + 1)));
    return [...m.entries()];
  }
  function tabsHtml(values, current, total) {
    const all = `<button class="tab" role="tab" data-v="" aria-selected="${current === ''}">전체 <span class="n">${total}</span></button>`;
    return all + values.map(([v, n]) => `<button class="tab" role="tab" data-v="${esc(v)}" aria-selected="${current === v}">${esc(v)} <span class="n">${n}</span></button>`).join('');
  }
  function resultHead(filters, count, noun) {
    return `<div class="result-head"><b>${filters.active() ? '필터 결과' : '전체'}</b> <span class="n">${count}</span>${filters.active() ? `<span class="hint">분류 안에서는 OR, 분류 간에는 AND로 찾습니다</span>` : ''}</div>`
      + (count ? '' : `<div class="empty">선택한 조건에 해당하는 ${noun}이(가) 없습니다.</div>`);
  }

  // 추천 콘텐츠: 왼쪽 대표 1건(크게) + 오른쪽 '함께 볼 콘텐츠' 목록
  const FEATURED_RELATED = 4;
  function featKind(it) { return it.type === 'solution' ? '솔루션 설명 자료' : '단계형 가이드 워크샵'; }
  function featMeta(it) {
    const parts = it.type === 'solution'
      ? [it.tag, it._date ? `업데이트 ${fmtDate(it._date)}` : '']
      : [...(it.badges || []).filter((b) => !/검증|미등록|초안|보관/.test(b)).slice(0, 3), it._date ? fmtDate(it._date) : ''];
    return parts.filter(Boolean).map((p) => `<span>${esc(p)}</span>`).join('<span aria-hidden="true">·</span>');
  }

  // 대표 이미지: 매니페스트 image → (워크샵) GitHub 소셜 프리뷰 → 없으면 카테고리 아이콘
  function thumbOf(it) {
    if (it.image) return isHttp(it.image) ? it.image : BASE + it.image.replace(/^\/+/, '');
    const gh = it.type === 'workshop' && it.links && it.links[0] && it.links[0].url.match(/github\.com\/([^/]+)\/([^/?#]+)/i);
    return gh ? `https://opengraph.githubassets.com/1/${gh[1]}/${gh[2].replace(/\.git$/, '')}` : '';
  }
  function thumbHtml(it, cls) {
    const src = thumbOf(it);
    const icon = `<span class="thumb-fallback">${fi(ICON_KEYS[it.icon] || 'cloud')}</span>`;
    return `<span class="${cls}" aria-hidden="true">${src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}${icon}</span>`;
  }

  function renderSpotlight() {
    const el = $('#spotlight');
    if (!el) return;
    const picks = [
      ...state.solutions.slice(0, 4),
      ...state.workshops.filter((w) => w.folder).slice(0, 4),
    ].sort((a, b) => (b._date || 0) - (a._date || 0));
    if (!picks.length) { el.innerHTML = '<div class="empty">표시할 콘텐츠가 없습니다.</div>'; return; }
    const [lead, ...rest] = picks;
    const related = rest.slice(0, FEATURED_RELATED);

    el.innerHTML = `
      <article class="feat-lead">
        <a class="feat-lead-media" href="${esc(lead.href)}"${linkAttrs(lead)} tabindex="-1">${thumbHtml(lead, 'thumb')}</a>
        <div class="feat-lead-body">
          <span class="feat-kind">${esc(lead.category || '')}<span aria-hidden="true"> · </span>${esc(featKind(lead))}</span>
          <h3><a href="${esc(lead.href)}"${linkAttrs(lead)}>${esc(lead.title)}</a></h3>
          <p>${esc(lead.summary)}</p>
          <div class="feat-meta">${featMeta(lead)}</div>
          <div class="feat-actions">
            <a class="btn primary" href="${esc(lead.href)}"${linkAttrs(lead)}>${lead.type === 'solution' ? '자세히 보기' : '워크샵 시작하기'}</a>
          </div>
        </div>
      </article>
      ${related.length ? `<div class="feat-related">
        <h3 class="feat-related-title" id="featRelatedTitle">함께 볼 콘텐츠</h3>
        <ul class="feat-list" aria-labelledby="featRelatedTitle">${related.map((it) => `
          <li>
            <a class="feat-item" href="${esc(it.href)}"${linkAttrs(it)}>
              ${thumbHtml(it, 'thumb feat-item-thumb')}
              <span class="feat-item-copy">
                <span class="feat-item-kind">${esc(it.category || '')}<span aria-hidden="true"> · </span>${esc(featKind(it))}</span>
                <span class="feat-item-title">${esc(it.title)}</span>
                <span class="feat-item-meta">${featMeta(it)}</span>
              </span>
            </a>
          </li>`).join('')}
        </ul>
      </div>` : ''}`;
  }

  function renderSolutions() {
    $('#solFilter').innerHTML = solFilters.html();
    const list = solFilters.list();
    const newest = state.solutions[0];
    $('#solGrid').innerHTML = list.map((it) => `
      <article class="card">
        ${cardHead({ iconKey: it.icon, category: it.category, kind: '솔루션 설명 자료', aside: it === newest ? '<span class="badge filled">최신</span>' : '' })}
        <div class="card-body">
          <div class="card-meta">
            ${it.tag ? `<span class="badge">${esc(it.tag)}</span>` : ''}
            ${it._date ? `<span>업데이트 ${fmtDate(it._date)}</span>` : ''}
          </div>
          <h3><a href="${esc(it.href)}"${linkAttrs(it)}>${esc(it.title)}</a></h3>
          <p>${esc(it.summary)}</p>
          ${cardChips(solFilters, it)}
        </div>
        <div class="card-foot">
          <a class="btn primary" href="${esc(it.href)}"${linkAttrs(it)}>자세히 보기</a>
          ${it.workshops.map((w) => `<a class="btn" href="${esc(w.url)}" target="_blank" rel="noopener">${fi('beaker')}${esc(w.label)}</a>`).join('')}
        </div>
      </article>`).join('');
    $('#solCount').innerHTML = resultHead(solFilters, list.length, '솔루션');
  }

  function renderWorkshops() {
    $('#wsFilter').innerHTML = wsFilters.html();
    const list = wsFilters.list();
    const shown = list.slice(0, state.wsShown);
    $('#wsGrid').innerHTML = shown.map((w) => {
      const repos = w.links.slice(0, w.folder ? 2 : 3);
      return `
      <article class="card" data-ws="${esc(w.title)}">
        ${cardHead({ iconKey: w.icon, category: w.category, kind: w.folder ? '단계형 가이드 워크샵' : '실습 워크샵 · GitHub', aside: w.folder ? `<span class="badge guided">${fi('window_dev_tools')}가이드</span>` : '' })}
        <div class="card-body">
          ${(w.badges || []).length ? `<div class="card-meta">${w.badges.map(badgeHtml).join('')}</div>` : ''}
          <h3><a href="${esc(w.href)}"${linkAttrs(w)}>${esc(w.title)}</a></h3>
          <p class="ws-desc">${esc(w.summary)}</p>
          ${cardChips(wsFilters, w)}
        </div>
        <div class="card-foot">
          ${w.folder ? `<a class="btn primary" href="${esc(w.href)}">워크샵 바로가기</a>` : ''}
          ${repos.map((l, i) => `<a class="btn${!w.folder && i === 0 ? ' primary' : ''}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || (w.folder || repos.length > 1 ? l.repo : '워크샵 바로가기'))} ${fi('open')}</a>`).join('')}
        </div>
      </article>`;
    }).join('');
    $('#wsCount').innerHTML = resultHead(wsFilters, list.length, '워크샵');
    const more = $('#wsMore');
    more.hidden = list.length <= state.wsShown;
    more.textContent = `더 보기 (${list.length - shown.length})`;
  }

  function renderGuided() {
    if (!$('#guidedList')) return;
    $('#guidedList').innerHTML = state.workshops.filter((w) => w.folder).map((w) => `
      <a class="gb-item" href="${esc(w.href)}">
        <b>${esc(w.title)}</b>
        <span>${esc((w.badges || []).filter((b) => !/검증/.test(b)).slice(0, 3).join(' · ') || w.category)}</span>
      </a>`).join('');
  }

  const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];
  function dayLabel(d) {
    if (!d) return '날짜 미상';
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const that = new Date(d); that.setHours(0, 0, 0, 0);
    const diff = Math.round((today - that) / DAY);
    const rel = diff === 0 ? '오늘' : diff === 1 ? '어제' : diff < 7 ? `${diff}일 전` : '';
    return `${fmtDate(d)} (${WEEKDAY[d.getDay()]})${rel ? ` · ${rel}` : ''}`;
  }
  const dayKey = (d) => (d ? fmtDate(d) : '');

  function updList(except) {
    return state.updates.filter((u) =>
      (except === 'status' || !state.updStatus || u.st.label === state.updStatus) &&
      (except === 'area' || !state.updArea || u.area === state.updArea));
  }

  function feedRow(u, withDate) {
    return `
        <div class="feed-row">
          <div class="feed-main">
            <div class="feed-meta">
              <span class="badge ${u.st.cls}">${esc(u.st.label)}</span>
              ${u.category ? `<span class="feed-area">${esc(u.category)}</span>` : ''}
              ${withDate && u._date ? `<span class="feed-when">${fmtDate(u._date)}</span>` : ''}
              ${u.translated ? '' : '<span class="badge lang" title="아직 한국어로 번역되지 않은 항목입니다">영문</span>'}
            </div>
            <h3${u.translated ? '' : ' lang="en"'}>${esc(u.title)}</h3>
            ${u.summary ? `<p${u.translated ? '' : ' lang="en"'}>${esc(u.summary)}</p>` : ''}
          </div>
          <a class="feed-go" href="${esc(u.href)}" target="_blank" rel="noopener">원문 ${fi('open')}</a>
        </div>`;
  }

  // 홈: 최신 5건 + 아카이브 링크
  function renderLatest() {
    const box = $('#updLatest');
    if (!box) return;
    const list = state.updates.slice(0, LATEST);
    box.innerHTML = list.length ? list.map((u) => feedRow(u, true)).join('') : '<div class="empty">표시할 업데이트가 없습니다.</div>';
    const n = $('#updArchiveCount');
    if (n) n.textContent = state.updates.length ? `${state.updates.length}건` : '';
  }

  // 아카이브 페이지: 상태 탭 · 서비스 영역 · 날짜별 그룹 · 더 보기
  function renderFeed() {
    if (!$('#feed')) return;
    const all = state.updates;
    if (!all.length) {
      $('#updChips').innerHTML = '';
      $('#updBar').hidden = true;
      $('#feed').innerHTML = '<div class="empty">표시할 업데이트가 없습니다.</div>';
      $('#updMore').hidden = true;
      return;
    }
    // 상태 탭: 서비스 영역 필터를 반영한 개수
    const stCounts = new Map(countBy(updList('status'), (u) => u.st.label));
    const stTabs = STATUS_ORDER.filter((l) => all.some((u) => u.st.label === l)).map((l) => [l, stCounts.get(l) || 0]);
    $('#updChips').innerHTML = tabsHtml(stTabs, state.updStatus, updList('status').length);
    $('#updChips').querySelectorAll('.tab').forEach((t) => { if (t.dataset.v && !stCounts.get(t.dataset.v) && t.dataset.v !== state.updStatus) t.disabled = true; });

    // 서비스 영역: 상태 필터를 반영한 개수, 많은 순 ('기타'는 마지막)
    const areaCounts = countBy(updList('area'), (u) => u.area)
      .sort((a, b) => (a[0] === OTHER_AREA) - (b[0] === OTHER_AREA) || b[1] - a[1] || a[0].localeCompare(b[0]));
    if (state.updArea && !areaCounts.some(([a]) => a === state.updArea)) areaCounts.push([state.updArea, 0]);
    $('#updArea').innerHTML = `<option value="">모든 서비스 영역</option>` +
      areaCounts.map(([a, n]) => `<option value="${esc(a)}"${a === state.updArea ? ' selected' : ''}>${esc(a)} (${n})</option>`).join('');

    const list = updList();
    const dated = all.filter((u) => u._date);
    const newest = dated[0] && dated[0]._date;
    const oldest = dated.length && dated[dated.length - 1]._date;
    const recent = all.filter((u) => u._date && Date.now() - u._date <= 30 * DAY).length;
    const pending = all.filter((u) => !u.translated).length;
    $('#updBar').hidden = false;
    $('#updSummary').innerHTML = [
      `<span><b>${list.length}</b>건${list.length !== all.length ? ` / 전체 ${all.length}건` : ''}</span>`,
      newest ? `<span>${fmtDate(oldest)} ~ ${fmtDate(newest)}</span>` : '',
      `<span>최근 30일 ${recent}건</span>`,
      pending ? `<span class="pending">번역 대기 ${pending}건</span>` : '',
    ].filter(Boolean).join('<span class="sep" aria-hidden="true">·</span>');

    const shown = list.slice(0, state.updShown);
    let lastDay = null;
    const rows = [];
    shown.forEach((u) => {
      const k = dayKey(u._date);
      if (k !== lastDay) {
        if (lastDay !== null) rows.push('</div>');
        const n = list.filter((x) => dayKey(x._date) === k).length;
        rows.push(`<div class="feed-day"><div class="feed-day-head"><span>${esc(dayLabel(u._date))}</span><span class="n">${n}건</span></div>`);
        lastDay = k;
      }
      rows.push(feedRow(u, false));
    });
    if (lastDay !== null) rows.push('</div>');
    $('#feed').innerHTML = shown.length ? rows.join('') : '<div class="empty">선택한 조건에 해당하는 업데이트가 없습니다.</div>';

    const more = $('#updMore');
    more.hidden = list.length <= state.updShown;
    more.textContent = `더 보기 (${list.length - shown.length})`;
  }

  function topTopics(n) {
    return countBy([...state.solutions, ...state.workshops], topicTagsOf)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'))
      .slice(0, n);
  }
  function renderTopics() {
    if (!$('#topicCloud')) return;
    $('#topicCloud').innerHTML = topTopics(24).map(([t, n]) => `<button type="button" class="topic" data-topic="${esc(t)}">${esc(t)}<span class="n">${n}</span></button>`).join('') || '<span class="note">토픽이 없습니다.</span>';
  }

  function renderStats() {
    if (!$('#statSol')) return;
    $('#statSol').textContent = state.solutions.length;
    $('#statWs').textContent = state.workshops.length;
    $('#statUpd').textContent = state.updates.filter((u) => u._date && Date.now() - u._date <= 30 * DAY).length;
  }

  // 설명이 비어 있는 워크샵은 GitHub 레포 설명으로 보완 (main.js enrich와 동일)
  function enrichDescriptions() {
    if (!WD) return;
    state.workshops.filter((w) => !w.summary && w.links.length).forEach((w) => {
      WD.loadRepoDescription(w.links[0].url).then((d) => {
        if (!d) return;
        w.summary = w.description = d;
        w._hay = null;
        const card = [...document.querySelectorAll('#wsGrid .card')].find((c) => c.dataset.ws === w.title);
        const p = card && card.querySelector('.ws-desc');
        if (p) p.textContent = d;
      }).catch((err) => console.warn('워크샵 저장소 설명을 보완하지 못했습니다:', w.links[0].url, err));
    });
  }

  /* ---------------- Search (command palette) ---------------- */
  const palette = $('#palette');
  const pInput = $('#paletteInput');
  const pTags = $('#paletteTags');
  const pTypes = $('#paletteTypes');
  const pResults = $('#paletteResults');
  const SYNONYMS = Array.isArray(window.SEARCH_SYNONYMS) ? window.SEARCH_SYNONYMS : [];
  const TYPES = [
    ['solution', '솔루션', 'c-azure', 'layer', 5],
    ['workshop', '워크샵', 'c-app', 'beaker', 5],
    ['update', '신규 기능', 'c-ai', 'alert', 6],
  ];
  let lastFocus = null;
  let selIdx = -1;
  let selTags = [];
  let pType = '__all';

  // 태그 사전: 소문자 키 → { label, count } (기존 '인기 태그'와 같은 기준)
  let tagIndex = null;
  function getTagIndex() {
    if (tagIndex) return tagIndex;
    tagIndex = new Map();
    [...state.solutions, ...state.workshops].forEach((it) => topicTagsOf(it).forEach((t) => {
      const k = norm(t);
      const cur = tagIndex.get(k);
      if (cur) cur.count++; else tagIndex.set(k, { label: t, count: 1 });
    }));
    return tagIndex;
  }
  function suggestTags(prefix, limit) {
    const p = norm(prefix);
    const chosen = new Set(selTags.map(norm));
    return [...getTagIndex().entries()]
      .filter(([k]) => !chosen.has(k) && (!p || k.includes(p)))
      .sort((a, b) => (b[0].startsWith(p) - a[0].startsWith(p)) || b[1].count - a[1].count || a[0].localeCompare(b[0], 'ko'))
      .slice(0, limit)
      .map(([, v]) => v);
  }

  // main.js expandQuery: 전체 문구 + 약어집 그룹(문구·토큰) 중 하나라도 포함하면 일치
  function expandQuery(q) {
    const ql = q.toLowerCase().trim();
    const terms = new Set([ql]);
    const addGroup = (needle) => { if (needle) SYNONYMS.forEach((g) => { if (g.includes(needle)) g.forEach((x) => terms.add(x)); }); };
    addGroup(ql);
    ql.split(/\s+/).filter(Boolean).forEach(addGroup);
    return [...terms].filter(Boolean);
  }
  // 여러 단어 검색 보완: 각 단어(동의어 포함)가 모두 들어 있으면 일치
  function tokenGroups(q) {
    return q.toLowerCase().split(/\s+/).filter(Boolean).map((t) => {
      const g = SYNONYMS.find((grp) => grp.includes(t));
      return g || [t];
    });
  }
  function haystack(it) {
    if (!it._hay) it._hay = [it.title, it.titleEn, it.summary, it.category, (it.tags || []).join(' '), it.searchExtra].filter(Boolean).join(' ').toLowerCase();
    return it._hay;
  }
  function matchesQuery(it, q) {
    if (!q) return true;
    const hay = haystack(it);
    return expandQuery(q).some((t) => hay.includes(t)) || tokenGroups(q).every((alts) => alts.some((a) => hay.includes(a)));
  }
  // 태그: 솔루션·워크샵은 태그 정확 일치(AND). 태그가 없는 신규 기능은 태그 문구(약어집 포함)가 본문에 있으면 연결
  function matchesTags(it) {
    if (!selTags.length) return true;
    if (it.type === 'update') return selTags.every((t) => expandQuery(t).some((x) => haystack(it).includes(x)));
    const keys = new Set((it.tags || []).map(norm));
    return selTags.every((t) => keys.has(norm(t)));
  }
  function search(q) {
    if (!q && !selTags.length) return [];
    const pool = [...state.solutions, ...state.workshops, ...state.updates];
    const ql = q.toLowerCase();
    return pool
      .filter((it) => matchesTags(it) && matchesQuery(it, q))
      .map((it) => ({ it, score: q && it.title.toLowerCase().includes(ql) ? 2 : 0 }))
      .sort((a, b) => b.score - a.score || (b.it._date || 0) - (a.it._date || 0))
      .map((r) => r.it);
  }
  function highlight(text, q) {
    const safe = esc(text);
    const words = (q ? expandQuery(q).concat(tokenGroups(q).flat()) : []).filter((w) => w.length > 1)
      .sort((a, b) => b.length - a.length).map((w) => esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!words.length) return safe;
    return safe.replace(new RegExp(`(${words.join('|')})`, 'gi'), '<mark>$1</mark>');
  }

  const tagBtn = (t) => `<button type="button" class="topic pr-sel" data-add-tag="${esc(t.label)}">${fi('number_symbol')}${esc(t.label)}<span class="n">${t.count}</span></button>`;
  const tagGroup = (title, list) => `<div class="pr-group"><h4>${title}</h4><div class="pr-tags">${list.map(tagBtn).join('')}</div></div>`;

  function renderItem(it, q, cls, icon) {
    const sub = it.type === 'update'
      ? `${it.st.label} · ${fmtDate(it._date)}`
      : [it.category, ...(it.badges || []).slice(0, 2), it._date ? fmtDate(it._date) : ''].filter(Boolean).join(' · ');
    const isSel = (t) => selTags.some((s) => norm(s) === norm(t));
    const chips = it.type === 'update' ? '' : topicTagsOf(it).slice().sort((a, b) => isSel(b) - isSel(a)).slice(0, 6)
      .map((t) => `<span class="tag${isSel(t) ? ' on' : ''}">${esc(t)}</span>`).join('');
    return `<a class="pr-item pr-sel" href="${esc(it.href)}"${linkAttrs(it)}>
      <span class="ico ${cls}">${fi(icon)}</span>
      <span><b>${highlight(it.title, q)}</b><small>${esc(sub)}${it.summary ? ' — ' + esc(it.summary) : ''}</small>${chips ? `<span class="pr-chips">${chips}</span>` : ''}</span>
      <span class="go">${fi(it.external ? 'open' : 'arrow_right')}</span>
    </a>`;
  }

  function renderPalette() {
    const q = pInput.value.trim();
    selIdx = -1;
    pTags.innerHTML = selTags.map((t) => `<span class="qtag">${esc(t)}<button type="button" data-remove-tag="${esc(t)}" aria-label="${esc(t)} 태그 제거">${fi('dismiss')}</button></span>`).join('');
    pInput.placeholder = selTags.length ? '태그 추가(#) 또는 검색어 입력' : '검색어 입력 또는 #으로 태그 검색';

    if (q.startsWith('#')) {
      pTypes.hidden = true;
      const list = suggestTags(q.slice(1), 30);
      pResults.innerHTML = list.length
        ? tagGroup('태그 선택 · Enter 또는 클릭으로 추가', list)
        : `<div class="pr-empty">'${esc(q.slice(1))}'와(과) 일치하는 태그가 없습니다.</div>`;
      return;
    }
    if (!q && !selTags.length) {
      pTypes.hidden = true;
      pResults.innerHTML = tagGroup('인기 태그 · #을 입력하면 전체 태그를 검색할 수 있어요', suggestTags('', 18));
      return;
    }

    const res = search(q);
    const counts = Object.fromEntries(TYPES.map(([t]) => [t, res.filter((r) => r.type === t).length]));
    pTypes.hidden = false;
    pTypes.innerHTML = [['__all', '전체', res.length], ...TYPES.map(([t, label]) => [t, label, counts[t]])]
      .map(([t, label, n]) => `<button type="button" class="tab" role="tab" data-ptype="${t}" aria-selected="${pType === t}"${t !== '__all' && !n ? ' disabled' : ''}>${label} <span class="n">${n}</span></button>`).join('');

    const tagHits = q ? suggestTags(q, 4) : [];
    const summary = selTags.length
      ? `<div class="pr-summary"><b>${res.length}</b>개 결과 · 태그 ${selTags.map((t) => `<b>${esc(t)}</b>`).join(' + ')}${q ? ` · 검색어 <b>${esc(q)}</b>` : ''}</div>`
      : '';
    const tagHtml = tagHits.length && pType === '__all' ? tagGroup('태그로 필터', tagHits) : '';
    if (!res.length) {
      pResults.innerHTML = summary + tagHtml + `<div class="pr-empty">검색 결과가 없습니다.${selTags.length ? '<br>태그를 줄이거나 다른 검색어를 입력해 보세요.' : ''}</div>`;
      return;
    }
    const groups = TYPES.filter(([t]) => pType === '__all' || pType === t).map(([type, label, cls, icon, max]) => {
      const list = res.filter((r) => r.type === type);
      if (!list.length) return '';
      const limit = pType === '__all' ? max : 50;
      const title = type === 'update' && selTags.length ? '관련 신규 기능' : label;
      const more = list.length > limit && pType === '__all'
        ? `<button type="button" class="pr-more" data-ptype="${type}">${label} ${list.length}개 모두 보기 ${fi('arrow_right')}</button>` : '';
      return `<div class="pr-group"><h4>${title} · ${list.length}</h4>${list.slice(0, limit).map((it) => renderItem(it, q, cls, icon)).join('')}${more}</div>`;
    }).join('');
    pResults.innerHTML = summary + tagHtml + groups;
    pResults.scrollTop = 0;
  }

  let trackTimer;
  function track() {
    clearTimeout(trackTimer);
    trackTimer = setTimeout(() => {
      const term = [pInput.value.trim(), ...selTags.map((t) => '#' + t)].filter(Boolean).join(' ');
      if (term && typeof gtag === 'function') gtag('event', 'search', { search_term: term, page_version: 'v2' });
    }, 1200);
  }
  function update() { renderPalette(); track(); }

  function addTag(label) {
    if (label && !selTags.some((t) => norm(t) === norm(label))) selTags.push(label);
    pInput.value = '';
    pType = '__all';
    update();
    pInput.focus();
  }
  function removeTag(label) {
    selTags = selTags.filter((t) => norm(t) !== norm(label));
    update();
    pInput.focus();
  }


  function openPalette(q = '', tags = []) {
    if (palette.hidden) lastFocus = document.activeElement;
    palette.hidden = false;
    document.body.style.overflow = 'hidden';
    pInput.value = q;
    pType = '__all';
    selTags = [];
    tags.forEach((t) => {
      const hit = getTagIndex().get(norm(t));
      if (!selTags.some((s) => norm(s) === norm(t))) selTags.push(hit ? hit.label : t);
    });
    update();
    setTimeout(() => pInput.focus(), 0);
  }
  function closePalette() {
    palette.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function moveSel(d) {
    const items = [...pResults.querySelectorAll('.pr-sel')];
    if (!items.length) return;
    selIdx = (selIdx + d + items.length) % items.length;
    items.forEach((el, i) => el.classList.toggle('sel', i === selIdx));
    items[selIdx].scrollIntoView({ block: 'nearest' });
  }

  let debounce;
  pInput.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(() => { pType = '__all'; update(); }, 120); });
  pInput.addEventListener('keydown', (e) => {
    if (e.isComposing) return; // 한글 조합 중 Enter/Backspace 무시
    if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
    else if (e.key === 'Backspace' && !pInput.value && selTags.length) { e.preventDefault(); removeTag(selTags[selTags.length - 1]); }
    else if (e.key === 'Enter') {
      if (debounce) { clearTimeout(debounce); debounce = null; renderPalette(); }
      const items = pResults.querySelectorAll('.pr-sel');
      const target = items[selIdx >= 0 ? selIdx : 0];
      if (target) { e.preventDefault(); target.click(); }
    }
  });
  palette.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) { closePalette(); return; }
    const add = e.target.closest('[data-add-tag]');
    if (add) { addTag(add.dataset.addTag); return; }
    const rm = e.target.closest('[data-remove-tag]');
    if (rm) { removeTag(rm.dataset.removeTag); return; }
    const pt = e.target.closest('[data-ptype]');
    if (pt && !pt.disabled) { pType = pt.dataset.ptype; renderPalette(); pInput.focus(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !palette.hidden) { closePalette(); return; }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      if (palette.hidden) openPalette();
    }
  });
  $('#cmdkOpen').addEventListener('click', () => openPalette());

  /* ---------------- Interactions ---------------- */
  document.addEventListener('click', (e) => {
    const topic = e.target.closest('[data-topic]');
    if (topic && palette.hidden) { e.preventDefault(); openPalette('', [topic.dataset.topic]); return; }
    const tab = e.target.closest('#updChips .tab');
    if (tab) { if (!tab.disabled) { state.updStatus = tab.dataset.v || ''; state.updShown = UPD_STEP; renderFeed(); } return; }
  });
  $('#wsMore')?.addEventListener('click', () => { state.wsShown += WS_STEP; renderWorkshops(); });
  $('#updMore')?.addEventListener('click', () => { state.updShown += UPD_STEP; renderFeed(); });
  $('#updArea')?.addEventListener('change', (e) => { state.updArea = e.target.value; state.updShown = UPD_STEP; renderFeed(); });

  // 모바일 내비게이션
  const rail = $('#rail');
  const scrim = $('#railScrim');
  const toggle = $('#railToggle');
  const setRail = (open) => { rail.classList.toggle('open', open); scrim.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); };
  toggle.addEventListener('click', () => setRail(!rail.classList.contains('open')));
  scrim.addEventListener('click', () => setRail(false));
  rail.addEventListener('click', (e) => { if (e.target.closest('a')) setRail(false); });

  // 스크롤 위치에 따라 내비게이션 활성 항목 표시
  const navItems = [...document.querySelectorAll('.nav-item')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) navItems.forEach((a) => a.classList.toggle('active', a.dataset.target === en.target.id));
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    navItems.map((a) => document.getElementById(a.dataset.target)).filter(Boolean).forEach((s) => io.observe(s));
  }

  $('#year').textContent = new Date().getFullYear();

  /* ---------------- Load ---------------- */
  const getText = (u) => fetch(u, { cache: 'no-cache' }).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))));
  const getJson = (u) => fetch(u, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))));
  const fail = (sel, msg, err) => { console.error(msg, err); if ($(sel)) $(sel).innerHTML = `<div class="empty" role="alert">${msg}</div>`; };

  // 신규 기능: 누적 아카이브(all.json) 우선, 없으면 최신 스냅샷(updates.json)으로 폴백 (main.js 검색과 동일)
  const loadUpdates = () => getJson(SRC.allUpdates)
    .then((j) => (j && Array.isArray(j.items) && j.items.length ? j : Promise.reject(new Error('empty archive'))))
    .catch(() => getJson(SRC.updates));

  Promise.allSettled([
    getText(SRC.solutions),
    getText(SRC.workshops),
    loadUpdates(),
    WD ? WD.loadCatalog(BASE) : Promise.resolve([]),
  ]).then(([s, w, u, c]) => {
    const catalog = c.status === 'fulfilled' ? c.value : [];
    try { if (s.status === 'fulfilled') state.solutions = parseSolutions(s.value); else throw s.reason; }
    catch (err) { state.solutions = []; fail('#solGrid', '솔루션 목록을 불러오지 못했습니다.', err); }
    try { if (w.status === 'fulfilled') state.workshops = finalizeWorkshops(parseWorkshops(w.value), catalog); else throw w.reason; }
    catch (err) { state.workshops = []; fail('#wsGrid', '워크샵 정보를 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.', err); }
    if (u.status === 'fulfilled') {
      state.updates = (Array.isArray(u.value.items) ? u.value.items : []).map(normUpdate)
        .sort((a, b) => (b._date || 0) - (a._date || 0));
    } else console.error('신규 기능 업데이트를 불러오지 못했습니다:', u.reason);

    computeHiddenTags();

    if (state.solutions.length && $('#solResource')) {
      solFilters = Tags.createFilter(state.solutions, { id: 'solutions', onChange: renderSolutions });
      const box = $('#solResource');
      solFilters.attach(box);
      box.addEventListener('click', (e) => solFilters.handleClick(e));
      renderSolutions();
    } else if (s.status === 'fulfilled' && $('#solGrid')) $('#solGrid').innerHTML = '<div class="empty">등록된 솔루션이 없습니다.</div>';

    if (state.workshops.length && $('#wsResource')) {
      wsFilters = Tags.createFilter(state.workshops, { id: 'workshops', onChange() { state.wsShown = WS_STEP; renderWorkshops(); } });
      const box = $('#wsResource');
      wsFilters.attach(box);
      box.addEventListener('click', (e) => wsFilters.handleClick(e));
      renderGuided();
      renderWorkshops();
      enrichDescriptions();
    }

    renderLatest();
    renderFeed();
    renderSpotlight();
    renderTopics();
    renderStats();
  });
})();
