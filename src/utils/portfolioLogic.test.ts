import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterProjects,
  getAdjacentIndex,
  validateInquiryForm,
  type PortfolioProject,
} from './portfolioLogic';

const sampleProjects: PortfolioProject[] = [
  {
    id: 'kinetik',
    title: 'Kinetik Architecture',
    client: 'Kinetik Group',
    year: '2026',
    category: 'branding',
    categoryLabel: 'Nhận diện thương hiệu',
    impactMetric: '+64% nhận diện thương hiệu sau 6 tháng',
  },
  {
    id: 'vespera',
    title: 'Vespera Capital',
    client: 'Vespera Holdings',
    year: '2026',
    category: 'digital',
    categoryLabel: 'Thiết kế số',
    impactMetric: '+48% tỷ lệ chuyển đổi nhà đầu tư',
  },
  {
    id: 'monolith',
    title: 'Monolith Roasters',
    client: 'Monolith F&B',
    year: '2025',
    category: 'packaging',
    categoryLabel: 'Không gian & Bao bì',
    impactMetric: '2.1x tăng trưởng doanh số bán lẻ quý đầu',
  },
  {
    id: 'aether',
    title: 'Aether Robotics',
    client: 'Aether Automation',
    year: '2025',
    category: 'branding',
    categoryLabel: 'Nhận diện thương hiệu',
    impactMetric: 'Đồng bộ hóa 140+ điểm chạm toàn cầu',
  },
];

test('filterProjects returns all projects when category is all', () => {
  const result = filterProjects(sampleProjects, 'all');
  assert.equal(result.length, 4);
});

test('filterProjects filters strictly by category', () => {
  const branding = filterProjects(sampleProjects, 'branding');
  assert.equal(branding.length, 2);
  assert.deepEqual(
    branding.map((p) => p.id),
    ['kinetik', 'aether']
  );

  const visualArt = filterProjects(sampleProjects, 'visual-art');
  assert.equal(visualArt.length, 0);
});

test('getAdjacentIndex wraps forward and backward safely', () => {
  assert.equal(getAdjacentIndex(0, 6, -1), 5);
  assert.equal(getAdjacentIndex(5, 6, 1), 0);
  assert.equal(getAdjacentIndex(2, 6, 1), 3);
  assert.equal(getAdjacentIndex(0, 0, 1), -1);
});

test('validateInquiryForm rejects empty or malformed fields with Vietnamese messages', () => {
  const result = validateInquiryForm({
    name: 'A',
    email: 'invalid-email',
    company: '',
    service: 'Nhận diện thương hiệu',
    budget: '150 - 300 triệu',
    message: 'Ngắn',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.company);
  assert.ok(result.errors.message);
});

test('validateInquiryForm accepts valid enterprise inquiry', () => {
  const result = validateInquiryForm({
    name: 'Nguyễn Minh Quân',
    email: 'quan.nguyen@kinetik.vn',
    company: 'Kinetik Architecture',
    service: 'Nhận diện thương hiệu',
    budget: '150 - 300 triệu',
    message: 'Chúng tôi cần tái định vị toàn bộ hệ thống nhận diện cho 3 dự án mới trong Q3/2026.',
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});
