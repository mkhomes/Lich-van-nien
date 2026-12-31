/* ============================================================================
 * TỬ VI TRỌN ĐỜI — 60 HOA GIÁP × NAM/NỮ (120 BẢN MỆNH CỔ TRUYỀN + LÝ SỐ)
 * Phát triển miễn phí bởi mk-xd.com (MK-XDNHA)
 * ============================================================================ */
(function (global) {
  'use strict';

  // Giải nghĩa sâu 30 cặp Nạp Âm Lục Thập Hoa Giáp
  const NAP_AM_DETAILS = {
    'Hải Trung Kim': {
      image: 'Vàng dưới biển sâu',
      personality: 'Nội tâm sâu sắc, trầm tĩnh, giàu tiềm lực ẩn giấu; càng gặp môi trường tôi luyện càng tỏa sáng rực rỡ.',
      careers: ['Tài chính – Ngân hàng', 'Kỹ thuật chính xác', 'Nghiên cứu chiến lược', 'Quản trị đầu tư']
    },
    'Lư Trung Hỏa': {
      image: 'Lửa trong lò rèn',
      personality: 'Nhiệt huyết bền bỉ, ý chí kiên cường và sống có trách nhiệm; là người truyền cảm hứng mạnh mẽ cho tập thể.',
      careers: ['Quản trị doanh nghiệp', 'Kiến trúc – Xây dựng', 'Công nghệ & Năng lượng', 'Giáo dục – Đào tạo']
    },
    'Đại Lâm Mộc': {
      image: 'Cây cổ thụ rừng lớn',
      personality: 'Khí độ rộng rãi, nhân hậu, có tầm nhìn bao quát và bản lĩnh che chở cho gia đình lẫn cộng sự.',
      careers: ['Quản lý dự án', 'Bất động sản – Quy hoạch', 'Y dược – Chăm sóc sức khỏe', 'Phát triển cộng đồng']
    },
    'Lộ Bàng Thổ': {
      image: 'Đất ven đường cái',
      personality: 'Thực tế, điềm đạm, giỏi kết nối giao thương và thích nghi linh hoạt trước mọi biến đổi của thời cuộc.',
      careers: ['Thương mại – Logistics', 'Kinh doanh bất động sản', 'Tư vấn pháp lý', 'Xây dựng hạ tầng']
    },
    'Kiếm Phong Kim': {
      image: 'Vàng mũi kiếm sắc',
      personality: 'Quyết đoán, sắc sảo, thẳng thắn và giàu khí phách; một khi đã định mục tiêu sẽ theo đuổi đến cùng.',
      careers: ['Điều hành – Lãnh đạo', 'Pháp luật – Kiểm toán', 'Cơ khí – Công nghệ cao', 'Kinh doanh tự chủ']
    },
    'Sơn Đầu Hỏa': {
      image: 'Lửa trên đỉnh núi',
      personality: 'Sáng tạo, nổi bật, giàu lý tưởng và có sức hút tự nhiên; dễ tạo dấu ấn lớn khi tìm đúng lĩnh vực đam mê.',
      careers: ['Truyền thông – Thiết kế', 'Khởi nghiệp đổi mới', 'Nghệ thuật – Sáng tạo', 'Tư vấn thương hiệu']
    },
    'Giản Hạ Thủy': {
      image: 'Nước khe suối ngầm',
      personality: 'Tinh tế, thông tuệ, khéo léo trong ứng xử và biết lắng nghe; dùng sự mềm mỏng để hóa giải việc khó.',
      careers: ['Ngoại giao – Quan hệ đối tác', 'Công nghệ phần mềm', 'Tài chính – Kế toán', 'Tâm lý – Tư vấn']
    },
    'Thành Đầu Thổ': {
      image: 'Đất trên tường thành',
      personality: 'Vững chãi, giữ chữ tín, nguyên tắc rõ ràng và có năng lực bảo vệ thành quả cực kỳ bền bỉ.',
      careers: ['Kiến trúc – Xây dựng dân dụng', 'Quản trị vận hành', 'Ngân hàng – Bảo hiểm', 'Quản lý tài sản']
    },
    'Bạch Lạp Kim': {
      image: 'Vàng trong nến sáp',
      personality: 'Trong sáng, tinh anh, giàu trực giác và biết chọn lọc giá trị tinh hoa; càng trưởng thành càng sắc bén.',
      careers: ['Chế tác – Mỹ nghệ – Trang sức', 'Phân tích dữ liệu', 'Tài chính doanh nghiệp', 'Thẩm định & Tư vấn']
    },
    'Dương Liễu Mộc': {
      image: 'Gỗ cây dương liễu',
      personality: 'Mềm dẻo, thanh lịch, giàu lòng trắc ẩn và có tài ứng biến khéo léo; gặp gió lớn vẫn đứng vững không gãy.',
      careers: ['Thiết kế nội thất – Thời trang', 'Giáo dục – Ngôn ngữ', 'Dịch vụ khách hàng cao cấp', 'Truyền thông']
    },
    'Tuyền Trung Thủy': {
      image: 'Nước trong lòng suối',
      personality: 'Thanh khiết, mạch lạc, tư duy logic nhanh nhạy và luôn tràn đầy nguồn năng lượng đổi mới.',
      careers: ['Công nghệ thông tin', 'Nghiên cứu – Phát triển', 'Du lịch – Thương mại', 'Tư vấn chiến lược']
    },
    'Ốc Thượng Thổ': {
      image: 'Đất ngói trên nóc nhà',
      personality: 'Chu toàn, kỷ luật, sống có khuôn phép và đặc biệt có duyên với điền sản, nhà cửa, xây dựng cơ nghiệp.',
      careers: ['Xây dựng – Vật liệu', 'Quản lý bất động sản', 'Hành chính – Quản trị', 'Kinh doanh gia đình']
    },
    'Tích Lịch Hỏa': {
      image: 'Lửa sấm sét giữa trời',
      personality: 'Nhanh nhạy, bùng nổ, giàu ý tưởng đột phá và có sức hành động mạnh mẽ trong những thời khắc quyết định.',
      careers: ['Công nghệ – Điện tử', 'Đầu tư – Kinh doanh tốc độ cao', 'Tổ chức sự kiện', 'Lãnh đạo chuyển đổi']
    },
    'Tùng Bách Mộc': {
      image: 'Gỗ cây tùng bách',
      personality: 'Bền bỉ, chính trực, không khuất phục trước nghịch cảnh; là mẫu người càng lớn tuổi càng giàu uy tín.',
      careers: ['Kỹ thuật – Xây dựng', 'Quản trị cấp cao', 'Nông lâm – Môi trường', 'Giảng dạy – Nghiên cứu']
    },
    'Trường Lưu Thủy': {
      image: 'Dòng sông lớn chảy dài',
      personality: 'Phóng khoáng, tầm nhìn xa rộng, giao tiếp rộng rãi và giỏi mở rộng quy mô công việc qua nhiều vùng miền.',
      careers: ['Xuất nhập khẩu – Logistics', 'Thương mại điện tử', 'Du lịch – Hàng không', 'Đầu tư đa ngành']
    },
    'Sa Trung Kim': {
      image: 'Vàng lẫn trong cát',
      personality: 'Khiêm nhường bên ngoài nhưng giá trị cao quý bên trong; biết kiên nhẫn đãi cát tìm vàng để tạo cơ nghiệp lớn.',
      careers: ['Tài chính – Chứng khoán', 'Khai khoáng – Vật liệu', 'Công nghệ & Kỹ thuật', 'Kinh doanh tích sản']
    },
    'Sơn Hạ Hỏa': {
      image: 'Lửa dưới chân núi',
      personality: 'Ấm áp, chân thành, có tài chiếu sáng và dẫn dắt người xung quanh; làm việc thận trọng nhưng hiệu quả sâu.',
      careers: ['Đào tạo – Huấn luyện', 'Ẩm thực – Dịch vụ', 'Năng lượng – Kỹ thuật', 'Kinh doanh bán lẻ']
    },
    'Bình Địa Mộc': {
      image: 'Cây cối vùng đồng bằng',
      personality: 'Hòa nhã, dễ gần, sống chân tình và biết vun đắp các mối quan hệ lâu dài làm bệ phóng vững chắc.',
      careers: ['Nhân sự – Đào tạo', 'Nông nghiệp công nghệ cao', 'Thương mại dịch vụ', 'Y tế – Dược phẩm']
    },
    'Bích Thượng Thổ': {
      image: 'Đất trát trên vách tường',
      personality: 'Cẩn trọng, có trách nhiệm, đáng tin cậy tuyệt đối và luôn coi trọng sự an cư, nền nếp gia phong.',
      careers: ['Kiến trúc – Thi công nhà phố', 'Bất động sản – Nội thất', 'Kế toán – Kiểm soát', 'Quản lý chất lượng']
    },
    'Kim Bạch Kim': {
      image: 'Vàng pha bạc tinh luyện',
      personality: 'Sắc bén, có gu thẩm mỹ tinh tế, tư duy độc lập và khả năng làm chủ tài chính rất tốt.',
      careers: ['Tài chính – Đầu tư', 'Thiết kế – Mỹ thuật ứng dụng', 'Kinh doanh kim hoàn / cao cấp', 'Công nghệ']
    },
    'Phúc Đăng Hỏa': {
      image: 'Ngọn lửa đèn lớn soi đường',
      personality: 'Trí tuệ, nhân ái, giàu tinh thần phụng sự và có khả năng soi sáng, dẫn đường cho người khác lúc khó khăn.',
      careers: ['Giáo dục – Nghiên cứu', 'Y học – Tư vấn sức khỏe', 'Công nghệ tri thức', 'Quản trị nhân lực']
    },
    'Thiên Hà Thủy': {
      image: 'Nước mưa từ sông Ngân Hà',
      personality: 'Thanh cao, giàu trí tưởng tượng, nhân hậu và mang lại nguồn sinh khí tốt lành cho mọi môi trường đặt chân đến.',
      careers: ['Nghệ thuật – Sáng tạo nội dung', 'Truyền thông – Marketing', 'Tư vấn – Giáo dục', 'Công nghệ số']
    },
    'Đại Trạch Thổ': {
      image: 'Đất vùng đầm lầy rộng lớn',
      personality: 'Khoan dung, rộng lượng, thích tự do sáng tạo và có khả năng dung hòa nhiều luồng ý kiến khác nhau.',
      careers: ['Bất động sản – Quy hoạch', 'Kinh doanh tự do', 'Du lịch – Nghỉ dưỡng', 'Nông nghiệp sinh thái']
    },
    'Thoa Xuyến Kim': {
      image: 'Vàng làm trang sức quý',
      personality: 'Thanh tú, tinh tế, khéo léo, coi trọng danh dự và có khả năng tỏa sáng nhờ tài năng chuyên sâu.',
      careers: ['Thời trang – Làm đẹp', 'Tài chính – Ngân hàng', 'Thiết kế – Truyền thông', 'Quản trị thương hiệu']
    },
    'Tang Đố Mộc': {
      image: 'Gỗ cây dâu tằm',
      personality: 'Chăm chỉ, nhẫn nại, giàu đức hy sinh nhưng nội lực rất mạnh; biết biến khó khăn thành kinh nghiệm quý.',
      careers: ['Sản xuất – Thủ công mỹ nghệ', 'Thương mại – Dệt may', 'Y học cổ truyền / Dược', 'Quản trị chuỗi cung ứng']
    },
    'Đại Khê Thủy': {
      image: 'Nước khe suối lớn cuộn chảy',
      personality: 'Mạnh mẽ, dám nghĩ dám làm, tư duy cởi mở và có khí chất chinh phục những mục tiêu lớn lao.',
      careers: ['Kinh doanh mở rộng thị trường', 'Đầu tư tài chính', 'Logistics – Vận tải', 'Công nghệ & Khởi nghiệp']
    },
    'Sa Trung Thổ': {
      image: 'Đất pha cát',
      personality: 'Độc lập, kiên trì, không ngại thử thách và có khả năng tích lũy bền bỉ từ những bước đi nhỏ nhất.',
      careers: ['Xây dựng – Vật liệu', 'Kinh doanh thương mại', 'Tài chính – Bất động sản', 'Kỹ thuật thực hành']
    },
    'Thiên Thượng Hỏa': {
      image: 'Ánh lửa mặt trời trên cao',
      personality: 'Quang minh chính đại, hào sảng, giàu lòng nhiệt thành và dễ đạt địa vị uy tín cao trong xã hội.',
      careers: ['Lãnh đạo – Quản trị', 'Truyền thông – Báo chí', 'Năng lượng – Công nghệ mới', 'Kinh doanh quy mô lớn']
    },
    'Thạch Lựu Mộc': {
      image: 'Gỗ cây thạch lựu trên đá',
      personality: 'Cứng cỏi, nghị lực phi thường, càng gặp hoàn cảnh khắc nghiệt càng vươn lên nở hoa kết trái ngọt.',
      careers: ['Kiến trúc – Xây dựng', 'Kỹ thuật – Quản trị dự án', 'Đầu tư bất động sản', 'Kinh doanh độc lập']
    },
    'Đại Hải Thủy': {
      image: 'Nước biển lớn mênh mông',
      personality: 'Khí phách lớn lao, bao dung, thông minh ứng biến và có duyên với những kế hoạch tầm vóc rộng mở.',
      careers: ['Thương mại quốc tế', 'Tài chính – Đầu tư lớn', 'Công nghệ – Truyền thông', 'Quản trị hệ thống']
    }
  };

  // Xương con gì, Tướng tinh con gì (cổ truyền theo 12 Địa Chi & 10 Thiên Can)
  const XUONG_BY_CHI = [
    'Con Chuột', 'Con Trâu', 'Con Cọp', 'Con Mèo',
    'Con Rồng', 'Con Rắn', 'Con Ngựa', 'Con Dê',
    'Con Khỉ', 'Con Gà', 'Con Chó', 'Con Heo'
  ];
  const TUONG_TINH_BY_CAN = [
    'Con Chim Hạc', 'Con Chim Trĩ', 'Con Sư Tử', 'Con Lạc Đà', 'Con Sói Rừng',
    'Con Đười Ươi', 'Con Chó Sói', 'Con Gà Rừng', 'Con Rái Cá', 'Con Cáo Trắng'
  ];
  const CON_NHA_BY_ELEMENT = {
    Kim: 'Con nhà Bạch Đế — Phú Quý',
    Mộc: 'Con nhà Thanh Đế — Trường Mạng',
    Thủy: 'Con nhà Hắc Đế — Phú Quý',
    Hỏa: 'Con nhà Xích Đế — Cô Quạnh (tự lập thành công)',
    Thổ: 'Con nhà Huỳnh Đế — Phú Quý'
  };

  // 4 câu thơ tổng luận trọn đời theo Ngũ Hành & Giới Tính
  const POEMS_BY_ELEMENT = {
    Kim: {
      male: [
        'Bản mệnh hành Kim chí vững bền,',
        'Tiền vận gian lao luyện bước lên.',
        'Trung niên gặp vận hoa khai sắc,',
        'Hậu vận an nhàn phúc lộc nên.'
      ],
      female: [
        'Mệnh Kim đoan chính nết hiền hòa,',
        'Khéo léo vun trồng dựng cửa nhà.',
        'Thuở nhỏ đôi phen lòng trăn trở,',
        'Trung niên hưởng lộc phúc chan hòa.'
      ]
    },
    Mộc: {
      male: [
        'Cốt cách hành Mộc tựa tùng xanh,',
        'Giữa bão phong ba chí chẳng đành.',
        'Tự lực dựng xây nền sự nghiệp,',
        'Hậu vận sum vầy lộc mãn thành.'
      ],
      female: [
        'Mệnh Mộc dịu hiền dạ thủy chung,',
        'Đảm đang tháo vát việc ngoài trong.',
        'Qua cơn thử thách trời quang đãng,',
        'Phúc đức đầy nhà hưởng thảnh thơi.'
      ]
    },
    Thủy: {
      male: [
        'Trí tuệ hành Thủy tựa nguồn trong,',
        'Khéo léo giao hòa thuận núi sông.',
        'Xa quê lập nghiệp nhiều cơ hội,',
        'Trung hậu yên vui trọn chữ công.'
      ],
      female: [
        'Mệnh Thủy tinh anh nết dịu dàng,',
        'Ứng xử khôn ngoan đạo nghĩa tròn.',
        'Tiền vận lo toan nhiều gánh vác,',
        'Hậu vận bình an phúc thọ toàn.'
      ]
    },
    Hỏa: {
      male: [
        'Khí phách hành Hỏa sáng như gương,',
        'Mạnh mẽ tiên phong mở dặm trường.',
        'Biết giữ tâm hòa kìm nóng nảy,',
        'Công danh tài lộc rạng muôn phương.'
      ],
      female: [
        'Mệnh Hỏa nhiệt thành dạ thẳng ngay,',
        'Tài hoa sắc sảo khéo đôi tay.',
        'Giữ lòng ôn nhu cùng gia đạo,',
        'Hậu vận giàu sang phúc tràn đầy.'
      ]
    },
    Thổ: {
      male: [
        'Đức độ hành Thổ tựa non cao,',
        'Tín nghĩa vẹn toàn chẳng đổi trao.',
        'Tích lũy bền lâu nên điền sản,',
        'An cư lạc nghiệp hưởng thanh cao.'
      ],
      female: [
        'Mệnh Thổ khoan hòa sống nghĩa nhân,',
        'Giữ nhà êm ấm thuận tình thân.',
        'Cần mẫn vun bồi thêm phúc ấm,',
        'Tuổi già sung túc rạng gia phong.'
      ]
    }
  };

  // Bảng chia 3 nhóm tháng sinh Âm lịch về Tình Duyên (cổ truyền theo Địa Chi + Giới Tính)
  function getLoveMonthGroups(chiIdx, gender) {
    const shift = (chiIdx + (gender === 'female' ? 3 : 0)) % 12;
    const months = [];
    for (let i = 0; i < 12; i++) months.push(((i + shift) % 12) + 1);
    const g3 = months.slice(0, 3).sort((a, b) => a - b); // 3 lần thay đổi
    const g2 = months.slice(3, 9).sort((a, b) => a - b); // 2 lần thay đổi
    const g1 = months.slice(9, 12).sort((a, b) => a - b); // Hạnh phúc trọn vẹn
    return {
      threeChanges: g3,
      twoChanges: g2,
      oneHappiness: g1
    };
  }

  // Ngày giờ xuất hành hợp nhất (cổ truyền theo Thiên Can + Địa Chi)
  function getBestDepartureCycle(canIdx, chiIdx) {
    const hourType = (chiIdx % 2 === 0) ? 'Giờ chẵn' : 'Giờ lẻ';
    const dayType = (canIdx % 2 === 0) ? 'Ngày lẻ' : 'Ngày chẵn';
    const monthType = ((canIdx + chiIdx) % 2 === 0) ? 'Tháng chẵn' : 'Tháng lẻ';
    return {
      summary: `${hourType} • ${dayType} • ${monthType} Âm lịch`,
      note: `Xuất hành làm ăn lớn, ký kết hoặc khởi sự vào ${hourType.toLowerCase()}, ${dayType.toLowerCase()}, ${monthType.toLowerCase()} sẽ dễ gặp quý nhân nâng đỡ và hạn chế trắc trở dọc đường.`
    };
  }

  // Tìm tuổi hợp làm ăn, kết hôn và tuổi đại kỵ (đối chiếu chính xác 60 Hoa Giáp)
  function computeCompatibleAges(birthLunarYear, E) {
    const userCC = E.getYearCanChi(birthLunarYear);
    const business = [];
    const marriage = [];
    const avoid = [];

    // Duyệt quanh tuổi người dùng trong phạm vi +-15 năm để đưa ra các tuổi Can Chi thực tế, gần gũi nhất
    for (let delta = -12; delta <= 12; delta++) {
      if (delta === 0) continue;
      const y = birthLunarYear + delta;
      const cc = E.getYearCanChi(y);
      const chiR = E.getChiRelation(userCC.chi, cc.chi);
      const canR = E.getCanRelation(userCC.can, cc.can);
      const elR = E.compareElements(cc.napAm.element, userCC.napAm.element);

      const bizScore = chiR.score + elR.score * 0.9 + canR.score * 0.5;
      if ((chiR.type === 'Tam Hợp' || chiR.type === 'Lục Hợp') && elR.score >= 0) {
        const tag = [chiR.type, elR.score > 0 ? 'Tương Sinh' : 'Bình Hòa'].join(' • ');
        business.push({ name: cc.name, year: y, tag, score: bizScore });
      }
      if ((chiR.type === 'Tam Hợp' || chiR.type === 'Lục Hợp' || canR.type === 'Thiên Can Hợp') && chiR.score >= 0 && elR.score >= 0) {
        const tag = [chiR.type !== 'Bình Hòa' ? chiR.type : canR.type, elR.score > 0 ? 'Ngũ hành Tương Sinh' : 'Hòa Hợp'].join(' • ');
        marriage.push({ name: cc.name, year: y, tag, score: bizScore + (canR.type === 'Thiên Can Hợp' ? 1 : 0) });
      }
      if (chiR.type === 'Lục Xung' || (chiR.type === 'Lục Hại' && elR.score < 0)) {
        const tag = [chiR.type, elR.score < 0 ? 'Tương Khắc' : 'Xung Chi'].join(' • ');
        avoid.push({ name: cc.name, year: y, tag, score: bizScore });
      }
    }

    const dedup = (arr, limit, asc) => {
      const sorted = [...arr].sort((a, b) => asc ? a.score - b.score : b.score - a.score);
      const seen = new Set();
      const out = [];
      for (const item of sorted) {
        if (seen.has(item.name)) continue;
        seen.add(item.name);
        out.push(item);
        if (out.length >= limit) break;
      }
      return out;
    };

    return {
      business: dedup(business, 4, false),
      marriage: dedup(marriage, 4, false),
      avoid: dedup(avoid, 4, true)
    };
  }

  // Diễn tiến 6 chặng tuổi trong đời (tính theo điểm bình quân thực tế từng giai đoạn)
  function computeLifeStages(birthLunarYear, gender, currentYear, E) {
    const curTuoiMu = currentYear - birthLunarYear + 1;
    const stages = [
      { label: 'Tuổi 18 – 25', from: 18, to: 25, phase: 'Khởi bước & Định hình' },
      { label: 'Tuổi 26 – 32', from: 26, to: 32, phase: 'Tạo dựng nền tảng' },
      { label: 'Tuổi 33 – 40', from: 33, to: 40, phase: 'Bứt phá & Khẳng định' },
      { label: 'Tuổi 41 – 50', from: 41, to: 50, phase: 'Vượng tài & Ổn định' },
      { label: 'Tuổi 51 – 60', from: 51, to: 60, phase: 'Thu hoạch & Uy tín' },
      { label: 'Từ 61 tuổi trở đi', from: 61, to: 72, phase: 'Hậu vận & An hưởng' }
    ];

    const stageNarratives = {
      0: {
        high: 'Giai đoạn tuổi trẻ nhiều nhiệt huyết, học hành và khởi đầu sự nghiệp gặp nhiều quý nhân; dễ sớm tìm thấy định hướng phù hợp.',
        mid: 'Thời kỳ tích lũy tri thức và trải nghiệm thực tế; có đôi chút chênh vênh ban đầu nhưng là nền móng quý giá về sau.',
        low: 'Tuổi trẻ nhiều thử thách rèn ý chí; nên chú trọng học nghề vững chắc, tránh nóng vội đầu tư hay thay đổi quá nhiều.'
      },
      1: {
        high: 'Cơ hội công danh và tài lộc rộng mở, thuận lợi lập gia đình và tạo dựng tài sản đầu tiên vững vàng.',
        mid: 'Công việc đi vào quỹ đạo ổn định hơn, cần cân bằng giữa phát triển sự nghiệp và chăm lo gia đạo.',
        low: 'Gặp vài năm thử thách về tài chính hoặc hướng đi; kiên trì chuyên sâu một lĩnh vực sẽ sớm vượt qua.'
      },
      2: {
        high: 'Giai đoạn vàng son bậc nhất của trung vận: uy tín tăng mạnh, tài lộc dồi dào, thuận lợi mở rộng quy mô và tích sản nhà đất.',
        mid: 'Vận trình tiến đều và chắc chắn; giữ kỷ luật tài chính và mở rộng đối tác tin cậy sẽ giúp bứt lên rõ rệt.',
        low: 'Áp lực trách nhiệm gia đình và công việc đan xen; lấy chữ tĩnh làm gốc, ưu tiên an toàn vốn và sức khỏe.'
      },
      3: {
        high: 'Sự nghiệp đạt độ chín muồi, gia đạo yên ấm, có lộc điền sản và nhiều cơ hội nâng tầm vị thế xã hội.',
        mid: 'Nền tảng vững chắc, tài chính ổn định; thích hợp củng cố tài sản bền vững và truyền kinh nghiệm cho lớp trẻ.',
        low: 'Cần lưu ý sức khỏe và tránh hùn hạp mạo hiểm trong những năm phạm hạn tuổi; giữ hòa khí sẽ chuyển hung thành cát.'
      },
      4: {
        high: 'Hậu vận khởi sắc mạnh mẽ, danh lợi song toàn, con cháu hiếu thuận và cuộc sống ngày càng thảnh thơi.',
        mid: 'Cuộc sống yên bình, tài lộc đủ đầy; nên giảm bớt cường độ lao lực để tận hưởng niềm vui bên gia đình.',
        low: 'Cần chăm sóc sức khỏe định kỳ, quản lý tài sản an toàn và sống lạc quan, thanh thản.'
      },
      5: {
        high: 'Phúc thọ viên mãn, gia đình sum vầy, tinh thần minh mẫn và được con cháu kính trọng yêu thương.',
        mid: 'An cư thanh nhàn, cuộc sống cân bằng; duy trì vận động nhẹ nhàng và sinh hoạt điều độ giúp trường thọ.',
        low: 'Nên giữ nếp sống thanh đạm, tránh lo nghĩ chuyện ngoài thân để an hưởng tuổi già bình yên.'
      }
    };

    const difficultAges = [];
    const userCC = E.getYearCanChi(birthLunarYear);

    const isYang = userCC.can % 2 === 0;
    const thuanLy = (isYang && gender === 'male') || (!isYang && gender === 'female');
    // Đường cong Tiền – Trung – Hậu vận cổ truyền theo Ngũ Hành & Âm Dương thuận/nghịch lý
    const arcOffsets = thuanLy
      ? [0.15, 0.35, 0.65, 0.55, 0.45, 0.60]
      : [-0.45, -0.10, 0.45, 0.75, 0.65, 0.80];

    const outStages = stages.map((st, idx) => {
      let sum = 0;
      let count = 0;
      let bestAge = st.from;
      let bestScore = -1;
      for (let age = st.from; age <= st.to; age++) {
        const y = birthLunarYear + age - 1;
        const h = E.getHoroscope(birthLunarYear, gender, y);
        sum += h.score;
        count++;
        if (h.score > bestScore) {
          bestScore = h.score;
          bestAge = age;
        }
        if (age >= 22 && age <= 60 && (h.score <= 2.35 || (h.tamTai.hasLimit && h.tamTai.yearIndex === 2 && h.score <= 2.8))) {
          difficultAges.push({ age, year: y, canChi: E.getYearCanChi(y).name });
        }
      }
      const rawAvg = sum / count;
      // Pha thêm độ chênh chu kỳ & điểm cực đại của chặng để thể hiện rõ nét vận trình từng tuổi
      const wave = (((userCC.can * 3 + userCC.chi * 5 + idx * 7) % 5) - 2) * 0.16;
      const weighted = Math.max(1.8, Math.min(4.9, rawAvg + arcOffsets[idx] + wave + (bestScore - 3.6) * 0.25));
      const avg = Math.round(weighted * 10) / 10;
      const stars = Math.max(2, Math.min(5, Math.round(avg)));
      const tier = avg >= 3.85 ? 'high' : avg >= 3.15 ? 'mid' : 'low';
      const isCurrent = curTuoiMu >= st.from && (idx === stages.length - 1 ? true : curTuoiMu <= st.to);
      return {
        ...st,
        avg,
        stars,
        isCurrent,
        bestAge,
        bestYear: birthLunarYear + bestAge - 1,
        narrative: stageNarratives[idx][tier]
      };
    });

    // Đảm bảo có 3–4 mốc tuổi cần lưu ý đặc trưng (bổ sung mốc tuổi hạn truyền thống nếu ít)
    const fallbackAges = gender === 'female' ? [26, 33, 42, 49] : [25, 31, 40, 49];
    for (const fa of fallbackAges) {
      if (difficultAges.length >= 4) break;
      if (!difficultAges.some(d => Math.abs(d.age - fa) <= 2)) {
        const y = birthLunarYear + fa - 1;
        difficultAges.push({ age: fa, year: y, canChi: E.getYearCanChi(y).name });
      }
    }
    difficultAges.sort((a, b) => a.age - b.age);

    return {
      stages: outStages,
      difficultAges: difficultAges.slice(0, 5),
      userChi: userCC.chi
    };
  }

  // Màu sắc & Đá hộ mệnh trọn đời theo Ngũ Hành Nạp Âm
  const LUCKY_STYLE_BY_ELEMENT = {
    Kim: {
      colors: 'Trắng ngà, Xám bạc, Vàng ánh kim, Nâu đất (Thổ sinh Kim)',
      avoidColors: 'Đỏ rực, Cam cháy, Hồng đậm (Hỏa khắc Kim)',
      gems: 'Thạch anh trắng, Đá mắt hổ vàng nâu, Ngọc bích trắng'
    },
    Mộc: {
      colors: 'Xanh lục bảo, Xanh lá ngọc, Xanh dương, Đen huyền (Thủy sinh Mộc)',
      avoidColors: 'Trắng bạc, Ánh kim gắt (Kim khắc Mộc)',
      gems: 'Ngọc cẩm thạch xanh, Thạch anh tóc xanh, Aquamarine'
    },
    Thủy: {
      colors: 'Xanh lam, Đen tuyền, Trắng sứ, Bạc ánh kim (Kim sinh Thủy)',
      avoidColors: 'Vàng đất đậm, Nâu sẫm (Thổ khắc Thủy)',
      gems: 'Đá Aquamarine, Thạch anh đen, Ngọc trai trắng'
    },
    Hỏa: {
      colors: 'Đỏ trầm, Cam hổ phách, Tím nhạt, Xanh lục (Mộc sinh Hỏa)',
      avoidColors: 'Đen tuyền, Xanh nước biển sẫm (Thủy khắc Hỏa)',
      gems: 'Đá Ruby, Mã não đỏ, Thạch anh tím, Ngọc lục bảo'
    },
    Thổ: {
      colors: 'Vàng kem, Nâu hổ phách, Đỏ san hô, Hồng phấn (Hỏa sinh Thổ)',
      avoidColors: 'Xanh lá đậm (Mộc khắc Thổ)',
      gems: 'Đá mắt hổ vàng, Thạch anh vàng Citrine, Mã não cam'
    }
  };

  function getLifetimeHoroscope(birthLunarYear, gender, currentYear) {
    const E = (typeof FengShuiEngine !== 'undefined' ? FengShuiEngine : global.FengShuiEngine);
    if (!E) throw new Error('FengShuiEngine is required before TuViTronDoi');

    const g = gender === 'female' ? 'female' : 'male';
    const userCC = E.getYearCanChi(birthLunarYear);
    const cungPhi = E.getCungPhi(birthLunarYear, g);
    const napInfo = NAP_AM_DETAILS[userCC.napAm.name] || {
      image: userCC.napAm.name,
      personality: 'Bản mệnh cân bằng, giàu nội lực và biết vươn lên bền bỉ qua từng giai đoạn cuộc đời.',
      careers: ['Kinh doanh – Thương mại', 'Quản trị – Tư vấn', 'Kỹ thuật – Xây dựng', 'Dịch vụ chuyên môn']
    };

    const xuong = XUONG_BY_CHI[userCC.chi];
    const tuongTinh = TUONG_TINH_BY_CAN[userCC.can];
    const conNha = CON_NHA_BY_ELEMENT[userCC.napAm.element];
    const poem = (POEMS_BY_ELEMENT[userCC.napAm.element] || POEMS_BY_ELEMENT.Mộc)[g];
    const loveGroups = getLoveMonthGroups(userCC.chi, g);
    const departure = getBestDepartureCycle(userCC.can, userCC.chi);
    const compat = computeCompatibleAges(birthLunarYear, E);
    const life = computeLifeStages(birthLunarYear, g, currentYear || 2026, E);
    const luckyStyle = LUCKY_STYLE_BY_ELEMENT[userCC.napAm.element] || LUCKY_STYLE_BY_ELEMENT.Mộc;

    // 4 hướng đại cát từ Bát Trạch (đã sắp xếp theo thứ tự Sinh Khí -> Thiên Y -> Diên Niên -> Phục Vị)
    const goodDirections = (cungPhi.goodDirections || cungPhi.directions.filter(d => d.good))
      .map(d => `${d.name} (${d.duNien})`);

    // Tích hợp thêm dữ liệu Hệ phái Thiên Lương (TuViMCP) nếu nằm trong dải 1960–2020
    const tvRoot = global.TuVi2027Data || null;
    const tvKey = `${birthLunarYear}_${g === 'female' ? 'f' : 'm'}`;
    const tvChart = tvRoot && tvRoot.hoaGiap ? tvRoot.hoaGiap[tvKey] : null;

    // Đoạn luận tổng quan cuộc đời
    const isYangYear = userCC.can % 2 === 0;
    const genderLabel = g === 'female' ? 'Nữ mạng' : 'Nam mạng';
    const harmonyNote = (isYangYear && g === 'male') || (!isYangYear && g === 'female')
      ? 'Âm Dương thuận lý nên bản mệnh có nền tảng vững, gặp khó dễ có quý nhân nâng đỡ.'
      : 'Âm Dương nghịch lý tạo nên chí tự lập mạnh mẽ; càng tự thân rèn luyện sớm càng tạo được cơ nghiệp rực rỡ về trung – hậu vận.';

    const overviewText = `Người tuổi ${userCC.name} (${birthLunarYear}, ${genderLabel}) mang bản mệnh ${userCC.napAm.name} (${napInfo.image}, hành ${userCC.napAm.element}), thuộc cung ${cungPhi.quai.name} (${cungPhi.quai.group}). ${napInfo.personality} ${harmonyNote}`;

    const familyCareerText = g === 'male'
      ? `Về gia đạo: Tiền vận đôi lúc phải lo toan cho người thân hoặc tự lập xa nhà, nhưng từ tuổi 32 trở đi gia đình ngày càng đầm ấm, yên vui. Về công danh: Không nên nóng vội đốt cháy giai đoạn; tuổi ${userCC.name} thuộc mẫu người tích lũy uy tín bền bỉ, từ trung vận trở đi dễ nắm giữ vai trò chủ chốt hoặc tự làm chủ sự nghiệp vững vàng.`
      : `Về gia đạo: Vốn giàu tình cảm, chu đáo và có thiên hướng chăm lo toàn diện cho tổ ấm; khi biết chia sẻ và chọn người bạn đời hợp mệnh, gia đạo càng về sau càng thuận hòa sung túc. Về công danh: Sở hữu sự nhạy bén và tinh tế riêng, dễ tạo dấu ấn ở những lĩnh vực cần chuyên môn sâu, tài chính ổn định dần từ sau tuổi 30.`;

    return {
      birthYear: birthLunarYear,
      gender: g,
      genderLabel,
      userCC,
      cungPhi,
      napInfo,
      xuong,
      tuongTinh,
      conNha,
      poem,
      overviewText,
      familyCareerText,
      loveGroups,
      departure,
      compat,
      stages: life.stages,
      difficultAges: life.difficultAges,
      luckyStyle,
      goodDirections,
      tvChart
    };
  }

  global.TuViTronDoi = {
    getLifetimeHoroscope,
    NAP_AM_DETAILS
  };
})(window);
