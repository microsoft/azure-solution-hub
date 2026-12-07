(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ResourceTags = api;
})(typeof window === 'object' ? window : globalThis, function () {
  const FACETS = [
    ['category', '제품 카테고리'],
    ['products', '제품명'],
    ['level', '레벨'],
    ['industries', '인더스트리'],
    ['scenarios', '시나리오'],
    ['execution', '실행 방식'],
  ];
  const UNKNOWN = '미지정';
  const PRODUCTS = [
    ['Microsoft Foundry', ['foundry', 'azure ai foundry', 'azure-ai-foundry'], 'AI & 데이터'],
    ['Azure OpenAI', ['azure-openai', 'azure openai service'], 'AI & 데이터'],
    ['Azure AI Search', ['ai-search', 'azure-ai-search', 'azure cognitive search'], 'AI & 데이터'],
    ['Azure Kubernetes Service (AKS)', ['aks', 'azure kubernetes service'], '클라우드 & 인프라'],
    ['Azure Cosmos DB', ['cosmos db', 'cosmosdb', 'azure-cosmos-db'], 'AI & 데이터'],
    ['Microsoft Fabric', ['fabric', 'microsoft-fabric'], 'AI & 데이터'],
    ['Azure Functions', ['functions', 'azure-functions'], '앱 혁신 & DevOps'],
    ['Azure API Management', ['api management', 'apim'], '앱 혁신 & DevOps'],
    ['Azure Event Hubs', ['event hub', 'event hubs', 'azure-event-hubs'], '앱 혁신 & DevOps'],
    ['Azure Storage', ['azure-storage', 'blob storage'], '클라우드 & 인프라'],
    ['Azure Virtual Machines', ['virtual machine', 'virtual machines', '가상 머신'], '클라우드 & 인프라'],
    ['Azure SQL Database', ['sql database', 'sql 데이터베이스'], 'AI & 데이터'],
    ['Azure Virtual Network', ['virtual network', 'vnet'], '클라우드 & 인프라'],
    ['Azure Application Gateway', ['application gateway'], '클라우드 & 인프라'],
    ['Azure Firewall', ['azure-firewall'], '보안 & 거버넌스'],
    ['Azure Virtual WAN', ['virtual wan'], '클라우드 & 인프라'],
    ['Azure Load Balancer', ['load balancer', '로드 밸런서'], '클라우드 & 인프라'],
    ['Azure Synapse Analytics', ['synapse', 'azure-synapse'], 'AI & 데이터'],
    ['Azure Monitor', ['azure-monitor'], '클라우드 & 인프라'],
    ['Application Insights', ['application-insights'], '클라우드 & 인프라'],
    ['Microsoft Entra ID', ['entra id', 'entra-id', 'azure active directory'], '보안 & 거버넌스'],
    ['Microsoft Defender', ['defender', 'microsoft-defender'], '보안 & 거버넌스'],
    ['GitHub Copilot', ['github-copilot'], '앱 혁신 & DevOps'],
    ['Microsoft 365 Copilot', ['copilot for microsoft 365', 'microsoft-365-copilot'], '모던 워크 & 협업'],
    ['Microsoft 365', ['microsoft-365', 'm365'], '모던 워크 & 협업'],
    ['Microsoft Teams', ['teams', 'microsoft-teams'], '모던 워크 & 협업'],
    ['SharePoint', ['sharepoint online'], '모던 워크 & 협업'],
    ['Power BI', ['power-bi'], 'AI & 데이터'],
    ['Power Apps', ['power-apps'], '앱 혁신 & DevOps'],
    ['Power Automate', ['power-automate'], '모던 워크 & 협업'],
    ['Dynamics 365', ['dynamics-365'], '모던 워크 & 협업'],
    ['Microsoft Agent Framework', ['agent framework', 'microsoft-agent-framework', 'maf'], 'AI & 데이터'],
    ['Semantic Kernel', ['semantic-kernel'], 'AI & 데이터'],
    ['AutoGen', ['autogen'], 'AI & 데이터'],
  ];
  const SCENARIOS = [
    ['RAG', ['retrieval augmented generation', '검색 증강 생성']],
    ['에이전트', ['agent', 'agents', 'agentic', '에이전트']],
    ['멀티 에이전트', ['multi-agent', 'multi agent', '다중 에이전트', '멀티 에이전트']],
    ['마이그레이션', ['migration', '마이그레이션']],
    ['Landing Zone', ['landing-zone', '랜딩존', '랜딩 존']],
    ['네트워크 격리', ['network isolation', 'network-isolation', '네트워크 격리']],
    ['관측 가능성', ['observability', '모니터링', '관측 가능성']],
    ['서버리스', ['serverless', '서버리스']],
    ['이벤트 기반', ['event-driven', 'event driven', '이벤트 기반']],
    ['DevOps', ['devops']],
    ['GenAIOps', ['genaiops']],
    ['데이터 분석', ['analytics', '데이터 분석']],
  ];
  const INDUSTRIES = [
    ['금융', ['finance', 'financial-services', 'banking']],
    ['제조', ['manufacturing']],
    ['리테일', ['retail']],
    ['헬스케어', ['healthcare', 'health-care']],
    ['공공', ['government', 'public-sector']],
    ['교육', ['education']],
    ['통신', ['telecommunications', 'telecom']],
    ['에너지', ['energy']],
  ];
  const LEVELS = [
    ['입문', ['beginner', 'introductory', 'l100']],
    ['중급', ['intermediate', 'l200']],
    ['고급', ['advanced', 'l300']],
    ['전문가', ['expert', 'l400']],
  ];
  const EXECUTION = [
    ['Portal', ['portal', '포털']],
    ['Code', ['code', '코드']],
    ['Codespaces', ['codespaces']],
    ['로컬', ['local', '로컬']],
  ];
  const dictionaries = { products: PRODUCTS, scenarios: SCENARIOS, industries: INDUSTRIES, level: LEVELS, execution: EXECUTION };
  const values = value => Array.isArray(value) ? value : value == null ? [] : [value];
  const unique = list => [...new Set(list)];
  const fold = value => String(value).trim().toLowerCase().replace(/[-_\s]+/g, ' ');
  const aliases = entry => [entry[0], ...entry[1]];
  const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function normalize(field, list) {
    return unique(values(list).flatMap(value => {
      if (field === 'level') {
        const range = String(value).match(/^L\s*([1-4])00\s*[~–-]\s*L?\s*([1-4])00$/i);
        if (range) {
          if (Number(range[1]) > Number(range[2])) throw new Error(`Invalid level range: ${value}`);
          return LEVELS.slice(Number(range[1]) - 1, Number(range[2])).map(entry => entry[0]);
        }
      }
      const text = String(value).trim();
      if (!text || /^(none|없음)$/i.test(text)) return [];
      const entry = (dictionaries[field] || []).find(entry => aliases(entry).some(alias => fold(alias) === fold(text)));
      return [entry ? entry[0] : text];
    }));
  }

  function detects(text, alias) {
    const literal = fold(alias).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^\\p{L}\\p{N}])${literal}(?=$|[^\\p{L}\\p{N}]|[가-힣])`, 'u').test(text);
  }

  function infer(dictionary, text) {
    return dictionary.filter(entry => aliases(entry).some(alias => detects(text, alias))).map(entry => entry[0]);
  }

  function readField(item, line) {
    const match = line.match(/^(tags|products|level|industries|scenarios|execution)\s*:\s*(.*)$/i);
    if (!match) return false;
    if (!match[2].trim()) throw new Error(`Empty tag field: ${match[1]}`);
    const field = match[1].toLowerCase();
    const parsed = match[2].split(/[,，]/).map(value => value.trim()).filter(Boolean);
    if (!parsed.length) throw new Error(`Empty tag field: ${field}`);
    item[field] = values(item[field]).concat(parsed);
    return true;
  }

  function classify(item, metadata = {}) {
    const rawTags = unique([...values(item.tags), ...values(metadata.tags)]);
    const text = fold([item.title, item.description || item.summary, ...rawTags].filter(Boolean).join(' '));
    const from = (field, inferred) => {
      if (Object.hasOwn(item, field)) return normalize(field, item[field]);
      if (Object.hasOwn(metadata, field)) return normalize(field, metadata[field]);
      return inferred;
    };
    const products = from('products', infer(PRODUCTS, text));
    const category = item.category ? [item.category] : unique(PRODUCTS.filter(entry => products.includes(entry[0])).map(entry => entry[2]));
    const explicitBadges = values(item.badges).flatMap(badge => {
      if (/^L\s*[1-4]00(?:\s*[~–-]\s*L?\s*[1-4]00)?$/i.test(badge)) return normalize('level', badge.replace(/\s+/g, ''));
      return LEVELS.some(entry => aliases(entry).some(alias => fold(alias) === fold(badge))) ? normalize('level', badge) : [];
    });
    const executionBadges = values(item.badges).filter(badge => EXECUTION.some(entry => aliases(entry).some(alias => fold(alias) === fold(badge))));
    const facets = {
      category,
      products,
      level: from('level', unique(explicitBadges)),
      industries: from('industries', []),
      scenarios: from('scenarios', infer(SCENARIOS, text)),
      execution: from('execution', normalize('execution', executionBadges)),
    };
    const badges = values(item.badges).filter(badge =>
      !(Object.hasOwn(item, 'level') && (/^L\s*[1-4]00(?:\s*[~–-]\s*L?\s*[1-4]00)?$/i.test(badge) || LEVELS.some(entry => aliases(entry).some(alias => fold(alias) === fold(badge))))) &&
      !(Object.hasOwn(item, 'execution') && executionBadges.includes(badge)));
    if (Object.hasOwn(item, 'level')) badges.push(...facets.level);
    if (Object.hasOwn(item, 'execution')) badges.push(...facets.execution);
    const tags = unique([...rawTags.map(tag => {
      for (const field of ['products', 'scenarios']) {
        const normalized = normalize(field, tag)[0];
        if (normalized !== tag) return normalized;
      }
      return tag;
    }), ...Object.values(facets).flat()]);
    return { ...item, badges: unique(badges), facets, tags };
  }

  function searchText(item) {
    const terms = [...item.tags];
    for (const [field, dictionary] of Object.entries(dictionaries)) {
      for (const entry of dictionary) if (item.facets[field].includes(entry[0])) terms.push(...aliases(entry));
    }
    return unique(terms).join(' ');
  }

  function facetValues(item, field) {
    const list = field === 'tags' ? item.tags : item.facets[field];
    return list.length ? list : [UNKNOWN];
  }

  function matches(item, selection, except) {
    return Object.entries(selection).every(([field, chosen]) => field === except || !chosen.size || facetValues(item, field).some(value => chosen.has(value)));
  }

  function createFilter(items, { id, onChange }) {
    const selection = Object.fromEntries([...FACETS.map(([field]) => field), 'tags'].map(field => [field, new Set()]));
    let openFacet = null;
    let container;
    const list = (base = items, except) => base.filter(item => matches(item, selection, except));
    const active = () => Object.values(selection).some(chosen => chosen.size);
    const chip = (value, count, className = 'ws-card-tag') =>
      `<button type="button" class="${className}${selection.tags.has(value) ? ' active' : ''}" data-resource-facet="tags" data-resource-value="${escapeHtml(value)}" aria-pressed="${selection.tags.has(value)}">${escapeHtml(value)}${count == null ? '' : ` <span class="qc">${count}</span>`}</button>`;

    function html(base = items) {
      const facetCounts = field => {
        const counts = new Map();
        list(base, field).forEach(item => facetValues(item, field).forEach(value => counts.set(value, (counts.get(value) || 0) + 1)));
        return counts;
      };
      const catCounts = facetCounts('category');
      const catValues = unique([...items.flatMap(item => facetValues(item, 'category')), ...selection.category])
        .sort((a, b) => (catCounts.get(b) || 0) - (catCounts.get(a) || 0) || a.localeCompare(b, 'ko'));
      const catChip = (value, count, chosen, attrs) =>
        `<button type="button" class="ws-cat${chosen ? ' active' : ''}" ${attrs} aria-pressed="${chosen}"${!count && !chosen ? ' disabled' : ''}>${escapeHtml(value)} <span class="qc">${count}</span></button>`;
      const cats = [
        catChip('전체', list(base, 'category').length, !selection.category.size, 'data-resource-clear="category"'),
        ...catValues.map(value => catChip(value, catCounts.get(value) || 0, selection.category.has(value), `data-resource-facet="category" data-resource-value="${escapeHtml(value)}"`)),
      ].join('');
      // 모든 항목이 '미지정'인 분류는 걸러낼 게 없으므로 숨김
      const filters = FACETS.filter(([field]) => field !== 'category' && (selection[field].size || items.some(item => item.facets[field].length))).map(([field, label]) => {
        const available = unique([...items.flatMap(item => facetValues(item, field)), ...selection[field]]).sort((a, b) => a.localeCompare(b, 'ko'));
        const counts = facetCounts(field);
        const options = available.map(value => {
          const chosen = selection[field].has(value);
          const count = counts.get(value) || 0;
          return `<button type="button" class="ws-fs-opt${chosen ? ' active' : ''}" data-resource-facet="${field}" data-resource-value="${escapeHtml(value)}" aria-pressed="${chosen}"${!count && !chosen ? ' disabled' : ''}><span class="chk" aria-hidden="true"></span><span class="lbl">${escapeHtml(value)}</span><span class="c">${count}</span></button>`;
        }).join('');
        const chosen = [...selection[field]];
        const summary = chosen.length === 1 ? chosen[0] : chosen.length ? `${chosen.length}개 선택` : '전체';
        return `<details class="ws-fs"${openFacet === field ? ' open' : ''}><summary class="ws-fs-toggle${chosen.length ? ' has-sel' : ''}" aria-label="${label}: ${escapeHtml(summary)}"><span><span class="ws-fs-label">${label}</span><span class="ws-fs-summary">${escapeHtml(summary)}</span></span><span class="ws-fs-caret" aria-hidden="true">▾</span></summary><div class="ws-fs-panel"><div class="ws-fs-opts" role="group" aria-label="${label}">${options}</div></div></details>`;
      }).join('');
      const selected = Object.entries(selection).filter(([field]) => field !== 'category').flatMap(([field, chosen]) => [...chosen].map(value =>
        `<button type="button" class="ws-sel-chip" data-resource-remove="${field}" data-resource-value="${escapeHtml(value)}">${escapeHtml((FACETS.find(entry => entry[0] === field) || ['', '태그'])[1])}: ${escapeHtml(value)} <span aria-hidden="true">✕</span></button>`)).join('');
      // 카테고리 탭·레벨·실행 방식·인더스트리처럼 이미 필터로 노출된 값은 태그 줄에서 제외
      const shown = new Set([...catValues, ...items.flatMap(item => ['level', 'execution', 'industries'].flatMap(field => item.facets[field]))]);
      const tagCounts = new Map();
      list(base).forEach(item => item.tags.forEach(tag => { if (!shown.has(tag)) tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1); }));
      selection.tags.forEach(tag => { if (!tagCounts.has(tag)) tagCounts.set(tag, 0); });
      const topTags = [...tagCounts].sort((a, b) => selection.tags.has(b[0]) - selection.tags.has(a[0]) || b[1] - a[1] || a[0].localeCompare(b[0], 'ko')).slice(0, 10);
      const tagRow = topTags.length
        ? `<div class="ws-tags"><span class="ws-tags-label">인기 태그</span><div class="ws-tags-list">${topTags.map(([tag, count]) => chip(tag, count, 'ws-tag-chip')).join('')}</div></div>`
        : '';
      return `<div class="resource-filter-panel"><div class="ws-cats" role="group" aria-label="제품 카테고리">${cats}</div>
        ${filters ? `<div class="ws-filters" aria-label="${id === 'solutions' ? '솔루션' : '워크샵'} 상세 필터" title="분류 안에서는 OR, 분류 간에는 AND로 검색합니다.">${filters}</div>` : ''}
        ${tagRow}
        ${selected ? `<div class="ws-selected">${selected}<button type="button" class="ws-tag-clear" data-resource-clear>전체 초기화</button></div>` : ''}</div>`;
    }

    function handleClick(event) {
      const target = event.target.closest('[data-resource-facet], [data-resource-remove], [data-resource-clear]');
      if (!target || target.disabled) return false;
      openFacet = target.closest('details') ? target.getAttribute('data-resource-facet') : null;
      const field = target.getAttribute('data-resource-facet') || target.getAttribute('data-resource-remove');
      const only = target.getAttribute('data-resource-clear');
      if (field) {
        const value = target.getAttribute('data-resource-value');
        if (target.hasAttribute('data-resource-remove') || selection[field].has(value)) selection[field].delete(value);
        else {
          if (target.classList && target.classList.contains('ws-cat')) selection[field].clear();
          selection[field].add(value);
        }
      } else if (only && selection[only]) selection[only].clear();
      else Object.values(selection).forEach(chosen => chosen.clear());
      onChange();
      if (container) {
        const value = target.getAttribute('data-resource-value');
        const replacement = field
          ? [...container.querySelectorAll('[data-resource-facet]')].find(button =>
            button.getAttribute('data-resource-facet') === field && button.getAttribute('data-resource-value') === value)
          : only && container.querySelector(`[data-resource-clear="${only}"]`);
        const focusTarget = replacement || container.querySelector('summary');
        if (focusTarget) focusTarget.focus({ preventScroll: true });
      }
      return true;
    }

    function attach(element) {
      container = element;
      document.addEventListener('click', event => {
        openFacet = null;
        container.querySelectorAll('details.ws-fs[open]').forEach(details => {
          if (!details.contains(event.target)) details.open = false;
        });
      }, true);
      container.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        const details = event.target.closest('details.ws-fs');
        if (details) {
          details.open = false;
          openFacet = null;
          details.querySelector('summary').focus();
        }
      });
    }

    return { selection, list, active, html, handleClick, attach, chips: item => `<div class="ws-card-tags">${item.tags.map(tag => chip(tag, null, 'ws-card-tag')).join('')}</div>` };
  }

  return { FACETS, readField, classify, normalize, searchText, matches, createFilter };
});
