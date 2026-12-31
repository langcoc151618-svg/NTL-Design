import type { Locale } from './i18n';

export interface PortfolioProjectSummary {
  id: string;
  title: string;
  note?: string;
  client?: string;
  category: string;
  categoryLabel?: string;
  description?: string;
  deliverables?: string;
  imageSrc?: string;
  imageAlt?: string;
  year?: string;
}

export interface BriefPrefillInput {
  source: 'pricing' | 'project';
  title: string;
  category: string;
  price?: string;
  unit?: string;
  groupTitle?: string;
}

export interface BriefPrefillResult {
  service: string;
  budget: string;
  message: string;
  badgeText: string;
}

export interface QuoteItem {
  key: string;
  category: string;
  groupTitle: string;
  title: string;
  price: string;
  unit?: string;
  qty: number;
}

export interface QuoteSummary {
  totalItems: number;
  totalQty: number;
  minK: number;
  maxK: number;
  formattedTotal: string;
  dominantCategory: string;
  suggestedBudget: string;
}

export interface BriefSubmissionRecord {
  ref: string;
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  submittedAt?: string;
}

export const REAL_SERVICE_OPTIONS = [
  'Logo & Nhận diện thương hiệu',
  'Bao bì & Tem nhãn',
  'Social Media theo tháng',
  'POSM & Ấn phẩm',
  'Profile / Hồ sơ năng lực',
  'Key Visual & E-Com',
] as const;

export const REAL_BUDGET_OPTIONS = [
  'Dưới 1 triệu VNĐ',
  '1 – 3 triệu VNĐ',
  '3 – 5 triệu VNĐ',
  '5 – 10 triệu VNĐ',
  'Trên 10 triệu VNĐ',
] as const;

export const ZOOM_STEPS = [1, 1.5, 2, 2.5] as const;

export function normalizeVietnameseText(input: string): string {
  return (input || '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchAndFilterProjects<T extends PortfolioProjectSummary>(
  projects: readonly T[],
  category: string,
  query: string
): T[] {
  const byCategory =
    !category || category === 'all'
      ? [...projects]
      : projects.filter((project) => project.category === category);

  const normalizedQuery = normalizeVietnameseText(query);
  if (!normalizedQuery) return byCategory;

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  return byCategory.filter((project) => {
    const haystack = normalizeVietnameseText(
      [
        project.title,
        project.note,
        project.client,
        project.categoryLabel,
        project.deliverables,
        project.description,
      ]
        .filter(Boolean)
        .join(' ')
    );
    return tokens.every((token) => haystack.includes(token));
  });
}

export function getRelatedProjects<T extends PortfolioProjectSummary>(
  projects: readonly T[],
  currentProject: T | null | undefined,
  limit = 3
): T[] {
  if (!currentProject || limit <= 0) return [];
  const sameCategory = projects.filter(
    (item) => item.id !== currentProject.id && item.category === currentProject.category
  );

  // Prefer visually diverse titles/brands first so related cards don't repeat the same brand twice
  const picked: T[] = [];
  const seenKeys = new Set<string>();
  const remainingSame: T[] = [];

  for (const item of sameCategory) {
    const key = normalizeVietnameseText(item.title || item.client || item.id);
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      picked.push(item);
      if (picked.length >= limit) return picked;
    } else {
      remainingSame.push(item);
    }
  }

  for (const item of remainingSame) {
    picked.push(item);
    if (picked.length >= limit) return picked;
  }

  const fallback = projects.filter(
    (item) => item.id !== currentProject.id && item.category !== currentProject.category
  );
  return [...picked, ...fallback].slice(0, limit);
}

export function mapCategoryToService(category: string): string {
  switch (category) {
    case 'logo':
    case 'branding':
      return REAL_SERVICE_OPTIONS[0];
    case 'bao-bi':
    case 'packaging':
      return REAL_SERVICE_OPTIONS[1];
    case 'social-media':
    case 'social':
      return REAL_SERVICE_OPTIONS[2];
    case 'posm':
      return REAL_SERVICE_OPTIONS[3];
    case 'ho-so-nang-luc':
    case 'profile':
      return REAL_SERVICE_OPTIONS[4];
    case 'key-visual':
    case 'ecom':
      return REAL_SERVICE_OPTIONS[5];
    default:
      return REAL_SERVICE_OPTIONS[0];
  }
}

export function parsePriceRangeK(priceText?: string): { min: number; max: number } | null {
  if (!priceText) return null;
  const matches = priceText.match(/(\d+(?:[.,]\d+)?)\s*k/gi);
  if (!matches || matches.length === 0) return null;
  const numericValues = matches
    .map((token) => {
      const cleaned = token.replace(/k/i, '').replace(/\./g, '').replace(',', '.').trim();
      return Number(cleaned);
    })
    .filter((num) => Number.isFinite(num));
  if (numericValues.length === 0) return null;
  return {
    min: Math.min(...numericValues),
    max: Math.max(...numericValues),
  };
}

export function parseVndKValue(priceText?: string): number | null {
  const range = parsePriceRangeK(priceText);
  return range ? range.max : null;
}

export function formatVndK(valueK: number): string {
  const rounded = Math.round(valueK);
  const formatted = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formatted}K`;
}

export function inferBudgetFromPrice(priceText?: string, category?: string): string {
  const maxK = parseVndKValue(priceText);
  if (
    category === 'ho-so-nang-luc' ||
    (priceText && (priceText.includes('/ trang') || priceText.includes('/ page')))
  ) {
    if (maxK !== null && maxK <= 200) return REAL_BUDGET_OPTIONS[1];
    if (maxK !== null && maxK <= 320) return REAL_BUDGET_OPTIONS[2];
    return REAL_BUDGET_OPTIONS[3];
  }

  if (maxK === null) {
    if (category === 'social-media') return REAL_BUDGET_OPTIONS[2];
    if (category === 'bao-bi' || category === 'key-visual' || category === 'posm') {
      return REAL_BUDGET_OPTIONS[1];
    }
    return REAL_BUDGET_OPTIONS[2];
  }

  if (maxK < 1000) return REAL_BUDGET_OPTIONS[0];
  if (maxK <= 3000) return REAL_BUDGET_OPTIONS[1];
  if (maxK <= 5000) return REAL_BUDGET_OPTIONS[2];
  if (maxK <= 10000) return REAL_BUDGET_OPTIONS[3];
  return REAL_BUDGET_OPTIONS[4];
}

export function buildBriefPrefill(
  input: BriefPrefillInput,
  locale: Locale = 'vi'
): BriefPrefillResult {
  const service = mapCategoryToService(input.category);
  const priceLabel = input.price ? `${input.price}${input.unit ? ` ${input.unit.trim()}` : ''}` : '';
  const budget = inferBudgetFromPrice(priceLabel, input.category);

  if (input.source === 'pricing') {
    const contextParts = [input.groupTitle, input.title].filter(Boolean).join(' · ');
    const badgeText = priceLabel ? `${contextParts} (${priceLabel})` : contextParts;
    if (locale === 'en') {
      const message = priceLabel
        ? `I am interested in ${contextParts} (listed at ${priceLabel}). Please share process details and available timeline.`
        : `I am interested in ${contextParts}. Please share process details and available timeline.`;
      return { service, budget, message, badgeText };
    }
    const message = priceLabel
      ? `Mình quan tâm hạng mục ${contextParts} (giá tham khảo ${priceLabel}). Vui lòng tư vấn chi tiết quy trình và lịch triển khai.`
      : `Mình quan tâm hạng mục ${contextParts}. Vui lòng tư vấn chi tiết quy trình và lịch triển khai.`;
    return { service, budget, message, badgeText };
  }

  if (locale === 'en') {
    const badgeText = `Similar to: ${input.title}`;
    const message = `I am looking for design work similar to "${input.title}". Could we discuss scope, timeline, and a tailored quote?`;
    return { service, budget, message, badgeText };
  }

  const badgeText = `Tương tự dự án: ${input.title}`;
  const message = `Mình quan tâm giải pháp thiết kế tương tự dự án "${input.title}". Mong được trao đổi thêm về phạm vi và báo giá phù hợp.`;
  return { service, budget, message, badgeText };
}

export function toggleQuoteItem(
  items: readonly QuoteItem[],
  candidate: Omit<QuoteItem, 'qty'>
): QuoteItem[] {
  const exists = items.some((item) => item.key === candidate.key);
  if (exists) {
    return items.filter((item) => item.key !== candidate.key);
  }
  return [...items, { ...candidate, qty: 1 }];
}

export function updateQuoteItemQty(
  items: readonly QuoteItem[],
  key: string,
  delta: number
): QuoteItem[] {
  return items
    .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
}

export function calculateQuoteSummary(items: readonly QuoteItem[]): QuoteSummary {
  if (items.length === 0) {
    return {
      totalItems: 0,
      totalQty: 0,
      minK: 0,
      maxK: 0,
      formattedTotal: '0K',
      dominantCategory: 'posm',
      suggestedBudget: REAL_BUDGET_OPTIONS[1],
    };
  }

  let minK = 0;
  let maxK = 0;
  let totalQty = 0;
  const categoryTotals: Record<string, number> = {};

  for (const item of items) {
    const qty = Math.max(1, item.qty);
    totalQty += qty;
    const range = parsePriceRangeK(item.price);
    if (range) {
      minK += range.min * qty;
      maxK += range.max * qty;
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + range.max * qty;
    } else {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + qty;
    }
  }

  const dominantCategory =
    Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]?.[0] || items[0].category;

  const formattedTotal =
    minK === maxK ? formatVndK(maxK) : `${formatVndK(minK)} – ${formatVndK(maxK)}`;

  const suggestedBudget = inferBudgetFromPrice(`${maxK}K`, dominantCategory);

  return {
    totalItems: items.length,
    totalQty,
    minK,
    maxK,
    formattedTotal,
    dominantCategory,
    suggestedBudget,
  };
}

export function buildMultiItemBriefPrefill(
  items: readonly QuoteItem[],
  locale: Locale = 'vi'
): BriefPrefillResult {
  const summary = calculateQuoteSummary(items);
  const service = mapCategoryToService(summary.dominantCategory);
  const lines = items.map(
    (item) => `- ${item.title} ×${item.qty} (${item.price})`
  );

  if (locale === 'en') {
    const badgeText = `${summary.totalQty} selected item${summary.totalQty === 1 ? '' : 's'} (Est. ${summary.formattedTotal})`;
    const message = [
      `I would like a quote for the following items (estimated ${summary.formattedTotal}):`,
      ...lines,
      'Please share the detailed proposal and turnaround timeline.',
    ].join('\n');
    return { service, budget: summary.suggestedBudget, message, badgeText };
  }

  const badgeText = `${summary.totalQty} hạng mục đã chọn (Ước tính ${summary.formattedTotal})`;
  const message = [
    `Mình muốn nhận báo giá cho các hạng mục sau (ước tính ${summary.formattedTotal}):`,
    ...lines,
    'Vui lòng tư vấn chi tiết phạm vi và tiến độ thực hiện.',
  ].join('\n');
  return { service, budget: summary.suggestedBudget, message, badgeText };
}

export function buildProjectShareUrl(baseHref: string, projectId: string): string {
  const safeId = encodeURIComponent(projectId.trim());
  try {
    const url = new URL(baseHref);
    url.searchParams.delete('project');
    url.hash = `project=${safeId}`;
    return url.toString();
  } catch {
    const cleanBase = baseHref.split('#')[0];
    return `${cleanBase}#project=${safeId}`;
  }
}

export function parseProjectIdFromUrl(hash: string, search = ''): string | null {
  if (hash) {
    const normalizedHash = hash.startsWith('#') ? hash.slice(1) : hash;
    if (normalizedHash.startsWith('project=')) {
      const raw = normalizedHash.slice('project='.length).trim();
      if (raw) {
        try {
          return decodeURIComponent(raw);
        } catch {
          return raw;
        }
      }
    }
  }
  if (search) {
    try {
      const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
      const val = params.get('project');
      if (val && val.trim()) return val.trim();
    } catch {
      return null;
    }
  }
  return null;
}

export function formatBriefForShare(
  record: BriefSubmissionRecord,
  locale: Locale = 'vi'
): string {
  if (locale === 'en') {
    return [
      `[NTL Dezign Project Brief · ${record.ref}]`,
      `Name: ${record.name}`,
      `Email: ${record.email}`,
      `Brand / Company: ${record.company}`,
      `Service: ${record.service}`,
      `Budget: ${record.budget}`,
      `Details:`,
      record.message.trim(),
    ].join('\n');
  }
  return [
    `[Brief Dự Án NTL Dezign · ${record.ref}]`,
    `Họ tên: ${record.name}`,
    `Email: ${record.email}`,
    `Thương hiệu / DN: ${record.company}`,
    `Hạng mục: ${record.service}`,
    `Ngân sách dự kiến: ${record.budget}`,
    `Nội dung yêu cầu:`,
    record.message.trim(),
  ].join('\n');
}

export function buildBriefMailtoUrl(
  record: BriefSubmissionRecord,
  recipientEmail: string,
  locale: Locale = 'vi'
): string {
  const subject =
    locale === 'en'
      ? `[Project Brief ${record.ref}] ${record.company} — ${record.service}`
      : `[Brief dự án ${record.ref}] ${record.company} — ${record.service}`;
  const body = formatBriefForShare(record, locale);
  return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function stepZoomLevel(currentZoom: number, direction: 'in' | 'out' | 'reset'): number {
  if (direction === 'reset') return ZOOM_STEPS[0];
  const currentIdx = ZOOM_STEPS.findIndex((step) => Math.abs(step - currentZoom) < 0.01);
  const baseIdx = currentIdx === -1 ? 0 : currentIdx;
  if (direction === 'in') {
    return ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, baseIdx + 1)];
  }
  return ZOOM_STEPS[Math.max(0, baseIdx - 1)];
}

export const GALLERY_PAGE_SIZE = 30;

export type PaginationToken = number | 'ellipsis';

export interface PaginatedResult<T> {
  items: T[];
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalItems: number;
}

export function paginateItems<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize = GALLERY_PAGE_SIZE
): PaginatedResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const normalizedRequested = Number.isFinite(requestedPage) ? Math.floor(requestedPage) : 1;
  const currentPage = Math.min(totalPages, Math.max(1, normalizedRequested));

  if (totalItems === 0) {
    return {
      items: [],
      currentPage: 1,
      totalPages: 1,
      startIndex: 0,
      endIndex: 0,
      totalItems: 0,
    };
  }

  const startIndex = (currentPage - 1) * safePageSize;
  const pageItems = items.slice(startIndex, startIndex + safePageSize);
  const endIndex = startIndex + pageItems.length;

  return {
    items: pageItems,
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    totalItems,
  };
}

export function getPaginationTokens(currentPage: number, totalPages: number): PaginationToken[] {
  const safeTotal = Math.max(1, Math.floor(totalPages));
  const safeCurrent = Math.min(safeTotal, Math.max(1, Math.floor(currentPage)));

  if (safeTotal <= 5) {
    return Array.from({ length: safeTotal }, (_, idx) => idx + 1);
  }

  if (safeCurrent === 1) {
    return [1, 2, 'ellipsis', safeTotal];
  }

  if (safeCurrent === 2) {
    return [1, 2, 3, 'ellipsis', safeTotal];
  }

  if (safeCurrent === 3) {
    return [1, 2, 3, 4, 'ellipsis', safeTotal];
  }

  if (safeCurrent === safeTotal) {
    return [1, 'ellipsis', safeTotal - 1, safeTotal];
  }

  if (safeCurrent === safeTotal - 1) {
    return [1, 'ellipsis', safeTotal - 2, safeTotal - 1, safeTotal];
  }

  if (safeCurrent === safeTotal - 2) {
    return [1, 'ellipsis', safeTotal - 3, safeTotal - 2, safeTotal - 1, safeTotal];
  }

  return [1, 'ellipsis', safeCurrent - 1, safeCurrent, safeCurrent + 1, 'ellipsis', safeTotal];
}

