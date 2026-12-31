/**
 * ============================================================================
 * PHÂN HỆ 4: VĂN KHẤN CỔ TRUYỀN VIỆT NAM (8 DANH MỤC CHUẨN)
 * Bao gồm 29 bài văn khấn đầy đủ, hướng dẫn sắm lễ, tự động điền Ngày Âm / Can Chi /
 * Tín chủ / Địa chỉ / Sao Cửu Diệu và bộ tranh tiểu cảnh SVG sắc nét 100% offline.
 * ============================================================================
 */

const VanKhanData = (() => {
  // Bảng chi tiết nghi thức Dâng Sao Giải Hạn cho 9 sao Cửu Diệu
  const STAR_RITUAL_GUIDE = {
    'La Hầu': {
      hanViet: 'Thiên Cung Thần Thủ La Hầu Tinh Quân',
      ngay: 'ngày mùng 8 Âm lịch hằng tháng (từ 21h–23h)',
      huong: 'chính Bắc',
      den: '9 ngọn đèn hoặc nến',
      baiVi: 'Giấy màu vàng ghi "Thiên Cung Thần Thủ La Hầu Tinh Quân vị tiền"'
    },
    'Thổ Tú': {
      hanViet: 'Trung Ương Mậu Kỷ Thổ Đức Tinh Quân',
      ngay: 'ngày 19 Âm lịch hằng tháng (từ 19h–21h)',
      huong: 'chính Tây',
      den: '5 ngọn đèn hoặc nến',
      baiVi: 'Giấy màu vàng ghi "Trung Ương Mậu Kỷ Thổ Đức Tinh Quân vị tiền"'
    },
    'Thủy Diệu': {
      hanViet: 'Bắc Phương Nhâm Quý Thủy Đức Tinh Quân',
      ngay: 'ngày 21 Âm lịch hằng tháng (từ 19h–21h)',
      huong: 'chính Bắc',
      den: '7 ngọn đèn hoặc nến',
      baiVi: 'Giấy màu đen hoặc xanh dương ghi "Bắc Phương Nhâm Quý Thủy Đức Tinh Quân vị tiền"'
    },
    'Thái Bạch': {
      hanViet: 'Tây Phương Canh Tân Kim Đức Thái Bạch Tinh Quân',
      ngay: 'ngày 15 Âm lịch hằng tháng (từ 19h–21h)',
      huong: 'chính Tây',
      den: '8 ngọn đèn hoặc nến',
      baiVi: 'Giấy màu trắng ghi "Tây Phương Canh Tân Kim Đức Thái Bạch Tinh Quân vị tiền"'
    },
    'Thái Dương': {
      hanViet: 'Nhật Cung Thái Dương Thiên Tử Tinh Quân',
      ngay: 'ngày 27 Âm lịch hằng tháng (từ 11h–13h hoặc 21h–23h)',
      huong: 'chính Đông',
      den: '12 ngọn đèn hoặc nến',
      baiVi: 'Giấy màu vàng ghi "Nhật Cung Thái Dương Thiên Tử Tinh Quân vị tiền"'
    },
    'Vân Hớn': {
      hanViet: 'Nam Phương Bính Đinh Hỏa Đức Tinh Quân',
      ngay: 'ngày 29 Âm lịch hằng tháng (từ 21h–23h)',
      huong: 'chính Nam',
      den: '15 ngọn đèn hoặc nến',
      baiVi: 'Giấy màu đỏ ghi "Nam Phương Bính Đinh Hỏa Đức Tinh Quân vị tiền"'
    },
    'Kế Đô': {
      hanViet: 'Thiên Cung Phân Vỹ Kế Đô Tinh Quân',
      ngay: 'ngày 18 Âm lịch hằng tháng (từ 13h–15h hoặc 21h–23h)',
      huong: 'chính Tây',
      den: '21 ngọn đèn hoặc nến',
      baiVi: 'Giấy màu vàng ghi "Thiên Cung Phân Vỹ Kế Đô Tinh Quân vị tiền"'
    },
    'Thái Âm': {
      hanViet: 'Nguyệt Cung Thái Âm Hoàng Hậu Tinh Quân',
      ngay: 'ngày 26 Âm lịch hằng tháng (từ 19h–21h)',
      huong: 'chính Tây',
      den: '7 ngọn đèn hoặc nến',
      baiVi: 'Giấy màu vàng ghi "Nguyệt Cung Thái Âm Hoàng Hậu Tinh Quân vị tiền"'
    },
    'Mộc Đức': {
      hanViet: 'Đông Phương Giáp Ất Mộc Đức Tinh Quân',
      ngay: 'ngày 25 Âm lịch hằng tháng (từ 19h–21h)',
      huong: 'chính Đông',
      den: '20 ngọn đèn hoặc nến',
      baiVi: 'Giấy màu xanh lá ghi "Đông Phương Giáp Ất Mộc Đức Tinh Quân vị tiền"'
    }
  };

  // 8 Danh mục chính chuẩn theo ảnh mẫu
  const CATEGORIES = [
    { id: 'tet', title: 'Văn khấn Tết Nguyên Đán', subtitle: 'Ông Táo, Tất Niên, Giao Thừa, Mùng 1, Hóa Vàng, Bao sái bàn thờ', icon: 'blossom' },
    { id: 'letiet', title: 'Văn khấn lễ tiết trong năm', subtitle: 'Nguyên Tiêu, Hàn Thực, Thanh Minh, Đoan Ngọ, Vu Lan, Trung Thu', icon: 'calendar' },
    { id: 'giochap', title: 'Văn khấn ở tang lễ, giỗ chạp', subtitle: 'Giỗ thường, Giỗ đầu / Giỗ hết, Tuần tiết 49–100 ngày, Tảo mộ', icon: 'chrysanthemum' },
    { id: 'dinhden', title: 'Văn khấn tại Đình, Đền, Miếu, phủ', subtitle: 'Lễ Đình Thành Hoàng, Lễ Đền Công Đồng, Lễ Chùa Tam Bảo, Lễ Mẫu', icon: 'temple' },
    { id: 'nhacua', title: 'Văn khấn tại nhà ở, công ty, cửa hàng', subtitle: 'Động thổ xây nhà, Cất nóc, Nhập trạch, Khai trương, Thần Tài', icon: 'housebook' },
    { id: 'dangsao', title: 'Văn khấn dâng sao giải hạn', subtitle: 'Tự động chuẩn hóa theo Sao Cửu Diệu chiếu mệnh của hồ sơ tuổi', icon: 'pray' },
    { id: 'mungmot', title: 'Văn khấn mùng Một và ngày rằm', subtitle: 'Cúng Thổ Công – Thần Linh và Gia Tiên ngày Sóc Vọng hằng tháng', icon: 'lotus' },
    { id: 'khac', title: 'Nghi lễ khác', subtitle: 'Cúng Mụ đầy tháng – thôi nôi, Lễ Cưới hỏi cáo Gia Tiên, Tạ mộ cuối năm', icon: 'scroll' }
  ];

  // Icon SVG cho 8 danh mục (Neumorphism friendly, màu sắc chuẩn mực Á Đông)
  function renderCategoryIcon(iconId) {
    const map = {
      blossom: `<svg viewBox="0 0 40 40" fill="none"><g transform="translate(20,20)"><ellipse cx="0" cy="-9" rx="5.2" ry="7.4" fill="#f7a8b8"/><ellipse cx="8.6" cy="-2.8" rx="5.2" ry="7.4" transform="rotate(72 8.6 -2.8)" fill="#f493a7"/><ellipse cx="5.3" cy="7.3" rx="5.2" ry="7.4" transform="rotate(144 5.3 7.3)" fill="#f7a8b8"/><ellipse cx="-5.3" cy="7.3" rx="5.2" ry="7.4" transform="rotate(216 -5.3 7.3)" fill="#f493a7"/><ellipse cx="-8.6" cy="-2.8" rx="5.2" ry="7.4" transform="rotate(288 -8.6 -2.8)" fill="#f7a8b8"/><circle cx="0" cy="0" r="3.4" fill="#e11d48"/><circle cx="0" cy="0" r="1.4" fill="#fde047"/></g></svg>`,
      calendar: `<svg viewBox="0 0 40 40" fill="none"><rect x="6" y="8" width="28" height="26" rx="6" fill="#f3ede4" stroke="#cbd5e1" stroke-width="1.2"/><path d="M6 14C6 10.7 8.7 8 12 8H28C31.3 8 34 10.7 34 14V16H6V14Z" fill="#dc4c4c"/><rect x="12" y="5" width="3" height="6" rx="1.5" fill="#94a3b8"/><rect x="25" y="5" width="3" height="6" rx="1.5" fill="#94a3b8"/><circle cx="20" cy="25" r="6.5" fill="#1e293b"/><path d="M20 18.5A6.5 6.5 0 0 1 20 31.5A3.25 3.25 0 0 1 20 25A3.25 3.25 0 0 0 20 18.5Z" fill="#ffffff"/><circle cx="20" cy="21.75" r="1.15" fill="#1e293b"/><circle cx="20" cy="28.25" r="1.15" fill="#ffffff"/></svg>`,
      chrysanthemum: `<svg viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="14" fill="#475569"/><g transform="translate(20,20)">${[0,45,90,135,180,225,270,315].map(a => `<ellipse cx="0" cy="-7" rx="2.6" ry="5.5" transform="rotate(${a})" fill="#f8fafc"/>`).join('')}<circle cx="0" cy="0" r="4" fill="#f59e0b"/></g></svg>`,
      temple: `<svg viewBox="0 0 40 40" fill="none"><path d="M5 17C10 15 15 11 20 7C25 11 30 15 35 17H5Z" fill="#b45309"/><path d="M8 22C12 20.5 16 18 20 15.5C24 18 28 20.5 32 22H8Z" fill="#c2413b"/><rect x="11" y="22" width="18" height="10" rx="1.5" fill="#e2d5c3"/><rect x="17" y="25" width="6" height="7" rx="1" fill="#92400e"/><rect x="7" y="31.5" width="26" height="3" rx="1.5" fill="#0f766e"/></svg>`,
      housebook: `<svg viewBox="0 0 40 40" fill="none"><rect x="9" y="6" width="22" height="28" rx="4" fill="#c2413b"/><rect x="9" y="6" width="5" height="28" rx="2" fill="#991b1b"/><rect x="14" y="29" width="17" height="4" rx="1.5" fill="#f3d285"/><circle cx="22.5" cy="18" r="6" fill="#1e293b"/><path d="M22.5 12A6 6 0 0 1 22.5 24A3 3 0 0 1 22.5 18A3 3 0 0 0 22.5 12Z" fill="#ffffff"/><circle cx="22.5" cy="15" r="1.1" fill="#1e293b"/><circle cx="22.5" cy="21" r="1.1" fill="#ffffff"/></svg>`,
      pray: `<svg viewBox="0 0 40 40" fill="none"><path d="M20 8L14 23L19.5 27V8Z" fill="#f5c26b" stroke="#c88a2e" stroke-width="1"/><path d="M20 8L26 23L20.5 27V8Z" fill="#eab354" stroke="#c88a2e" stroke-width="1"/><path d="M12 24L17 27.5L14 33L9 29.5Z" fill="#7c4a3a"/><path d="M28 24L23 27.5L26 33L31 29.5Z" fill="#633a2c"/><circle cx="20" cy="5.5" r="1.8" fill="#d97706"/></svg>`,
      lotus: `<svg viewBox="0 0 40 40" fill="none"><ellipse cx="20" cy="29" rx="13" ry="4" fill="#10b981" opacity="0.75"/><path d="M20 11C24 16 25 23 20 28C15 23 16 16 20 11Z" fill="#fb7185"/><path d="M13 15C18 17 20 23 19 28C13 26 11 20 13 15Z" fill="#fda4af"/><path d="M27 15C22 17 20 23 21 28C27 26 29 20 27 15Z" fill="#fda4af"/><path d="M9 21C14 21 17 24 18 28C13 28 9 25 9 21Z" fill="#f43f5e" opacity="0.8"/><path d="M31 21C26 21 23 24 22 28C27 28 31 25 31 21Z" fill="#f43f5e" opacity="0.8"/></svg>`,
      scroll: `<svg viewBox="0 0 40 40" fill="none"><rect x="11" y="9" width="18" height="22" rx="2" fill="#dc4c4c"/><rect x="8" y="6.5" width="24" height="4" rx="2" fill="#d4952a"/><rect x="8" y="29.5" width="24" height="4" rx="2" fill="#d4952a"/><rect x="15" y="13" width="10" height="14" rx="1.5" fill="#fef3c7"/><line x1="20" y1="15.5" x2="20" y2="24.5" stroke="#b45309" stroke-width="1.8" stroke-dasharray="2 2"/></svg>`
    };
    return map[iconId] || map.scroll;
  }

  // Tranh tiểu cảnh SVG nghệ thuật cho thẻ ngang Màn hình 2 (100% offline, đồng bộ phong cách Á Đông)
  function renderPrayerThumbnail(sceneId) {
    const scenes = {
      hoavang: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gHV)"/><defs><linearGradient id="gHV" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#fbe9e2"/><stop offset="1" stop-color="#efd4c6"/></linearGradient></defs><ellipse cx="80" cy="76" rx="56" ry="15" fill="#8c2d2d" opacity="0.9"/><ellipse cx="80" cy="73" rx="50" ry="11" fill="#f8efe6"/><rect x="52" y="54" width="24" height="18" rx="3" fill="#2d6a4f" stroke="#d4952a" stroke-width="1.2"/><line x1="64" y1="54" x2="64" y2="72" stroke="#f3d285" stroke-width="1.2"/><line x1="52" y1="63" x2="76" y2="63" stroke="#f3d285" stroke-width="1.2"/><circle cx="96" cy="63" r="10" fill="#dc4c4c"/><path d="M90 61C94 56 100 56 102 62" stroke="#fde047" stroke-width="1.5"/><path d="M126 10C114 24 102 32 86 38" stroke="#6b4c47" stroke-width="2" stroke-linecap="round"/><circle cx="110" cy="24" r="5" fill="#f497ab"/><circle cx="96" cy="34" r="4" fill="#f9c6d0"/><circle cx="122" cy="18" r="4" fill="#f497ab"/></svg>`,
      mung1: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gM1)"/><defs><linearGradient id="gM1" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#fdf1e4"/><stop offset="1" stop-color="#f2d8bf"/></linearGradient></defs><circle cx="122" cy="28" r="18" fill="#f59e0b" opacity="0.22"/><rect x="26" y="68" width="108" height="18" rx="4" fill="#7c3d2d"/><rect x="66" y="48" width="28" height="20" rx="5" fill="#d4952a"/><ellipse cx="80" cy="48" rx="14" ry="4" fill="#f6d365"/><line x1="75" y1="30" x2="76" y2="48" stroke="#991b1b" stroke-width="1.5"/><line x1="80" y1="26" x2="80" y2="48" stroke="#991b1b" stroke-width="1.5"/><line x1="85" y1="30" x2="84" y2="48" stroke="#991b1b" stroke-width="1.5"/><circle cx="44" cy="54" r="8" fill="#eab308"/><circle cx="116" cy="54" r="8" fill="#e11d48" opacity="0.85"/><path d="M18 14C34 22 48 24 62 20" stroke="#6b4c47" stroke-width="1.8" stroke-linecap="round"/><circle cx="40" cy="21" r="4.5" fill="#f497ab"/><circle cx="54" cy="19" r="3.5" fill="#f9c6d0"/></svg>`,
      giaothua_in: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gGI)"/><defs><linearGradient id="gGI" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#f7ece2"/><stop offset="1" stop-color="#e8d2be"/></linearGradient></defs><rect x="22" y="66" width="116" height="20" rx="4" fill="#6b3426"/><rect x="40" y="18" width="80" height="36" rx="5" fill="#9f2929" stroke="#f3d285" stroke-width="1.5"/><circle cx="80" cy="36" r="10" fill="none" stroke="#f3d285" stroke-width="1.4"/><rect x="68" y="52" width="24" height="14" rx="3" fill="#c98924"/><circle cx="42" cy="58" r="5" fill="#f59e0b"/><circle cx="118" cy="58" r="5" fill="#f59e0b"/></svg>`,
      giaothua_out: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gGO)"/><defs><linearGradient id="gGO" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#1e293b"/><stop offset="1" stop-color="#334155"/></linearGradient></defs><circle cx="122" cy="24" r="11" fill="#fde68a" opacity="0.9"/><circle cx="38" cy="22" r="2" fill="#fde68a"/><circle cx="62" cy="16" r="1.5" fill="#ffffff"/><circle cx="94" cy="28" r="1.8" fill="#fde68a"/><rect x="34" y="64" width="92" height="22" rx="4" fill="#7c3d2d"/><rect x="68" y="48" width="24" height="16" rx="4" fill="#d4952a"/><circle cx="46" cy="56" r="4.5" fill="#f59e0b"/><circle cx="114" cy="56" r="4.5" fill="#f59e0b"/><path d="M80 28C82 34 78 39 80 45" stroke="#e2e8f0" stroke-width="1.2" opacity="0.6"/></svg>`,
      tatnien: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gTN)"/><defs><linearGradient id="gTN" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#faeedf"/><stop offset="1" stop-color="#edd5bc"/></linearGradient></defs><ellipse cx="80" cy="74" rx="58" ry="16" fill="#9f2929"/><ellipse cx="80" cy="70" rx="50" ry="11" fill="#fff7ed"/><circle cx="60" cy="66" r="9" fill="#f59e0b"/><circle cx="80" cy="63" r="11" fill="#d97706"/><circle cx="100" cy="66" r="9" fill="#dc4c4c"/><path d="M24 20C44 26 60 22 76 14" stroke="#6b4c47" stroke-width="1.8"/><circle cx="44" cy="22" r="5" fill="#facc15"/><circle cx="62" cy="18" r="4.5" fill="#fde047"/></svg>`,
      ongtao: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gOT)"/><defs><linearGradient id="gOT" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#fef2e4"/><stop offset="1" stop-color="#f5d7b8"/></linearGradient></defs><path d="M40 58C56 38 92 38 112 56C94 74 56 74 40 58Z" fill="#e1523d"/><polygon points="110,56 130,42 126,56 130,70" fill="#f59e0b"/><circle cx="56" cy="54" r="3" fill="#fff"/><circle cx="56" cy="54" r="1.4" fill="#1e293b"/><path d="M24 80C46 74 70 84 94 78C114 73 130 82 146 78" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/><circle cx="84" cy="26" r="8" fill="#d4952a" opacity="0.3"/></svg>`,
      baosai: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gBS)"/><defs><linearGradient id="gBS" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#eef5f2"/><stop offset="1" stop-color="#d7e8e2"/></linearGradient></defs><rect x="54" y="44" width="52" height="34" rx="10" fill="#0f766e"/><ellipse cx="80" cy="44" rx="26" ry="7" fill="#14b8a6"/><ellipse cx="80" cy="44" rx="20" ry="4.5" fill="#f3efe6"/><circle cx="80" cy="61" r="8" fill="none" stroke="#f3d285" stroke-width="1.6"/><path d="M80 22L80 42" stroke="#b45309" stroke-width="1.6"/><path d="M36 28L40 34L46 36L40 38L36 44L32 38L26 36L32 34Z" fill="#d4952a" opacity="0.75"/></svg>`,
      letiet: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gLT)"/><defs><linearGradient id="gLT" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#f7efe0"/><stop offset="1" stop-color="#ead7ba"/></linearGradient></defs><circle cx="80" cy="44" r="24" fill="#f59e0b" opacity="0.25"/><circle cx="80" cy="44" r="16" fill="#fbbf24" opacity="0.85"/><path d="M24 72C42 60 64 62 80 72C96 62 118 60 136 72" stroke="#b45309" stroke-width="2" fill="none"/><path d="M40 82C58 72 78 74 96 82" stroke="#d97706" stroke-width="1.4" fill="none"/></svg>`,
      trungthu: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gTT)"/><defs><linearGradient id="gTT" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#1e293b"/><stop offset="1" stop-color="#475569"/></linearGradient></defs><circle cx="112" cy="34" r="18" fill="#fde047"/><ellipse cx="54" cy="52" rx="18" ry="22" fill="#dc4c4c" stroke="#facc15" stroke-width="1.5"/><line x1="54" y1="16" x2="54" y2="30" stroke="#facc15" stroke-width="1.6"/><line x1="54" y1="74" x2="54" y2="86" stroke="#facc15" stroke-width="2"/></svg>`,
      vulan: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gVL)"/><defs><linearGradient id="gVL" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#f8edf2"/><stop offset="1" stop-color="#ebd5e0"/></linearGradient></defs><ellipse cx="80" cy="74" rx="44" ry="10" fill="#10b981" opacity="0.5"/><path d="M80 24C90 38 92 56 80 70C68 56 70 38 80 24Z" fill="#f43f5e"/><path d="M58 34C72 40 78 56 76 70C60 66 52 50 58 34Z" fill="#fb7185"/><path d="M102 34C88 40 82 56 84 70C100 66 108 50 102 34Z" fill="#fb7185"/></svg>`,
      giochap: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gGC)"/><defs><linearGradient id="gGC" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#eceff4"/><stop offset="1" stop-color="#d8dee9"/></linearGradient></defs><circle cx="80" cy="50" r="24" fill="#475569" opacity="0.16"/><g transform="translate(80,50)">${[0,45,90,135,180,225,270,315].map(a => `<ellipse cx="0" cy="-12" rx="4.2" ry="9" transform="rotate(${a})" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.8"/>`).join('')}<circle cx="0" cy="0" r="6.5" fill="#d4952a"/></g></svg>`,
      dinhden: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gDD)"/><defs><linearGradient id="gDD" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#f6ece2"/><stop offset="1" stop-color="#e4ceb8"/></linearGradient></defs><path d="M28 48C48 42 66 30 80 18C94 30 112 42 132 48H28Z" fill="#9f2929"/><path d="M40 58C56 54 68 46 80 38C92 46 104 54 120 58H40Z" fill="#b45309"/><rect x="52" y="58" width="56" height="24" fill="#f5efe6"/><rect x="72" y="66" width="16" height="16" fill="#7c3d2d"/></svg>`,
      dongtho: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gDT)"/><defs><linearGradient id="gDT" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#e6f2ec"/><stop offset="1" stop-color="#cce2d7"/></linearGradient></defs><rect x="44" y="42" width="14" height="36" rx="2" fill="#102A20"/><rect x="64" y="30" width="16" height="48" rx="2" fill="#1B4332"/><rect x="86" y="20" width="18" height="58" rx="2" fill="#2D6A4F"/><rect x="34" y="78" width="92" height="5" rx="2.5" fill="#d4952a"/><circle cx="122" cy="30" r="10" fill="#d4952a" opacity="0.3"/></svg>`,
      nhaptrach: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gNT)"/><defs><linearGradient id="gNT" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#f7efe2"/><stop offset="1" stop-color="#e7d6be"/></linearGradient></defs><path d="M36 52L80 20L124 52H36Z" fill="#b45309"/><rect x="48" y="52" width="64" height="32" rx="2" fill="#ffffff" stroke="#d4952a" stroke-width="1.2"/><rect x="71" y="62" width="18" height="22" rx="2" fill="#2d6a4f"/><circle cx="80" cy="38" r="5" fill="#fde047"/></svg>`,
      khaitruong: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gKT)"/><defs><linearGradient id="gKT" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#fdf1e2"/><stop offset="1" stop-color="#f3d6b0"/></linearGradient></defs><circle cx="80" cy="50" r="24" fill="#d4952a"/><circle cx="80" cy="50" r="19" fill="none" stroke="#fef3c7" stroke-width="1.5" stroke-dasharray="3 2"/><rect x="72" y="42" width="16" height="16" rx="2" fill="#fdf1e2"/><circle cx="40" cy="30" r="5" fill="#dc4c4c" opacity="0.8"/><circle cx="122" cy="70" r="6" fill="#dc4c4c" opacity="0.8"/></svg>`,
      dangsao: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gDS)"/><defs><linearGradient id="gDS" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#1e293b"/><stop offset="1" stop-color="#312e81"/></linearGradient></defs><path d="M80 18L85 35L102 38L88 49L92 66L80 57L68 66L72 49L58 38L75 35Z" fill="#facc15"/><circle cx="38" cy="30" r="2.5" fill="#fde68a"/><circle cx="122" cy="28" r="2.5" fill="#fde68a"/><circle cx="46" cy="72" r="2" fill="#ffffff"/><circle cx="118" cy="70" r="2" fill="#ffffff"/></svg>`,
      mungmot: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gMM)"/><defs><linearGradient id="gMM" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#f5efe6"/><stop offset="1" stop-color="#e5d9c8"/></linearGradient></defs><circle cx="80" cy="34" r="14" fill="#d4952a" opacity="0.25"/><rect x="58" y="54" width="44" height="24" rx="8" fill="#b45309"/><ellipse cx="80" cy="54" rx="22" ry="5" fill="#f3d285"/><line x1="74" y1="36" x2="76" y2="54" stroke="#991b1b" stroke-width="1.5"/><line x1="80" y1="32" x2="80" y2="54" stroke="#991b1b" stroke-width="1.5"/><line x1="86" y1="36" x2="84" y2="54" stroke="#991b1b" stroke-width="1.5"/></svg>`,
      nghile: `<svg viewBox="0 0 160 100" fill="none"><rect width="160" height="100" fill="url(#gNL)"/><defs><linearGradient id="gNL" x1="0" y1="0" x2="160" y2="100"><stop stop-color="#f9eee4"/><stop offset="1" stop-color="#ebd4c0"/></linearGradient></defs><rect x="54" y="20" width="52" height="60" rx="5" fill="#c2413b"/><rect x="46" y="16" width="68" height="7" rx="3.5" fill="#d4952a"/><rect x="46" y="77" width="68" height="7" rx="3.5" fill="#d4952a"/><rect x="65" y="30" width="30" height="40" rx="3" fill="#fef3c7"/></svg>`
    };
    return scenes[sceneId] || scenes.mungmot;
  }

  // 29 Bài Văn Khấn đầy đủ chia chuẩn theo 8 danh mục
  const PRAYERS = [
    // ==================== 1. TẾT NGUYÊN ĐÁN (7 BÀI ĐÚNG ẢNH MẪU 2) ====================
    {
      id: 'tet-hoavang',
      cat: 'tet',
      scene: 'hoavang',
      title: 'Văn khấn hóa vàng mùng 3 Tết',
      excerpt: 'Mùng 3 Tết cũng là một trong ba ngày quan trọng năm mới, làm lễ hóa vàng đưa tiễn ông bà tổ tiên...',
      offering: 'Mâm cỗ mặn (gà luộc, bánh chưng, xôi, giò), mâm ngũ quả, hương hoa, trầu cau, rượu trà, vàng mã và hai cây mía (làm đòn gánh cho các cụ).',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên, Hậu Thổ, Long Mạch, Táo Quân, chư vị Tôn Thần.
Con kính lạy Ngài Đương niên Hành khiển, Ngài Bản cảnh Thành Hoàng, các Ngài Thổ địa, Táo quân, Long Mạch Tôn Thần.
Con kính lạy các cụ Tổ khảo, Tổ tỷ, nội ngoại tiên linh.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ (chúng) con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Thành tâm sửa biện hương hoa phẩm vật, phù tửu lễ nghi, cung bày trước án. Kính cẩn thưa trình: Tiệc xuân đã mãn, Nguyên Đán đã qua, nay xin thiêu hóa kim ngân, lễ tạ Tôn Thần, rước tiễn âm linh quay về âm cảnh.

Kính xin lưu phúc, lưu ân, phù hộ độ trì dương cơ âm trạch, mọi chỗ tốt lành, con cháu được bách sự như ý, vạn sự bình an, tài lộc song toàn, gia đạo hưng vượng.

Lòng thành kính cẩn, lễ bạc tiến dâng, lượng cả xét soi, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'tet-mung1',
      cat: 'tet',
      scene: 'mung1',
      title: 'Văn khấn tổ tiên ngày mùng 1 Tết',
      excerpt: 'Sáng mùng 1 Tết là thời khắc thiêng liêng đầu năm mới, con cháu thành kính dâng hương lễ Tổ tiên cầu bình an...',
      offering: 'Mâm cỗ Tết trang trọng (bánh chưng, xôi gấc, gà trống luộc, nem rán, canh măng), mâm ngũ quả, hoa đào/hoa mai, hương đèn, rượu trà.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Đức Đương Lai Hạ Sinh Di Lặc Tôn Phật.
Con kính lạy các cụ Tổ khảo, Tổ tỷ, Bá thúc huynh đệ, Cô di tỷ muội và các hương linh nội ngoại họ tộc.

Hôm nay là ngày Mùng 1 tháng Giêng năm {{namCanChi}} (ngày {{ngayAm}}/{{thangAm}} Âm lịch).
Tín chủ (chúng) con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Nhân tiết Nguyên Đán đầu xuân, năm cũ vừa qua, năm mới lại đến, vạn vật đổi mới, muôn loài sinh sôi. Tín chủ con cùng toàn thể gia quyến thành tâm sửa biện hương hoa, lễ vật, trà quả thắp nén tâm hương dâng lên trước án.

Kính mời hương linh Gia tiên nội ngoại đồng lai chứng giám, thụ hưởng lễ vật, phù hộ độ trì cho toàn gia chúng con bước sang năm mới {{namCanChi}} thân tâm an lạc, vạn sự hanh thông, công việc thuận lợi, tài lộc dồi dào, con cháu hiếu thảo, gia đạo bình an.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'tet-giaothua-trongnha',
      cat: 'tet',
      scene: 'giaothua_in',
      title: 'Văn Khấn lễ cúng giao thừa trong nhà',
      excerpt: 'Trong gia đình người Việt thường có bàn thờ Tổ tiên, lễ cúng giao thừa trong nhà cầu bình an, đón phúc lộc vào nhà...',
      offering: 'Mâm cỗ ngọt và mặn (bánh chưng, giò lụa, xôi, gà luộc, mứt Tết), ngũ quả, hoa tươi, đèn nến, trầu cau, rượu trắng và trà thơm.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Bản gia Thổ địa Long Mạch Tôn Thần, Ngài Bản gia Đông Trù Tư Mệnh Táo Phủ Thần Quân, Ngài Ngũ Phương Ngũ Thổ Phúc Đức Chính Thần.
Con kính lạy các cụ Tổ khảo, Tổ tỷ, chư vị Hương linh gia tiên nội ngoại.

Hôm nay là phút giao thừa thiêng liêng bước sang năm {{namCanChi}} (ngày {{ngayAm}}/{{thangAm}} Âm lịch).
Tín chủ (chúng) con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Phút giao thừa vừa điểm, năm cũ đã qua, đón mừng năm mới, tam dương khai thái, vạn tượng canh tân. Tín chủ con thành tâm sửa biện hương hoa, lễ vật dâng lên trước án, kính mời chư vị Tôn Thần và Gia tiên nội ngoại về thụ hưởng.

Cúi xin các Ngài phù hộ độ trì cho toàn gia chúng con năm mới {{namCanChi}} sức khỏe dồi dào, an khang thịnh vượng, mọi việc thuận buồm xuôi gió, tai qua nạn khỏi, bốn mùa bình an, tám tiết hưng thịnh.

Lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'tet-giaothua-ngoaitroi',
      cat: 'tet',
      scene: 'giaothua_out',
      title: 'Văn khấn cúng Giao thừa ngoài trời',
      excerpt: 'Cúng giao thừa ngoài trời (lễ Trừ Tịch) là nghi lễ tiễn quan Hành khiển năm cũ, đón quan Hành khiển năm mới...',
      offering: 'Bàn lễ đặt trang trọng ngoài sân/trước cửa (hướng Bắc hoặc Đông): Gà trống luộc ngậm hoa hồng, bánh chưng, xôi, mâm ngũ quả, hoa tươi, rượu trà, muối gạo, nến và hương.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Kính lạy Đức Đương Lai Hạ Sinh Di Lặc Tôn Phật.
Kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Kính lạy Ngài Cựu niên Đương cai Hành khiển, Cựu Hành binh Chi thần, Cựu Phán quan.
Kính lạy Ngài Đương niên Thiên quan Hành khiển năm {{namCanChi}}, Đương niên Hành binh Chi thần, Đương niên Phán quan.
Kính lạy các Ngài Ngũ Phương, Ngũ Thổ, Long Mạch, Táo Quân, chư vị Tôn Thần cai quản trong khu vực này.

Nay là giờ phút Giao Thừa thiêng liêng chuyển giao sang năm {{namCanChi}} (ngày {{ngayAm}}/{{thangAm}} Âm lịch).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Phút giao thừa vừa tới, năm cũ qua đi, năm mới mở ra. Tín chủ con thành tâm sắm sửa hương hoa, lễ vật cung kính dâng lên trước án ngoài trời để tiễn đưa vị Thần năm cũ và nghênh đón vị Thần năm mới giáng lâm cai quản hạ giới.

Cúi xin chư vị Tôn Thần thương xót chứng giám, ban ân giáng phúc cho gia đình chúng con bước sang năm {{namCanChi}} mưa thuận gió hòa, nhà cửa bình yên, công việc tấn tới, tài lộc dồi dào, vạn sự cát tường.

Tín chủ con lễ bạc tâm thành, cúi đầu bái thỉnh.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'tet-tatnien',
      cat: 'tet',
      scene: 'tatnien',
      title: 'Văn khấn cúng Lễ Tất Niên cuối năm',
      excerpt: 'Tất niên là nghi thức chiều 29 hoặc 30 tháng Chạp kết thúc năm cũ, mời ông bà tổ tiên về sum vầy đón Tết cùng con cháu...',
      offering: 'Mâm cỗ mặn đầy đủ món Tết, mâm ngũ quả, hoa tươi, hương đèn, trầu cau, rượu trà và bánh chưng.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Kim niên Đương cai Thái Tuế Chí đức Tôn thần, Ngài Bản cảnh Thành Hoàng, Ngài Bản xứ Thổ địa, Ngài Bản gia Táo quân cùng chư vị Tôn Thần.
Con kính lạy Cao Tằng Tổ khảo, Cao Tằng Tổ tỷ, Tiên linh nội ngoại họ tộc.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}} (chiều Tất Niên cuối năm).
Tín chủ (chúng) con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Trước án kính cẩn thưa trình: Đông tàn sắp hết, năm kiệt tháng cùng, xuân tiết gần kề, minh niên sắp tới. Hôm nay gia đình chúng con thành tâm sắm sửa mâm cơm Tất Niên, hương hoa lễ vật dâng lên trước án, kính mời chư vị Tôn Thần cùng hương linh Tổ tiên nội ngoại về dự tiệc Tất Niên, sum vầy đón Tết cùng con cháu.

Cúi xin các Ngài chứng giám lòng thành, phù hộ độ trì cho toàn gia chúng con sang năm mới bình an vô sự, sức khỏe dồi dào, gia đình hòa thuận, vạn sự cát tường.

Cẩn cáo! Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'tet-ongtao',
      cat: 'tet',
      scene: 'ongtao',
      title: 'Văn khấn ông Công ông Táo',
      excerpt: 'Người Việt quan niệm ngày 23 tháng Chạp ba vị Táo Quân cưỡi cá chép lên chầu trời báo cáo việc bếp núc, phước đức gia đình...',
      offering: '3 bộ mũ áo hài Táo Quân, 3 con cá chép sống (phóng sinh sau khi cúng), mâm cỗ mặn hoặc xôi gà, trầu cau, hoa tươi, trái cây, rượu trà.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.

Hôm nay là ngày 23 tháng Chạp (ngày {{ngayAm}}/{{thangAm}} năm {{namCanChi}}).
Tín chủ (chúng) con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Nhân ngày 23 tháng Chạp, tín chủ con thành tâm sửa biện hương hoa, phẩm vật, xiêm hài áo mũ cùng cá chép dâng lên trước án, kính dâng Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.

Cúi xin Tôn Thần gia ân xá tội cho mọi lỗi lầm trong năm qua gia chủ chúng con sơ suất phạm phải. Kính tiễn Ngài cưỡi cá chép về chầu Ngọc Hoàng Thượng Đế, tâu trình điều hay lẽ phải, ban phước lành, phù hộ cho toàn gia chúng con già trẻ bình an, bếp lửa ấm êm, năm mới tài lộc hưng vượng.

Tín chủ con lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'tet-baosai',
      cat: 'tet',
      scene: 'baosai',
      title: 'Văn khấn trước khi lau dọn bàn thờ',
      excerpt: 'Nghi lễ xin phép Thần Linh và Gia Tiên trước khi bao sái bàn thờ, tỉa chân nhang dịp cuối năm để giữ sự trang nghiêm...',
      offering: '1 đĩa hoa quả tươi, chén nước sạch (hoặc nước ngũ vị hương/rượu gừng để lau), khăn sạch mới chuyên dùng cho bàn thờ, 3 nén hương.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Bản gia Thổ công, Thổ địa, Long Mạch, Táo Quân.
Con kính lạy các cụ Tổ khảo, Tổ tỷ, hương linh Gia tiên nội ngoại.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Nhân dịp cuối năm sắp đón Tết Nguyên Đán, tín chủ con thành tâm thắp nén tâm hương kính cáo chư vị Tôn Thần và Gia tiên nội ngoại: nay con xin phép được bao sái, lau dọn bàn thờ, tỉa bớt chân nhang cho nơi thờ tự được thanh tịnh, trang nghiêm và sáng sủa đón năm mới.

Kính xin chư vị Tôn Thần và Gia tiên tạm lánh trong chốc lát để con tiến hành công việc được chu toàn, không mạo phạm linh khí. Sau khi hoàn tất, con xin kính thỉnh các Ngài an vị trở lại, tiếp tục phù hộ độ trì cho gia đình bình an, thịnh vượng.

Cẩn cáo! Nam mô A Di Đà Phật! (3 lần)`
    },

    // ==================== 2. LỄ TIẾT TRONG NĂM ====================
    {
      id: 'lt-nguyentieu',
      cat: 'letiet',
      scene: 'letiet',
      title: 'Văn khấn Rằm Tháng Giêng (Tết Nguyên Tiêu)',
      excerpt: 'Lễ Thượng Nguyên Rằm Tháng Giêng — "Cúng cả năm không bằng Rằm tháng Giêng", cầu phúc lộc viên mãn đầu năm...',
      offering: 'Lễ chay (hương hoa, chè trôi nước, xôi gấc, ngũ quả) dâng Phật; mâm cỗ mặn hoặc chay tịnh dâng Gia Tiên.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Bản cảnh Thành Hoàng, Ngài Bản xứ Thổ địa, Ngài Bản gia Táo quân cùng chư vị Tôn Thần.
Con kính lạy Cao Tằng Tổ khảo, Cao Tằng Tổ tỷ, Gia tiên nội ngoại.

Hôm nay là ngày Rằm tháng Giêng — Tết Nguyên Tiêu (ngày {{ngayAm}}/{{thangAm}} năm {{namCanChi}}).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Nhân tiết Thượng Nguyên đầu năm, tín chủ con thành tâm sắm sửa hương hoa, lễ vật, trà quả, đốt nén tâm hương dâng lên trước án. Kính mời chư vị Tôn Thần và Gia tiên nội ngoại quang lâm chứng giám, thụ hưởng lễ vật.

Cúi xin phù hộ độ trì cho toàn gia chúng con năm {{namCanChi}} thân khỏe tâm an, công danh hanh thông, tài lộc dồi dào, gia đạo hòa thuận, vạn sự cát tường.

Lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'lt-hanthuc',
      cat: 'letiet',
      scene: 'mungmot',
      title: 'Văn khấn Tết Hàn Thực (mùng 3 tháng 3)',
      excerpt: 'Tết bánh trôi bánh chay ngày 3/3 Âm lịch, tưởng nhớ cội nguồn và dâng hương thành kính lên Gia Tiên...',
      offering: 'Bánh trôi, bánh chay (3 hoặc 5 bát), hương hoa tươi, trầu cau, nước sạch và trái cây.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Bản xứ Thổ địa, Ngài Bản gia Táo quân.
Con kính lạy Tổ khảo, Tổ tỷ, hương linh Gia tiên nội ngoại.

Hôm nay là ngày Mùng 3 tháng 3 Âm lịch — Tết Hàn Thực (ngày {{ngayAm}}/{{thangAm}} năm {{namCanChi}}).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Nhân tiết Hàn Thực truyền thống, tín chủ con thành tâm sắm sửa bánh trôi, bánh chay, hương hoa trà quả kính dâng trước án. Kính mời chư vị Tôn Thần và Gia tiên nội ngoại về chứng giám và thụ hưởng.

Cầu xin Tổ tiên phù hộ độ trì cho con cháu luôn mạnh khỏe, thuận hòa, công việc hanh thông, gia đình hạnh phúc.

Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'lt-thanhminh',
      cat: 'letiet',
      scene: 'giochap',
      title: 'Văn khấn Tết Thanh Minh (Lễ Tảo Mộ)',
      excerpt: 'Dịp tiết Thanh Minh tháng 3, con cháu đi tảo mộ, sửa sang phần mộ tổ tiên và thắp hương tri ân...',
      offering: 'Hương đèn, hoa tươi (hoa cúc), trầu cau, trái cây, rượu trắng, trà, xôi gà hoặc lễ chay tùy gia phong.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy Ngài Kim niên Đương cai Thái Tuế Chí đức Tôn thần, Ngài Bản cảnh Thành Hoàng, Ngài Thổ địa Chính thần, Sơn thần Long Mạch cai quản tại khu nghĩa trang này.
Con kính lạy hương linh cụ Tổ khảo, Tổ tỷ và các bậc Tiên linh đang an nghỉ tại đây.

Hôm nay nhân tiết Thanh Minh (ngày {{ngayAm}}/{{thangAm}} năm {{namCanChi}}).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}), ngụ tại: {{diaChi}}.

Thành tâm sắm sửa hương hoa lễ vật, trà quả rượu thơm tới trước phần mộ kính cáo chư vị Thổ Thần và Tiên linh. Nay con cháu xin phép được phát quang cây cỏ, bồi đắp tu sửa phần mộ cho được khang trang, sạch sẽ.

Cúi xin Thổ Thần che chở long mạch yên ổn, kính xin Tiên linh an nghỉ thanh thản, phù hộ độ trì cho con cháu dương thế bình an, hưng vượng, hiếu thuận đời đời.

Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'lt-doanngo',
      cat: 'letiet',
      scene: 'letiet',
      title: 'Văn khấn Tết Đoan Ngọ (mùng 5 tháng 5)',
      excerpt: 'Tết giữa năm ngày 5/5 Âm lịch (Tết diệt sâu bọ), dâng rượu nếp, trái cây mùa hạ cầu sức khỏe và mùa màng bội thu...',
      offering: 'Cơm rượu nếp, bánh tro (bánh ú tro), trái cây mùa hè (vải, mận, dưa hấu), hương hoa, trà rượu.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Bản gia Thổ địa, Táo Quân, Long Mạch Tôn Thần.
Con kính lạy các cụ Tổ khảo, Tổ tỷ, Gia tiên nội ngoại.

Hôm nay là ngày Mùng 5 tháng 5 Âm lịch — Tết Đoan Ngọ (ngày {{ngayAm}}/{{thangAm}} năm {{namCanChi}}).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}), ngụ tại: {{diaChi}}.

Nhân tiết Đoan Ngọ chính giữa mùa hạ, gia đình chúng con thành tâm sắm sửa hương hoa, cơm rượu nếp, bánh tro, hoa trái mùa hạ dâng lên trước án. Kính mời chư vị Tôn Thần và Gia tiên nội ngoại về chứng giám, thụ hưởng.

Cúi xin phù hộ độ trì cho toàn gia chúng con tiêu trừ bệnh tật, tránh mọi điều hung dữ, tinh thần minh mẫn, sức khỏe dồi dào, công việc hanh thông, vạn sự an lành.

Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'lt-vulan',
      cat: 'letiet',
      scene: 'vulan',
      title: 'Văn khấn Lễ Vu Lan (Rằm Tháng 7)',
      excerpt: 'Mùa Vu Lan báo hiếu cha mẹ và lễ Trung Nguyên xá tội vong nhân, bày tỏ lòng biết ơn sâu sắc với đấng sinh thành...',
      offering: 'Mâm lễ chay thanh tịnh dâng Phật & Gia Tiên (hoặc cỗ mặn gia tiên), hoa sen/hoa cúc, ngũ quả, trà thơm, hương đèn.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Đức Địa Tạng Vương Bồ Tát, Đức Mục Kiền Liên Tôn Giả.
Con kính lạy chư vị Tôn Thần cai quản bản xứ.
Con kính lạy Tổ khảo, Tổ tỷ, Cửu huyền Thất tổ, Gia tiên nội ngoại.

Hôm nay là ngày Rằm tháng Bảy — Đại lễ Vu Lan báo hiếu (ngày {{ngayAm}}/{{thangAm}} năm {{namCanChi}}).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}), ngụ tại: {{diaChi}}.

Gặp tiết Trung Nguyên mùa báo hiếu, nhớ ơn sinh thành dưỡng dục cao dày của cha mẹ và tổ tiên nhiều đời. Tín chủ con thành tâm sắm sửa lễ vật, hương hoa trà quả dâng lên trước án, nguyện hồi hướng công đức cho cửu huyền thất tổ siêu sinh tịnh độ, cha mẹ hiện tiền tăng long phúc thọ, bách bệnh tiêu trừ.

Cúi xin chư Phật, chư vị Tôn Thần và Gia tiên chứng giám lòng hiếu thảo, phù hộ cho gia đạo bình an, con cháu hiếu thuận, thiện duyên viên mãn.

Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'lt-trungthu',
      cat: 'letiet',
      scene: 'trungthu',
      title: 'Văn khấn Tết Trung Thu (Rằm Tháng 8)',
      excerpt: 'Tết Đoàn Viên giữa mùa thu, dâng bánh nướng bánh dẻo, trà thơm và hoa quả lên Gia Tiên cầu gia đình sum vầy...',
      offering: 'Bánh nướng, bánh dẻo, mâm ngũ quả mùa thu (bưởi, hồng, na, nhãn), trà sen, hương hoa tươi.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Bản gia Thổ địa, Táo quân, Long Mạch Tôn Thần.
Con kính lạy các cụ Tổ khảo, Tổ tỷ, Gia tiên nội ngoại.

Hôm nay là ngày Rằm tháng Tám — Tết Trung Thu (ngày {{ngayAm}}/{{thangAm}} năm {{namCanChi}}).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}), ngụ tại: {{diaChi}}.

Nhân tiết Trung Thu trăng tròn đoàn viên, tín chủ con thành tâm sửa biện hương hoa, bánh nướng bánh dẻo, hoa quả trà thơm dâng lên trước án. Kính mời chư vị Tôn Thần và Gia tiên nội ngoại quang lâm thụ hưởng.

Cúi xin phù hộ độ trì cho gia đình chúng con sum vầy hạnh phúc, con cháu chăm ngoan học giỏi, người lớn an khang, công danh tài lộc hanh thông.

Nam mô A Di Đà Phật! (3 lần)`
    },

    // ==================== 3. TANG LỄ, GIỖ CHẠP ====================
    {
      id: 'gc-giothuong',
      cat: 'giochap',
      scene: 'giochap',
      title: 'Văn khấn cúng Giỗ Thường (Cát Kỵ)',
      excerpt: 'Nghi lễ tưởng niệm ngày giỗ hằng năm của ông bà, cha mẹ và người thân đã khuất trong không khí trang nghiêm, ấm cúng...',
      offering: 'Mâm cơm cúng giỗ (mặn hoặc chay tùy gia phong), hoa cúc tươi, trái cây, trầu cau, rượu trà, nước sạch, hương đèn.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Đức Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Bản gia Thổ công, Thổ địa, Long Mạch Tôn Thần.
Con kính lạy hương linh: ... (họ tên người được cúng giỗ).

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}, chính ngày Cát Kỵ của ...
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}), cùng toàn thể con cháu gia quyến.
Ngụ tại: {{diaChi}}.

Năm tháng thoi đưa, lại đến ngày kỵ nhật, nhớ đức cù lao sinh thành dưỡng dục chẳng thể nào quên. Nay con cháu thành tâm sửa biện mâm cơm thanh đạm, hương hoa trà quả dâng lên trước linh án.

Kính mời hương linh ... cùng liệt vị Gia tiên nội ngoại đồng lai chứng giám, thụ hưởng lễ vật. Cúi xin hương linh siêu thoát an lành, phù hộ độ trì cho con cháu đời đời bình an, hiếu thuận, làm ăn tấn tới.

Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'gc-giodau',
      cat: 'giochap',
      scene: 'giochap',
      title: 'Văn khấn cúng Giỗ Đầu (Tiểu Tường) / Giỗ Hết (Đại Tường)',
      excerpt: 'Lễ giỗ trọng đại sau 1 năm (Tiểu Tường) hoặc 2 năm (Đại Tường) ngày mất của người thân trong gia đình...',
      offering: 'Mâm cỗ trang trọng, hoa tươi, ngũ quả, trầu cau, rượu trà, nến và 3 nén hương thành kính.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Ngài Bản gia Thổ công, Táo quân, chư vị Tôn Thần.
Con kính lạy hương linh: ... (họ tên, vai vế người quá cố).

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}, nhân lễ Tiểu Tường / Đại Tường của ...
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}) cùng toàn thể tang quyến.
Ngụ tại: {{diaChi}}.

Nhớ thuở sinh tiền, công ơn dưỡng dục sâu dày như trời biển. Nay gặp ngày lễ giỗ, gia quyến chúng con nén lòng thương nhớ, thành tâm sắm sửa lễ vật, cơm canh hương hoa kính dâng trước linh sàng.

Kính thỉnh hương linh ... về chứng giám, thụ hưởng tấm lòng hiếu kính của con cháu. Nguyện cầu hương linh sớm vãng sinh miền cực lạc, phù hộ cho con cháu trên thuận dưới hòa, bình an khỏe mạnh.

Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'gc-tuantiet',
      cat: 'giochap',
      scene: 'giochap',
      title: 'Văn khấn cúng Tuần Tiết (49 ngày / 100 ngày)',
      excerpt: 'Lễ Chung Thất (49 ngày) hoặc Tốt Khốc (100 ngày) cầu siêu cho hương linh người mới mất được nhẹ nhàng siêu thoát...',
      offering: 'Mâm cơm chay (khuyến khích lễ chay để tăng phước báu cho hương linh), hoa tươi, trái cây, nước thanh tịnh, hương nến.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy Đức Phật A Di Đà, Đức Quán Thế Âm Bồ Tát, Đức Địa Tạng Vương Bồ Tát.
Con kính lạy Ngài Bản xứ Thổ địa Tôn Thần.
Con kính lạy hương linh: ...

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}, nhân lễ Tuần Chung Thất (49 ngày) / Tốt Khốc (100 ngày).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}) cùng toàn thể gia quyến tại {{diaChi}}.

Thành tâm sắm sửa trai lễ thanh tịnh, hương hoa đăng trà kính dâng trước linh vị. Nguyện đem công đức tu phước, niệm Phật này hồi hướng cho hương linh ... sớm rũ bỏ trần duyên, tâm khai ý giải, nương nhờ Phật lực vãng sinh cõi lành.

Cúi xin Tam Bảo từ bi gia hộ, hương linh cảm ứng chứng tri.
Nam mô A Di Đà Phật! (3 lần)`
    },

    // ==================== 4. ĐÌNH, ĐỀN, MIẾU, PHỦ ====================
    {
      id: 'dd-dinh',
      cat: 'dinhden',
      scene: 'dinhden',
      title: 'Văn khấn Lễ Đình (Đức Thành Hoàng Bản Thổ)',
      excerpt: 'Bài khấn trang trọng khi đi lễ Đình làng, kính bái Đức Thành Hoàng Bản Thổ cầu quốc thái dân an, gia đạo bình yên...',
      offering: 'Hương, hoa tươi, trầu cau, trái cây, oản phẩm hoặc xôi gà tùy phong tục địa phương.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Đức Đương cảnh Thành Hoàng Bản Thổ Đại Vương cùng chư vị Thần linh phối hưởng tại Đình.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Hôm nay con thành tâm tới cửa Đình linh thiêng, sửa biện hương hoa lễ vật kính dâng trước án, cúi đầu lễ tạ công đức hộ quốc tý dân của Đức Thành Hoàng Đại Vương.

Cầu xin Ngài từ bi chứng giám, phù hộ độ trì cho gia đình chúng con thân tâm an lạc, công việc hanh thông, làm ăn phát đạt, tránh mọi điều thị phi tai ương, sở cầu tất ứng, sở nguyện tòng tâm.

Tín chủ con lễ bạc tâm thành, cúi đầu bái tạ.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'dd-chua',
      cat: 'dinhden',
      scene: 'vulan',
      title: 'Văn khấn Lễ Chùa (Ban Tam Bảo)',
      excerpt: 'Bài khấn ngắn gọn, chuẩn mực khi đi lễ Chùa đầu năm, mùng 1 hoặc ngày rằm trước Ban Tam Bảo (chỉ dùng lễ chay)...',
      offering: 'Tuyệt đối dùng lễ chay: hương, hoa sen/hoa cúc/hoa huệ, trái cây tươi, bánh kẹo chay, nước lọc (không đặt lễ mặn ở chính điện).',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy Đức Phật Thích Ca Mâu Ni, Đức Phật A Di Đà, Đức Quán Thế Âm Bồ Tát, chư vị Bồ Tát, Hiền Thánh Tăng mười phương thường trụ Tam Bảo.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Đệ tử con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Hôm nay nhân duyên lành, con đến nơi cửa Phật trang nghiêm, thành tâm dâng nén tâm hương và chút hoa trái thanh tịnh kính lễ Tam Bảo. Nguyện sám hối mọi lỗi lầm xưa nay đã tạo, phát tâm làm lành tránh dữ, sống thiện lương hiếu kính.

Cúi xin mười phương Chư Phật, Chư Đại Bồ Tát từ bi gia hộ cho gia đình chúng con được trí tuệ sáng suốt, thân tâm thường an lạc, cha mẹ mạnh khỏe, gia đạo hòa thuận, công việc hanh thông, gặp nhiều thiện duyên.

Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'dd-denphu',
      cat: 'dinhden',
      scene: 'dinhden',
      title: 'Văn khấn tại Đền, Miếu, Phủ (Ban Công Đồng & Thánh Mẫu)',
      excerpt: 'Bài khấn thành kính dâng lễ tại Đền, Miếu, Phủ thờ Tứ Phủ Công Đồng, Hội Đồng Thánh Mẫu cầu bình an, tài lộc...',
      offering: 'Hương, hoa tươi, ngũ quả, trầu cau, bánh kẹo, nước thanh tịnh (đặt lễ mặn riêng ở ban Sơn Trang hoặc Hạ Ban nếu có).',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Tam Tòa Thánh Mẫu, Tứ Phủ Công Đồng, Ngũ Vị Tôn Ông, Hội đồng Quan Lớn, Chầu Bà, Ông Hoàng, Cô, Cậu và chư vị Thần linh bản đền.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Hôm nay tín chủ con nhất tâm hướng về cửa Đền/Phủ, sửa biện hương hoa lễ vật kính dâng lên cửa Thánh. Cúi xin Hội đồng Tứ Phủ, Thánh Mẫu và chư vị Tiên Thánh chứng giám lòng thành, thương xót ban tài tiếp lộc, độ trì cho gia quyến chúng con tai qua nạn khỏi, sức khỏe bình an, công danh sự nghiệp vững vàng, gia đạo hưng thịnh.

Lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`
    },

    // ==================== 5. NHÀ Ở, CÔNG TY, CỬA HÀNG (GẮN LIỀN MK-XD.COM) ====================
    {
      id: 'nc-dongtho',
      cat: 'nhacua',
      scene: 'dongtho',
      title: 'Văn khấn Lễ Động Thổ xây dựng nhà',
      excerpt: 'Nghi lễ quan trọng nhất trước khi khởi công xây dựng nhà phố, biệt thự — kính cáo Thổ Công, Long Mạch xin phép động thổ...',
      offering: '1 con gà trống luộc, đĩa xôi hoặc bánh chưng, bộ tam sên (thịt luộc, trứng vịt luộc, tôm/cua luộc), mâm ngũ quả, hoa cúc, trầu cau, rượu trắng, trà, muối gạo, nước lọc và giấy tiền vàng mã.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Quan Đương niên Hành khiển năm {{namCanChi}}, các Ngài Bản cảnh Thành Hoàng, Thổ Địa Chính Thần, Định Phúc Táo Quân, Địa Chúa Long Mạch Tôn Thần cùng tất cả các vị Thần linh cai quản trong khu vực này.

Hôm nay là ngày lành tháng tốt: ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại / Công trình xây dựng tại: {{diaChi}}.

Thành tâm sửa biện hương hoa lễ vật, kim ngân trà quả, đốt nén tâm hương dâng lên trước án. Kính cẩn tâu trình: Hôm nay gia đình chúng con chọn được ngày lành giờ tốt, xin phép chư vị Tôn Thần cho chúng con được khởi công Động Thổ xây dựng công trình nhà ở tại địa chỉ nêu trên.

Cúi xin các Ngài giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật, phù hộ độ trì cho việc thi công được thuận buồm xuôi gió, thợ thuyền bình an vô sự, tiến độ đúng hẹn, công trình vững bền, khi hoàn thành gia chủ vào ở được an cư lạc nghiệp, vạn sự cát tường.

Tín chủ con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'nc-catnoc',
      cat: 'nhacua',
      scene: 'dongtho',
      title: 'Văn khấn Lễ Cất Nóc (Đổ mái / Thượng Lương)',
      excerpt: 'Nghi lễ cúng cất nóc, đổ mái tầng thượng trong quá trình xây dựng nhà ở cầu công trình kiên cố, thượng cát hạ an...',
      offering: 'Gà luộc, xôi gấc, mâm ngũ quả, hoa tươi, trầu cau, rượu trắng, trà, nước lọc, muối gạo và 3 nén hương.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Quan Đương niên, Ngài Bản cảnh Thành Hoàng, Ngài Bản xứ Thổ Địa, Long Mạch Tôn Thần và các Ngài Thần linh cai quản trong khu vực này.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Công trình tại: {{diaChi}}.

Nhân ngày lành giờ tốt, công trình xây dựng nhà ở của gia đình chúng con đã đến phần đổ mái / cất nóc (Thượng Lương). Chúng con thành tâm sắm sửa hương hoa lễ vật kính dâng chư vị Tôn Thần, cầu xin các Ngài chứng giám và phù hộ cho phần mái công trình được thi công thuận lợi, an toàn tuyệt đối, kết cấu bền vững lâu dài, hoàn thiện đẹp đẽ như ý.

Chúng con lễ bạc tâm thành, cúi xin chứng giám và độ trì.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'nc-nhaptrach',
      cat: 'nhacua',
      scene: 'nhaptrach',
      title: 'Văn khấn Lễ Nhập Trạch về nhà mới',
      excerpt: 'Nghi lễ kính cáo Thổ Thần và rước Gia Tiên về an vị tại ngôi nhà mới xây hoặc mới mua, mở đầu cuộc sống an cư thịnh vượng...',
      offering: 'Mâm ngũ quả, hoa tươi, mâm cỗ mặn (gà luộc, xôi, rượu trà), bếp lửa/ấm nước đun sôi ngay khi vào nhà, hũ muối – gạo – nước đầy tượng trưng sung túc.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy các Ngài Thần linh Thổ Địa, Long Mạch, Táo Quân cai quản trong ngôi nhà và khu vực này.
Con kính lạy Tổ khảo, Tổ tỷ, hương linh Gia tiên nội ngoại.

Hôm nay là ngày lành tháng tốt: ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Nay chuyển về an cư tại địa chỉ mới: {{diaChi}}.

Gia đình chúng con thành tâm sắm sửa hương hoa, lễ vật, trà quả, đốt nén tâm hương kính cáo chư vị Tôn Thần cho phép gia đình chúng con được làm lễ Nhập Trạch về ở tại ngôi nhà mới này, đồng thời kính thỉnh chân linh Gia tiên nội ngoại về đây an vị ngự tọa trên bàn thờ mới.

Cúi xin chư vị Tôn Thần và Gia tiên thương xót chứng giám, phù hộ độ trì cho toàn gia chúng con bước vào nhà mới được nhân khang vật thịnh, sức khỏe dồi dào, tài lộc vượng tiến, hòa khí ấm êm, vạn sự cát tường như ý.

Lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'nc-khaitruong',
      cat: 'nhacua',
      scene: 'khaitruong',
      title: 'Văn khấn Lễ Khai Trương công ty, cửa hàng',
      excerpt: 'Nghi lễ khai trương đầu năm hoặc mở mới cửa hàng, văn phòng công ty cầu buôn may bán đắt, khách hàng tấp nập...',
      offering: 'Lọ hoa đồng tiền/hoa cúc, mâm ngũ quả, xôi gấc, gà luộc (hoặc heo quay), trầu cau, 3 chén trà, 3 chén rượu, 3 chén nước, bánh kẹo và đèn nến.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Quan Đương niên Hành khiển năm {{namCanChi}}, Bản cảnh Thành Hoàng, Thổ Địa Chính Thần, Ngài Ngũ Phương Ngũ Thổ Long Mạch Tài Thần, Tiền Hậu Địa Chủ Tài Thần.

Hôm nay là ngày lành tháng tốt: ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Địa chỉ kinh doanh / công ty tại: {{diaChi}}.

Tín chủ con thành tâm sửa biện hương hoa lễ vật, trà quả dâng lên trước án. Hôm nay chọn được ngày lành giờ tốt làm lễ Khai Trương cửa hàng / công ty, kính mời chư vị Tôn Thần, Thần Tài – Thổ Địa giáng lâm chứng giám và thụ hưởng lễ vật.

Cúi xin các Ngài phù hộ độ trì cho việc kinh doanh buôn bán của chúng con được hanh thông thuận lợi, khách hàng tín nhiệm, đối tác tin cậy, buôn may bán đắt, tài lộc dồi dào, mọi việc đều thành công rực rỡ.

Lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'nc-thantai',
      cat: 'nhacua',
      scene: 'khaitruong',
      title: 'Văn khấn Thần Tài – Thổ Địa (Hằng ngày & Vía Thần Tài)',
      excerpt: 'Bài khấn ban Thần Tài – Ông Địa tại nhà ở, cửa hàng, công ty vào ngày mùng 10 Tháng Giêng hoặc mùng 1, ngày Rằm...',
      offering: 'Nước sạch thay mới, cà phê/trà, hoa tươi (hoa cúc/đồng tiền), trái cây tươi; dịp Vía Thần Tài mùng 10 tháng Giêng thêm bộ tam sên hoặc cá lóc nướng/heo quay.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.
Con kính lạy Ngài Thần Tài vị tiền, Ngài Ông Địa Thổ Công cai quản trong xứ này.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Tín chủ thành tâm sửa biện hương hoa, lễ vật, trà nước dâng lên trước án, kính mời Ngài Thần Tài và Ngài Thổ Địa thương xót giáng lâm chứng giám, thụ hưởng lễ vật.

Cúi xin các Ngài phù hộ độ trì cho tín chủ cùng gia đình an ninh khang thái, vạn sự tốt lành, gia đạo hưng long thịnh vượng, lộc tài tăng tiến, tâm đạo mở mang, sở cầu tất ứng, sở nguyện tòng tâm.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.
Nam mô A Di Đà Phật! (3 lần)`
    },

    // ==================== 6. DÂNG SAO GIẢI HẠN (TỰ ĐỘNG THEO SAO CỬU DIỆU) ====================
    {
      id: 'ds-cuudieu',
      cat: 'dangsao',
      scene: 'dangsao',
      title: 'Văn khấn Dâng Sao Giải Hạn (Tự động theo Sao Cửu Diệu của bạn)',
      excerpt: 'Tự động điền chính xác Sao chiếu mệnh năm hiện tại của hồ sơ đang chọn (La Hầu, Thái Bạch, Kế Đô, Thái Dương...) cùng hướng lễ và số đèn...',
      isStarPrayer: true,
      offering: 'Bày bàn lễ quay về hướng {{huongCungSao}} vào {{ngayCungSao}}. Lễ vật gồm: {{soDenSao}} xếp theo đồ hình sao, bài vị ({{baiViSao}}), hương hoa tươi, 5 loại trái cây, phẩm oản, chè xôi, nước sạch và 3 chén rượu.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Đức Hiệu Thiên Chí Tôn Kim Quyết Ngọc Hoàng Thượng Đế.
Con kính lạy Đức Trung Thiên Tinh Chúa Bắc Cực Tử Vi Trường Sinh Đại Đế.
Con kính lạy Ngài Tả Nam Tào Lục Ty Duyên Thọ Tinh Quân, Ngài Hữu Bắc Đẩu Cửu Hàm Giải Ách Tinh Quân.
Con kính lạy Đức {{tenSaoHanViet}} (Sao {{saoChieuMenh}} chiếu mệnh năm {{namCanChi}}).

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Hôm nay nhân {{ngayCungSao}}, tín chủ con thành tâm sắm sửa hương hoa lễ vật, thắp {{soDenSao}} hướng về phương {{huongCungSao}} thiết lập hương án dâng lễ cúng Sao {{saoChieuMenh}}.

Cúi mong Đức {{tenSaoHanViet}} rủ lòng từ bi soi xét, gia ân bảo hộ cho tín chủ con trong năm {{namCanChi}} mọi điều hung hóa cát, tai qua nạn khỏi, bệnh tật tiêu trừ, tinh thần an lạc, công danh tài lộc hanh thông, gia đạo bình an thịnh vượng.

Tín chủ con lễ bạc tâm thành, cúi đầu kính lễ, nguyện năng làm việc thiện tích đức tu tâm.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'ds-tamtai',
      cat: 'dangsao',
      scene: 'dangsao',
      title: 'Văn khấn giải hạn Tam Tai đầu năm',
      excerpt: 'Nghi lễ cầu bình an, hóa giải vận hạn cho những người đang bước vào chu kỳ 3 năm Tam Tai...',
      offering: 'Hương, hoa tươi, trái cây, 3 chén rượu, 3 chén trà, 3 điếu thuốc/trầu cau, bộ tam sên nhỏ hoặc lễ chay tịnh hướng về phương cát lợi.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Đức Ngài Mộng Long Thiên Tôn / vị Thần cai quản vận hạn Tam Tai năm {{namCanChi}}.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Nay gặp kỳ hạn Tam Tai, tín chủ con thành tâm sửa biện hương hoa phẩm vật dâng lên trước án, cúi xin chư vị Tôn Thần từ bi chứng giám, giải trừ mọi ách nạn, thị phi, hao tổn trong năm.

Cầu xin phù hộ cho bản mệnh bình an, thân tâm vững vàng, giữ được nền tảng sự nghiệp và sức khỏe, biến nguy thành an, mọi sự tốt lành.

Nam mô A Di Đà Phật! (3 lần)`
    },

    // ==================== 7. MÙNG MỘT VÀ NGÀY RẰM ====================
    {
      id: 'mm-thocong',
      cat: 'mungmot',
      scene: 'mungmot',
      title: 'Văn khấn Thổ Công – Thần Linh Mùng 1 và Ngày Rằm',
      excerpt: 'Bài khấn chuẩn mực dâng lên chư vị Thần Linh, Thổ Địa, Táo Quân vào ngày mùng 1 (Sóc) và ngày 15 (Vọng) hằng tháng...',
      offering: 'Hương thơm, hoa tươi, trái cây sạch, chén nước lọc mới, trầu cau (hoặc thêm chè xôi, bánh kẹo).',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân, Ngài Bản gia Thổ Địa Long Mạch Tôn Thần, các Ngài Ngũ Phương Ngũ Thổ Phúc Đức Chính Thần, các Ngài Tiền Hậu Địa Chủ Tài Thần.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Thành tâm sửa biện hương hoa, lễ vật, trà quả thắp nén tâm hương dâng lên trước án. Kính mời chư vị Tôn Thần giáng lâm chứng giám, thụ hưởng lễ vật, phù hộ độ trì cho toàn gia chúng con luôn được mạnh khỏe bình an, vạn sự tốt lành, làm ăn thuận lợi, gia đạo hưng thịnh, mọi điều cát tường.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.
Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'mm-giatien',
      cat: 'mungmot',
      scene: 'mungmot',
      title: 'Văn khấn Gia Tiên Mùng 1 và Ngày Rằm',
      excerpt: 'Bài khấn dâng lên Ông Bà Tổ Tiên nội ngoại vào ngày Sóc Vọng hằng tháng để bày tỏ lòng hiếu kính và cầu gia đạo êm ấm...',
      offering: 'Hương, hoa tươi, đĩa hoa quả, nước thanh tịnh, trà thơm hoặc mâm cơm ấm cúng gia đình.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Tổ khảo, Tổ tỷ, Bá thúc huynh đệ, Cô di tỷ muội, chư vị Hương linh Gia tiên nội ngoại họ tộc.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}} (ngày Sóc / ngày Vọng).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}).
Ngụ tại: {{diaChi}}.

Nhớ ơn tổ tiên gây dựng phúc ấm cho con cháu, hôm nay tín chủ con thành tâm sắm sửa hương hoa trà quả kính dâng lên trước linh án. Kính mời hương linh Gia tiên nội ngoại về chứng giám và thụ hưởng tấm lòng thành kính của con cháu.

Cúi xin Tổ tiên phù hộ độ trì cho toàn gia chúng con sức khỏe dồi dào, công việc hanh thông, con cháu học hành tấn tới, gia đình trên thuận dưới hòa, bình an hạnh phúc.

Nam mô A Di Đà Phật! (3 lần)`
    },

    // ==================== 8. NGHI LỄ KHÁC ====================
    {
      id: 'kh-daythang',
      cat: 'khac',
      scene: 'nghile',
      title: 'Văn khấn Lễ Cúng Mụ (Đầy Tháng / Thôi Nôi)',
      excerpt: 'Nghi lễ tạ ơn 12 Bà Mụ và 3 Đức Ông đã nặn hình, che chở cho bé tròn tháng hoặc tròn 1 tuổi khỏe mạnh, ngoan ngoãn...',
      offering: '12 chén chè nhỏ + 1 tô chè lớn, 12 đĩa xôi nhỏ + 1 đĩa xôi lớn, gà luộc, trầu têm cánh phượng, hoa tươi, trái cây, rượu trà, bộ hài xanh giấy.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy Đệ nhất Thiên tỷ đại tiên chúa, Đệ nhị Thiên đế đại tiên chúa, Đệ tam Thiên Mụ đại tiên chúa.
Con kính lạy Tam thập lục cung chư vị Tiên Nương (12 Bà Mụ) và 3 Đức Ông.
Con kính lạy chư vị Tôn Thần, Gia tiên nội ngoại.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Gia đình tín chủ con là: {{tinChu}}, ngụ tại: {{diaChi}}.
Nhân dịp cháu ... sinh ngày ... vừa tròn đầy tháng / thôi nôi.

Vợ chồng chúng con thành tâm sắm sửa hương hoa, xôi chè, lễ vật dâng lên trước án để kính tạ công đức 12 Bà Mụ, 3 Đức Ông cùng Gia tiên đã che chở cho mẹ tròn con vuông, cháu bé khỏe mạnh bình an.

Cúi xin các Ngài tiếp tục ban phúc độ trì cho cháu ... hay ăn chóng lớn, ngủ ngoan khỏe mạnh, thông minh sáng dạ, hiếu thảo với ông bà cha mẹ, một đời bình an hạnh phúc.

Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'kh-cuoihoi',
      cat: 'khac',
      scene: 'nghile',
      title: 'Văn khấn Lễ Cưới Hỏi (Cáo Gia Tiên)',
      excerpt: 'Nghi lễ trang trọng trước bàn thờ Tổ tiên trong lễ ăn hỏi, lễ rước dâu để báo hỷ và cầu chúc đôi uyên ương trăm năm hạnh phúc...',
      offering: 'Trầu cau têm đẹp, chè rượu, bánh phu thê/bánh cốm, hoa tươi (hoa hồng/hoa lay ơn), mâm ngũ quả, đèn nến long phụng.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật.
Con kính lạy Hoàng Thiên, Hậu Thổ, chư vị Tôn Thần.
Con kính lạy Cao Tằng Tổ khảo, Cao Tằng Tổ tỷ, chư vị Hương linh Gia tiên nội ngoại.

Hôm nay là ngày lành tháng tốt: ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}}.
Tín chủ đại diện gia đình là: {{tinChu}}, ngụ tại: {{diaChi}}.

Nhân ngày đại hỷ của hai cháu ... và ..., gia đình chúng con thành tâm sửa biện trầu cau, hương hoa, lễ vật kính cáo trước linh án Tổ tiên. Kính mời hương linh Gia tiên nội ngoại về chứng giám cho hôn lễ của hai cháu được nên duyên vợ chồng.

Cúi xin Tổ tiên ban phúc lành, phù hộ độ trì cho đôi tân lang tân nương trăm năm hòa hợp, gắn bó keo sơn, sớm sinh quý tử, cùng nhau xây dựng tổ ấm sung túc, bình an và hiếu thuận với hai bên gia đình.

Nam mô A Di Đà Phật! (3 lần)`
    },
    {
      id: 'kh-tamo',
      cat: 'khac',
      scene: 'giochap',
      title: 'Văn khấn Lễ Tạ Mộ (Chạp Mả cuối năm)',
      excerpt: 'Nghi lễ cuối tháng Chạp đi thăm viếng, dọn dẹp phần mộ tổ tiên và mời các cụ về ăn Tết cùng con cháu...',
      offering: 'Hương đèn, hoa cúc vàng, trái cây tươi, trầu cau, rượu trắng, trà thơm, bánh chưng hoặc xôi gà.',
      body: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy Ngài Bản cảnh Thành Hoàng, Ngài Thổ Địa Chính Thần, Sơn Thần Long Mạch cai quản khu vực nghĩa trang này.
Con kính lạy hương linh Tổ khảo, Tổ tỷ và các bậc Tiên linh gia tộc.

Hôm nay là ngày {{ngayAm}} tháng {{thangAm}} năm {{namCanChi}} (dịp cuối năm Chạp mả).
Tín chủ con là: {{tinChu}} ({{tuoiTinChu}}), ngụ tại: {{diaChi}}.

Nhân dịp năm hết Tết đến, con cháu chúng con thành tâm sắm sửa hương hoa lễ vật tới trước phần mộ kính tạ Thổ Thần suốt một năm qua đã che chở cho long mạch yên ổn, phần mộ tổ tiên được an lành.

Nay con cháu xin dọn dẹp phần mộ sạch đẹp và kính mời hương linh Tổ tiên về nhà tại {{diaChi}} để cùng con cháu vui hưởng Tết cổ truyền ấm cúng. Cúi xin các Ngài chứng giám và phù hộ cho toàn gia năm mới an khang thịnh vượng.

Nam mô A Di Đà Phật! (3 lần)`
    }
  ];

  // Hàm thay thế tự động các biến ngữ cảnh vào văn khấn & hướng dẫn sắm lễ
  function formatPrayerText(template, ctx, autoFill = true) {
    if (!autoFill) {
      return template
        .replace(/\{\{ngayAm\}\}/g, '...')
        .replace(/\{\{thangAm\}\}/g, '...')
        .replace(/\{\{namCanChi\}\}/g, '...')
        .replace(/\{\{tinChu\}\}/g, '................................')
        .replace(/\{\{tuoiTinChu\}\}/g, 'sinh năm ....')
        .replace(/\{\{diaChi\}\}/g, '................................................')
        .replace(/\{\{saoChieuMenh\}\}/g, ctx.saoChieuMenh || '...')
        .replace(/\{\{tenSaoHanViet\}\}/g, ctx.tenSaoHanViet || '...')
        .replace(/\{\{ngayCungSao\}\}/g, ctx.ngayCungSao || '...')
        .replace(/\{\{huongCungSao\}\}/g, ctx.huongCungSao || '...')
        .replace(/\{\{soDenSao\}\}/g, ctx.soDenSao || '...')
        .replace(/\{\{baiViSao\}\}/g, ctx.baiViSao || '...');
    }
    return template
      .replace(/\{\{ngayAm\}\}/g, ctx.ngayAm)
      .replace(/\{\{thangAm\}\}/g, ctx.thangAm)
      .replace(/\{\{namCanChi\}\}/g, ctx.namCanChi)
      .replace(/\{\{tinChu\}\}/g, ctx.tinChu)
      .replace(/\{\{tuoiTinChu\}\}/g, ctx.tuoiTinChu)
      .replace(/\{\{diaChi\}\}/g, ctx.diaChi || '................................................')
      .replace(/\{\{saoChieuMenh\}\}/g, ctx.saoChieuMenh)
      .replace(/\{\{tenSaoHanViet\}\}/g, ctx.tenSaoHanViet)
      .replace(/\{\{ngayCungSao\}\}/g, ctx.ngayCungSao)
      .replace(/\{\{huongCungSao\}\}/g, ctx.huongCungSao)
      .replace(/\{\{soDenSao\}\}/g, ctx.soDenSao)
      .replace(/\{\{baiViSao\}\}/g, ctx.baiViSao);
  }

  return {
    CATEGORIES,
    PRAYERS,
    STAR_RITUAL_GUIDE,
    renderCategoryIcon,
    renderPrayerThumbnail,
    formatPrayerText
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = VanKhanData;
}
