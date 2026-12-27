export type ProjectCategory =
  | 'all'
  | 'branding'
  | 'digital'
  | 'packaging'
  | 'visual-art';

export interface PortfolioProject {
  id: string;
  title: string;
  client: string;
  year: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  impactMetric: string;
}

export interface InquiryFormData {
  name: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof InquiryFormData, string>>;
}

export function filterProjects(
  projects: PortfolioProject[],
  category: ProjectCategory
): PortfolioProject[] {
  if (category === 'all') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function getAdjacentIndex(
  currentIndex: number,
  total: number,
  direction: -1 | 1
): number {
  if (total <= 0) return -1;
  return (currentIndex + direction + total) % total;
}

export function validateInquiryForm(
  data: InquiryFormData
): InquiryValidationResult {
  const errors: Partial<Record<keyof InquiryFormData, string>> = {};
  const trimmedName = data.name.trim();
  const trimmedEmail = data.email.trim();
  const trimmedCompany = data.company.trim();
  const trimmedMessage = data.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmedEmail || !emailPattern.test(trimmedEmail)) {
    errors.email = 'Vui lòng nhập địa chỉ email doanh nghiệp hợp lệ.';
  }

  if (trimmedCompany.length < 2) {
    errors.company = 'Vui lòng nhập tên doanh nghiệp hoặc tổ chức.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Vui lòng mô tả ngắn gọn nhu cầu thiết kế (tối thiểu 10 ký tự).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
