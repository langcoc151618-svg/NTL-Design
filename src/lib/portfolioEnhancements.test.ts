import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildBriefMailtoUrl,
  buildBriefPrefill,
  buildMultiItemBriefPrefill,
  buildProjectShareUrl,
  calculateQuoteSummary,
  computeSwipePreviewOffset,
  formatBriefForShare,
  formatVndK,
  getRelatedProjects,
  inferBudgetFromPrice,
  mapCategoryToService,
  normalizeVietnameseText,
  parsePriceRangeK,
  parseProjectIdFromUrl,
  resolveSwipeDirection,
  searchAndFilterProjects,
  stepZoomLevel,
  toggleQuoteItem,
  updateQuoteItemQty,
  type PortfolioProjectSummary,
  type QuoteItem,
} from './portfolioEnhancements';
import { resolveInitialLocale, UI_COPY } from './i18n';
import { getLocalizedProject, PROJECT_TRANSLATIONS_EN } from './projectTranslations';

const SAMPLE_PROJECTS: PortfolioProjectSummary[] = [
  {
    id: 'forlove-cam',
    title: 'Tem lọ khử mùi tủ lạnh Forlove',
    client: 'Forlove',
    category: 'bao-bi',
    categoryLabel: 'Bao bì',
    deliverables: 'Tem nhãn & hộp giấy',
  },
  {
    id: 'forlove-sap',
    title: 'Bao bì Sáp thơm treo phòng Forlove',
    client: 'Forlove',
    category: 'bao-bi',
    categoryLabel: 'Bao bì',
    deliverables: 'Thẻ bao bì',
  },
  {
    id: 'alola-giat',
    title: 'Nước giặt xả cao cấp Alola',
    client: 'Alola',
    category: 'bao-bi',
    categoryLabel: 'Bao bì',
  },
  {
    id: 'revio-bot',
    title: 'Bọt vệ sinh đa năng REVIO',
    client: 'REVIO',
    category: 'bao-bi',
    categoryLabel: 'Bao bì',
  },
  {
    id: 'kv-tet',
    title: 'KEY VISUAL TẾT',
    client: 'Chiến dịch Tết',
    category: 'key-visual',
    categoryLabel: 'Key Visual',
  },
  {
    id: 'the-k',
    title: 'The K - Giấc Mơ VN',
    client: 'The K',
    category: 'logo',
    categoryLabel: 'Branding',
  },
];

test('normalizeVietnameseText removes Vietnamese diacritics and đ/Đ cleanly', () => {
  assert.equal(normalizeVietnameseText('Đánh giá Thẩm Mỹ — Bao bì Tết'), 'danh gia tham my — bao bi tet');
  assert.equal(normalizeVietnameseText('  Giấc   Mơ  VN '), 'giac mo vn');
});

test('searchAndFilterProjects supports diacritic-insensitive multi-token search and category filtering', () => {
  const byTet = searchAndFilterProjects(SAMPLE_PROJECTS, 'all', 'tet');
  assert.deepEqual(
    byTet.map((p) => p.id),
    ['kv-tet']
  );

  const byBaoBiForlove = searchAndFilterProjects(SAMPLE_PROJECTS, 'bao-bi', 'forlove tem');
  assert.deepEqual(
    byBaoBiForlove.map((p) => p.id),
    ['forlove-cam']
  );

  const wrongCat = searchAndFilterProjects(SAMPLE_PROJECTS, 'logo', 'forlove');
  assert.equal(wrongCat.length, 0);
});

test('getRelatedProjects returns same-category peers excluding current project and falls back if fewer exist', () => {
  const relatedBaoBi = getRelatedProjects(SAMPLE_PROJECTS, SAMPLE_PROJECTS[0], 3);
  assert.deepEqual(
    relatedBaoBi.map((p) => p.id),
    ['forlove-sap', 'alola-giat', 'revio-bot']
  );

  const relatedLogo = getRelatedProjects(SAMPLE_PROJECTS, SAMPLE_PROJECTS[5], 3);
  assert.equal(relatedLogo.length, 3);
  assert.equal(relatedLogo.some((p) => p.id === 'the-k'), false);
});

test('inferBudgetFromPrice and buildBriefPrefill map real NTL Dezign prices accurately in VI and EN', () => {
  assert.equal(inferBudgetFromPrice('200K', 'bao-bi'), 'Dưới 1 triệu VNĐ');
  assert.equal(inferBudgetFromPrice('2.500K', 'logo'), '1 – 3 triệu VNĐ');
  assert.equal(inferBudgetFromPrice('5.000K', 'logo'), '3 – 5 triệu VNĐ');
  assert.equal(inferBudgetFromPrice('6.500K', 'social-media'), '5 – 10 triệu VNĐ');
  assert.equal(inferBudgetFromPrice('10.000K', 'logo'), '5 – 10 triệu VNĐ');
  assert.equal(inferBudgetFromPrice('289K / trang', 'ho-so-nang-luc'), '3 – 5 triệu VNĐ');
  assert.equal(inferBudgetFromPrice('289K / page', 'ho-so-nang-luc'), '3 – 5 triệu VNĐ');

  const logoPrefill = buildBriefPrefill({
    source: 'pricing',
    title: 'Gói chuyên sâu',
    groupTitle: 'Logo',
    category: 'logo',
    price: '5.000K',
  });
  assert.equal(logoPrefill.service, 'Logo & Nhận diện thương hiệu');
  assert.equal(logoPrefill.budget, '3 – 5 triệu VNĐ');
  assert.match(logoPrefill.message, /Gói chuyên sâu/);
  assert.match(logoPrefill.badgeText, /5\.000K/);

  const enPrefill = buildBriefPrefill(
    {
      source: 'project',
      title: 'ZERO°',
      category: 'bao-bi',
    },
    'en'
  );
  assert.equal(enPrefill.service, 'Bao bì & Tem nhãn');
  assert.match(enPrefill.badgeText, /Similar to: ZERO°/);
  assert.match(enPrefill.message, /ZERO°/);

  assert.equal(mapCategoryToService('bao-bi'), 'Bao bì & Tem nhãn');
  assert.equal(mapCategoryToService('social-media'), 'Social Media theo tháng');
});

test('stepZoomLevel clamps cleanly across zoom steps and resets to 1', () => {
  assert.equal(stepZoomLevel(1, 'in'), 1.5);
  assert.equal(stepZoomLevel(1.5, 'in'), 2);
  assert.equal(stepZoomLevel(2.5, 'in'), 2.5);
  assert.equal(stepZoomLevel(2, 'out'), 1.5);
  assert.equal(stepZoomLevel(1, 'out'), 1);
  assert.equal(stepZoomLevel(2.5, 'reset'), 1);
});

test('multi-item quote builder toggles items, updates quantities, and calculates combined totals', () => {
  assert.deepEqual(parsePriceRangeK('700K - 1.200K'), { min: 700, max: 1200 });
  assert.deepEqual(parsePriceRangeK('500K'), { min: 500, max: 500 });
  assert.equal(formatVndK(2400), '2.400K');

  let items: QuoteItem[] = [];
  items = toggleQuoteItem(items, {
    key: 'posm-backdrop',
    category: 'posm',
    groupTitle: 'POSM',
    title: 'Backdrop',
    price: '700K - 1.200K',
  });
  items = toggleQuoteItem(items, {
    key: 'pkg-label-8',
    category: 'bao-bi',
    groupTitle: 'Bao bì',
    title: 'Tem trên 5cm - 8cm',
    price: '400K',
  });
  items = updateQuoteItemQty(items, 'pkg-label-8', 2);

  assert.equal(items.length, 2);
  assert.equal(items[1].qty, 3);

  const summary = calculateQuoteSummary(items);
  assert.equal(summary.totalItems, 2);
  assert.equal(summary.totalQty, 4);
  assert.equal(summary.minK, 1900);
  assert.equal(summary.maxK, 2400);
  assert.equal(summary.formattedTotal, '1.900K – 2.400K');
  assert.equal(summary.suggestedBudget, '1 – 3 triệu VNĐ');

  const multiPrefillEn = buildMultiItemBriefPrefill(items, 'en');
  assert.match(multiPrefillEn.badgeText, /4 selected items/);
  assert.match(multiPrefillEn.message, /Backdrop ×1/);
  assert.match(multiPrefillEn.message, /Tem trên 5cm - 8cm ×3/);

  // Removing to qty 0 drops the item
  items = updateQuoteItemQty(items, 'posm-backdrop', -1);
  assert.equal(items.length, 1);
  assert.equal(items[0].key, 'pkg-label-8');
});

test('project deep-link share URL builds and parses #project and ?project cleanly', () => {
  const url = buildProjectShareUrl('https://ntl-dezign.vn/?foo=1#thu-vien', 'forlove-cam');
  assert.equal(url, 'https://ntl-dezign.vn/?foo=1#project=forlove-cam');

  assert.equal(parseProjectIdFromUrl('#project=forlove-cam', ''), 'forlove-cam');
  assert.equal(parseProjectIdFromUrl('', '?project=kv-tet'), 'kv-tet');
  assert.equal(parseProjectIdFromUrl('#thu-vien', ''), null);
});

test('brief handoff formatters produce structured Zalo text and mailto URL in VI and EN', () => {
  const record = {
    ref: 'NTL-2026-4821',
    name: 'Minh Anh',
    email: 'anh@brand.vn',
    company: 'Moc An',
    service: 'Logo & Nhận diện thương hiệu',
    budget: '3 – 5 triệu VNĐ',
    message: 'Cần thiết kế logo và nhận diện cho chuỗi homestay.',
  };

  const viText = formatBriefForShare(record, 'vi');
  assert.match(viText, /NTL-2026-4821/);
  assert.match(viText, /Họ tên: Minh Anh/);
  assert.match(viText, /Moc An/);

  const enText = formatBriefForShare(record, 'en');
  assert.match(enText, /Name: Minh Anh/);
  assert.match(enText, /Brand \/ Company: Moc An/);

  const mailto = buildBriefMailtoUrl(record, 'ntl056473@gmail.com', 'en');
  assert.ok(mailto.startsWith('mailto:ntl056473@gmail.com?subject='));
  assert.ok(mailto.includes(encodeURIComponent('NTL-2026-4821')));
});

test('bilingual i18n dictionary resolves locale cleanly and keeps VI/EN tab parity', () => {
  assert.equal(resolveInitialLocale(null), 'vi');
  assert.equal(resolveInitialLocale('en'), 'en');
  assert.equal(resolveInitialLocale('fr'), 'vi');
  assert.equal(UI_COPY.vi.pricing.tabs.length, UI_COPY.en.pricing.tabs.length);
  assert.equal(UI_COPY.vi.services.list.length, UI_COPY.en.services.list.length);
  assert.equal(UI_COPY.vi.process.steps.length, UI_COPY.en.process.steps.length);
  assert.ok(UI_COPY.vi.lightbox.swipeHint.length > 0);
  assert.ok(UI_COPY.en.lightbox.swipeHint.length > 0);
});

test('resolveSwipeDirection handles horizontal swipes, fast flicks, vertical scroll, and zoomed pan guard', () => {
  assert.equal(
    resolveSwipeDirection({ deltaX: -80, deltaY: 12, durationMs: 280, zoom: 1 }),
    'next'
  );
  assert.equal(
    resolveSwipeDirection({ deltaX: 74, deltaY: -10, durationMs: 300, zoom: 1 }),
    'prev'
  );
  // Fast flick above 28px triggers swipe
  assert.equal(
    resolveSwipeDirection({ deltaX: -36, deltaY: 4, durationMs: 60, zoom: 1 }),
    'next'
  );
  // Short slow drag does not navigate
  assert.equal(
    resolveSwipeDirection({ deltaX: -24, deltaY: 2, durationMs: 400, zoom: 1 }),
    null
  );
  // Vertical-dominant scroll does not trigger horizontal swipe
  assert.equal(
    resolveSwipeDirection({ deltaX: -60, deltaY: 75, durationMs: 200, zoom: 1 }),
    null
  );
  // Zoomed state reserves drag for 2D panning
  assert.equal(
    resolveSwipeDirection({ deltaX: -120, deltaY: 5, durationMs: 180, zoom: 1.5 }),
    null
  );
});

test('computeSwipePreviewOffset smoothly damps and clamps drag distance', () => {
  assert.equal(computeSwipePreviewOffset(0), 0);
  assert.ok(computeSwipePreviewOffset(40, 72) > 0 && computeSwipePreviewOffset(40, 72) < 40);
  assert.ok(computeSwipePreviewOffset(-500, 72) >= -72 && computeSwipePreviewOffset(-500, 72) < -65);
  assert.ok(computeSwipePreviewOffset(500, 72) <= 72 && computeSwipePreviewOffset(500, 72) > 65);
});

test('getLocalizedProject translates all 61 portfolio projects in index.html to English with 100% ID parity', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const projectsBlockMatch = indexHtml.match(/const PROJECTS = \[([\s\S]*?)\n\s*\];/);
  assert.ok(projectsBlockMatch, 'PROJECTS array should exist in index.html');

  const projectIds = Array.from(projectsBlockMatch[1].matchAll(/id:\s*'([^']+)'/g)).map(
    (m) => m[1]
  );
  assert.equal(projectIds.length, 61, 'Expected 61 portfolio projects in index.html');

  for (const id of projectIds) {
    const entry = PROJECT_TRANSLATIONS_EN[id];
    assert.ok(entry, `Missing English translation for project id: ${id}`);
    assert.ok(entry.title.trim().length > 0, `Empty EN title for ${id}`);
    assert.ok(entry.description.trim().length > 20, `Short/empty EN description for ${id}`);
    assert.ok(entry.deliverables.trim().length > 4, `Empty EN deliverables for ${id}`);
    assert.ok(entry.impactMetric.trim().length > 4, `Empty EN impactMetric for ${id}`);
    assert.ok(entry.imageAlt.trim().length > 4, `Empty EN imageAlt for ${id}`);
  }

  const sampleVi = {
    id: 'the-k-giac-mo-vn',
    title: 'The K - Giấc Mơ VN',
    note: 'The K - Giấc Mơ VN',
    client: 'The K — Giấc Mơ Việt Nam',
    description: 'Hệ thống nhận diện thương hiệu...',
    impactMetric: 'Đồng bộ trọn bộ...',
    deliverables: 'Logo chính/phụ...',
    imageAlt: 'Bộ nhận diện...',
  };
  assert.equal(getLocalizedProject(sampleVi, 'vi').title, 'The K - Giấc Mơ VN');
  assert.equal(getLocalizedProject(sampleVi, 'en').title, 'The K — Vietnam Dream');
  assert.equal(
    getLocalizedProject({ id: 'unknown-id', title: 'Custom' }, 'en').title,
    'Custom'
  );
});


