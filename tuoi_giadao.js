/* ============================================================================
 * XEM TUỔI VỢ CHỒNG & CON CÁI (GIA ĐẠO) — 5 TIÊU CHUẨN CỔ TRUYỀN + THÔNG QUAN
 * Đối chiếu chuẩn FengShuiEngine & dữ liệu Nhật Nguyệt (hoa-giap-ghep-cheo)
 * Phát triển miễn phí bởi mk-xd.com (MK-XDNHA)
 * ============================================================================ */
(function (global) {
  'use strict';

  // Bảng Bát Biến Du Niên chuẩn Bát Trạch (Kua 1..9, bỏ 5 vì đã quy đổi Nam->2 Khôn, Nữ->8 Cấn)
  // 1: Khảm, 2: Khôn, 3: Chấn, 4: Tốn, 6: Càn, 7: Đoài, 8: Cấn, 9: Ly
  const BAT_BIEN_MATRIX = {
    1: { 1: 'Phục Vị', 2: 'Tuyệt Mệnh', 3: 'Thiên Y', 4: 'Sinh Khí', 6: 'Lục Sát', 7: 'Họa Hại', 8: 'Ngũ Quỷ', 9: 'Diên Niên' },
    2: { 1: 'Tuyệt Mệnh', 2: 'Phục Vị', 3: 'Họa Hại', 4: 'Ngũ Quỷ', 6: 'Diên Niên', 7: 'Thiên Y', 8: 'Sinh Khí', 9: 'Lục Sát' },
    3: { 1: 'Thiên Y', 2: 'Họa Hại', 3: 'Phục Vị', 4: 'Diên Niên', 6: 'Ngũ Quỷ', 7: 'Tuyệt Mệnh', 8: 'Lục Sát', 9: 'Sinh Khí' },
    4: { 1: 'Sinh Khí', 2: 'Ngũ Quỷ', 3: 'Diên Niên', 4: 'Phục Vị', 6: 'Họa Hại', 7: 'Lục Sát', 8: 'Tuyệt Mệnh', 9: 'Thiên Y' },
    6: { 1: 'Lục Sát', 2: 'Diên Niên', 3: 'Ngũ Quỷ', 4: 'Họa Hại', 6: 'Phục Vị', 7: 'Sinh Khí', 8: 'Thiên Y', 9: 'Tuyệt Mệnh' },
    7: { 1: 'Họa Hại', 2: 'Thiên Y', 3: 'Tuyệt Mệnh', 4: 'Lục Sát', 6: 'Sinh Khí', 7: 'Phục Vị', 8: 'Diên Niên', 9: 'Ngũ Quỷ' },
    8: { 1: 'Ngũ Quỷ', 2: 'Sinh Khí', 3: 'Lục Sát', 4: 'Tuyệt Mệnh', 6: 'Thiên Y', 7: 'Diên Niên', 8: 'Phục Vị', 9: 'Họa Hại' },
    9: { 1: 'Diên Niên', 2: 'Lục Sát', 3: 'Sinh Khí', 4: 'Thiên Y', 6: 'Tuyệt Mệnh', 7: 'Ngũ Quỷ', 8: 'Họa Hại', 9: 'Phục Vị' }
  };

  const DU_NIEN_META = {
    'Sinh Khí': {
      good: true, score: 2.5, maxScore: 2.5, tone: 'great',
      short: 'Đại Cát — Vượng tài & phúc lộc',
      desc: 'Cung tốt bậc nhất trong hôn nhân: vợ chồng đồng lòng làm ăn phát đạt, con cái thông minh, gia đạo hưng thịnh.',
      remedyPalace: null
    },
    'Diên Niên': {
      good: true, score: 2.4, maxScore: 2.5, tone: 'great',
      short: 'Rất Tốt — Phúc Đức bền lâu',
      desc: 'Chủ về tình cảm son sắt, hòa thuận thủy chung, gia đình êm ấm và quan hệ nội ngoại gắn kết lâu bền.',
      remedyPalace: null
    },
    'Thiên Y': {
      good: true, score: 2.3, maxScore: 2.5, tone: 'good',
      short: 'Cát Lợi — Bình an & quý nhân',
      desc: 'Được thiên thời che chở, sức khỏe vợ chồng dồi dào, ít ốm đau và dễ gặp quý nhân nâng đỡ lúc khó khăn.',
      remedyPalace: null
    },
    'Phục Vị': {
      good: true, score: 2.0, maxScore: 2.5, tone: 'good',
      short: 'Tốt — Ổn định & bình yên',
      desc: 'Cuộc sống vợ chồng bình ổn, kiên nhẫn sẻ chia, cùng nhau tích lũy bền bỉ theo năm tháng.',
      remedyPalace: null
    },
    'Họa Hại': {
      good: false, score: 0.8, maxScore: 2.5, tone: 'caution',
      short: 'Thứ Hung — Dễ bất đồng nhỏ',
      desc: 'Dễ phát sinh tranh luận vặt hoặc trục trặc nhỏ ngoài ý muốn; cần lắng nghe và nhường nhịn nhau.',
      remedyPalace: 'Phục Vị'
    },
    'Lục Sát': {
      good: false, score: 0.6, maxScore: 2.5, tone: 'caution',
      short: 'Hung — Dễ xáo trộn tình cảm',
      desc: 'Dễ nảy sinh hiểu lầm trong giao tiếp hoặc áp lực từ bên ngoài; nên minh bạch tài chính và giữ hòa khí.',
      remedyPalace: 'Diên Niên'
    },
    'Ngũ Quỷ': {
      good: false, score: 0.3, maxScore: 2.5, tone: 'bad',
      short: 'Hung — Dễ hao tài & tranh cãi',
      desc: 'Tính cách dễ đối nghịch, đôi khi áp lực công việc ảnh hưởng gia đạo; rất nên hóa giải bằng hướng nhà & năm sinh con hợp mệnh.',
      remedyPalace: 'Sinh Khí'
    },
    'Tuyệt Mệnh': {
      good: false, score: 0.0, maxScore: 2.5, tone: 'bad',
      short: 'Đại Hung — Cần hóa giải phong thủy',
      desc: 'Cung khắc mạnh nhất theo Bát Trạch, dễ trắc trở sức khỏe hoặc đường con cái/tài vận nếu không chú trọng hóa giải hướng nhà và sinh con Thông Quan.',
      remedyPalace: 'Thiên Y'
    }
  };

  // Quy tắc Thông Quan (Hành đứng giữa hóa giải cặp Ngũ hành Tương Khắc)
  // A khắc B -> tìm C sao cho A sinh C và C sinh B
  const ELEMENT_CLASH_MEDIATOR = {
    'Mộc|Thổ': { mediator: 'Hỏa', cycle: 'Mộc sinh Hỏa → Hỏa sinh Thổ' },
    'Thổ|Mộc': { mediator: 'Hỏa', cycle: 'Mộc sinh Hỏa → Hỏa sinh Thổ' },
    'Thổ|Thủy': { mediator: 'Kim', cycle: 'Thổ sinh Kim → Kim sinh Thủy' },
    'Thủy|Thổ': { mediator: 'Kim', cycle: 'Thổ sinh Kim → Kim sinh Thủy' },
    'Thủy|Hỏa': { mediator: 'Mộc', cycle: 'Thủy sinh Mộc → Mộc sinh Hỏa' },
    'Hỏa|Thủy': { mediator: 'Mộc', cycle: 'Thủy sinh Mộc → Mộc sinh Hỏa' },
    'Hỏa|Kim': { mediator: 'Thổ', cycle: 'Hỏa sinh Thổ → Thổ sinh Kim' },
    'Kim|Hỏa': { mediator: 'Thổ', cycle: 'Hỏa sinh Thổ → Thổ sinh Kim' },
    'Kim|Mộc': { mediator: 'Thủy', cycle: 'Kim sinh Thủy → Thủy sinh Mộc' },
    'Mộc|Kim': { mediator: 'Thủy', cycle: 'Kim sinh Thủy → Thủy sinh Mộc' }
  };

  function getEngine() {
    const E = (typeof FengShuiEngine !== 'undefined' ? FengShuiEngine : global.FengShuiEngine);
    if (!E) throw new Error('FengShuiEngine is required before TuoiGiaDao');
    return E;
  }

  function getBatBienDuNien(kuaA, kuaB) {
    const row = BAT_BIEN_MATRIX[kuaA] || BAT_BIEN_MATRIX[1];
    const name = row[kuaB] || 'Phục Vị';
    return { name, ...DU_NIEN_META[name] };
  }

  function getThongQuanElement(elA, elB) {
    return ELEMENT_CLASH_MEDIATOR[`${elA}|${elB}`] || null;
  }

  function scoreElementPair(elA, elB, maxPts, E) {
    const rel = E.compareElements(elA, elB);
    if (elA === elB) {
      return { score: Math.round(maxPts * 0.75 * 10) / 10, maxScore: maxPts, label: 'Tương Hòa (Bình Hòa)', tone: 'good', desc: `Cùng hành ${elA}, đồng điệu quan điểm sống và dễ sẻ chia.` };
    }
    if (rel.score > 0) {
      return { score: maxPts, maxScore: maxPts, label: 'Tương Sinh (Đại Cát)', tone: 'great', desc: `${rel.relation}: bổ trợ sinh khí mạnh mẽ cho nhau, càng gắn bó càng vượng.` };
    }
    return { score: 0, maxScore: maxPts, label: 'Tương Khắc', tone: 'bad', desc: `${rel.relation}: bản mệnh có chiều khắc chế, cần nhường nhịn và dùng hành trung gian để hóa giải.` };
  }

  function scoreCanPair(canA, canB, maxPts, E) {
    const rel = E.getCanRelation(canA, canB);
    if (rel.type === 'Thiên Can Hợp') {
      return { score: maxPts, maxScore: maxPts, label: 'Thiên Can Hợp (Cát)', tone: 'great', desc: `${E.CAN[canA]} hợp ${E.CAN[canB]}: dễ đồng thuận định hướng lớn, tài lộc hanh thông.` };
    }
    if (rel.type === 'Thiên Can Xung') {
      return { score: 0, maxScore: maxPts, label: 'Thiên Can Xung', tone: 'bad', desc: `${E.CAN[canA]} xung ${E.CAN[canB]}: dễ khác biệt cách xử lý công việc, nên phân vai rõ ràng.` };
    }
    return { score: Math.round(maxPts * 0.67 * 10) / 10, maxScore: maxPts, label: 'Bình Hòa', tone: 'neutral', desc: `${E.CAN[canA]} – ${E.CAN[canB]} không hợp không xung, giữ thế cân bằng ổn định.` };
  }

  function scoreChiPair(chiA, chiB, maxPts, E) {
    const rel = E.getChiRelation(chiA, chiB);
    const aName = E.CHI[chiA];
    const bName = E.CHI[chiB];
    if (rel.type === 'Tam Hợp' || rel.type === 'Lục Hợp') {
      return { score: maxPts, maxScore: maxPts, label: `${rel.type} (Đại Cát)`, tone: 'great', desc: `${aName} – ${bName} thuộc bộ ${rel.type}: tâm đầu ý hợp, trợ lực mạnh mẽ cả tình cảm lẫn công việc.` };
    }
    if (rel.type === 'Lục Xung') {
      return { score: 0, maxScore: maxPts, label: 'Tứ Hành Xung (Lục Xung)', tone: 'bad', desc: `${aName} – ${bName} trực xung Địa Chi: cá tính mạnh dễ va chạm, nên lấy tĩnh chế động và chọn năm sinh con hợp hóa giải.` };
    }
    if (rel.type === 'Lục Hại') {
      return { score: Math.round(maxPts * 0.15 * 10) / 10, maxScore: maxPts, label: 'Lục Hại', tone: 'caution', desc: `${aName} – ${bName} phạm Lục Hại: dễ nảy sinh hiểu lầm nhỏ, cần thẳng thắn trò chuyện.` };
    }
    if (rel.type === 'Tương Phá') {
      return { score: Math.round(maxPts * 0.35 * 10) / 10, maxScore: maxPts, label: 'Tương Phá', tone: 'caution', desc: `${aName} – ${bName} phạm Tương Phá: đôi lúc lệch nhịp sinh hoạt, cần tôn trọng không gian riêng.` };
    }
    return { score: Math.round(maxPts * 0.6 * 10) / 10, maxScore: maxPts, label: rel.type === 'Trực (Đồng Chi)' ? 'Đồng Chi (Bình Hòa)' : 'Bình Hòa', tone: 'neutral', desc: `${aName} – ${bName} bình hòa, không xung hại, dễ xây dựng nếp sống ổn định.` };
  }

  function getRatingTier(score10) {
    if (score10 >= 8.0) return { label: 'ĐẠI CÁT — RẤT HỢP', tone: 'great' };
    if (score10 >= 6.5) return { label: 'KHÁ HỢP — THUẬN HÒA', tone: 'good' };
    if (score10 >= 4.8) return { label: 'BÌNH HÒA — ỔN ĐỊNH', tone: 'neutral' };
    return { label: 'CÓ XUNG KHẮC — NÊN HÓA GIẢI', tone: 'bad' };
  }

  // =========================================================================
  // 1. XEM TUỔI VỢ CHỒNG (5 TIÊU CHUẨN CỔ TRUYỀN — THANG 10)
  // =========================================================================
  function evaluateCouple(husbandYear, wifeYear) {
    const E = getEngine();
    const hCC = E.getYearCanChi(husbandYear);
    const wCC = E.getYearCanChi(wifeYear);
    const hCP = E.getCungPhi(husbandYear, 'male');
    const wCP = E.getCungPhi(wifeYear, 'female');

    const p1 = scoreElementPair(hCC.napAm.element, wCC.napAm.element, 2.0, E);
    const p2 = scoreCanPair(hCC.can, wCC.can, 1.5, E);
    const p3 = scoreChiPair(hCC.chi, wCC.chi, 2.0, E);
    const duNien = getBatBienDuNien(hCP.kua, wCP.kua);
    const p5Base = scoreElementPair(hCP.quai.element, wCP.quai.element, 2.0, E);
    // Thiên mệnh năm sinh (Ngũ hành Cung Phi) cho tối thiểu 0.5 khi khắc để giữ tỷ trọng chuẩn
    const p5 = {
      ...p5Base,
      score: p5Base.score === 0 ? 0.5 : p5Base.score
    };

    const totalRaw = p1.score + p2.score + p3.score + duNien.score + p5.score;
    const totalScore = Math.max(0, Math.min(10, Math.round(totalRaw * 10) / 10));
    const rating = getRatingTier(totalScore);

    const pillars = [
      { id: 'menh', title: '1. Ngũ Hành Bản Mệnh (Nạp Âm)', detail: `${hCC.napAm.name} (${hCC.napAm.element}) ↔ ${wCC.napAm.name} (${wCC.napAm.element})`, ...p1 },
      { id: 'can', title: '2. Thiên Can Hợp – Xung', detail: `Can ${E.CAN[hCC.can]} ↔ Can ${E.CAN[wCC.can]}`, ...p2 },
      { id: 'chi', title: '3. Địa Chi (12 Con Giáp)', detail: `Tuổi ${E.CHI[hCC.chi]} ↔ Tuổi ${E.CHI[wCC.chi]}`, ...p3 },
      { id: 'cungphi', title: '4. Cung Phi Bát Trạch (Du Niên)', detail: `Cung ${hCP.quai.name} ↔ Cung ${wCP.quai.name} → ${duNien.name}`, score: duNien.score, maxScore: 2.5, label: `${duNien.name} (${duNien.short})`, tone: duNien.tone, desc: duNien.desc },
      { id: 'thienmenh', title: '5. Thiên Mệnh Năm Sinh (Hành Cung Phi)', detail: `${hCP.quai.name} (${hCP.quai.element}) ↔ ${wCP.quai.name} (${wCP.quai.element})`, ...p5 }
    ];

    const thongQuan = getThongQuanElement(hCC.napAm.element, wCC.napAm.element);
    const remedies = [];

    if (!duNien.good && duNien.remedyPalace) {
      const targetDir = hCP.directions.find(d => d.duNien === duNien.remedyPalace);
      const dirText = targetDir ? `hướng ${targetDir.name} (cung ${duNien.remedyPalace} của chồng)` : `cung ${duNien.remedyPalace}`;
      remedies.push(`Hóa giải cung ${duNien.name}: Ưu tiên chọn hướng cửa chính, hướng bếp hoặc kê đầu giường quay về ${dirText} để chuyển hung thành cát.`);
    }
    if (thongQuan) {
      remedies.push(`Hóa giải Bản Mệnh tương khắc bằng quy tắc Thông Quan: Sinh con mang Ngũ hành ${thongQuan.mediator} (${thongQuan.cycle}) hoặc dùng màu sắc/vật phẩm hành ${thongQuan.mediator} trong phòng ngủ.`);
    }
    if (p3.tone === 'bad' || p3.tone === 'caution') {
      remedies.push(`Hóa giải Địa Chi ${p3.label}: Nên chọn năm sinh con thuộc bộ Tam Hợp hoặc Lục Hợp với Bố/Mẹ để gắn kết sinh khí gia đạo.`);
    }
    if (!remedies.length) {
      const bestDir = hCP.goodDirections && hCP.goodDirections[0] ? `${hCP.goodDirections[0].name} (${hCP.goodDirections[0].duNien})` : 'hướng Sinh Khí';
      remedies.push(`Cặp tuổi đã có nền tảng hòa hợp rất tốt! Để gia tăng tài lộc, nên bố trí không gian sống đón hướng ${bestDir} và giữ thói quen sẻ chia định kỳ.`);
    }

    return {
      husband: { year: husbandYear, cc: hCC, cp: hCP },
      wife: { year: wifeYear, cc: wCC, cp: wCP },
      totalScore,
      rating,
      duNien,
      pillars,
      thongQuan,
      remedies
    };
  }

  // =========================================================================
  // 2. XEM TUỔI CON CÁI VỚI BỐ MẸ (4 TRỤC × 2 PHÍA + THÔNG QUAN)
  // =========================================================================
  function evaluateParentChildSide(parentYear, parentGender, childYear, childGender, E) {
    const pCC = E.getYearCanChi(parentYear);
    const cCC = E.getYearCanChi(childYear);
    const pCP = E.getCungPhi(parentYear, parentGender);
    const cCP = E.getCungPhi(childYear, childGender);

    const menh = scoreElementPair(cCC.napAm.element, pCC.napAm.element, 3.0, E);
    const can = scoreCanPair(cCC.can, pCC.can, 2.0, E);
    const chi = scoreChiPair(cCC.chi, pCC.chi, 3.0, E);
    const duNien = getBatBienDuNien(pCP.kua, cCP.kua);
    const cungScore = Math.round((duNien.score / 2.5) * 2.0 * 10) / 10;

    const total = Math.max(0, Math.min(10, Math.round((menh.score + can.score + chi.score + cungScore) * 10) / 10));
    return {
      score: total,
      rating: getRatingTier(total),
      duNien,
      items: [
        { title: 'Ngũ Hành Nạp Âm', val: `${cCC.napAm.element} ↔ ${pCC.napAm.element}`, label: menh.label, tone: menh.tone },
        { title: 'Thiên Can', val: `${E.CAN[cCC.can]} ↔ ${E.CAN[pCC.can]}`, label: can.label, tone: can.tone },
        { title: 'Địa Chi', val: `${E.CHI[cCC.chi]} ↔ ${E.CHI[pCC.chi]}`, label: chi.label, tone: chi.tone },
        { title: 'Cung Phi', val: `${cCP.quai.name} ↔ ${pCP.quai.name}`, label: duNien.name, tone: duNien.tone }
      ]
    };
  }

  function evaluateChild(fatherYear, motherYear, childYear, childGender) {
    const E = getEngine();
    const g = childGender === 'female' ? 'female' : 'male';
    const fCC = E.getYearCanChi(fatherYear);
    const mCC = E.getYearCanChi(motherYear);
    const cCC = E.getYearCanChi(childYear);
    const cCP = E.getCungPhi(childYear, g);

    const withFather = evaluateParentChildSide(fatherYear, 'male', childYear, g, E);
    const withMother = evaluateParentChildSide(motherYear, 'female', childYear, g, E);

    const tq = getThongQuanElement(fCC.napAm.element, mCC.napAm.element);
    const isThongQuan = !!(tq && tq.mediator === cCC.napAm.element);

    const avg = (withFather.score + withMother.score) / 2;
    const totalScore = Math.max(0, Math.min(10, Math.round((avg + (isThongQuan ? 1.5 : 0)) * 10) / 10));
    const rating = getRatingTier(totalScore);

    const tags = [];
    if (isThongQuan) tags.push(`Thông Quan (${tq.cycle})`);
    if (withFather.items[2].tone === 'great') tags.push(`${withFather.items[2].label.split(' ')[0]} Bố`);
    if (withMother.items[2].tone === 'great') tags.push(`${withMother.items[2].label.split(' ')[0]} Mẹ`);
    if (withFather.items[0].tone === 'great') tags.push('Mệnh sinh Bố');
    if (withMother.items[0].tone === 'great') tags.push('Mệnh sinh Mẹ');
    if (!tags.length) {
      tags.push(totalScore >= 6.5 ? 'Hòa hợp gia đạo' : totalScore >= 4.8 ? 'Bình hòa ổn định' : 'Cần bổ trợ phong thủy');
    }

    return {
      child: { year: childYear, gender: g, cc: cCC, cp: cCP },
      father: { year: fatherYear, cc: fCC },
      mother: { year: motherYear, cc: mCC },
      withFather,
      withMother,
      isThongQuan,
      thongQuanInfo: isThongQuan ? tq : null,
      totalScore,
      rating,
      tags: tags.slice(0, 3)
    };
  }

  // =========================================================================
  // 3. GỢI Ý NĂM SINH CON ĐẸP NHẤT (TỰ ĐỘNG QUÉT 2026 – 2035)
  // =========================================================================
  function recommendChildYears(fatherYear, motherYear, startYear, endYear) {
    const fromY = startYear || 2026;
    const toY = endYear || 2035;
    const list = [];

    for (let y = fromY; y <= toY; y++) {
      const boy = evaluateChild(fatherYear, motherYear, y, 'male');
      const girl = evaluateChild(fatherYear, motherYear, y, 'female');
      const avgScore = Math.round(((boy.totalScore + girl.totalScore) / 2) * 10) / 10;
      const bestGender = boy.totalScore >= girl.totalScore ? 'Bé Trai nhỉnh hơn' : 'Bé Gái nhỉnh hơn';
      const genderNote = Math.abs(boy.totalScore - girl.totalScore) < 0.35 ? 'Trai hay Gái đều đẹp' : bestGender;

      list.push({
        year: y,
        cc: boy.child.cc,
        avgScore,
        boyScore: boy.totalScore,
        girlScore: girl.totalScore,
        genderNote,
        rating: getRatingTier(avgScore),
        isThongQuan: boy.isThongQuan,
        thongQuanInfo: boy.thongQuanInfo,
        tags: boy.tags,
        fatherScore: Math.round(((boy.withFather.score + girl.withFather.score) / 2) * 10) / 10,
        motherScore: Math.round(((boy.withMother.score + girl.withMother.score) / 2) * 10) / 10
      });
    }

    const top3 = [...list]
      .sort((a, b) => {
        if (b.avgScore !== a.avgScore) return b.avgScore - a.avgScore;
        return (b.isThongQuan ? 1 : 0) - (a.isThongQuan ? 1 : 0);
      })
      .slice(0, 3);

    return { list, top3 };
  }

  global.TuoiGiaDao = {
    getBatBienDuNien,
    getThongQuanElement,
    evaluateCouple,
    evaluateChild,
    recommendChildYears
  };
})(window);
