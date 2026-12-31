export type Locale = 'vi' | 'en';

export interface ServiceItemCopy {
  id: string;
  num: string;
  title: string;
  price: string;
  summary: string;
  items: string[];
  meta: string;
}

export interface ProcessStepCopy {
  num: string;
  time: string;
  title: string;
  desc: string;
}

export interface PricingTierFeature {
  text: string;
  highlight?: boolean;
}

export interface PricingTierCopy {
  name: string;
  price: string;
  unit?: string;
  badge?: string;
  variant?: 'jade' | 'enterprise';
  featured: boolean;
  features: Array<string | PricingTierFeature>;
}

export interface PricingRowCopy {
  id?: string;
  item: string;
  unit?: string;
  note?: string;
  price?: string;
  span?: boolean;
}

export interface PricingGroupCopy {
  eyebrow?: string;
  title: string;
  accent?: boolean;
  rows: PricingRowCopy[];
  note?: string;
}

export interface PricingTabCopy {
  id: string;
  label: string;
  type: 'tiers' | 'table' | 'grouped-tables' | 'numbered-table';
  columns?: [string, string, string];
  tiers?: PricingTierCopy[];
  rows?: PricingRowCopy[];
  groups?: PricingGroupCopy[];
  footnote?: string;
}

export interface LocaleDictionary {
  nav: {
    about: string;
    gallery: string;
    services: string;
    process: string;
    pricing: string;
    contact: string;
    cta: string;
    homeAria: string;
    mainNavAria: string;
    mobileNavAria: string;
    menuOpenAria: string;
    menuCloseAria: string;
    langGroupAria: string;
  };
  hero: {
    sectionAria: string;
    kicker: string;
    primaryCta: string;
    secondaryCta: string;
    metrics: [string, string, string, string];
    yearsSuffix: string;
    marquee: string[];
  };
  about: {
    index: string;
    heading: string;
    greeting: string;
    prose: string;
    contactListAria: string;
    copyLabel: string;
    copiedLabel: string;
    copyPhoneAria: string;
    copyEmailAria: string;
    stageAria: string;
    valuesAria: string;
    values: [string, string, string, string];
  };
  gallery: {
    index: string;
    title: string;
    desc: string;
    filterAria: string;
    filters: Record<string, string>;
    countTemplate: (shown: number, total: number) => string;
    pageRangeTemplate: (start: number, end: number, total: number) => string;
    emptyState: string;
    paginationAria: string;
    prevPageAria: string;
    nextPageAria: string;
    pageAria: (page: number) => string;
    showMore: string;
    showLess: string;
    moreImagesSuffix: (count: number) => string;
    viewProjectAria: (title: string) => string;
    categoryLabels: Record<string, string>;
  };
  services: {
    index: string;
    title: string;
    list: ServiceItemCopy[];
  };
  process: {
    index: string;
    titleLead: string;
    titleAccent: string;
    groupAria: string;
    steps: ProcessStepCopy[];
  };
  pricing: {
    index: string;
    title: string;
    tabsAria: string;
    choosePackage: string;
    tableHeaders: [string, string, string];
    groupHeaders: [string, string, string];
    multiSelectHint: string;
    addItemLabel: string;
    selectedItemLabel: string;
    quoteBarTitle: (count: number) => string;
    quoteBarEstimateLabel: string;
    quoteBarClear: string;
    quoteBarCta: string;
    qtyDecreaseAria: (title: string) => string;
    qtyIncreaseAria: (title: string) => string;
    tabs: PricingTabCopy[];
  };
  contact: {
    index: string;
    title: string;
    desc: string;
    hoursLabel: string;
    hoursValue: string;
    zaloCta: string;
    callCta: string;
    copyEmailPrefix: string;
    copiedEmailPrefix: string;
    drawerTitle: string;
    drawerCloseAria: string;
    selectionPrefix: string;
    selectionClear: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      companyLabel: string;
      companyPlaceholder: string;
      serviceLabel: string;
      budgetLabel: string;
      messageLabel: string;
      messagePlaceholder: string;
      ndaNote: string;
      submitBtn: string;
      serviceOptions: Record<string, string>;
      budgetOptions: Record<string, string>;
      errors: {
        name: string;
        email: string;
        company: string;
        message: string;
      };
    };
    success: {
      refPrefix: string;
      title: string;
      desc: string;
      contactLabel: string;
      companyLabel: string;
      serviceLabel: string;
      budgetLabel: string;
      zaloHandoffBtn: string;
      zaloCopiedHint: string;
      emailHandoffBtn: string;
      copyBriefBtn: string;
      copiedBriefBtn: string;
      resetBtn: string;
    };
  };
  footer: {
    tagline: string;
    directoryHeading: string;
    connectHeading: string;
    links: {
      about: string;
      gallery: string;
      services: string;
      process: string;
      pricing: string;
      contact: string;
    };
    backToTop: string;
  };
  lightbox: {
    closeAria: string;
    zoomGroupAria: string;
    zoomOutAria: string;
    zoomResetAria: string;
    zoomInAria: string;
    clientLabel: string;
    impactLabel: string;
    deliverablesLabel: string;
    relatedHeading: string;
    relatedAria: (title: string) => string;
    prevBtn: string;
    nextBtn: string;
    shareBtn: string;
    sharedBtn: string;
    shareAria: string;
    inquireBtn: string;
  };
}

export const LOCALE_STORAGE_KEY = 'ntl_dezign_locale';

export function resolveInitialLocale(stored?: string | null): Locale {
  return stored === 'en' ? 'en' : 'vi';
}

export const UI_COPY: Record<Locale, LocaleDictionary> = {
  vi: {
    nav: {
      about: 'Giới thiệu',
      gallery: 'Thư viện',
      services: 'Dịch vụ',
      process: 'Quy trình',
      pricing: 'Báo giá',
      contact: 'Liên hệ',
      cta: 'Tư vấn dự án',
      homeAria: 'NTL Dezign — Trang chủ',
      mainNavAria: 'Điều hướng chính',
      mobileNavAria: 'Điều hướng di động',
      menuOpenAria: 'Mở menu điều hướng',
      menuCloseAria: 'Đóng menu điều hướng',
      langGroupAria: 'Chọn ngôn ngữ',
    },
    hero: {
      sectionAria: 'Giới thiệu tổng quan NTL Dezign',
      kicker: 'Đang nhận dự án - Hà Nội',
      primaryCta: 'Khám phá thư viện',
      secondaryCta: 'Xem quy trình',
      metrics: [
        'Dự án đã bàn giao',
        'Thương hiệu đồng hành',
        'Lượt xem quảng cáo',
        'Làm thiết kế',
      ],
      yearsSuffix: ' năm',
      marquee: [
        'Illustrator',
        'Social ads',
        'Nhận diện thương hiệu',
        'Photoshop',
        'Bao bì & ấn phẩm',
        'Key visual',
        'Quản trị chất lượng',
      ],
    },
    about: {
      index: '01 — Giới thiệu',
      heading: 'ABOUT ME',
      greeting: 'Xin chào!',
      prose:
        'Tôi tên Nguyễn Thế Lĩnh, là một Graphic Designer đã có kinh nghiệm thực tiễn trong ngành thiết kế đồ họa. Quá trình làm việc qua các dự án thực tế đã giúp tôi rèn luyện tư duy sáng tạo, kỹ năng xử lý hình ảnh chuyên nghiệp và gu thẩm mỹ tinh tế. Với tinh thần trách nhiệm cao và sự nhiệt huyết trong công việc, tôi tin rằng mình có thể đóng góp hiệu quả vào sự phát triển chung của quý công ty.',
      contactListAria: 'Thông tin liên hệ trực tiếp',
      copyLabel: 'Sao chép',
      copiedLabel: 'Đã sao chép',
      copyPhoneAria: 'Sao chép số điện thoại 097. 134. 6523',
      copyEmailAria: 'Sao chép email ntl056473@gmail.com',
      stageAria: 'Nhân vật 3D Nguyễn Thế Lĩnh tương tác khi rê chuột',
      valuesAria: '4 giá trị cốt lõi',
      values: [
        'Tư duy hệ thống và chiến lược tổng thể',
        'Đánh giá thẩm mỹ chuẩn xác và có cơ sở lý trí',
        'Đồng bộ hình ảnh thương hiệu đa kênh',
        'Kiểm soát chất lượng (QA/QC) nghiêm ngặt',
      ],
    },
    gallery: {
      index: '02 — Tuyển tập tiêu biểu',
      title: 'Thư viện dự án',
      desc: 'Các dự án đại diện cho cách mình làm việc: bắt đầu từ câu chuyện của thương hiệu, kết thúc bằng một hệ thống hình ảnh dùng được lâu dài.',
      filterAria: 'Lọc dự án theo lĩnh vực',
      filters: {
        all: 'Tất cả',
        logo: 'Branding',
        posm: 'E-Com',
        'social-media': 'Social Media',
        'key-visual': 'Key Visual',
        'bao-bi': 'Bao bì',
      },
      countTemplate: (shown, total) => `Hiển thị ${shown} / ${total} dự án`,
      pageRangeTemplate: (start, end, total) =>
        start === end
          ? `Hiển thị ${start} / ${total} dự án`
          : `Hiển thị ${start}–${end} / ${total} dự án`,
      emptyState: 'Chưa có dự án nào trong mục này — sẽ sớm được cập nhật.',
      paginationAria: 'Phân trang thư viện dự án',
      prevPageAria: 'Trang trước',
      nextPageAria: 'Trang sau',
      pageAria: (page) => `Trang ${page}`,
      showMore: 'Xem thêm',
      showLess: 'Thu gọn',
      moreImagesSuffix: (count) => `+${count} ảnh`,
      viewProjectAria: (title) => `Xem chi tiết dự án ${title}`,
      categoryLabels: {
        logo: 'Branding',
        posm: 'E-Com',
        'social-media': 'Social Media',
        'key-visual': 'Key Visual',
        'bao-bi': 'Bao bì',
      },
    },
    services: {
      index: '03 — Dịch vụ',
      title: 'Dịch vụ',
      list: [
        {
          id: 'srv-branding',
          num: '01',
          title: 'Nhận diện thương hiệu',
          price: 'từ 2,5 triệu',
          summary: 'Logo, màu, chữ, hoa văn và bộ quy chuẩn sử dụng.',
          items: ['3 hướng ý tưởng', 'Bộ quy chuẩn 30 trang', 'File gốc đầy đủ'],
          meta: '4–6 tuần · Illustrator · Figma',
        },
        {
          id: 'srv-packaging',
          num: '02',
          title: 'Bao bì & ấn phẩm',
          price: 'từ 1,5 triệu',
          summary: 'Bao bì sản phẩm, catalogue, tạp chí, sách.',
          items: ['Mockup 3D', 'Làm việc với nhà in'],
          meta: '3–5 tuần · Illustrator · InDesign',
        },
        {
          id: 'srv-social',
          num: '03',
          title: 'Social Media Design',
          price: 'từ 4 triệu / tháng',
          summary: 'Gói thiết kế banner và social post theo tháng',
          items: ['15-30 bài / tháng', 'Bộ Template mẫu'],
          meta: 'Theo tháng · Photoshop · After Effects',
        },
      ],
    },
    process: {
      index: '04 — Quy trình',
      titleLead: 'Làm việc ',
      titleAccent: 'cùng mình',
      groupAria: 'Các bước quy trình làm việc',
      steps: [
        {
          num: '01',
          time: 'Ngày 0',
          title: 'Tiếp nhận & tư vấn',
          desc: 'Lắng nghe nhu cầu, tư vấn gói phù hợp và gửi báo giá chi tiết.',
        },
        {
          num: '02',
          time: '1–2 ngày',
          title: 'Tạm ứng & nghiên cứu',
          desc: 'Tạm ứng 50%, nghiên cứu thương hiệu, đối thủ và xu hướng.',
        },
        {
          num: '03',
          time: '3–5 ngày',
          title: 'Demo phương án',
          desc: 'Gửi các phương án demo để khách hàng lựa chọn hướng đi.',
        },
        {
          num: '04',
          time: 'Hoàn tất',
          title: 'Chỉnh sửa & bàn giao',
          desc: 'Chỉnh sửa theo phản hồi, bàn giao file gốc AI, PDF, PNG, JPG.',
        },
      ],
    },
    pricing: {
      index: '05 — Báo giá',
      title: 'Bảng báo giá dịch vụ',
      tabsAria: 'Danh mục báo giá dịch vụ',
      choosePackage: 'Chọn gói',
      tableHeaders: ['Hạng mục', 'Đơn vị', 'Giá'],
      groupHeaders: ['', 'Hạng mục', 'Giá'],
      multiSelectHint: 'Chọn một hoặc nhiều hạng mục để ước tính tổng chi phí dự kiến.',
      addItemLabel: 'Thêm',
      selectedItemLabel: 'Đã chọn',
      quoteBarTitle: (count) => `Đã chọn ${count} hạng mục`,
      quoteBarEstimateLabel: 'Ước tính',
      quoteBarClear: 'Xóa hết',
      quoteBarCta: 'Gửi yêu cầu báo giá',
      qtyDecreaseAria: (title) => `Giảm số lượng ${title}`,
      qtyIncreaseAria: (title) => `Tăng số lượng ${title}`,
      tabs: [
        {
          id: 'logo',
          label: 'Logo',
          type: 'tiers',
          tiers: [
            {
              name: 'Gói cơ bản',
              price: '2.500K',
              featured: false,
              features: [
                'Số lượng phương án: 3 phương án',
                'Số lần chỉnh sửa demo đã chọn: Không giới hạn',
                'File bàn giao: AI, PDF, PNG, JPG',
                'Phối cảnh 3D Mockup cơ bản (mẫu sẵn)',
                'Thời gian thực hiện và bàn giao: 3-5 ngày',
                'Chi phí tạm ứng: 50%',
              ],
            },
            {
              name: 'Gói chuyên sâu',
              price: '5.000K',
              badge: 'Phổ biến',
              featured: true,
              features: [
                'Số lượng phương án: 4 phương án',
                'Số lần chỉnh sửa demo đã chọn: Không giới hạn',
                'File bàn giao: AI, PDF, PNG, JPG',
                'Phối cảnh 3D Mockup cơ bản (mẫu sẵn)',
                'Bộ quy chuẩn Logo',
                'Tặng namecard hoặc ảnh bìa - Avatar',
                'Thời gian thực hiện và bàn giao: 5-7 ngày',
                'Chi phí tạm ứng: 50%',
              ],
            },
            {
              name: 'Gói cao cấp',
              price: '10.000K',
              featured: false,
              features: [
                'Số lượng phương án: 5 phương án',
                'Số lần chỉnh sửa demo đã chọn: Không giới hạn',
                'File bàn giao: AI, PDF, PNG, JPG',
                'Phối cảnh 3D Mockup cơ bản (mẫu sẵn)',
                'Bộ quy chuẩn Logo',
                'Bộ nhận diện thương hiệu: 10 sản phẩm',
                'Tặng namecard hoặc ảnh bìa - Avatar',
                'Thời gian thực hiện và bàn giao: 7-15 ngày',
                'Chi phí tạm ứng: 50%',
              ],
            },
          ],
        },
        {
          id: 'posm',
          label: 'POSM',
          type: 'table',
          rows: [
            { id: 'posm-backdrop', item: 'Backdrop', unit: 'Sản phẩm', price: '700K - 1.200K' },
            { id: 'posm-standee', item: 'Standee', unit: 'Sản phẩm', price: '500K - 800K' },
            { id: 'posm-poster', item: 'Poster', unit: 'Sản phẩm', price: '350K - 1.000K' },
            { id: 'posm-banner', item: 'Banner', unit: 'Sản phẩm', price: '500K - 1.000K' },
            { id: 'posm-kv', item: 'Key Visual', unit: 'Sản phẩm', price: '2.000K - 2.500K' },
          ],
          footnote:
            'Đơn giá theo từng sản phẩm. Phí sửa tính theo mỗi lần chỉnh sửa ngoài phạm vi.',
        },
        {
          id: 'social-media',
          label: 'Social Media',
          type: 'grouped-tables',
          groups: [
            {
              eyebrow: 'Bảng giá',
              title: 'Thiết kế lẻ',
              accent: false,
              rows: [
                {
                  id: 'social-fb-poster',
                  item: 'Poster Facebook',
                  note: '(tùy yêu cầu và lĩnh vực)',
                  price: '300K - 600K',
                },
                { id: 'social-standee', item: 'Standee rộng', price: '500K' },
                { id: 'social-bandroll', item: 'Băng zôn', price: '400K' },
                { id: 'social-web-banner', item: 'Banner Web', price: '300K' },
              ],
            },
            {
              eyebrow: 'Bảng giá',
              title: 'Thiết kế theo tháng',
              accent: true,
              rows: [
                { id: 'social-pkg-15', item: 'Gói 15 hình ảnh', price: '4.000K' },
                { id: 'social-pkg-30', item: 'Gói 30 hình ảnh', price: '6.500K' },
              ],
              note: 'Các gói không phụ thuộc vào lĩnh vực thiết kế, khách hàng cung cấp nguyên liệu thiết kế (ảnh sản phẩm, ảnh nhân viên, mẫu và người mẫu nếu có)',
            },
          ],
        },
        {
          id: 'bao-bi',
          label: 'Bao bì',
          type: 'numbered-table',
          columns: ['Tên hàng', 'Số lượng', 'Giá'],
          rows: [
            { id: 'pkg-label-5', item: 'Tem từ 5cm trở xuống', unit: '1 mẫu', price: '200K' },
            { id: 'pkg-label-8', item: 'Tem trên 5cm - 8cm', unit: '1 mẫu', price: '400K' },
            { id: 'pkg-label-12', item: 'Tem trên 8cm - 12cm', unit: '1 mẫu', price: '600K' },
            { id: 'pkg-label-15', item: 'Tem trên 12cm - 15cm', unit: '1 mẫu', price: '800K' },
            { id: 'pkg-label-15p', item: 'Tem trên 15cm', unit: '1 mẫu', price: '1.000K' },
            {
              id: 'pkg-box-10',
              item: 'Hộp xếp cơ bản size 10cm trở xuống',
              unit: '1 mẫu',
              price: '1.500K',
            },
            {
              id: 'pkg-box-15',
              item: 'Hộp xếp cơ bản size trên 10cm đến 15cm',
              unit: '1 mẫu',
              price: '2.300K',
            },
            {
              id: 'pkg-box-15p',
              item: 'Hộp xếp cơ bản size trên 15cm',
              unit: '1 mẫu',
              price: '5.000K',
            },
            {
              id: 'pkg-box-custom',
              item: 'Hộp sáng tạo, Kiểu hộp đặc biệt, cách xếp lạ',
              unit: '1 mẫu',
              price: '5.000K',
            },
            {
              item: 'Nhãn bộ 2 tem 1 chai, mặt thứ 2 tính 50% giá mặt 1',
              span: true,
            },
          ],
          footnote: 'Kích thước tính theo cạnh dài nhất của nhãn.',
        },
        {
          id: 'ho-so-nang-luc',
          label: 'Profile',
          type: 'tiers',
          footnote: 'Giá trên chưa bao gồm phí VAT',
          tiers: [
            {
              name: 'Cơ bản',
              price: '189K',
              unit: '/ trang',
              featured: false,
              features: [
                'Thiết kế theo layout cơ bản',
                'Dàn trang xử lý nội dung và hình ảnh',
                'Chỉnh sửa: 05 lần (từ lần thứ 6 tính phí 100K/ lần chỉnh sửa)',
                'Tặng Profile bản cứng: Không',
                'Thời gian thực hiện 03 ngày',
                'Bàn giao các định dạng JPG, PNG, PDF và file thiết kế AI chuyên nghiệp',
              ],
            },
            {
              name: 'Chuyên nghiệp',
              price: '289K',
              unit: '/ trang',
              badge: 'Phổ biến',
              variant: 'jade',
              featured: false,
              features: [
                'Thiết kế theo layout chuyên nghiệp',
                'Dàn trang xử lý nội dung và hình ảnh',
                'Chỉnh sửa: Không giới hạn (Chỉnh sửa trên demo đã dựng)',
                { text: 'Tặng Profile bản cứng: 01 Bản', highlight: true },
                'Thời gian thực hiện 05 ngày',
                'Bàn giao các định dạng JPG, PNG, PDF và file thiết kế AI chuyên nghiệp',
              ],
            },
            {
              name: 'Độc quyền',
              price: '499K',
              unit: '/ trang',
              variant: 'enterprise',
              featured: true,
              features: [
                'Thiết kế theo layout độc quyền',
                'Dàn trang xử lý nội dung và hình ảnh',
                'Chỉnh sửa: 05 lần (có thể thay đổi demo hoàn toàn mới)',
                { text: 'Tặng Profile bản cứng: 02 bản', highlight: true },
                'Thời gian thực hiện 6–8 ngày',
                'Bàn giao các định dạng JPG, PNG, PDF và file thiết kế AI chuyên nghiệp',
              ],
            },
          ],
        },
      ],
    },
    contact: {
      index: '06 — Khởi tạo dự án',
      title: 'Liên hệ trao đổi cùng NTL Dezign',
      desc: 'Có dự án thú vị? Hãy gửi mình một lời nhắn, mình trả lời trong 24 giờ.',
      hoursLabel: 'Giờ làm việc',
      hoursValue: 'Thứ 2 – Thứ 6 · 09:00 – 18:00',
      zaloCta: 'Nhắn tin',
      callCta: 'Gọi ngay · 097.134.6523',
      copyEmailPrefix: 'Sao chép · ',
      copiedEmailPrefix: 'Đã sao chép · ',
      drawerTitle: 'Gửi yêu cầu thiết kế',
      drawerCloseAria: 'Đóng khung gửi yêu cầu',
      selectionPrefix: 'Đã chọn sẵn: ',
      selectionClear: 'Xóa chọn',
      form: {
        nameLabel: 'Họ và tên *',
        namePlaceholder: 'Nguyễn Minh Quân',
        emailLabel: 'Email liên hệ *',
        emailPlaceholder: 'quan@doanhnghiep.vn',
        companyLabel: 'Thương hiệu / Doanh nghiệp *',
        companyPlaceholder: 'Tên thương hiệu hoặc shop',
        serviceLabel: 'Hạng mục quan tâm',
        budgetLabel: 'Ngân sách dự kiến',
        messageLabel: 'Mô tả mục tiêu dự án *',
        messagePlaceholder:
          'Chia sẻ bối cảnh thương hiệu, bài toán thiết kế cần giải quyết và mốc thời gian ra mắt mong muốn...',
        ndaNote: 'Thông tin dự án được bảo mật tuyệt đối (NDA).',
        submitBtn: 'Tạo brief gửi NTL Dezign',
        serviceOptions: {
          'Logo & Nhận diện thương hiệu': 'Logo & Nhận diện thương hiệu',
          'Bao bì & Tem nhãn': 'Bao bì & Tem nhãn',
          'Social Media theo tháng': 'Social Media theo tháng',
          'POSM & Ấn phẩm': 'POSM & Ấn phẩm',
          'Profile / Hồ sơ năng lực': 'Profile / Hồ sơ năng lực',
          'Key Visual & E-Com': 'Key Visual & E-Com',
        },
        budgetOptions: {
          'Dưới 1 triệu VNĐ': 'Dưới 1 triệu VNĐ',
          '1 – 3 triệu VNĐ': '1 – 3 triệu VNĐ',
          '3 – 5 triệu VNĐ': '3 – 5 triệu VNĐ',
          '5 – 10 triệu VNĐ': '5 – 10 triệu VNĐ',
          'Trên 10 triệu VNĐ': 'Trên 10 triệu VNĐ',
        },
        errors: {
          name: 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).',
          email: 'Vui lòng nhập địa chỉ email hợp lệ.',
          company: 'Vui lòng nhập tên thương hiệu hoặc doanh nghiệp.',
          message: 'Vui lòng mô tả ngắn gọn nhu cầu thiết kế (tối thiểu 10 ký tự).',
        },
      },
      success: {
        refPrefix: 'Mã hồ sơ · ',
        title: 'Brief của bạn đã sẵn sàng để gửi',
        desc: 'Chọn gửi nhanh qua Zalo (tự động sao chép nội dung để dán ngay) hoặc mở sẵn Email tới NTL Dezign.',
        contactLabel: 'Người liên hệ:',
        companyLabel: 'Thương hiệu / Doanh nghiệp:',
        serviceLabel: 'Hạng mục:',
        budgetLabel: 'Ngân sách dự kiến:',
        zaloHandoffBtn: 'Sao chép brief & mở Zalo →',
        zaloCopiedHint: 'Đã sao chép nội dung brief — dán trực tiếp vào khung chat Zalo!',
        emailHandoffBtn: 'Gửi qua Email',
        copyBriefBtn: 'Sao chép nội dung',
        copiedBriefBtn: 'Đã sao chép brief ✓',
        resetBtn: 'Tạo yêu cầu khác',
      },
    },
    footer: {
      tagline:
        '5 năm làm việc với agency và startup, tôi tin rằng một thương hiệu tốt bắt đầu từ một câu chuyện rõ ràng — và hình ảnh là cách kể câu chuyện đó nhanh nhất.',
      directoryHeading: 'Danh mục',
      connectHeading: 'Kết nối',
      links: {
        about: 'Giới thiệu',
        gallery: 'Thư viện',
        services: 'Dịch vụ',
        process: 'Quy trình thiết kế',
        pricing: 'Bảng báo giá',
        contact: 'Liên hệ dự án',
      },
      backToTop: 'Lên đầu trang ↑',
    },
    lightbox: {
      closeAria: 'Đóng chi tiết dự án',
      zoomGroupAria: 'Điều khiển phóng to ảnh',
      zoomOutAria: 'Thu nhỏ ảnh',
      zoomResetAria: 'Đặt lại tỷ lệ 100%',
      zoomInAria: 'Phóng to ảnh',
      clientLabel: 'Khách hàng',
      impactLabel: 'Hiệu quả đạt được',
      deliverablesLabel: 'Hạng mục bàn giao',
      relatedHeading: 'Dự án tương tự',
      relatedAria: (title) => `Xem dự án tương tự ${title}`,
      prevBtn: '← Trước',
      nextBtn: 'Tiếp →',
      shareBtn: 'Sao chép link',
      sharedBtn: 'Đã sao chép ✓',
      shareAria: 'Sao chép đường dẫn trực tiếp đến dự án này',
      inquireBtn: 'Trao đổi dự án tương tự',
    },
  },
  en: {
    nav: {
      about: 'About',
      gallery: 'Work',
      services: 'Services',
      process: 'Process',
      pricing: 'Pricing',
      contact: 'Contact',
      cta: 'Start a Project',
      homeAria: 'NTL Dezign — Home',
      mainNavAria: 'Main navigation',
      mobileNavAria: 'Mobile navigation',
      menuOpenAria: 'Open navigation menu',
      menuCloseAria: 'Close navigation menu',
      langGroupAria: 'Select language',
    },
    hero: {
      sectionAria: 'NTL Dezign Portfolio Overview',
      kicker: 'Available for projects — Hanoi',
      primaryCta: 'Explore Portfolio',
      secondaryCta: 'View Process',
      metrics: [
        'Delivered Projects',
        'Partner Brands',
        'Ad Impressions',
        'Design Experience',
      ],
      yearsSuffix: ' yrs',
      marquee: [
        'Illustrator',
        'Social Ads',
        'Brand Identity',
        'Photoshop',
        'Packaging & Print',
        'Key Visual',
        'Quality Control',
      ],
    },
    about: {
      index: '01 — About',
      heading: 'ABOUT ME',
      greeting: 'Hello!',
      prose:
        'I am Nguyen The Linh, a Hanoi-based Graphic Designer with hands-on experience across branding, packaging, key visuals, and e-commerce design. Working on real commercial briefs has sharpened my strategic thinking, craft, and visual judgment. With high ownership and attention to detail, I help brands turn clear stories into consistent visual systems that perform.',
      contactListAria: 'Direct contact details',
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
      copyPhoneAria: 'Copy phone number 097. 134. 6523',
      copyEmailAria: 'Copy email ntl056473@gmail.com',
      stageAria: 'Interactive 3D showcase of Nguyen The Linh',
      valuesAria: '4 Core Principles',
      values: [
        'Systems thinking & holistic brand strategy',
        'Disciplined, rationale-driven visual judgment',
        'Cross-channel brand consistency',
        'Strict quality assurance (QA/QC)',
      ],
    },
    gallery: {
      index: '02 — Selected Work',
      title: 'Project Gallery',
      desc: 'Selected projects showing how I work: starting from a clear brand story and ending with a durable visual system built for real channels.',
      filterAria: 'Filter projects by category',
      filters: {
        all: 'All',
        logo: 'Branding',
        posm: 'E-Com',
        'social-media': 'Social Media',
        'key-visual': 'Key Visual',
        'bao-bi': 'Packaging',
      },
      countTemplate: (shown, total) => `Showing ${shown} / ${total} projects`,
      pageRangeTemplate: (start, end, total) =>
        start === end
          ? `Showing ${start} / ${total} projects`
          : `Showing ${start}–${end} / ${total} projects`,
      emptyState: 'No projects in this category yet — updates coming soon.',
      paginationAria: 'Project gallery pagination',
      prevPageAria: 'Previous page',
      nextPageAria: 'Next page',
      pageAria: (page) => `Page ${page}`,
      showMore: 'Load more',
      showLess: 'Show less',
      moreImagesSuffix: (count) => `+${count} more`,
      viewProjectAria: (title) => `View project details for ${title}`,
      categoryLabels: {
        logo: 'Branding',
        posm: 'E-Com',
        'social-media': 'Social Media',
        'key-visual': 'Key Visual',
        'bao-bi': 'Packaging',
      },
    },
    services: {
      index: '03 — Services',
      title: 'Services',
      list: [
        {
          id: 'srv-branding',
          num: '01',
          title: 'Brand Identity',
          price: 'from 2.5M VND',
          summary: 'Logo, color system, typography, motifs, and usage guidelines.',
          items: ['3 concept directions', '30-page brand guideline', 'Complete source files'],
          meta: '4–6 weeks · Illustrator · Figma',
        },
        {
          id: 'srv-packaging',
          num: '02',
          title: 'Packaging & Print',
          price: 'from 1.5M VND',
          summary: 'Product packaging, dielines, catalogues, magazines, and print collateral.',
          items: ['3D product mockups', 'Print-vendor coordination'],
          meta: '3–5 weeks · Illustrator · InDesign',
        },
        {
          id: 'srv-social',
          num: '03',
          title: 'Social Media Design',
          price: 'from 4M VND / month',
          summary: 'Monthly banner and social post design retainer.',
          items: ['15–30 posts / month', 'Reusable template kit'],
          meta: 'Monthly · Photoshop · After Effects',
        },
      ],
    },
    process: {
      index: '04 — Process',
      titleLead: 'How we ',
      titleAccent: 'work together',
      groupAria: 'Design process steps',
      steps: [
        {
          num: '01',
          time: 'Day 0',
          title: 'Discovery & Consultation',
          desc: 'Understand your goals, recommend the right scope, and send a clear quote.',
        },
        {
          num: '02',
          time: '1–2 days',
          title: 'Deposit & Research',
          desc: '50% kickoff deposit followed by brand, competitor, and market trend research.',
        },
        {
          num: '03',
          time: '3–5 days',
          title: 'Concept Presentation',
          desc: 'Present curated design directions so you can choose the strongest path.',
        },
        {
          num: '04',
          time: 'Handover',
          title: 'Refinement & Delivery',
          desc: 'Refine based on feedback and deliver full AI, PDF, PNG, and JPG source files.',
        },
      ],
    },
    pricing: {
      index: '05 — Pricing',
      title: 'Service Rate Card',
      tabsAria: 'Service pricing categories',
      choosePackage: 'Choose package',
      tableHeaders: ['Deliverable', 'Unit', 'Price'],
      groupHeaders: ['', 'Deliverable', 'Price'],
      multiSelectHint: 'Select one or more items below to estimate your combined quote.',
      addItemLabel: 'Add',
      selectedItemLabel: 'Selected',
      quoteBarTitle: (count) => `${count} item${count === 1 ? '' : 's'} selected`,
      quoteBarEstimateLabel: 'Est. total',
      quoteBarClear: 'Clear',
      quoteBarCta: 'Request quote',
      qtyDecreaseAria: (title) => `Decrease quantity for ${title}`,
      qtyIncreaseAria: (title) => `Increase quantity for ${title}`,
      tabs: [
        {
          id: 'logo',
          label: 'Logo',
          type: 'tiers',
          tiers: [
            {
              name: 'Basic Package',
              price: '2.500K',
              featured: false,
              features: [
                'Design concepts: 3 directions',
                'Revisions on selected concept: Unlimited',
                'Final files: AI, PDF, PNG, JPG',
                'Standard 3D mockup presentation',
                'Turnaround time: 3–5 days',
                'Kickoff deposit: 50%',
              ],
            },
            {
              name: 'Pro Package',
              price: '5.000K',
              badge: 'Popular',
              featured: true,
              features: [
                'Design concepts: 4 directions',
                'Revisions on selected concept: Unlimited',
                'Final files: AI, PDF, PNG, JPG',
                'Standard 3D mockup presentation',
                'Logo usage guidelines',
                'Bonus business card or social cover + avatar',
                'Turnaround time: 5–7 days',
                'Kickoff deposit: 50%',
              ],
            },
            {
              name: 'Premium Package',
              price: '10.000K',
              featured: false,
              features: [
                'Design concepts: 5 directions',
                'Revisions on selected concept: Unlimited',
                'Final files: AI, PDF, PNG, JPG',
                'Standard 3D mockup presentation',
                'Logo usage guidelines',
                'Brand identity suite: 10 applications',
                'Bonus business card or social cover + avatar',
                'Turnaround time: 7–15 days',
                'Kickoff deposit: 50%',
              ],
            },
          ],
        },
        {
          id: 'posm',
          label: 'POSM',
          type: 'table',
          rows: [
            { id: 'posm-backdrop', item: 'Backdrop', unit: 'Per item', price: '700K - 1.200K' },
            { id: 'posm-standee', item: 'Standee', unit: 'Per item', price: '500K - 800K' },
            { id: 'posm-poster', item: 'Poster', unit: 'Per item', price: '350K - 1.000K' },
            { id: 'posm-banner', item: 'Banner', unit: 'Per item', price: '500K - 1.000K' },
            { id: 'posm-kv', item: 'Key Visual', unit: 'Per item', price: '2.000K - 2.500K' },
          ],
          footnote: 'Unit price per deliverable. Out-of-scope revisions are billed per round.',
        },
        {
          id: 'social-media',
          label: 'Social Media',
          type: 'grouped-tables',
          groups: [
            {
              eyebrow: 'Rate Card',
              title: 'Single Designs',
              accent: false,
              rows: [
                {
                  id: 'social-fb-poster',
                  item: 'Facebook Poster',
                  note: '(depends on scope & industry)',
                  price: '300K - 600K',
                },
                { id: 'social-standee', item: 'Wide Standee', price: '500K' },
                { id: 'social-bandroll', item: 'Event Banner (Bandroll)', price: '400K' },
                { id: 'social-web-banner', item: 'Web Banner', price: '300K' },
              ],
            },
            {
              eyebrow: 'Rate Card',
              title: 'Monthly Retainers',
              accent: true,
              rows: [
                { id: 'social-pkg-15', item: '15-Visual Monthly Pack', price: '4.000K' },
                { id: 'social-pkg-30', item: '30-Visual Monthly Pack', price: '6.500K' },
              ],
              note: 'Available across all industries. Client provides raw brand assets (product photography, team photos, or model shots where applicable).',
            },
          ],
        },
        {
          id: 'bao-bi',
          label: 'Packaging',
          type: 'numbered-table',
          columns: ['Item', 'Unit', 'Price'],
          rows: [
            { id: 'pkg-label-5', item: 'Label up to 5cm', unit: '1 SKU', price: '200K' },
            { id: 'pkg-label-8', item: 'Label 5cm – 8cm', unit: '1 SKU', price: '400K' },
            { id: 'pkg-label-12', item: 'Label 8cm – 12cm', unit: '1 SKU', price: '600K' },
            { id: 'pkg-label-15', item: 'Label 12cm – 15cm', unit: '1 SKU', price: '800K' },
            { id: 'pkg-label-15p', item: 'Label over 15cm', unit: '1 SKU', price: '1.000K' },
            {
              id: 'pkg-box-10',
              item: 'Standard folding box up to 10cm',
              unit: '1 SKU',
              price: '1.500K',
            },
            {
              id: 'pkg-box-15',
              item: 'Standard folding box 10cm – 15cm',
              unit: '1 SKU',
              price: '2.300K',
            },
            {
              id: 'pkg-box-15p',
              item: 'Standard folding box over 15cm',
              unit: '1 SKU',
              price: '5.000K',
            },
            {
              id: 'pkg-box-custom',
              item: 'Creative / structural custom box dieline',
              unit: '1 SKU',
              price: '5.000K',
            },
            {
              item: 'Dual-label bottle sets: back label billed at 50% of front label price',
              span: true,
            },
          ],
          footnote: 'Dimensions are measured along the longest edge of the label.',
        },
        {
          id: 'ho-so-nang-luc',
          label: 'Company Profile',
          type: 'tiers',
          footnote: 'Prices exclude VAT',
          tiers: [
            {
              name: 'Standard',
              price: '189K',
              unit: '/ page',
              featured: false,
              features: [
                'Clean standard editorial layout',
                'Typesetting, content & photo retouching',
                'Revisions: 5 rounds (100K/round after)',
                'Printed hardcopy: Not included',
                'Turnaround time: 3 days',
                'Final delivery: JPG, PNG, PDF & AI source files',
              ],
            },
            {
              name: 'Professional',
              price: '289K',
              unit: '/ page',
              badge: 'Popular',
              variant: 'jade',
              featured: false,
              features: [
                'Custom professional layout system',
                'Typesetting, content & photo retouching',
                'Revisions: Unlimited (on approved demo)',
                { text: 'Complimentary printed hardcopy: 1 copy', highlight: true },
                'Turnaround time: 5 days',
                'Final delivery: JPG, PNG, PDF & AI source files',
              ],
            },
            {
              name: 'Exclusive',
              price: '499K',
              unit: '/ page',
              variant: 'enterprise',
              featured: true,
              features: [
                'Bespoke exclusive art direction',
                'Typesetting, content & photo retouching',
                'Revisions: 5 rounds (including full concept pivots)',
                { text: 'Complimentary printed hardcopy: 2 copies', highlight: true },
                'Turnaround time: 6–8 days',
                'Final delivery: JPG, PNG, PDF & AI source files',
              ],
            },
          ],
        },
      ],
    },
    contact: {
      index: '06 — Start a Project',
      title: 'Let’s work together at NTL Dezign',
      desc: 'Have a project in mind? Send a message and I will respond within 24 hours.',
      hoursLabel: 'Working Hours',
      hoursValue: 'Mon – Fri · 09:00 – 18:00 (GMT+7)',
      zaloCta: 'Message on Zalo',
      callCta: 'Call · 097.134.6523',
      copyEmailPrefix: 'Copy · ',
      copiedEmailPrefix: 'Copied · ',
      drawerTitle: 'Project Brief Request',
      drawerCloseAria: 'Close project brief drawer',
      selectionPrefix: 'Pre-selected: ',
      selectionClear: 'Clear',
      form: {
        nameLabel: 'Full name *',
        namePlaceholder: 'Alex Nguyen',
        emailLabel: 'Contact email *',
        emailPlaceholder: 'alex@company.com',
        companyLabel: 'Brand / Company *',
        companyPlaceholder: 'Your brand or business name',
        serviceLabel: 'Service category',
        budgetLabel: 'Estimated budget',
        messageLabel: 'Project goals & timeline *',
        messagePlaceholder:
          'Tell me about your brand context, deliverables needed, and target launch window...',
        ndaNote: 'All project details remain strictly confidential (NDA).',
        submitBtn: 'Prepare Brief for NTL Dezign',
        serviceOptions: {
          'Logo & Nhận diện thương hiệu': 'Logo & Brand Identity',
          'Bao bì & Tem nhãn': 'Packaging & Labels',
          'Social Media theo tháng': 'Monthly Social Media',
          'POSM & Ấn phẩm': 'POSM & Print Collateral',
          'Profile / Hồ sơ năng lực': 'Company Profile',
          'Key Visual & E-Com': 'Key Visual & E-Com',
        },
        budgetOptions: {
          'Dưới 1 triệu VNĐ': 'Under 1M VND',
          '1 – 3 triệu VNĐ': '1 – 3M VND',
          '3 – 5 triệu VNĐ': '3 – 5M VND',
          '5 – 10 triệu VNĐ': '5 – 10M VND',
          'Trên 10 triệu VNĐ': 'Over 10M VND',
        },
        errors: {
          name: 'Please enter your name (at least 2 characters).',
          email: 'Please enter a valid email address.',
          company: 'Please enter your brand or company name.',
          message: 'Please briefly describe your design goals (at least 10 characters).',
        },
      },
      success: {
        refPrefix: 'Reference · ',
        title: 'Your project brief is ready to send',
        desc: 'Send directly via Zalo (copies your formatted brief to paste right away) or open a pre-filled Email to NTL Dezign.',
        contactLabel: 'Contact:',
        companyLabel: 'Brand / Company:',
        serviceLabel: 'Service:',
        budgetLabel: 'Estimated budget:',
        zaloHandoffBtn: 'Copy brief & open Zalo →',
        zaloCopiedHint: 'Brief copied to clipboard — paste it straight into Zalo chat!',
        emailHandoffBtn: 'Send via Email',
        copyBriefBtn: 'Copy brief text',
        copiedBriefBtn: 'Brief copied ✓',
        resetBtn: 'Create another brief',
      },
    },
    footer: {
      tagline:
        'With 5 years collaborating with agencies and startups, I believe great brands begin with a clear story — and strong visuals tell it fastest.',
      directoryHeading: 'Directory',
      connectHeading: 'Connect',
      links: {
        about: 'About',
        gallery: 'Work',
        services: 'Services',
        process: 'Design Process',
        pricing: 'Pricing',
        contact: 'Contact',
      },
      backToTop: 'Back to top ↑',
    },
    lightbox: {
      closeAria: 'Close project details',
      zoomGroupAria: 'Image zoom controls',
      zoomOutAria: 'Zoom out image',
      zoomResetAria: 'Reset zoom to 100%',
      zoomInAria: 'Zoom in image',
      clientLabel: 'Client',
      impactLabel: 'Outcome',
      deliverablesLabel: 'Deliverables',
      relatedHeading: 'Related projects',
      relatedAria: (title) => `View related project ${title}`,
      prevBtn: '← Prev',
      nextBtn: 'Next →',
      shareBtn: 'Copy link',
      sharedBtn: 'Link copied ✓',
      shareAria: 'Copy direct link to this project',
      inquireBtn: 'Discuss a similar project',
    },
  },
};
