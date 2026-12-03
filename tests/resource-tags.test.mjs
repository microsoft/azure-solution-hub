import assert from 'node:assert/strict';
import test from 'node:test';
import tags from '../docs/assets/js/resource-tags.js';

test('reuses source product aliases and structured level without manual hub tags', () => {
  const item = tags.classify({ title: 'Foundry Workshop', category: 'AI & 데이터' }, {
    tags: ['foundry', 'azure-openai', 'ai-search', 'rag'],
    level: 'beginner',
    execution: ['codespaces', 'local'],
  });
  assert.deepEqual(item.facets.products, ['Microsoft Foundry', 'Azure OpenAI', 'Azure AI Search']);
  assert.deepEqual(item.facets.level, ['입문']);
  assert.deepEqual(item.facets.execution, ['Codespaces', '로컬']);
  assert.ok(item.tags.includes('RAG'));
  assert.ok(tags.searchText(item).includes('azure-openai'));
  assert.ok(tags.searchText(item).includes('beginner'));
  assert.equal(new Set(item.tags).size, item.tags.length);
});

test('automatically classifies explicit product and scenario names but not industry or difficulty guesses', () => {
  const item = tags.classify({
    title: 'Azure AI Search를 활용한 RAG',
    summary: '금융 및 건강 예제로 배우는 기본 실습. retail에 AI라는 글자가 포함되어 있습니다.',
  });
  assert.deepEqual(item.facets.products, ['Azure AI Search']);
  assert.deepEqual(item.facets.scenarios, ['RAG']);
  assert.deepEqual(item.facets.category, ['AI & 데이터']);
  assert.deepEqual(item.facets.industries, []);
  assert.deepEqual(item.facets.level, []);
  assert.deepEqual(tags.classify({ title: 'chair retail ragtime agentless fabricator' }).facets.products, []);
  assert.deepEqual(tags.classify({ title: 'chair retail ragtime agentless fabricator' }).facets.scenarios, []);
});

test('honors author overrides, none suppression and multi-level badges', () => {
  const item = { title: 'Foundry RAG', badges: ['L200~300', 'Portal'] };
  for (const line of ['products: Azure AI Search', 'industries: financial-services, 제조', 'scenarios: 없음']) {
    assert.equal(tags.readField(item, line), true);
  }
  const result = tags.classify(item, { products: ['Microsoft Fabric'], industries: ['retail'] });
  assert.deepEqual(result.facets.products, ['Azure AI Search']);
  assert.deepEqual(result.facets.industries, ['금융', '제조']);
  assert.deepEqual(result.facets.scenarios, []);
  assert.deepEqual(result.facets.level, ['중급', '고급']);
  assert.deepEqual(result.facets.execution, ['Portal']);
  const overridden = tags.classify({ ...item, level: ['advanced'], execution: ['local'] });
  assert.deepEqual(overridden.badges, ['고급', '로컬']);
  assert.throws(() => tags.readField({}, 'products: '), /Empty tag field/);
  assert.throws(() => tags.readField({}, 'products: ,，'), /Empty tag field/);
  assert.throws(() => tags.normalize('level', 'L300~200'), /Invalid level range/);
});

test('filters OR within each facet and AND across facets with cross-filter counts and reset', () => {
  const items = [
    tags.classify({ title: 'Foundry RAG', level: ['beginner'], industries: ['finance'] }),
    tags.classify({ title: 'Microsoft Fabric', level: ['advanced'], industries: ['finance'] }),
    tags.classify({ title: 'Foundry', level: ['beginner'], industries: ['retail'] }),
  ];
  const filter = tags.createFilter(items, { id: 'workshops', onChange() {} });
  filter.selection.products.add('Microsoft Foundry');
  filter.selection.products.add('Microsoft Fabric');
  filter.selection.industries.add('금융');
  assert.equal(filter.list().length, 2);
  filter.selection.level.add('입문');
  assert.deepEqual(filter.list().map(item => item.title), ['Foundry RAG']);
  assert.equal(filter.list(items, 'industries').length, 2);
  assert.match(filter.html(), /data-resource-value="리테일"[^>]*>[\s\S]*?<span class="c">1<\/span>/);
  filter.handleClick({
    target: { closest: () => ({ disabled: false, closest: () => null, getAttribute: () => null }) },
  });
  assert.equal(filter.list().length, 3);
  filter.selection.level.add('미지정');
  assert.equal(filter.list().length, 0);
});

test('makes unclassified materials discoverable and escapes author-provided filter labels', () => {
  const item = tags.classify({ title: 'Custom', products: ['<custom>'], tags: ['"tag"'] });
  const filter = tags.createFilter([item], { id: 'solutions', onChange() {} });
  filter.selection.industries.add('미지정');
  assert.equal(filter.list().length, 1);
  assert.ok(filter.html().includes('&lt;custom&gt;'));
  assert.ok(!filter.html().includes('<custom>'));
  assert.ok(filter.chips(item).includes('&quot;tag&quot;'));
});
