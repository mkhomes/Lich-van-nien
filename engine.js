/**
 * ============================================================================
 * LỊCH VẠN NIÊN VIỆT NAM (UTC+7), TỬ VI 12 CON GIÁP & PHONG THỦY BÁT TRẠCH
 * Mathematical & Astronomical Engine (100% Algorithmic, Zero Hardcoded Years)
 * ============================================================================
 */

const FengShuiEngine = (() => {
  const PI = Math.PI;
  const VN_TZ = 7; // UTC+7 Vietnam Standard Time

  // ==========================================================================
  // 1. VIETNAMESE LUNAR CALENDAR (Ho Ngoc Duc / Jean Meeus Astronomical Algo)
  // ==========================================================================
  function INT(d) {
    return Math.floor(d);
  }

  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) {
      jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    }
    return jd;
  }

  function jdToDate(jd) {
    let a, b, c;
    if (jd > 2299160) {
      a = jd + 32044;
      b = INT((4 * a + 3) / 146097);
      c = a - INT((b * 146097) / 4);
    } else {
      b = 0;
      c = jd + 32082;
    }
    const d = INT((4 * c + 3) / 1461);
    const e = c - INT((1461 * d) / 4);
    const m = INT((5 * e + 2) / 153);
    const day = e - INT((153 * m + 2) / 5) + 1;
    const month = m + 3 - 12 * INT(m / 10);
    const year = b * 100 + d - 4800 + INT(m / 10);
    return { day, month, year };
  }

  function getNewMoonDay(k, timeZone = VN_TZ) {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    let deltat;
    if (T < -11) {
      deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
    } else {
      deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
    }
    const JdNew = Jd1 + C1 - deltat;
    return INT(JdNew + 0.5 + timeZone / 24);
  }

  function getSunLongitudeDeg(jdn, timeZone = VN_TZ) {
    const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
    const T2 = T * T;
    const dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L = L - PI * 2 * INT(L / (PI * 2));
    const deg = (L * 180) / PI;
    return (deg + 360) % 360;
  }

  function getSunLongitude(jdn, timeZone = VN_TZ) {
    return INT(getSunLongitudeDeg(jdn, timeZone) / 30);
  }

  function getLunarMonth11(yy, timeZone = VN_TZ) {
    const off = jdFromDate(31, 12, yy) - 2415021;
    const k = INT(off / 29.530588853);
    let nm = getNewMoonDay(k, timeZone);
    const sunLong = getSunLongitude(nm, timeZone);
    if (sunLong >= 9) {
      nm = getNewMoonDay(k - 1, timeZone);
    }
    return nm;
  }

  function getLeapMonthOffset(a11, timeZone = VN_TZ) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0;
    let i = 1;
    let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    do {
      last = arc;
      i++;
      arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    } while (arc !== last && i < 14);
    return i - 1;
  }

  function convertSolar2Lunar(dd, mm, yy, timeZone = VN_TZ) {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1, timeZone);
    if (monthStart > dayNumber) {
      monthStart = getNewMoonDay(k, timeZone);
    }
    let a11 = getLunarMonth11(yy, timeZone);
    let b11 = a11;
    let lunarYear;
    if (a11 >= monthStart) {
      lunarYear = yy;
      a11 = getLunarMonth11(yy - 1, timeZone);
    } else {
      lunarYear = yy + 1;
      b11 = getLunarMonth11(yy + 1, timeZone);
    }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = INT((monthStart - a11) / 29);
    let lunarLeap = 0;
    let lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
      if (diff >= leapMonthDiff) {
        lunarMonth = diff + 10;
        if (diff === leapMonthDiff) {
          lunarLeap = 1;
        }
      }
    }
    if (lunarMonth > 12) {
      lunarMonth -= 12;
    }
    if (lunarMonth >= 11 && diff < 4) {
      lunarYear -= 1;
    }
    return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap, jd: dayNumber };
  }

  function getLeapMonthOfYear(lunarYear, timeZone = VN_TZ) {
    const a11 = getLunarMonth11(lunarYear - 1, timeZone);
    const b11 = getLunarMonth11(lunarYear, timeZone);
    if (b11 - a11 > 365) {
      const leapOff = getLeapMonthOffset(a11, timeZone);
      let m = leapOff + 10;
      if (m > 12) m -= 12;
      return m; // 1..12
    }
    // Check if leap month 11 or 12 of lunarYear falls in [b11, c11]
    const c11 = getLunarMonth11(lunarYear + 1, timeZone);
    if (c11 - b11 > 365) {
      const leapOff2 = getLeapMonthOffset(b11, timeZone);
      if (leapOff2 <= 2) {
        return leapOff2 + 10; // 11 or 12
      }
    }
    return 0;
  }

  function convertLunar2Solar(lunarDay, lunarMonth, lunarYear, lunarLeap = 0, timeZone = VN_TZ) {
    let a11, b11;
    if (lunarMonth < 11) {
      a11 = getLunarMonth11(lunarYear - 1, timeZone);
      b11 = getLunarMonth11(lunarYear, timeZone);
    } else {
      a11 = getLunarMonth11(lunarYear, timeZone);
      b11 = getLunarMonth11(lunarYear + 1, timeZone);
    }
    const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = lunarMonth - 11;
    if (off < 0) off += 12;
    let hasLeapForMonth = false;
    if (b11 - a11 > 365) {
      const leapOff = getLeapMonthOffset(a11, timeZone);
      let leapMonth = leapOff - 2;
      if (leapMonth < 0) leapMonth += 12;
      if (lunarLeap !== 0 && lunarMonth !== leapMonth) {
        return { valid: false, error: `Năm ${lunarYear} không có tháng ${lunarMonth} nhuận.` };
      }
      if (lunarLeap !== 0 && lunarMonth === leapMonth) {
        hasLeapForMonth = true;
      }
      if (lunarLeap !== 0 || off >= leapOff) {
        off += 1;
      }
    } else if (lunarLeap !== 0) {
      return { valid: false, error: `Năm ${lunarYear} không phải năm nhuận Âm lịch.` };
    }

    const monthStart = getNewMoonDay(k + off, timeZone);
    const nextMonthStart = getNewMoonDay(k + off + 1, timeZone);
    const monthDays = nextMonthStart - monthStart;
    if (lunarDay < 1 || lunarDay > monthDays) {
      return {
        valid: false,
        error: `Tháng ${lunarMonth}${lunarLeap ? ' nhuận' : ''} năm ${lunarYear} chỉ có ${monthDays} ngày.`
      };
    }
    const jd = monthStart + lunarDay - 1;
    const solar = jdToDate(jd);
    return { valid: true, ...solar, jd, monthDays, isLeap: hasLeapForMonth };
  }

  // ==========================================================================
  // 2. CAN CHI, 12 CON GIÁP, NGŨ HÀNH NẠP ÂM, TIẾT KHÍ, GIỜ HOÀNG ĐẠO
  // ==========================================================================
  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const ZODIAC_SLUGS = ['ty', 'suu', 'dan', 'mao', 'thin', 'ti', 'ngo', 'mui', 'than', 'dau', 'tuat', 'hoi'];
  const ZODIAC_ANIMALS = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Heo'];
  const ZODIAC_TRAITS = [
    'Nhanh trí, linh hoạt, nhạy bén cơ hội và giàu mưu lược',
    'Kiên định, bền bỉ, thực tế và đáng tin cậy bậc nhất',
    'Bản lĩnh, tiên phong, khí phách mạnh mẽ và dám bứt phá',
    'Tinh tế, ôn hòa, khéo léo đối nhân xử thế và giàu trực giác',
    'Khí chất dẫn đầu, tầm nhìn lớn, giàu năng lượng sáng tạo',
    'Sâu sắc, điềm tĩnh, thấu hiểu quy luật và quyết đoán đúng lúc',
    'Năng động, nhiệt huyết, phóng khoáng và thích chinh phục mới mẻ',
    'Hiền hòa, giàu thẩm mỹ, kiên nhẫn và biết vun vén bền vững',
    'Thông tuệ, ứng biến sắc sảo, đa tài và giàu sáng kiến',
    'Chỉn chu, sắc bén, kỷ luật cao và có óc tổ chức xuất sắc',
    'Chính trực, trung thành, trọng nghĩa khí và vững vàng trước thử thách',
    'Phóng khoáng, phúc hậu, bao dung và dễ gặp quý nhân nâng đỡ'
  ];

  const HOUR_RANGES = [
    '23–1h', '1–3h', '3–5h', '5–7h', '7–9h', '9–11h',
    '11–13h', '13–15h', '15–17h', '17–19h', '19–21h', '21–23h'
  ];

  const WEEKDAYS_VN = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const LUNAR_MONTH_NAMES = [
    '', 'Tháng Giêng', 'Tháng Hai', 'Tháng Ba', 'Tháng Tư', 'Tháng Năm', 'Tháng Sáu',
    'Tháng Bảy', 'Tháng Tám', 'Tháng Chín', 'Tháng Mười', 'Tháng Một', 'Tháng Chạp'
  ];

  // 30 Ngũ Hành Nạp Âm (60 Hoa Giáp paired 2 by 2)
  const NAP_AM_30 = [
    { name: 'Hải Trung Kim', element: 'Kim', desc: 'Vàng trong biển' },
    { name: 'Lư Trung Hỏa', element: 'Hỏa', desc: 'Lửa trong lò' },
    { name: 'Đại Lâm Mộc', element: 'Mộc', desc: 'Cây rừng lớn' },
    { name: 'Lộ Bàng Thổ', element: 'Thổ', desc: 'Đất ven đường' },
    { name: 'Kiếm Phong Kim', element: 'Kim', desc: 'Vàng đầu mũi kiếm' },
    { name: 'Sơn Đầu Hỏa', element: 'Hỏa', desc: 'Lửa trên đỉnh núi' },
    { name: 'Giản Hạ Thủy', element: 'Thủy', desc: 'Nước khe suối' },
    { name: 'Thành Đầu Thổ', element: 'Thổ', desc: 'Đất đầu thành' },
    { name: 'Bạch Lạp Kim', element: 'Kim', desc: 'Vàng trong nến trắng' },
    { name: 'Dương Liễu Mộc', element: 'Mộc', desc: 'Gỗ cây dương liễu' },
    { name: 'Tuyền Trung Thủy', element: 'Thủy', desc: 'Nước trong suối' },
    { name: 'Ốc Thượng Thổ', element: 'Thổ', desc: 'Đất nóc nhà' },
    { name: 'Tích Lịch Hỏa', element: 'Hỏa', desc: 'Lửa sấm sét' },
    { name: 'Tùng Bách Mộc', element: 'Mộc', desc: 'Gỗ tùng bách' },
    { name: 'Trường Lưu Thủy', element: 'Thủy', desc: 'Nước chảy dài' },
    { name: 'Sa Trung Kim', element: 'Kim', desc: 'Vàng trong cát' },
    { name: 'Sơn Hạ Hỏa', element: 'Hỏa', desc: 'Lửa chân núi' },
    { name: 'Bình Địa Mộc', element: 'Mộc', desc: 'Cây đồng bằng' },
    { name: 'Bích Thượng Thổ', element: 'Thổ', desc: 'Đất tò vò trên vách' },
    { name: 'Kim Bạch Kim', element: 'Kim', desc: 'Vàng pha bạc' },
    { name: 'Phúc Đăng Hỏa', element: 'Hỏa', desc: 'Lửa đèn chụp' },
    { name: 'Thiên Hà Thủy', element: 'Thủy', desc: 'Nước trên trời' },
    { name: 'Đại Trạch Thổ', element: 'Thổ', desc: 'Đất nền nhà lớn' },
    { name: 'Thoa Xuyến Kim', element: 'Kim', desc: 'Vàng trang sức' },
    { name: 'Tang Đố Mộc', element: 'Mộc', desc: 'Gỗ cây dâu' },
    { name: 'Đại Khê Thủy', element: 'Thủy', desc: 'Nước khe lớn' },
    { name: 'Sa Trung Thổ', element: 'Thổ', desc: 'Đất pha cát' },
    { name: 'Thiên Thượng Hỏa', element: 'Hỏa', desc: 'Lửa trên trời' },
    { name: 'Thạch Lựu Mộc', element: 'Mộc', desc: 'Gỗ cây lựu đá' },
    { name: 'Đại Hải Thủy', element: 'Thủy', desc: 'Nước biển lớn' }
  ];

  // 24 Tiết Khí mapped from ecliptic longitude (0° = Xuân Phân)
  const TIET_KHI = [
    'Xuân Phân', 'Thanh Minh', 'Cốc Vũ', 'Lập Hạ', 'Tiểu Mãn', 'Mang Chủng',
    'Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ',
    'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết',
    'Đông Chí', 'Tiểu Hàn', 'Đại Hàn', 'Lập Xuân', 'Vũ Thủy', 'Kinh Trập'
  ];

  function getSexagenaryIndex(canIdx, chiIdx) {
    for (let i = 0; i < 60; i++) {
      if (i % 10 === canIdx && i % 12 === chiIdx) return i;
    }
    return 0;
  }

  function getNapAm(canIdx, chiIdx) {
    const idx = getSexagenaryIndex(canIdx, chiIdx);
    return NAP_AM_30[Math.floor(idx / 2)];
  }

  function getYearCanChi(lunarYear) {
    const can = ((lunarYear + 6) % 10 + 10) % 10;
    const chi = ((lunarYear + 8) % 12 + 12) % 12;
    return {
      can, chi,
      name: `${CAN[can]} ${CHI[chi]}`,
      slug: ZODIAC_SLUGS[chi],
      animal: ZODIAC_ANIMALS[chi],
      napAm: getNapAm(can, chi)
    };
  }

  function getMonthCanChi(lunarMonth, lunarYear) {
    const chi = (lunarMonth + 1) % 12;
    const can = ((lunarYear * 12 + lunarMonth + 3) % 10 + 10) % 10;
    return { can, chi, name: `${CAN[can]} ${CHI[chi]}`, napAm: getNapAm(can, chi) };
  }

  function getDayCanChi(jd) {
    const can = (jd + 9) % 10;
    const chi = (jd + 1) % 12;
    return { can, chi, name: `${CAN[can]} ${CHI[chi]}`, napAm: getNapAm(can, chi) };
  }

  function getTietKhi(jd) {
    const deg = getSunLongitudeDeg(jd + 1, VN_TZ);
    const idx = Math.floor(deg / 15) % 24;
    return TIET_KHI[idx];
  }

  // Giờ Hoàng Đạo theo Chi Ngày
  const HOANG_DAO_HOURS_BY_CHI = [
    [0, 1, 3, 6, 8, 9],    // Tý
    [2, 3, 5, 8, 10, 11],  // Sửu
    [0, 1, 4, 5, 7, 10],   // Dần
    [0, 2, 3, 6, 7, 9],    // Mão
    [2, 4, 5, 8, 9, 11],   // Thìn
    [1, 4, 6, 7, 10, 11],  // Tỵ
    [0, 1, 3, 6, 8, 9],    // Ngọ
    [2, 3, 5, 8, 10, 11],  // Mùi
    [0, 1, 4, 5, 7, 10],   // Thân
    [0, 2, 3, 6, 7, 9],    // Dậu
    [2, 4, 5, 8, 9, 11],   // Tuất
    [1, 4, 6, 7, 10, 11]   // Hợi
  ];

  function getGioHoangDao(jd) {
    const dayCC = getDayCanChi(jd);
    const canHour0 = (dayCC.can * 2) % 10;
    const chis = HOANG_DAO_HOURS_BY_CHI[dayCC.chi];
    return chis.map(chi => ({
      chi,
      can: (canHour0 + chi) % 10,
      label: `${CHI[chi]} (${HOUR_RANGES[chi]})`,
      fullName: `${CAN[(canHour0 + chi) % 10]} ${CHI[chi]} (${HOUR_RANGES[chi]})`
    }));
  }

  // Ngày Hoàng Đạo / Hắc Đạo theo Tháng Âm (Ngọc Hạp Thông Thư)
  const HOANG_DAO_DAYS_BY_MONTH = {
    1: [0, 1, 5, 7], 7: [0, 1, 5, 7],
    2: [2, 3, 7, 9], 8: [2, 3, 7, 9],
    3: [4, 5, 9, 11], 9: [4, 5, 9, 11],
    4: [6, 7, 11, 1], 10: [6, 7, 11, 1],
    5: [8, 9, 1, 3], 11: [8, 9, 1, 3],
    6: [10, 11, 3, 5], 12: [10, 11, 3, 5]
  };
  const HAC_DAO_DAYS_BY_MONTH = {
    1: [6, 3, 11, 9], 7: [6, 3, 11, 9],
    2: [8, 5, 1, 11], 8: [8, 5, 1, 11],
    3: [10, 7, 3, 1], 9: [10, 7, 3, 1],
    4: [0, 9, 5, 3], 10: [0, 9, 5, 3],
    5: [2, 11, 7, 5], 11: [2, 11, 7, 5],
    6: [4, 1, 9, 7], 12: [4, 1, 9, 7]
  };

  // 12 Trực (Kiến Trừ)
  const TRUC_12 = [
    { name: 'Kiến', score: 0.5, note: 'Khởi đầu tốt, nên xuất hành' },
    { name: 'Trừ', score: 0.5, note: 'Giải trừ xui rủi, tốt cho chữa bệnh' },
    { name: 'Mãn', score: 1, note: 'Viên mãn, tốt cho khai trương, giao dịch' },
    { name: 'Bình', score: 0.3, note: 'Bình ổn, thuận lợi việc thường nhật' },
    { name: 'Định', score: 1, note: 'Vững chắc, tốt cho ký kết, hôn sự' },
    { name: 'Chấp', score: 0.2, note: 'Tốt cho xây dựng, khởi công' },
    { name: 'Phá', score: -1.5, note: 'Nhật Phá, kỵ việc lớn trọng đại' },
    { name: 'Nguy', score: -1, note: 'Cần thận trọng, tránh mạo hiểm' },
    { name: 'Thành', score: 1.5, note: 'Thành tựu rực rỡ, đại cát cho khởi sự' },
    { name: 'Thu', score: 0.4, note: 'Tốt cho thu hoạch, ký thu ngân' },
    { name: 'Khai', score: 1.5, note: 'Khai thông đại cát, tốt mọi việc' },
    { name: 'Bế', score: -1, note: 'Thu liễm, không hợp khai trương' }
  ];

  // Ngũ Hành Sinh Khắc
  const NGU_HANH_SINH = { Kim: 'Thủy', Thủy: 'Mộc', Mộc: 'Hỏa', Hỏa: 'Thổ', Thổ: 'Kim' };
  const NGU_HANH_KHAC = { Kim: 'Mộc', Mộc: 'Thổ', Thổ: 'Thủy', Thủy: 'Hỏa', Hỏa: 'Kim' };

  function compareElements(srcEl, targetEl) {
    if (srcEl === targetEl) return { relation: 'Tỷ Hòa', score: 0.4 };
    if (NGU_HANH_SINH[srcEl] === targetEl) return { relation: 'Tương Sinh (Được sinh)', score: 1.2 };
    if (NGU_HANH_SINH[targetEl] === srcEl) return { relation: 'Sinh Xuất', score: 0.1 };
    if (NGU_HANH_KHAC[srcEl] === targetEl) return { relation: 'Tương Khắc (Bị khắc)', score: -1.2 };
    if (NGU_HANH_KHAC[targetEl] === srcEl) return { relation: 'Khắc Xuất', score: -0.2 };
    return { relation: 'Bình Hòa', score: 0 };
  }

  // Địa Chi relations
  const LUC_HOP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  const LUC_HAI = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
  const TUONG_PHA = { 0: 9, 9: 0, 1: 4, 4: 1, 2: 11, 11: 2, 3: 6, 6: 3, 5: 8, 8: 5, 7: 10, 10: 7 };
  const TAM_HOP_GROUPS = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]];

  function getChiRelation(chiA, chiB) {
    if (chiA === chiB) return { type: 'Trực (Đồng Chi)', score: 0 };
    if ((chiA - chiB + 12) % 12 === 6) return { type: 'Lục Xung', score: -3.5 };
    if (LUC_HOP[chiA] === chiB) return { type: 'Lục Hợp', score: 2.0 };
    for (const grp of TAM_HOP_GROUPS) {
      if (grp.includes(chiA) && grp.includes(chiB)) return { type: 'Tam Hợp', score: 2.0 };
    }
    if (LUC_HAI[chiA] === chiB) return { type: 'Lục Hại', score: -1.5 };
    if (TUONG_PHA[chiA] === chiB) return { type: 'Tương Phá', score: -1.0 };
    return { type: 'Bình Hòa', score: 0 };
  }

  // Thiên Can Hợp / Xung
  function getCanRelation(canA, canB) {
    if ((canA + 5) % 10 === canB) return { type: 'Thiên Can Hợp', score: 0.7 };
    if ((canA + 6) % 10 === canB || (canB + 6) % 10 === canA) return { type: 'Thiên Can Xung', score: -0.6 };
    return { type: 'Bình Hòa', score: 0 };
  }

  // Chấm điểm Ngày Tốt / Xấu theo Hồ sơ Tuổi
  function evaluateDayForProfile(dd, mm, yy, profileBirthLunarYear) {
    const lunar = convertSolar2Lunar(dd, mm, yy);
    const dayCC = getDayCanChi(lunar.jd);
    const monthCC = getMonthCanChi(lunar.month, lunar.year);
    const yearCC = getYearCanChi(lunar.year);
    const userCC = getYearCanChi(profileBirthLunarYear);

    let score = 0;
    const reasons = [];

    const isHoangDao = HOANG_DAO_DAYS_BY_MONTH[lunar.month].includes(dayCC.chi);
    const isHacDao = HAC_DAO_DAYS_BY_MONTH[lunar.month].includes(dayCC.chi);
    if (isHoangDao) {
      score += 2.0;
      reasons.push('Ngày Hoàng Đạo');
    } else if (isHacDao) {
      score -= 1.8;
      reasons.push('Ngày Hắc Đạo');
    }

    // 12 Trực
    const trucIdx = (dayCC.chi - monthCC.chi + 12) % 12;
    const truc = TRUC_12[trucIdx];
    score += truc.score;
    reasons.push(`Trực ${truc.name}`);

    // Chi relation with user's age
    const chiRel = getChiRelation(dayCC.chi, userCC.chi);
    score += chiRel.score;
    if (chiRel.type === 'Lục Xung') {
      reasons.push(`Xung tuổi ${CHI[userCC.chi]}`);
    } else if (chiRel.type === 'Tam Hợp' || chiRel.type === 'Lục Hợp') {
      reasons.push(`${chiRel.type} tuổi ${CHI[userCC.chi]}`);
    } else if (chiRel.type === 'Lục Hại') {
      reasons.push(`Hại tuổi ${CHI[userCC.chi]}`);
    }

    // Element relation
    const elRel = compareElements(dayCC.napAm.element, userCC.napAm.element);
    score += elRel.score * 0.7;

    // Tam Nương & Nguyệt Kỵ
    const tamNuong = [3, 7, 13, 18, 22, 27].includes(lunar.day);
    const nguyetKy = [5, 14, 23].includes(lunar.day);
    if (tamNuong) {
      score -= 2.2;
      reasons.push('Ngày Tam Nương');
    }
    if (nguyetKy) {
      score -= 2.0;
      reasons.push('Ngày Nguyệt Kỵ');
    }

    let status = 'neutral'; // 'great' | 'good' | 'neutral' | 'bad'
    let label = 'Bình hòa';
    if (chiRel.type === 'Lục Xung' || score <= -2.2) {
      status = 'bad';
      label = chiRel.type === 'Lục Xung' ? 'Xung khắc tuổi' : 'Ngày xấu, nên tránh';
    } else if (score >= 3.2) {
      status = 'great';
      label = 'Đại Cát';
    } else if (score >= 1.5) {
      status = 'good';
      label = 'Ngày tốt';
    }

    return {
      lunar,
      dayCC,
      monthCC,
      yearCC,
      truc,
      isHoangDao,
      isHacDao,
      chiRel,
      tietKhi: getTietKhi(lunar.jd),
      gioHoangDao: getGioHoangDao(lunar.jd),
      score: Math.round(score * 10) / 10,
      status,
      label,
      reasons
    };
  }

  // Seasonal Auto-Detection (strictly following specification)
  function detectSeason(dd, mm, yy) {
    const lunar = convertSolar2Lunar(dd, mm, yy);
    // Mùa Xuân / Tết Nguyên Đán: Tháng 12 Âm lịch đến hết Tháng 2 Âm lịch
    if (lunar.month === 12 || lunar.month === 1 || lunar.month === 2) {
      const isTet = (lunar.month === 12 && lunar.day >= 23) || (lunar.month === 1 && lunar.day <= 15);
      return {
        id: 'spring',
        name: isTet ? 'Tết Nguyên Đán' : 'Mùa Xuân',
        badge: isTet ? 'Tết Cổ Truyền' : 'Tiết Xuân',
        hasRegionToggle: true
      };
    }
    // Mùa Hè: Tháng 4 - Tháng 6 Dương lịch
    if (mm >= 4 && mm <= 6) {
      return { id: 'summer', name: 'Mùa Hè', badge: 'Hạ Chí Thanh Mát', hasRegionToggle: false };
    }
    // Mùa Thu: Tháng 7 - Tháng 9 Dương lịch
    if (mm >= 7 && mm <= 9) {
      return { id: 'autumn', name: 'Mùa Thu', badge: 'Thu Vàng Dịu Nhẹ', hasRegionToggle: false };
    }
    // Mùa Đông / Noel: Tháng 10 - Tháng 12 Dương lịch
    if (mm >= 10 && mm <= 12) {
      const isNoel = mm === 12 && dd >= 15 && dd <= 31;
      return {
        id: 'winter',
        name: isNoel ? 'Mùa Đông • Giáng Sinh' : 'Mùa Đông',
        badge: isNoel ? 'Mùa Lễ Hội' : 'Đông Băng Giá',
        hasRegionToggle: false
      };
    }
    // Rare late-March when lunar month is 3 -> gentle late Spring
    return { id: 'spring', name: 'Cuối Xuân', badge: 'Tiết Thanh Minh', hasRegionToggle: true };
  }

  // ==========================================================================
  // 2B. NGÀY TẾT & LỄ HỘI CỔ TRUYỀN VIỆT NAM (ÂM LỊCH & DƯƠNG LỊCH)
  // ==========================================================================
  const LUNAR_HOLIDAYS = {
    '1-1': { name: 'Mùng 1 Tết Nguyên Đán', short: 'Mùng 1 Tết', mobileShort: 'Tết 1', type: 'tet', desc: 'Ngày đầu tiên của năm mới Âm lịch — Chúc Tết gia đình, xuất hành khai xuân.' },
    '2-1': { name: 'Mùng 2 Tết Nguyên Đán', short: 'Mùng 2 Tết', mobileShort: 'Tết 2', type: 'tet', desc: 'Tết nhà ngoại, thăm hỏi họ hàng và bạn bè thân hữu.' },
    '3-1': { name: 'Mùng 3 Tết Nguyên Đán', short: 'Mùng 3 Tết', mobileShort: 'Tết 3', type: 'tet', desc: 'Tết thầy cô, lễ hóa vàng tạ ơn tổ tiên đầu xuân.' },
    '4-1': { name: 'Mùng 4 Tết (Hóa Vàng)', short: 'Mùng 4 Tết', mobileShort: 'Tết 4', type: 'tet', desc: 'Lễ hóa vàng đưa tiễn ông bà, khai xuân đón lộc.' },
    '5-1': { name: 'Mùng 5 Tết (Khai Hạ)', short: 'Mùng 5 Tết', mobileShort: 'Tết 5', type: 'tet', desc: 'Lễ Khai Hạ đầu năm & kỷ niệm chiến thắng Ngọc Hồi – Đống Đa.' },
    '10-1': { name: 'Ngày Vía Thần Tài', short: 'Vía Thần Tài', mobileShort: 'T.Tài', type: 'festival', desc: 'Cúng vía Thần Tài cầu tài lộc, kinh doanh hanh thông cả năm.' },
    '15-1': { name: 'Tết Nguyên Tiêu', short: 'Nguyên Tiêu', mobileShort: 'Rằm 1', type: 'tet', desc: 'Rằm Tháng Giêng — lễ thượng nguyên cầu bình an, phúc lộc viên mãn.' },
    '3-3': { name: 'Tết Hàn Thực', short: 'Hàn Thực', mobileShort: '3/3', type: 'tet', desc: 'Ngày bánh trôi bánh chay hướng về cội nguồn tổ tiên.' },
    '10-3': { name: 'Giỗ Tổ Hùng Vương', short: 'Giỗ Tổ', mobileShort: 'Giỗ Tổ', type: 'national', desc: 'Quốc lễ tưởng nhớ công đức các Vua Hùng dựng nước.' },
    '15-4': { name: 'Lễ Phật Đản', short: 'Phật Đản', mobileShort: 'P.Đản', type: 'festival', desc: 'Đại lễ kỷ niệm ngày Đức Phật Thích Ca Mâu Ni đản sinh.' },
    '5-5': { name: 'Tết Đoan Ngọ', short: 'Đoan Ngọ', mobileShort: '5/5', type: 'tet', desc: 'Tết diệt sâu bọ giữa năm — ăn rượu nếp, trái cây cầu mạnh khỏe.' },
    '7-7': { name: 'Lễ Thất Tịch', short: 'Thất Tịch', mobileShort: '7/7', type: 'festival', desc: 'Ngày Ngưu Lang – Chức Nữ, cầu nhân duyên bền chặt.' },
    '15-7': { name: 'Lễ Vu Lan (Rằm Tháng 7)', short: 'Lễ Vu Lan', mobileShort: 'Vu Lan', type: 'festival', desc: 'Mùa báo hiếu cha mẹ và lễ Trung Nguyên xá tội vong nhân.' },
    '15-8': { name: 'Tết Trung Thu', short: 'Trung Thu', mobileShort: 'T.Thu', type: 'tet', desc: 'Tết đoàn viên, phá cỗ trông trăng dưới ánh rằm tháng Tám.' },
    '9-9': { name: 'Tết Trùng Cửu', short: 'Trùng Cửu', mobileShort: '9/9', type: 'tet', desc: 'Tết Trùng Dương — cầu trường thọ, bình an và thưởng trà hoa cúc.' },
    '10-10': { name: 'Tết Trùng Thập (Cơm Mới)', short: 'Cơm Mới', mobileShort: '10/10', type: 'tet', desc: 'Tết Hạ Nguyên sớm / Tết Cơm Mới tạ ơn trời đất mùa màng.' },
    '15-10': { name: 'Tết Hạ Nguyên', short: 'Hạ Nguyên', mobileShort: 'Rằm 10', type: 'tet', desc: 'Rằm Tháng Mười — lễ tạ ơn thần linh và tổ tiên cuối vụ.' },
    '23-12': { name: 'Tết Ông Công Ông Táo', short: 'Ông Táo', mobileShort: 'Ô.Táo', type: 'tet', desc: 'Tiễn Táo Quân chầu trời, khởi đầu không khí chuẩn bị đón Tết.' }
  };

  const SOLAR_HOLIDAYS = {
    '1-1': { name: 'Tết Dương Lịch', short: 'Tết DL', mobileShort: 'Tết DL', type: 'national', desc: 'Ngày đầu tiên năm mới Dương lịch, nghỉ lễ toàn quốc.' },
    '14-2': { name: 'Lễ Tình Nhân (Valentine)', short: 'Valentine', mobileShort: '14/2', type: 'festival', desc: 'Ngày tôn vinh tình yêu và sự gắn kết lứa đôi.' },
    '8-3': { name: 'Quốc tế Phụ nữ', short: '8/3', mobileShort: '8/3', type: 'festival', desc: 'Ngày tôn vinh một nửa yêu thương của thế giới.' },
    '30-4': { name: 'Giải phóng miền Nam', short: '30/4', mobileShort: '30/4', type: 'national', desc: 'Kỷ niệm ngày Giải phóng miền Nam, thống nhất đất nước.' },
    '1-5': { name: 'Quốc tế Lao động', short: '1/5', mobileShort: '1/5', type: 'national', desc: 'Ngày Quốc tế Lao động, nghỉ lễ toàn quốc.' },
    '1-6': { name: 'Quốc tế Thiếu nhi', short: '1/6', mobileShort: '1/6', type: 'festival', desc: 'Ngày hội dành cho các em nhỏ.' },
    '2-9': { name: 'Quốc Khánh Việt Nam', short: 'Quốc Khánh', mobileShort: '2/9', type: 'national', desc: 'Kỷ niệm ngày Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập.' },
    '20-10': { name: 'Ngày Phụ nữ Việt Nam', short: '20/10', mobileShort: '20/10', type: 'festival', desc: 'Ngày tôn vinh vẻ đẹp và đóng góp của phụ nữ Việt Nam.' },
    '20-11': { name: 'Ngày Nhà giáo Việt Nam', short: '20/11', mobileShort: '20/11', type: 'festival', desc: 'Ngày tri ân các thầy cô giáo.' },
    '24-12': { name: 'Đêm Giáng Sinh (Noel)', short: 'Đêm Noel', mobileShort: 'Noel', type: 'festival', desc: 'Đêm vọng Giáng Sinh an lành và ấm áp.' },
    '25-12': { name: 'Lễ Giáng Sinh (Noel)', short: 'Noel', mobileShort: 'Noel', type: 'festival', desc: 'Ngày lễ Giáng Sinh, đón niềm vui mùa đông an lành.' }
  };

  function getHolidaysForDate(dd, mm, yy, precomputedLunar = null) {
    const lunar = precomputedLunar || convertSolar2Lunar(dd, mm, yy);
    const list = [];

    // 1. Lunar holidays (strictly non-leap months)
    if (!lunar.leap) {
      const lKey = `${lunar.day}-${lunar.month}`;
      if (LUNAR_HOLIDAYS[lKey]) {
        list.push({ ...LUNAR_HOLIDAYS[lKey], calendar: 'lunar' });
      }
      // Exact Giao Thừa / Tất Niên check (whether month 12 has 29 or 30 days!)
      if (lunar.month === 12 && lunar.day >= 29) {
        const nextSolar = jdToDate(lunar.jd + 1);
        const nextLunar = convertSolar2Lunar(nextSolar.day, nextSolar.month, nextSolar.year);
        if (nextLunar.month === 1 && nextLunar.day === 1) {
          list.push({
            name: `Tất Niên • Giao Thừa (${lunar.day} Tết)`,
            short: 'Giao Thừa',
            mobileShort: `${lunar.day} Tết`,
            type: 'tet',
            calendar: 'lunar',
            desc: 'Đêm trừ tịch chuyển giao năm cũ sang năm mới — sum vầy bên gia đình.'
          });
        }
      }
    }

    // 2. Tết Thanh Minh (exact astronomical first day of Thanh Minh solar term, 15° longitude)
    const tkToday = getTietKhi(lunar.jd);
    const tkPrev = getTietKhi(lunar.jd - 1);
    if (tkToday === 'Thanh Minh' && tkPrev !== 'Thanh Minh') {
      list.push({
        name: 'Tết Thanh Minh',
        short: 'Thanh Minh',
        mobileShort: 'T.Minh',
        type: 'tet',
        calendar: 'solar',
        desc: 'Tiết Thanh Minh — dịp tảo mộ, tưởng nhớ và tri ân tổ tiên.'
      });
    }

    // 3. Solar holidays
    const sKey = `${dd}-${mm}`;
    if (SOLAR_HOLIDAYS[sKey]) {
      list.push({ ...SOLAR_HOLIDAYS[sKey], calendar: 'solar' });
    }

    return list;
  }

  function getUpcomingHolidays(fromDd, fromMm, fromYy, maxDays = 370) {
    const startJd = jdFromDate(fromDd, fromMm, fromYy);
    const items = [];
    for (let offset = 0; offset <= maxDays; offset++) {
      const jd = startJd + offset;
      const s = jdToDate(jd);
      const l = convertSolar2Lunar(s.day, s.month, s.year);
      const hols = getHolidaysForDate(s.day, s.month, s.year, l);
      for (const h of hols) {
        items.push({
          ...h,
          solar: s,
          lunar: l,
          daysLeft: offset,
          yearCanChi: getYearCanChi(l.year).name
        });
      }
    }
    return items;
  }

  // ==========================================================================
  // 3. TỬ VI VẬN HẠN 12 CON GIÁP (Cửu Diệu, Hạn Niên, Tam Tai, Kim Lâu, Hoang Ốc)
  // ==========================================================================
  const CUU_DIEU_INFO = {
    'Thái Dương': { nature: 'Đại Cát', score: 1.2, element: 'Hỏa', day: '27 Âm lịch', desc: 'Cát tinh rực rỡ, vượng công danh, tài lộc hanh thông, quý nhân phù trợ mạnh mẽ.' },
    'Thái Âm': { nature: 'Đại Cát', score: 1.1, element: 'Thủy', day: '26 Âm lịch', desc: 'Phúc tinh tài lộc, đặc biệt cát lợi về bất động sản, điền trạch và nhân duyên.' },
    'Mộc Đức': { nature: 'Đại Cát', score: 1.0, element: 'Mộc', day: '25 Âm lịch', desc: 'Hòa hợp an vui, công việc thăng tiến ổn định, gia đạo có tin vui hỷ sự.' },
    'Thủy Diệu': { nature: 'Cát Trung', score: 0.3, element: 'Thủy', day: '21 Âm lịch', desc: 'Có tài lộc bất ngờ, thuận lợi đi xa nhưng cần giữ lời ăn tiếng nói tháng 4, 8 Âm.' },
    'Thổ Tú': { nature: 'Trung Tính', score: -0.2, element: 'Thổ', day: '19 Âm lịch', desc: 'Bình ổn ở mức vừa phải, đề phòng tiểu nhân đố kỵ và giữ tâm thế kiên định.' },
    'Vân Hớn': { nature: 'Trung Tính', score: -0.3, element: 'Hỏa', day: '29 Âm lịch', desc: 'Công việc duy trì nhịp cũ, tránh nóng nảy tranh chấp giấy tờ và giữ hòa khí.' },
    'La Hầu': { nature: 'Hung Tinh', score: -0.8, element: 'Kim', day: '08 Âm lịch', desc: 'Dễ phát sinh thị phi, hao tài nhỏ hoặc áp lực tinh thần; nên hành thiện, tiết chế.' },
    'Kế Đô': { nature: 'Hung Tinh', score: -0.8, element: 'Thổ', day: '18 Âm lịch', desc: 'Dễ lo âu, chậm trễ kế hoạch đầu năm nhưng đi xa hoặc làm thiện sẽ chuyển hung hóa cát.' },
    'Thái Bạch': { nature: 'Hung Tinh', score: -0.9, element: 'Kim', day: '15 Âm lịch', desc: 'Chú ý quản trị tài chính chặt chẽ, tránh đầu tư rủi ro cao và giữ gìn sức khỏe.' }
  };

  // Index 1..9 (0 mapped to 9)
  const CUU_DIEU_MALE = ['', 'La Hầu', 'Thổ Tú', 'Thủy Diệu', 'Thái Bạch', 'Thái Dương', 'Vân Hớn', 'Kế Đô', 'Thái Âm', 'Mộc Đức'];
  const CUU_DIEU_FEMALE = ['', 'Kế Đô', 'Vân Hớn', 'Mộc Đức', 'Thái Âm', 'Thổ Tú', 'La Hầu', 'Thái Dương', 'Thái Bạch', 'Thủy Diệu'];

  function getCuuDieu(tuoiMu, gender) {
    const r = ((tuoiMu % 9) + 9) % 9 || 9;
    const starName = gender === 'female' ? CUU_DIEU_FEMALE[r] : CUU_DIEU_MALE[r];
    return { name: starName, ...CUU_DIEU_INFO[starName] };
  }

  // 8 Hạn Niên (Niên Hạn)
  const HAN_NIEN_MAP = {
    'Huỳnh Tuyền': { severity: 'Nặng', desc: 'Chú trọng sức khỏe, tránh làm việc quá sức và đi lại vùng sông nước.' },
    'Tam Kheo': { severity: 'Nhẹ', desc: 'Đề phòng đau nhức xương khớp, mắt mỏi và tránh nơi đông người xô bồ.' },
    'Ngũ Mộ': { severity: 'Trung bình', desc: 'Cẩn trọng chi tiêu, mua sắm có hóa đơn rõ ràng, tránh cho vay thiếu bảo đảm.' },
    'Thiên Tinh': { severity: 'Trung bình', desc: 'Chú ý an toàn thực phẩm, tiêu hóa và cẩn thận khi ký kết giấy tờ pháp lý.' },
    'Tán Tận': { severity: 'Nặng', desc: 'Tránh đầu tư mạo hiểm, giữ gìn tài sản và chú ý an toàn giao thông.' },
    'Thiên La': { severity: 'Trung bình', desc: 'Giữ tâm lý thư thái, ngủ đủ giấc, chia sẻ nhiều hơn với người thân.' },
    'Địa Võng': { severity: 'Trung bình', desc: 'Tránh tranh cãi lời qua tiếng lại, hạn chế đi xa lúc đêm khuya.' },
    'Diêm Vương': { severity: 'Đặc biệt', desc: 'Chú ý thăm khám sức khỏe định kỳ; riêng người kinh doanh lại dễ có lộc bất ngờ.' }
  };

  function getHanNien(tuoiMu, gender) {
    // Classical Vietnamese 8-cycle starting at age 10 (repeats every 8 years: 10..17, 18..25, etc., with decade jumps)
    const maleSeq = ['Huỳnh Tuyền', 'Tam Kheo', 'Ngũ Mộ', 'Thiên Tinh', 'Tán Tận', 'Thiên La', 'Địa Võng', 'Diêm Vương'];
    const femaleSeq = ['Tán Tận', 'Thiên Tinh', 'Ngũ Mộ', 'Tam Kheo', 'Huỳnh Tuyền', 'Diêm Vương', 'Địa Võng', 'Thiên La'];
    const age = Math.max(10, tuoiMu);
    const idx = (age - 10) % 8;
    const name = gender === 'female' ? femaleSeq[idx] : maleSeq[idx];
    return { name, ...HAN_NIEN_MAP[name] };
  }

  // Tam Tai
  function getTamTai(birthChi, viewChi) {
    const groups = [
      { members: [8, 0, 4], tai: [2, 3, 4] },     // Thân Tý Thìn -> Dần Mão Thìn
      { members: [2, 6, 10], tai: [8, 9, 10] },   // Dần Ngọ Tuất -> Thân Dậu Tuất
      { members: [5, 9, 1], tai: [11, 0, 1] },    // Tỵ Dậu Sửu -> Hợi Tý Sửu
      { members: [11, 3, 7], tai: [5, 6, 7] }     // Hợi Mão Mùi -> Tỵ Ngọ Mùi
    ];
    for (const g of groups) {
      if (g.members.includes(birthChi)) {
        const pos = g.tai.indexOf(viewChi);
        if (pos !== -1) {
          const labels = ['Năm đầu Tam Tai (Nhập hạn)', 'Năm giữa Tam Tai (Nặng nhất)', 'Năm cuối Tam Tai (Thoát hạn)'];
          return {
            hasLimit: true,
            yearIndex: pos + 1,
            label: labels[pos],
            short: `Phạm (Năm ${pos + 1}/3)`,
            advice: pos === 1
              ? 'Không nên khởi sự đầu tư lớn hay thay đổi đột ngột; ưu tiên củng cố nền tảng hiện có.'
              : 'Giữ nhịp độ ổn định, chuẩn bị kỹ phương án dự phòng trước các quyết định lớn.'
          };
        }
      }
    }
    return {
      hasLimit: false,
      yearIndex: 0,
      label: 'Không phạm Tam Tai',
      short: 'Không phạm',
      advice: 'Vận trình không bị cản trở bởi chu kỳ Tam Tai.'
    };
  }

  // Kim Lâu
  function getKimLau(tuoiMu) {
    const r = ((tuoiMu % 9) + 9) % 9;
    const map = {
      1: { type: 'Kim Lâu Thân', desc: 'Kỵ bản thân đứng tên xây dựng nhà cửa.' },
      3: { type: 'Kim Lâu Thê', desc: 'Dễ ảnh hưởng bất lợi đến người bạn đời khi làm đại sự.' },
      6: { type: 'Kim Lâu Tử', desc: 'Không thuận lợi cho con cái nếu đứng tuổi động thổ.' },
      8: { type: 'Kim Lâu Súc', desc: 'Ảnh hưởng vật nuôi, tài sản kinh tế khi khởi công.' }
    };
    if (map[r]) {
      return { hasLimit: true, short: `Phạm (${map[r].type})`, label: `Phạm ${map[r].type}`, advice: map[r].desc };
    }
    return { hasLimit: false, short: 'Không phạm', label: 'Không phạm Kim Lâu', advice: 'Thuận lợi về tuổi đứng tên cưới hỏi, làm nhà.' };
  }

  // Hoang Ốc
  function getHoangOc(tuoiMu) {
    const cung = [
      { name: 'Nhất Cát', good: true, desc: 'Làm nhà an cư lạc nghiệp, mọi việc hanh thông.' },
      { name: 'Nhì Nghi', good: true, desc: 'Xây dựng nhà cửa hưng vượng, giàu sang bền vững.' },
      { name: 'Tam Địa Sát', good: false, desc: 'Phạm Hoang Ốc xấu, dễ ảnh hưởng sức khỏe nếu tự động thổ.' },
      { name: 'Tứ Tấn Tài', good: true, desc: 'Phúc lộc dồi dào, tài vận tấn tới khi an cư.' },
      { name: 'Ngũ Thọ Tử', good: false, desc: 'Phạm Hoang Ốc kỵ, dễ chia rẽ hoặc suy giảm sinh khí.' },
      { name: 'Lục Hoang Ốc', good: false, desc: 'Phạm Hoang Ốc, khó thành đạt nếu không mượn tuổi hợp.' }
    ];
    const idx = tuoiMu < 10
      ? ((tuoiMu - 1) % 6 + 6) % 6
      : ((Math.floor(tuoiMu / 10) + (tuoiMu % 10) - 1) % 6 + 6) % 6;
    const item = cung[idx];
    return {
      hasLimit: !item.good,
      name: item.name,
      short: item.good ? `Tốt (${item.name})` : `Phạm (${item.name})`,
      label: item.good ? `Cung tốt: ${item.name}` : `Phạm ${item.name}`,
      advice: item.desc
    };
  }

  // Thái Tuế relation
  function getThaiTue(birthChi, viewChi) {
    if (birthChi === viewChi) return { status: 'Trực Thái Tuế', score: -0.7, note: 'Năm tuổi (Bản mệnh), nhiều biến chuyển lớn, nên điềm tĩnh và tránh nóng vội.' };
    if ((viewChi - birthChi + 12) % 12 === 6) return { status: 'Xung Thái Tuế', score: -1.0, note: 'Trực xung Thái Tuế, dễ có thay đổi môi trường làm việc, chỗ ở hoặc di chuyển nhiều.' };
    if (LUC_HOP[birthChi] === viewChi) return { status: 'Lục Hợp Thái Tuế', score: 0.85, note: 'Cục diện Lục Hợp rất đẹp, dễ gặp quý nhân nâng đỡ và cơ hội hợp tác giá trị.' };
    for (const grp of TAM_HOP_GROUPS) {
      if (grp.includes(birthChi) && grp.includes(viewChi)) {
        return { status: 'Tam Hợp Thái Tuế', score: 0.9, note: 'Cục diện Tam Hợp cát lợi, công việc thuận buồm xuôi gió, dễ mở rộng tầm ảnh hưởng.' };
      }
    }
    if (LUC_HAI[birthChi] === viewChi) return { status: 'Hại Thái Tuế', score: -0.45, note: 'Dễ gặp hiểu lầm nhỏ trong giao tiếp, cần rõ ràng trong hợp đồng và lời hứa.' };
    if (TUONG_PHA[birthChi] === viewChi) return { status: 'Phá Thái Tuế', score: -0.4, note: 'Đề phòng kế hoạch bị gián đoạn bất ngờ, nên chuẩn bị kỹ nguồn lực dự phòng.' };
    return { status: 'Bình Hòa', score: 0.15, note: 'Không xung phạm Thái Tuế, vận trình giữ thế cân bằng và chủ động.' };
  }

  // Đại Vận 10 năm
  function getDaiVan(tuoiMu, napAmElement) {
    // Khởi đại vận dựa theo hành cục bản mệnh (Mộc: 6, Hỏa: 3, Thổ: 5, Kim: 4, Thủy: 2)
    const startMap = { Thủy: 2, Hỏa: 3, Kim: 4, Thổ: 5, Mộc: 6 };
    const base = startMap[napAmElement] || 6;
    const clampedAge = Math.max(base, tuoiMu);
    const cycleIdx = Math.floor((clampedAge - base) / 10);
    const fromAge = base + cycleIdx * 10;
    const toAge = fromAge + 9;
    const yearInCycle = tuoiMu < base ? 1 : (tuoiMu - fromAge + 1);
    const phaseLabel = yearInCycle <= 3
      ? 'Giai đoạn khởi vận — đặt nền móng và định hình hướng đi mới'
      : yearInCycle <= 7
        ? 'Giai đoạn thịnh vận — tăng tốc phát triển và gặt hái thành quả'
        : 'Giai đoạn thu hoạch & chuyển giao — củng cố bền vững cho chu kỳ kế tiếp';
    return { fromAge, toAge, yearInCycle, phaseLabel };
  }

  // Core numeric score for a given birth profile & viewYear (used for both current year & previous year comparison)
  function computeYearScoreInternal(birthLunarYear, gender, viewYear) {
    const tuoiMu = viewYear - birthLunarYear + 1;
    const userCC = getYearCanChi(birthLunarYear);
    const viewCC = getYearCanChi(viewYear);

    const cuuDieu = getCuuDieu(tuoiMu, gender);
    const thaiTue = getThaiTue(userCC.chi, viewCC.chi);
    const elRel = compareElements(viewCC.napAm.element, userCC.napAm.element);
    const canRel = getCanRelation(viewCC.can, userCC.can);
    const tamTai = getTamTai(userCC.chi, viewCC.chi);
    const kimLau = getKimLau(tuoiMu);
    const hoangOc = getHoangOc(tuoiMu);

    let raw = 3.2; // Neutral baseline (out of 5)
    raw += cuuDieu.score * 0.75;
    raw += thaiTue.score * 0.85;
    raw += elRel.score * 0.35;
    raw += canRel.score * 0.35;
    if (tamTai.hasLimit) raw -= tamTai.yearIndex === 2 ? 0.6 : 0.35;
    if (kimLau.hasLimit) raw -= 0.18;
    if (hoangOc.hasLimit) raw -= 0.18;

    const score = Math.max(1.2, Math.min(5.0, Math.round(raw * 10) / 10));
    const stars = Math.max(1, Math.min(5, Math.round(score)));
    return { score, stars, tuoiMu, userCC, viewCC, cuuDieu, thaiTue, elRel, canRel, tamTai, kimLau, hoangOc };
  }

  function getHoroscope(birthLunarYear, gender, viewYear) {
    const curr = computeYearScoreInternal(birthLunarYear, gender, viewYear);
    const prev = computeYearScoreInternal(birthLunarYear, gender, viewYear - 1);
    const hanNien = getHanNien(curr.tuoiMu, gender);
    const daiVan = getDaiVan(curr.tuoiMu, curr.userCC.napAm.element);

    // Rating tier
    let ratingLabel, ratingTone;
    if (curr.score >= 4.2) {
      ratingLabel = 'RẤT THUẬN LỢI';
      ratingTone = 'great';
    } else if (curr.score >= 3.5) {
      ratingLabel = 'KHÁ THUẬN LỢI';
      ratingTone = 'good';
    } else if (curr.score >= 2.7) {
      ratingLabel = 'BÌNH HÒA';
      ratingTone = 'neutral';
    } else if (curr.score >= 2.0) {
      ratingLabel = 'KHÁ BẤT LỢI';
      ratingTone = 'caution';
    } else {
      ratingLabel = 'CẦN THẬN TRỌNG';
      ratingTone = 'warning';
    }

    // Year-over-year comparison badge
    const diff = Math.round((curr.score - prev.score) * 10) / 10;
    let compareLabel, compareTrend;
    if (diff >= 0.7) {
      compareLabel = `Khởi sắc rõ rệt hơn năm ${viewYear - 1}`;
      compareTrend = 'up';
    } else if (diff >= 0.2) {
      compareLabel = `Khởi sắc hơn năm ${viewYear - 1}`;
      compareTrend = 'up';
    } else if (diff > -0.2) {
      compareLabel = `Giữ nhịp ổn định so với năm ${viewYear - 1}`;
      compareTrend = 'flat';
    } else if (diff > -0.7) {
      compareLabel = `Kém hơn một chút so với năm ${viewYear - 1}`;
      compareTrend = 'down';
    } else {
      compareLabel = `Nhiều thử thách hơn năm ${viewYear - 1}`;
      compareTrend = 'down';
    }

    // Analyze all 12 Lunar Months of viewYear for this profile
    const monthScores = [];
    for (let m = 1; m <= 12; m++) {
      const mCC = getMonthCanChi(m, viewYear);
      const chiR = getChiRelation(mCC.chi, curr.userCC.chi);
      const canR = getCanRelation(mCC.can, curr.userCC.can);
      const elR = compareElements(mCC.napAm.element, curr.userCC.napAm.element);
      const total = chiR.score + canR.score + elR.score * 0.6;
      const tags = [];
      if (chiR.type !== 'Bình Hòa' && chiR.type !== 'Trực (Đồng Chi)') tags.push(chiR.type);
      if (canR.type !== 'Bình Hòa') tags.push(canR.type);
      if (elR.score > 0.5) tags.push('Ngũ hành tương sinh');
      if (elR.score < -0.5) tags.push('Ngũ hành tương khắc');
      monthScores.push({
        month: m,
        monthLabel: `Tháng ${m} Âm (${mCC.name})`,
        canChi: mCC.name,
        score: Math.round(total * 10) / 10,
        tags: tags.length ? tags.join(' • ') : 'Khí vận hài hòa'
      });
    }
    const sortedBest = [...monthScores].sort((a, b) => b.score - a.score);
    const goodMonths = sortedBest.slice(0, 3).map(m => ({
      ...m,
      advice: 'Vượng cát khí, rất thuận lợi để khai trương, ký kết, mở rộng hợp tác hoặc khởi sự kế hoạch quan trọng.'
    }));
    const cautionMonths = [...monthScores]
      .sort((a, b) => a.score - b.score)
      .slice(0, 3)
      .map(m => ({
        ...m,
        advice: 'Khí vận có phần xung động, nên chậm lại quan sát, hạn chế quyết định tài chính nóng vội và giữ sức khỏe.'
      }));

    // Personalized 3 highlights (Screen 1) & 4 detailed pillars (Screen 2)
    const loveGood = curr.thaiTue.score >= 0.5 || ['Thái Âm', 'Mộc Đức', 'Thái Dương'].includes(curr.cuuDieu.name);
    const workGood = curr.score >= 3.4;
    const propertyGood = !curr.kimLau.hasLimit && !curr.hoangOc.hasLimit && !curr.tamTai.hasLimit;

    const highlights = {
      love: loveGood
        ? `Gia đạo ấm êm, nhân duyên hài hòa nhờ cục diện ${curr.thaiTue.status.toLowerCase()} và cát khí sao ${curr.cuuDieu.name}; dễ đón tin vui gắn kết.`
        : `Cần dành thêm thời gian lắng nghe và chia sẻ để hóa giải áp lực ngoài xã hội, tránh tranh luận nhỏ làm rạn nứt hòa khí.`,
      work: workGood
        ? `Sự nghiệp có bước tiến đáng kể trong năm thứ ${daiVan.yearInCycle} đại vận ${daiVan.fromAge}–${daiVan.toAge} tuổi; quý nhân và cơ hội mở rộng xuất hiện rõ nét.`
        : `Công việc đòi hỏi sự bền bỉ và chiến lược phòng thủ chắc chắn; tập trung tối ưu chuyên môn hiện tại thay vì dàn trải rủi ro.`,
      property: propertyGood
        ? `Tuổi ${curr.tuoiMu} không phạm Tam Tai, Kim Lâu lẫn Hoang Ốc — thời điểm vàng rất cát lợi để mua bán nhà đất, cải tạo hoặc đầu tư tích sản.`
        : `Có yếu tố hạn tuổi (${[curr.tamTai.hasLimit && 'Tam Tai', curr.kimLau.hasLimit && 'Kim Lâu', curr.hoangOc.hasLimit && 'Hoang Ốc'].filter(Boolean).join(', ')}) nên nếu mua nhà hay động thổ hãy cân nhắc mượn tuổi hợp hoặc ưu tiên tích lũy tài sản an toàn.`
    };

    const overviewAdvice = curr.score >= 4.0
      ? `Năm ${viewYear} (${curr.viewCC.name}) là một năm vượng khí đối với tuổi ${curr.userCC.name}. Với sao ${curr.cuuDieu.name} chiếu mệnh cùng thế ${curr.thaiTue.status}, bạn nên mạnh dạn hiện thực hóa các mục tiêu trung – dài hạn đã ấp ủ, đặc biệt trong các tháng vượng cát.`
      : curr.score >= 3.2
        ? `Năm ${viewYear} (${curr.viewCC.name}) mang tới nhiều cơ hội xen lẫn thử thách nhẹ cho tuổi ${curr.userCC.name}. Nhờ bản chất ${ZODIAC_TRAITS[curr.userCC.chi].toLowerCase()}, chỉ cần biết chọn đúng thời điểm và quản trị tài chính kỷ luật, bạn sẽ thu về kết quả rất tích cực.`
        : `Năm ${viewYear} (${curr.viewCC.name}) nhắc nhở tuổi ${curr.userCC.name} đề cao phương châm "lấy tĩnh chế động". Dưới ảnh hưởng của sao ${curr.cuuDieu.name} và ${curr.thaiTue.status}, ưu tiên hàng đầu là giữ vững nền tảng sức khỏe, tích lũy nội lực và tránh đầu tư mạo hiểm.`;

    const details = {
      career: `${workGood ? 'Đà phát triển tích cực' : 'Nhịp độ chậm mà chắc'}. Năm ${curr.viewCC.name} (hành ${curr.viewCC.napAm.element}) đối với bản mệnh ${curr.userCC.napAm.name} (${curr.userCC.napAm.element}) thuộc thế ${curr.elRel.relation}. ${curr.cuuDieu.desc} ${propertyGood ? 'Tài lộc có cơ hội tăng trưởng từ cả nguồn thu chính lẫn đầu tư tài sản.' : 'Nên duy trì quỹ dự phòng thanh khoản và tránh đứng tên bảo lãnh tài chính.'}`,
      health: `Chịu ảnh hưởng của niên hạn ${hanNien.name} (${hanNien.severity}): ${hanNien.desc} Nên duy trì lịch sinh hoạt điều độ, cân bằng công việc và nghỉ ngơi, đặc biệt trong ${cautionMonths[0].monthLabel}.`,
      love: `${loveGood ? 'Tình cảm và các mối quan hệ xã giao đều cởi mở, thuận hòa.' : 'Đời sống tình cảm cần sự kiên nhẫn và tinh tế hơn trong cách bày tỏ.'} Người tuổi ${curr.userCC.name} vốn ${ZODIAC_TRAITS[curr.userCC.chi].toLowerCase()}; năm nay nên trân trọng sự đồng hành của gia đình làm điểm tựa tinh thần.`,
      travel: `${curr.thaiTue.status.includes('Xung') || curr.cuuDieu.name === 'Thủy Diệu' ? 'Có nhiều dịp di chuyển, công tác xa hoặc thay đổi môi trường. Khi xuất hành nên chọn ngày Hoàng Đạo và tránh đi đêm.' : 'Việc đi lại, giao dịch công tác tương đối êm xuôi. Xuất hành về hướng tốt theo cung Phi Bát Trạch sẽ giúp tăng thêm may mắn.'}`
    };

    return {
      ...curr,
      prevScore: prev.score,
      viewYear,
      gender,
      hanNien,
      daiVan,
      ratingLabel,
      ratingTone,
      compareLabel,
      compareTrend,
      highlights,
      overviewAdvice,
      details,
      goodMonths,
      cautionMonths,
      zodiacTrait: ZODIAC_TRAITS[curr.userCC.chi]
    };
  }

  // ==========================================================================
  // 4. PHONG THỦY BÁT TRẠCH & LA BÀN XÂY DỰNG (Cung Phi & 8 Du Niên)
  // ==========================================================================
  const QUAI_INFO = {
    1: { id: 1, name: 'Khảm', symbol: '☵', element: 'Thủy', group: 'Đông Tứ Mệnh', colors: ['Xanh dương', 'Đen', 'Trắng ánh kim'], luckyNums: [1, 6, 7] },
    2: { id: 2, name: 'Khôn', symbol: '☷', element: 'Thổ', group: 'Tây Tứ Mệnh', colors: ['Vàng đất', 'Nâu ấm', 'Đỏ đô', 'Hồng phấn'], luckyNums: [2, 5, 8, 9] },
    3: { id: 3, name: 'Chấn', symbol: '☳', element: 'Mộc', group: 'Đông Tứ Mệnh', colors: ['Xanh lục', 'Xanh ngọc', 'Xanh biển'], luckyNums: [1, 3, 4] },
    4: { id: 4, name: 'Tốn', symbol: '☴', element: 'Mộc', group: 'Đông Tứ Mệnh', colors: ['Xanh lá', 'Xanh ngọc bích', 'Đen'], luckyNums: [1, 3, 4] },
    6: { id: 6, name: 'Càn', symbol: '☰', element: 'Kim', group: 'Tây Tứ Mệnh', colors: ['Trắng ngà', 'Ghi bạc', 'Vàng ánh kim'], luckyNums: [6, 7, 8] },
    7: { id: 7, name: 'Đoài', symbol: '☱', element: 'Kim', group: 'Tây Tứ Mệnh', colors: ['Trắng kem', 'Ánh kim', 'Vàng nhạt'], luckyNums: [6, 7, 8] },
    8: { id: 8, name: 'Cấn', symbol: '☶', element: 'Thổ', group: 'Tây Tứ Mệnh', colors: ['Vàng kem', 'Nâu gỗ', 'Cam đất'], luckyNums: [2, 5, 8, 9] },
    9: { id: 9, name: 'Ly', symbol: '☲', element: 'Hỏa', group: 'Đông Tứ Mệnh', colors: ['Đỏ san hô', 'Cam hổ phách', 'Xanh lá'], luckyNums: [3, 4, 9] }
  };

  // 8 Directions clockwise starting from North (0°)
  const DIRECTIONS_8 = [
    { key: 'N', name: 'Bắc', angle: 0, trigram: 'Khảm', symbol: '☵', element: 'Thủy', sonHuong: ['Nhâm', 'Tý', 'Quý'] },
    { key: 'NE', name: 'Đông Bắc', angle: 45, trigram: 'Cấn', symbol: '☶', element: 'Thổ', sonHuong: ['Sửu', 'Cấn', 'Dần'] },
    { key: 'E', name: 'Đông', angle: 90, trigram: 'Chấn', symbol: '☳', element: 'Mộc', sonHuong: ['Giáp', 'Mão', 'Ất'] },
    { key: 'SE', name: 'Đông Nam', angle: 135, trigram: 'Tốn', symbol: '☴', element: 'Mộc', sonHuong: ['Thìn', 'Tốn', 'Tỵ'] },
    { key: 'S', name: 'Nam', angle: 180, trigram: 'Ly', symbol: '☲', element: 'Hỏa', sonHuong: ['Bính', 'Ngọ', 'Đinh'] },
    { key: 'SW', name: 'Tây Nam', angle: 225, trigram: 'Khôn', symbol: '☷', element: 'Thổ', sonHuong: ['Mùi', 'Khôn', 'Thân'] },
    { key: 'W', name: 'Tây', angle: 270, trigram: 'Đoài', symbol: '☱', element: 'Kim', sonHuong: ['Canh', 'Dậu', 'Tân'] },
    { key: 'NW', name: 'Tây Bắc', angle: 315, trigram: 'Càn', symbol: '☰', element: 'Kim', sonHuong: ['Tuất', 'Càn', 'Hợi'] }
  ];

  // Exact 8x8 Bát Trạch Du Niên matrix (ordered N, NE, E, SE, S, SW, W, NW)
  const DU_NIEN_TABLE = {
    1: ['Phục Vị', 'Ngũ Quỷ', 'Thiên Y', 'Sinh Khí', 'Diên Niên', 'Tuyệt Mệnh', 'Họa Hại', 'Lục Sát'], // Khảm
    2: ['Tuyệt Mệnh', 'Sinh Khí', 'Họa Hại', 'Ngũ Quỷ', 'Lục Sát', 'Phục Vị', 'Thiên Y', 'Diên Niên'], // Khôn
    3: ['Thiên Y', 'Lục Sát', 'Phục Vị', 'Diên Niên', 'Sinh Khí', 'Họa Hại', 'Tuyệt Mệnh', 'Ngũ Quỷ'], // Chấn
    4: ['Sinh Khí', 'Tuyệt Mệnh', 'Diên Niên', 'Phục Vị', 'Thiên Y', 'Ngũ Quỷ', 'Lục Sát', 'Họa Hại'], // Tốn
    6: ['Lục Sát', 'Thiên Y', 'Ngũ Quỷ', 'Họa Hại', 'Tuyệt Mệnh', 'Diên Niên', 'Sinh Khí', 'Phục Vị'], // Càn
    7: ['Họa Hại', 'Diên Niên', 'Tuyệt Mệnh', 'Lục Sát', 'Ngũ Quỷ', 'Thiên Y', 'Phục Vị', 'Sinh Khí'], // Đoài
    8: ['Ngũ Quỷ', 'Phục Vị', 'Lục Sát', 'Tuyệt Mệnh', 'Họa Hại', 'Sinh Khí', 'Diên Niên', 'Thiên Y'], // Cấn
    9: ['Diên Niên', 'Họa Hại', 'Sinh Khí', 'Thiên Y', 'Phục Vị', 'Lục Sát', 'Ngũ Quỷ', 'Tuyệt Mệnh']  // Ly
  };

  const DU_NIEN_META = {
    'Sinh Khí': { good: true, rank: 1, star: 'Tham Lang', meaning: 'Vượng tài lộc, thăng tiến danh vọng, thu hút sinh khí mạnh mẽ nhất.' },
    'Thiên Y': { good: true, rank: 2, star: 'Cự Môn', meaning: 'Gặp thiên thời che chở, vượng sức khỏe, trường thọ và quý nhân.' },
    'Diên Niên': { good: true, rank: 3, star: 'Vũ Khúc', meaning: 'Gia đạo hòa thuận, tình duyên bền chặt, quan hệ đối tác vững vàng.' },
    'Phục Vị': { good: true, rank: 4, star: 'Tả Phù', meaning: 'Củng cố sức mạnh tinh thần, bình an, thuận lợi học hành và thi cử.' },
    'Họa Hại': { good: false, rank: 5, star: 'Lộc Tồn', meaning: 'Dễ gặp thị phi vặt, trở ngại nhỏ và kém may mắn trong giao tiếp.' },
    'Lục Sát': { good: false, rank: 6, star: 'Văn Khúc', meaning: 'Xáo trộn quan hệ tình cảm, dễ nảy sinh tranh chấp hoặc bất an.' },
    'Ngũ Quỷ': { good: false, rank: 7, star: 'Liêm Trinh', meaning: 'Dễ hao tài, mất nguồn thu hoặc gặp mâu thuẫn trong công việc.' },
    'Tuyệt Mệnh': { good: false, rank: 8, star: 'Phá Quân', meaning: 'Hung tinh nặng nhất, dễ ảnh hưởng sức khỏe và tài vận nếu mở cửa chính.' }
  };

  function getCungPhi(birthLunarYear, gender) {
    const r = (((birthLunarYear - 1) % 9) + 9) % 9 + 1; // 1..9 continuous across centuries
    let kua;
    if (gender === 'male') {
      kua = ((11 - r - 1) % 9 + 9) % 9 + 1;
      if (kua === 5) kua = 2; // Nam 5 quy Khôn
    } else {
      kua = ((r + 4 - 1) % 9 + 9) % 9 + 1;
      if (kua === 5) kua = 8; // Nữ 5 quy Cấn
    }
    const quai = QUAI_INFO[kua];
    const userCC = getYearCanChi(birthLunarYear);

    const directions = DIRECTIONS_8.map((d, idx) => {
      const duNien = DU_NIEN_TABLE[kua][idx];
      const meta = DU_NIEN_META[duNien];
      return { ...d, duNien, ...meta };
    });

    const goodDirections = directions.filter(d => d.good).sort((a, b) => a.rank - b.rank);
    const badDirections = directions.filter(d => !d.good).sort((a, b) => b.rank - a.rank);

    return {
      kua,
      quai,
      napAm: userCC.napAm,
      canChi: userCC.name,
      directions,
      goodDirections,
      badDirections
    };
  }

  function getDirectionFromDegree(deg) {
    const norm = ((deg % 360) + 360) % 360;
    const idx = Math.floor(((norm + 22.5) % 360) / 45);
    const dir = DIRECTIONS_8[idx];
    // 24 Sơn Hướng (each 15° centered at 0°, 15°, 30°...)
    const son24 = [
      'Tý', 'Quý', 'Sửu', 'Cấn', 'Dần', 'Giáp', 'Mão', 'Ất',
      'Thìn', 'Tốn', 'Tỵ', 'Bính', 'Ngọ', 'Đinh', 'Mùi', 'Khôn',
      'Thân', 'Canh', 'Dậu', 'Tân', 'Tuất', 'Càn', 'Hợi', 'Nhâm'
    ];
    const sonIdx = Math.floor(((norm + 7.5) % 360) / 15);
    return { index: idx, degree: Math.round(norm), ...dir, son: son24[sonIdx] };
  }

  function getArchitecturalAdvice(cungPhi, houseDegree) {
    const dirInfo = getDirectionFromDegree(houseDegree);
    const selected = cungPhi.directions[dirInfo.index];
    const toaIdx = (dirInfo.index + 4) % 8;
    const toaDir = cungPhi.directions[toaIdx];

    const sinhKhi = cungPhi.goodDirections.find(d => d.duNien === 'Sinh Khí');
    const thienY = cungPhi.goodDirections.find(d => d.duNien === 'Thiên Y');
    const dienNien = cungPhi.goodDirections.find(d => d.duNien === 'Diên Niên');
    const phucVi = cungPhi.goodDirections.find(d => d.duNien === 'Phục Vị');

    const tuyetMenh = cungPhi.badDirections.find(d => d.duNien === 'Tuyệt Mệnh');
    const nguQuy = cungPhi.badDirections.find(d => d.duNien === 'Ngũ Quỷ');
    const lucSat = cungPhi.badDirections.find(d => d.duNien === 'Lục Sát');
    const hoaHai = cungPhi.badDirections.find(d => d.duNien === 'Họa Hại');

    // Element bridge remedy when house faces a Hung direction
    const remedyColorMap = {
      'Thủy': 'Xanh dương đậm, đen hoặc vật liệu kính/thủy tinh (hành Thủy tiết khí)',
      'Mộc': 'Xanh lá cây, nội thất gỗ tự nhiên và cây xanh phong thủy (hành Mộc thông quan)',
      'Hỏa': 'Đèn ánh sáng ấm, màu đỏ đô/cam đất hoặc thảm sắc ấm (hành Hỏa hóa sát)',
      'Thổ': 'Gạch gốm, đá tự nhiên tông vàng kem/nâu đất (hành Thổ ổn định)',
      'Kim': 'Khung kim loại đồng/trắng bạc, chuông gió kim loại (hành Kim chế sát)'
    };

    const isGoodHouse = selected.good;
    const verdictTitle = isGoodHouse
      ? `Hướng ${selected.name} (${dirInfo.degree}° • Sơn ${dirInfo.son}) — Đạt cung ${selected.duNien} (Rất hợp ${cungPhi.quai.group})`
      : `Hướng ${selected.name} (${dirInfo.degree}° • Sơn ${dirInfo.son}) — Phạm cung ${selected.duNien} (Cần hóa giải Bát Trạch)`;

    return {
      dirInfo,
      selected,
      toaDir,
      isGoodHouse,
      verdictTitle,
      verdictSummary: isGoodHouse
        ? `Ngôi nhà tọa ${toaDir.name} hướng ${selected.name} đón trực tiếp cát khí ${selected.duNien} (${selected.star}): ${selected.meaning}`
        : `Ngôi nhà tọa ${toaDir.name} hướng ${selected.name} thuộc cung xấu ${selected.duNien} đối với gia chủ mệnh ${cungPhi.quai.name} (${cungPhi.quai.group}). Có thể hóa giải hiệu quả bằng nguyên lý "Đa cát thắng tiểu hung" qua bố trí cửa phụ, bếp nấu và màu sắc Ngũ hành.`,
      spaces: [
        {
          id: 'door',
          title: 'Cửa Chính (Đại Môn)',
          rule: isGoodHouse ? 'Đón vượng khí trực tiếp' : 'Hóa giải hướng bất lợi',
          recommendation: isGoodHouse
            ? `Giữ trục cửa chính quay về hướng ${selected.name} (${selected.duNien}). Thiết kế sảnh đón sáng thoáng, bậc tam cấp cân đối và dùng thảm cửa sắc ${cungPhi.quai.colors[0].toLowerCase()}.`
            : `Nên mở thêm cửa phụ hoặc xoay nhẹ trục đón khí về hướng ${sinhKhi.name} (${sinhKhi.duNien}) hoặc ${dienNien.name} (${dienNien.duNien}). Đặt thảm chùi chân tông ${cungPhi.quai.colors[0].toLowerCase()} / ${cungPhi.quai.colors[1].toLowerCase()} ngay ngưỡng cửa để chuyển hóa nạp khí.`
        },
        {
          id: 'kitchen',
          title: 'Bếp Nấu (Táo Vị)',
          rule: 'Tọa Hung Hướng Cát',
          recommendation: `Đặt vị trí bếp tại cung xấu ${nguQuy.name} (${nguQuy.duNien}) hoặc ${hoaHai.name} (${hoaHai.duNien}) để lửa bếp đốt cháy hung khí; lưng người đứng nấu quay về hướng xấu, mặt bếp nhìn về hướng tốt ${sinhKhi.name} (Sinh Khí) hoặc ${thienY.name} (Thiên Y).`
        },
        {
          id: 'altar',
          title: 'Bàn Thờ Gia Tiên',
          rule: 'Tọa Cát Hướng Cát',
          recommendation: `An vị tại cung ${phucVi.name} (Phục Vị) hoặc ${sinhKhi.name} (Sinh Khí) ở không gian trang nghiêm, tĩnh tại; mặt bàn thờ hướng về ${dienNien.name} (Diên Niên) hoặc ${thienY.name} (Thiên Y). Tránh tựa lưng vào tường nhà vệ sinh.`
        },
        {
          id: 'bedroom',
          title: 'Phòng Ngủ Chính & Đầu Giường',
          rule: 'An dưỡng Thiên Y / Diên Niên',
          recommendation: `Bố trí phòng ngủ master tại cung ${thienY.name} (Thiên Y — dưỡng sức khỏe) hoặc ${dienNien.name} (Diên Niên — bền chặt gia đạo). Kê đầu giường tựa vững chắc quay về hướng ${thienY.name} hoặc ${phucVi.name}.`
        },
        {
          id: 'bathroom',
          title: 'Khu Vệ Sinh & Bể Phốt',
          rule: 'Tọa Hung Đè Hung',
          recommendation: `Đặt tại góc cung xấu ${tuyetMenh.name} (${tuyetMenh.duNien}) hoặc ${lucSat.name} (${lucSat.duNien}) nhằm "lấy hung chế hung". Tuyệt đối không đặt tại trung cung (giữa nhà) hay đè lên cung ${sinhKhi.name} (Sinh Khí).`
        }
      ],
      remedy: isGoodHouse
        ? `Hướng nhà đã hợp cung ${selected.duNien}. Để kích hoạt thêm vượng khí cho cung ${cungPhi.quai.name} (${cungPhi.quai.element}), hãy ưu tiên bảng màu ${cungPhi.quai.colors.join(', ')} ở phòng khách và giữ lối vào thông thoáng, nhiều ánh sáng tự nhiên.`
        : `Giải pháp hóa giải ${selected.duNien}: (1) Áp dụng triệt để "Tọa hung hướng cát" cho Bếp nấu quay về ${sinhKhi.name}/${thienY.name} để lấy cát thắng hung; (2) Dùng Ngũ hành thông quan tại tiền sảnh bằng ${remedyColorMap[cungPhi.quai.element]}; (3) Treo gương Bát Quái lồi hoặc đặt bình phong/cây xanh lá tròn tạo khoảng đệm giảm trực xung.`
    };
  }

  // ==========================================================================
  // DAILY PERSONALIZED FENG SHUI INSIGHTS (CHỈ SỐ NGÀY, HỢP TUỔI, GIỜ TỐT, VIỆC)
  // ==========================================================================
  const HY_THAN_BY_CAN = [
    { short: 'Đông Bắc', hyThan: 'Đông Bắc', taiThan: 'Đông Nam' }, // Giáp
    { short: 'Tây Bắc', hyThan: 'Tây Bắc', taiThan: 'Đông Nam' },   // Ất
    { short: 'Tây Nam', hyThan: 'Tây Nam', taiThan: 'Chính Đông' }, // Bính
    { short: 'Nam', hyThan: 'Chính Nam', taiThan: 'Chính Đông' },   // Đinh
    { short: 'Đông Nam', hyThan: 'Đông Nam', taiThan: 'Chính Bắc' },// Mậu
    { short: 'Đông Bắc', hyThan: 'Đông Bắc', taiThan: 'Chính Nam' },// Kỷ
    { short: 'Tây Bắc', hyThan: 'Tây Bắc', taiThan: 'Tây Nam' },    // Canh
    { short: 'Tây Nam', hyThan: 'Tây Nam', taiThan: 'Tây Nam' },    // Tân
    { short: 'Nam', hyThan: 'Chính Nam', taiThan: 'Chính Tây' },    // Nhâm
    { short: 'Đông Nam', hyThan: 'Đông Nam', taiThan: 'Tây Bắc' }   // Quý
  ];

  const ELEMENT_COLORS = {
    Kim: [
      { name: 'Trắng ánh kim', hex: '#d8dee9', hex2: '#9aa8bc' },
      { name: 'Vàng champagne', hex: '#e5b84b', hex2: '#c58e20' }
    ],
    Mộc: [
      { name: 'Xanh ngọc lục', hex: '#149e76', hex2: '#0d7355' },
      { name: 'Xanh lam ngọc', hex: '#2886a8', hex2: '#1b607a' }
    ],
    Thủy: [
      { name: 'Xanh thiên thanh', hex: '#3b82c4', hex2: '#235a91' },
      { name: 'Xanh mực đậm', hex: '#334e6f', hex2: '#1c2f47' }
    ],
    Hỏa: [
      { name: 'Đỏ san hô', hex: '#f05252', hex2: '#c42b2b' },
      { name: 'Cam hổ phách', hex: '#eb7a34', hex2: '#c05618' }
    ],
    Thổ: [
      { name: 'Vàng hổ phách', hex: '#dfa02c', hex2: '#b07512' },
      { name: 'Đỏ đất ấm', hex: '#cc5b47', hex2: '#9e3b2a' }
    ]
  };

  const ELEMENT_GEMS = {
    Kim: { name: 'Thạch anh trắng', c1: '#ffffff', c2: '#dce4ef', c3: '#95a5bd' },
    Mộc: { name: 'Ngọc phỉ thúy', c1: '#7ce5be', c2: '#19a377', c3: '#0d694b' },
    Thủy: { name: 'Đá Aquamarine', c1: '#9ad8ff', c2: '#2f82c4', c3: '#184e7d' },
    Hỏa: { name: 'Mã não đỏ', c1: '#ff9c8f', c2: '#e24646', c3: '#9b1c1c' },
    Thổ: { name: 'Thạch anh vàng', c1: '#ffe68c', c2: '#e8a422', c3: '#9f6408' }
  };

  const TRUC_ACTIVITIES = {
    Kiến: {
      good: [
        { id: 'travel', label: 'Xuất hành', desc: 'Mở đường thuận lợi' },
        { id: 'shop', label: 'Mua sắm', desc: 'Sắm sửa vật dụng mới' },
        { id: 'meeting', label: 'Gặp gỡ đối tác', desc: 'Kết nối nhân duyên' },
        { id: 'pray', label: 'Cầu phúc', desc: 'Tĩnh tâm cầu an' }
      ],
      avoid: ['Đào móng động thổ', 'Mở kho xuất tiền lớn']
    },
    Trừ: {
      good: [
        { id: 'clean', label: 'Dọn dẹp nhà cửa', desc: 'Thanh tẩy không gian' },
        { id: 'health', label: 'Chăm sóc sức khỏe', desc: 'Khám bệnh, dưỡng sinh' },
        { id: 'shop', label: 'Mua sắm', desc: 'Thuận lợi chi tiêu thiết yếu' },
        { id: 'pray', label: 'Giải hạn cầu an', desc: 'Hóa giải điều bất lợi' }
      ],
      avoid: ['Ký kết mạo hiểm', 'Cưới hỏi đại sự']
    },
    Mãn: {
      good: [
        { id: 'open', label: 'Khai trương', desc: 'Tài lộc viên mãn' },
        { id: 'sign', label: 'Ký kết hợp đồng', desc: 'Dễ đạt thỏa thuận' },
        { id: 'shop', label: 'Mua sắm tài sản', desc: 'Tích lũy hanh thông' },
        { id: 'meeting', label: 'Gặp gỡ khách quý', desc: 'Hòa khí vượng' }
      ],
      avoid: ['Kiện tụng tranh chấp', 'Đào giếng phá dỡ']
    },
    Bình: {
      good: [
        { id: 'home', label: 'Sửa sang nhà cửa', desc: 'Chỉnh trang không gian' },
        { id: 'shop', label: 'Mua sắm', desc: 'Bình ổn, ít sai sót' },
        { id: 'meeting', label: 'Hội họp gia đình', desc: 'Êm ấm thuận hòa' },
        { id: 'study', label: 'Học tập, lập kế hoạch', desc: 'Tư duy sáng suốt' }
      ],
      avoid: ['Đầu tư rủi ro cao', 'Xuất hành đường xa gấp']
    },
    Định: {
      good: [
        { id: 'sign', label: 'Ký kết, giao dịch', desc: 'Bền vững lâu dài' },
        { id: 'meeting', label: 'Bàn bạc đại sự', desc: 'Đồng thuận cao' },
        { id: 'home', label: 'Nhập trạch, an vị', desc: 'Vững chắc gia đạo' },
        { id: 'shop', label: 'Mua sắm giá trị', desc: 'Chọn được đồ bền đẹp' }
      ],
      avoid: ['Tranh cãi pháp lý', 'Thay đổi công việc đột ngột']
    },
    Chấp: {
      good: [
        { id: 'home', label: 'Khởi công, xây dựng', desc: 'Nền móng kiên cố' },
        { id: 'sign', label: 'Thu hồi công nợ', desc: 'Giữ chặt tài khí' },
        { id: 'study', label: 'Nghiên cứu, ký nháy', desc: 'Tập trung cao độ' },
        { id: 'pray', label: 'Cúng tế, cầu phúc', desc: 'Trang nghiêm thành tâm' }
      ],
      avoid: ['Chuyển nhà gấp', 'Chi tiêu phóng tay']
    },
    Phá: {
      good: [
        { id: 'clean', label: 'Phá dỡ, dọn đồ cũ', desc: 'Loại bỏ cái cũ kỹ' },
        { id: 'health', label: 'Thăm khám sức khỏe', desc: 'Chủ động phòng ngừa' },
        { id: 'study', label: 'Ôn tập, rà soát', desc: 'Kiểm tra lại kế hoạch' }
      ],
      avoid: ['Khai trương mở hàng', 'Ký hợp đồng lớn', 'Cưới hỏi, động thổ']
    },
    Nguy: {
      good: [
        { id: 'pray', label: 'Cầu an, tĩnh tâm', desc: 'Giữ tâm bình an' },
        { id: 'clean', label: 'Sắp xếp hồ sơ', desc: 'Rà soát việc tồn đọng' },
        { id: 'study', label: 'Học hỏi, trau dồi', desc: 'Tích lũy nội lực' }
      ],
      avoid: ['Đi xa đường thủy/đèo', 'Đầu tư mạo hiểm', 'Động thổ xây lớn']
    },
    Thành: {
      good: [
        { id: 'open', label: 'Khai trương, khởi sự', desc: 'Đại cát dễ thành công' },
        { id: 'sign', label: 'Ký kết hợp đồng', desc: 'Đắc tài đắc lộc' },
        { id: 'home', label: 'Động thổ, nhập trạch', desc: 'Vượng trạch an cư' },
        { id: 'shop', label: 'Mua sắm, đầu tư', desc: 'Cát lợi trọn vẹn' }
      ],
      avoid: ['Kiện cáo tranh chấp', 'Nóng vội mất hòa khí']
    },
    Thu: {
      good: [
        { id: 'shop', label: 'Mua sắm, tích lũy', desc: 'Thu nạp tài sản' },
        { id: 'sign', label: 'Chốt giao dịch', desc: 'Thu hoạch thành quả' },
        { id: 'meeting', label: 'Gặp gỡ khách hàng', desc: 'Hợp tác ăn ý' },
        { id: 'pray', label: 'Cầu tài, lễ tạ', desc: 'Hưởng lộc bình an' }
      ],
      avoid: ['Động thổ lớn', 'Cho vay mượn thiếu ràng buộc']
    },
    Khai: {
      good: [
        { id: 'open', label: 'Khai trương, mở bán', desc: 'Khai thông vận khí' },
        { id: 'travel', label: 'Xuất hành, du lịch', desc: 'Thuận buồm xuôi gió' },
        { id: 'sign', label: 'Ký kết, tuyển dụng', desc: 'Mở ra cơ hội mới' },
        { id: 'home', label: 'Sửa nhà, nhập trạch', desc: 'Đón sinh khí mới' }
      ],
      avoid: ['Tranh chấp kiện tụng', 'Phá dỡ công trình đang dùng']
    },
    Bế: {
      good: [
        { id: 'clean', label: 'Thu dọn, cất giữ', desc: 'Bảo toàn thành quả' },
        { id: 'home', label: 'Tu bổ kín đáo', desc: 'Gia cố tường rào, cửa' },
        { id: 'study', label: 'Nghỉ ngơi, lên kế hoạch', desc: 'Dưỡng sức cho ngày mới' }
      ],
      avoid: ['Khai trương mở cửa hàng', 'Xuất hành khởi sự lớn']
    }
  };

  function getDailyPersonalInsights(dd, mm, yy, profileBirthLunarYear, gender, nowDate) {
    const info = evaluateDayForProfile(dd, mm, yy, profileBirthLunarYear);
    const userCC = getYearCanChi(profileBirthLunarYear);
    const cungPhi = getCungPhi(profileBirthLunarYear, gender);
    const dayCC = info.dayCC;

    // 1. Calibrated Day Good Score % (15% - 96%)
    let pct = Math.round(54 + info.score * 7.8);
    if (info.chiRel.type === 'Lục Xung') pct = Math.min(pct, 38);
    pct = Math.max(15, Math.min(96, pct));

    // 2. Real-time Can-Chi Hour (Ngũ Thử Độn)
    const now = nowDate instanceof Date ? nowDate : new Date();
    const hr = now.getHours();
    const mn = now.getMinutes();
    const curChi = Math.floor(((hr + 1) % 24) / 2);
    const canHour0 = (dayCC.can * 2) % 10;
    const curCan = (canHour0 + curChi) % 10;
    const currentHourCC = {
      chi: curChi,
      can: curCan,
      name: `${CAN[curCan]} ${CHI[curChi]}`,
      range: HOUR_RANGES[curChi],
      timeStr: `${String(hr).padStart(2, '0')}:${String(mn).padStart(2, '0')}`
    };

    // 3. Moon Phase from Lunar Day (1..30)
    const ld = info.lunar.day;
    let moonLabel = 'Trăng khuyết';
    if (ld === 1 || ld === 30) moonLabel = 'Trăng non (Sóc)';
    else if (ld >= 2 && ld <= 6) moonLabel = 'Trăng lưỡi liềm đầu tháng';
    else if (ld >= 7 && ld <= 9) moonLabel = 'Trăng thượng huyền';
    else if (ld >= 10 && ld <= 13) moonLabel = 'Trăng khuyết đầu tháng';
    else if (ld >= 14 && ld <= 16) moonLabel = 'Trăng tròn (Vọng)';
    else if (ld >= 17 && ld <= 20) moonLabel = 'Trăng khuyết cuối tháng';
    else if (ld >= 21 && ld <= 23) moonLabel = 'Trăng hạ huyền';
    else moonLabel = 'Trăng tàn cuối tháng';

    // 4. Lucky Color & Gemstone (Ngũ Hành tương sinh/hòa hợp với bản mệnh & ngày)
    const userEl = userCC.napAm.element;
    const dayEl = dayCC.napAm.element;
    // Find element that generates userEl (mẹ sinh con)
    const parentEl = Object.keys(NGU_HANH_SINH).find(k => NGU_HANH_SINH[k] === userEl) || userEl;
    // If day clashes user, use mediating element (thông quan = NGU_HANH_SINH[dayEl]) or parentEl
    const luckyColorEl = (NGU_HANH_KHAC[dayEl] === userEl) ? parentEl : (dayCC.can % 2 === 0 ? parentEl : userEl);
    const colorPool = ELEMENT_COLORS[luckyColorEl] || ELEMENT_COLORS.Thổ;
    const luckyColor = { ...colorPool[(info.lunar.jd + userCC.chi) % colorPool.length], element: luckyColorEl };
    const gemEl = (luckyColorEl === userEl) ? parentEl : userEl;
    const luckyGem = { ...(ELEMENT_GEMS[gemEl] || ELEMENT_GEMS.Thổ), element: gemEl };

    // 5. Lucky Number (1..9) from Cung Phi Quái số (kua) + Day Can Chi
    const luckyNumber = ((cungPhi.kua + dayCC.can + dayCC.chi) % 9) + 1;

    // 6. Auspicious Departure Direction (Hỷ Thần / Tài Thần theo Can Ngày)
    const departureDir = HY_THAN_BY_CAN[dayCC.can];

    // 7. Personalized Best 6 Hours out of 12 double-hours scored for user's age
    const hdSet = new Set(HOANG_DAO_HOURS_BY_CHI[dayCC.chi]);
    const allHours = [];
    for (let chi = 0; chi < 12; chi++) {
      const can = (canHour0 + chi) % 10;
      const isHD = hdSet.has(chi);
      const hNapAm = getNapAm(can, chi);
      const hChiRel = getChiRelation(chi, userCC.chi);
      const hElRel = compareElements(hNapAm.element, userEl);

      let hScore = (isHD ? 2.4 : -0.6) + hChiRel.score * 0.9 + hElRel.score * 0.65;
      let stars = 3;
      if (hScore >= 3.8) stars = 5;
      else if (hScore >= 2.2) stars = 4;
      else if (hScore >= 0.8) stars = 3;
      else stars = 2;

      const noteParts = [];
      if (isHD) noteParts.push('Hoàng Đạo');
      if (hChiRel.type === 'Tam Hợp' || hChiRel.type === 'Lục Hợp') noteParts.push(hChiRel.type);
      if (hElRel.relation.startsWith('Tương Sinh')) noteParts.push('Sinh mệnh');

      allHours.push({
        chi,
        can,
        slug: ZODIAC_SLUGS[chi],
        animal: ZODIAC_ANIMALS[chi],
        fullCanChi: `${CAN[can]} ${CHI[chi]}`,
        range: HOUR_RANGES[chi].replace('–', 'h–'),
        stars,
        hScore,
        isHoangDao: isHD,
        note: noteParts.join(' • ') || 'Bình hòa'
      });
    }
    allHours.sort((a, b) => b.hScore - a.hScore || a.chi - b.chi);
    const personalizedHours = allHours.slice(0, 6);

    // 8. Suitable & Avoid Activities based on 12 Trực + Profile Harmony
    const baseAct = TRUC_ACTIVITIES[info.truc.name] || TRUC_ACTIVITIES.Bình;
    let suitableActivities = baseAct.good.slice(0, 4);
    let avoidActivities = [...baseAct.avoid];
    if (info.chiRel.type === 'Lục Xung') {
      avoidActivities.unshift(`Việc đại sự trọng đại (Xung tuổi ${CHI[userCC.chi]})`);
    }
    if (info.reasons.includes('Ngày Tam Nương') || info.reasons.includes('Ngày Nguyệt Kỵ')) {
      avoidActivities.push('Xuất hành khai trương lớn');
    }
    avoidActivities = Array.from(new Set(avoidActivities)).slice(0, 3);

    return {
      info,
      userCC,
      dayScorePct: pct,
      currentHourCC,
      moonPhase: { day: ld, label: moonLabel },
      luckyColor,
      luckyGem,
      luckyNumber,
      departureDir,
      personalizedHours,
      suitableActivities,
      avoidActivities
    };
  }

  // ==========================================================================
  // 6. CLASSIC VIETNAMESE BLOC SHEET METADATA (28 Tú, Tháng Đủ/Thiếu, Tiết Khí)
  // ==========================================================================
  const TU_28 = [
    { name: 'Sao Giác', full: 'Giác Mộc Giao', nature: 'Cát' },
    { name: 'Sao Cang', full: 'Cang Kim Long', nature: 'Hung' },
    { name: 'Sao Đê', full: 'Đê Thổ Lạc', nature: 'Hung' },
    { name: 'Sao Phòng', full: 'Phòng Nhật Thố', nature: 'Cát' },
    { name: 'Sao Tâm', full: 'Tâm Nguyệt Hồ', nature: 'Hung' },
    { name: 'Sao Vĩ', full: 'Vĩ Hỏa Hổ', nature: 'Cát' },
    { name: 'Sao Cơ', full: 'Cơ Thủy Báo', nature: 'Cát' },
    { name: 'Sao Đẩu', full: 'Đẩu Mộc Giải', nature: 'Cát' },
    { name: 'Sao Ngưu', full: 'Ngưu Kim Ngưu', nature: 'Hung' },
    { name: 'Sao Nữ', full: 'Nữ Thổ Bức', nature: 'Hung' },
    { name: 'Sao Hư', full: 'Hư Nhật Thử', nature: 'Hung' },
    { name: 'Sao Nguy', full: 'Nguy Nguyệt Yến', nature: 'Hung' },
    { name: 'Sao Thất', full: 'Thất Hỏa Trư', nature: 'Cát' },
    { name: 'Sao Bích', full: 'Bích Thủy Du', nature: 'Cát' },
    { name: 'Sao Khuê', full: 'Khuê Mộc Lang', nature: 'Hung' },
    { name: 'Sao Lâu', full: 'Lâu Kim Cẩu', nature: 'Cát' },
    { name: 'Sao Vị', full: 'Vị Thổ Trĩ', nature: 'Cát' },
    { name: 'Sao Mão', full: 'Mão Nhật Kê', nature: 'Hung' },
    { name: 'Sao Tất', full: 'Tất Nguyệt Ô', nature: 'Cát' },
    { name: 'Sao Chủy', full: 'Chủy Hỏa Hầu', nature: 'Hung' },
    { name: 'Sao Sâm', full: 'Sâm Thủy Viên', nature: 'Cát' },
    { name: 'Sao Tỉnh', full: 'Tỉnh Mộc Hãn', nature: 'Cát' },
    { name: 'Sao Quỷ', full: 'Quỷ Kim Dương', nature: 'Hung' },
    { name: 'Sao Liễu', full: 'Liễu Thổ Chương', nature: 'Hung' },
    { name: 'Sao Tinh', full: 'Tinh Nhật Mã', nature: 'Hung' },
    { name: 'Sao Trương', full: 'Trương Nguyệt Lộc', nature: 'Cát' },
    { name: 'Sao Dực', full: 'Dực Hỏa Xà', nature: 'Hung' },
    { name: 'Sao Chẩn', full: 'Chẩn Thủy Dẫn', nature: 'Cát' }
  ];

  const SOLAR_MONTH_VN_UPPER = [
    '', 'THÁNG MỘT', 'THÁNG HAI', 'THÁNG BA', 'THÁNG TƯ', 'THÁNG NĂM', 'THÁNG SÁU',
    'THÁNG BẢY', 'THÁNG TÁM', 'THÁNG CHÍN', 'THÁNG MƯỜI', 'THÁNG MƯỜI MỘT', 'THÁNG MƯỜI HAI'
  ];
  const LUNAR_MONTH_VN_UPPER = [
    '', 'THÁNG GIÊNG', 'THÁNG HAI', 'THÁNG BA', 'THÁNG TƯ', 'THÁNG NĂM', 'THÁNG SÁU',
    'THÁNG BẢY', 'THÁNG TÁM', 'THÁNG CHÍN', 'THÁNG MƯỜI', 'THÁNG MƯỜI MỘT', 'THÁNG CHẠP'
  ];
  const SOLAR_MONTH_EN = [
    '', 'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const WEEKDAYS_EN_UPPER = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

  function get28Tu(jd) {
    // 2027-01-07 (JD 2461413) is Sao Giác (index 0)
    const idx = ((jd - 2461413) % 28 + 28) % 28;
    return TU_28[idx];
  }

  function findSolarTermTimeOnDay(jd, targetIdx) {
    // Binary search fractional UTC+7 time [0..1) on date `jd` where sun longitude crosses targetIdx * 15°
    const targetDeg = (targetIdx * 15) % 360;
    let lo = 0;
    let hi = 1;
    for (let iter = 0; iter < 18; iter++) {
      const mid = (lo + hi) * 0.5;
      const deg = getSunLongitudeDeg(jd + mid, VN_TZ);
      const diff = ((deg - targetDeg + 540) % 360) - 180;
      if (diff >= 0) hi = mid;
      else lo = mid;
    }
    const totalMins = Math.round(((lo + hi) * 0.5) * 1440);
    const clamped = Math.max(0, Math.min(1439, totalMins));
    const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
    const mi = String(clamped % 60).padStart(2, '0');
    return `${hh}g${mi}`;
  }

  function getBlocSheetMetadata(dd, mm, yy) {
    const lunar = convertSolar2Lunar(dd, mm, yy);
    const jd = lunar.jd;
    const dayCC = getDayCanChi(jd);
    const monthCC = getMonthCanChi(lunar.month, lunar.year);
    const yearCC = getYearCanChi(lunar.year);
    const firstHourCan = (dayCC.can * 2) % 10;
    const firstHourCC = `${CAN[firstHourCan]} ${CHI[0]}`;

    // Lunar month length: (Đ) 30 days vs (T) 29 days
    const monthStartJd = jd - (lunar.day - 1);
    const day30Solar = jdToDate(monthStartJd + 29);
    const day30Lunar = convertSolar2Lunar(day30Solar.day, day30Solar.month, day30Solar.year);
    const lunarMonthDays = (day30Lunar.day === 30) ? 30 : 29;
    const lunarMonthIsFull = lunarMonthDays === 30;
    const lunarMonthTag = lunarMonthIsFull ? '(Đ)' : '(T)';

    // Day of year (001..366) & Vietnamese bloc week number (Week 01 contains Jan 1, Mon-Sun)
    const jan1Jd = jdFromDate(1, 1, yy);
    const dayOfYear = jd - jan1Jd + 1;
    const jan1Dow0Sun = (jan1Jd + 1) % 7;
    const jan1DowMon0 = (jan1Dow0Sun + 6) % 7;
    const week1MondayJd = jan1Jd - jan1DowMon0;
    const blocWeekNum = Math.floor((jd - week1MondayJd) / 7) + 1;

    // 7-day strip (Mon..Sun) for current week
    const dow0Sun = (jd + 1) % 7;
    const dowMon0 = (dow0Sun + 6) % 7;
    const curMondayJd = jd - dowMon0;
    const weekDayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekStrip = [];
    for (let i = 0; i < 7; i++) {
      const s = jdToDate(curMondayJd + i);
      weekStrip.push({
        label: weekDayLabels[i],
        day: s.day,
        month: s.month,
        year: s.year,
        isCurrent: i === dowMon0,
        isSunday: i === 6,
        isOtherMonth: s.month !== mm
      });
    }

    // 2 Solar Terms (Tiết Khí) occurring inside the current Lunar Month
    const monthSolarTerms = [];
    const tk2027 = (typeof window !== 'undefined' && window.TuVi2027Data && window.TuVi2027Data.tietKhi2027)
      ? window.TuVi2027Data.tietKhi2027
      : null;
    for (let offset = 0; offset < lunarMonthDays; offset++) {
      const dJd = monthStartJd + offset;
      const deg0 = getSunLongitudeDeg(dJd, VN_TZ);
      const deg1 = getSunLongitudeDeg(dJd + 1, VN_TZ);
      const idx0 = Math.floor(deg0 / 15) % 24;
      const idx1 = Math.floor(deg1 / 15) % 24;
      if (idx1 !== idx0) {
        const sDate = jdToDate(dJd);
        const iso = `${sDate.year}-${String(sDate.month).padStart(2, '0')}-${String(sDate.day).padStart(2, '0')}`;
        let timeStr = '';
        if (tk2027 && tk2027[iso]) {
          timeStr = tk2027[iso][1].replace(':', 'g');
        } else {
          timeStr = findSolarTermTimeOnDay(dJd, idx1);
        }
        monthSolarTerms.push({
          lunarDay: offset + 1,
          solarDay: sDate.day,
          solarMonth: sDate.month,
          solarYear: sDate.year,
          name: TIET_KHI[idx1],
          timeStr
        });
      }
    }

    // 28 Tú (prefer curated 2027 table, exact cyclic fallback for all years)
    const isoToday = `${yy}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
    const tu2027 = (typeof window !== 'undefined' && window.TuVi2027Data && window.TuVi2027Data.tu28 && window.TuVi2027Data.tu28[isoToday])
      ? window.TuVi2027Data.tu28[isoToday]
      : null;
    const tuFallback = get28Tu(jd);
    const tuInfo = tu2027
      ? { name: tu2027[0], full: tu2027[1], nature: tu2027[2] }
      : tuFallback;

    const trucIdx = (dayCC.chi - monthCC.chi + 12) % 12;
    const truc = TRUC_12[trucIdx];

    return {
      lunar,
      dayCC,
      monthCC,
      yearCC,
      firstHourCC,
      lunarMonthDays,
      lunarMonthIsFull,
      lunarMonthTag,
      lunarMonthUpper: `${LUNAR_MONTH_VN_UPPER[lunar.month] || ('THÁNG ' + lunar.month)}${lunar.leap ? ' NHUẬN' : ''} ${lunarMonthTag}`,
      solarMonthUpper: SOLAR_MONTH_VN_UPPER[mm] || `THÁNG ${mm}`,
      englishMonth: SOLAR_MONTH_EN[mm] || '',
      weekdayUpper: WEEKDAYS_VN[dow0Sun].toUpperCase(),
      englishWeekday: WEEKDAYS_EN_UPPER[dow0Sun],
      dayOfWeek: dow0Sun,
      blocWeekNum,
      blocWeekStr: String(blocWeekNum).padStart(2, '0'),
      dayOfYear,
      dayOfYearStr: String(dayOfYear).padStart(3, '0'),
      weekStrip,
      monthSolarTerms,
      element: dayCC.napAm.element,
      napAmName: dayCC.napAm.name,
      truc,
      tu28: tuInfo,
      gioHoangDao: getGioHoangDao(jd)
    };
  }

  return {
    CAN, CHI, ZODIAC_SLUGS, ZODIAC_ANIMALS, WEEKDAYS_VN, LUNAR_MONTH_NAMES, DIRECTIONS_8,
    jdFromDate, jdToDate, convertSolar2Lunar, convertLunar2Solar, getLeapMonthOfYear,
    getYearCanChi, getMonthCanChi, getDayCanChi, getNapAm, getTietKhi, getGioHoangDao, get28Tu,
    getBlocSheetMetadata,
    getChiRelation, getCanRelation, compareElements,
    evaluateDayForProfile, getDailyPersonalInsights, detectSeason, getHolidaysForDate, getUpcomingHolidays,
    getCuuDieu, getHanNien, getTamTai, getKimLau, getHoangOc, getThaiTue, getDaiVan, getHoroscope,
    getCungPhi, getDirectionFromDegree, getArchitecturalAdvice
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = FengShuiEngine;
}
