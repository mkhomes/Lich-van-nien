/**
 * ============================================================================
 * KHO VĂN HÓA DÂN GIAN VIỆT NAM CHO LỊCH TỜ (LỊCH BLOC)
 * 64+ Ca dao – Tục ngữ – Danh ngôn & 24+ cặp Câu đối (Vế Xuất – Vế Đối)
 * Tự động ưu tiên theo dịp Lễ / Tết và thay đổi theo từng ngày Julian (JD).
 * ============================================================================
 */

const VietnameseFolklore = (() => {
  // 1. Ca dao – Tục ngữ – Danh ngôn ngày thường (64 câu chọn lọc chuẩn mực)
  const DAILY_QUOTES = [
    // Gia đình & Hiếu nghĩa
    { type: 'Ca dao', text: 'Công cha như núi Thái Sơn,\nNghĩa mẹ như nước trong nguồn chảy ra.', source: 'Ca dao Việt Nam' },
    { type: 'Ca dao', text: 'Anh em như thể chân tay,\nRách lành đùm bọc, dở hay đỡ đần.', source: 'Ca dao Việt Nam' },
    { type: 'Ca dao', text: 'Thuận vợ thuận chồng tát biển Đông cũng cạn.', source: 'Tục ngữ Việt Nam' },
    { type: 'Ca dao', text: 'Cây có cội mới trổ cành xanh ngọn,\nNước có nguồn mới bủa khắp rạch sông.', source: 'Ca dao Việt Nam' },
    { type: 'Ca dao', text: 'Chim có tổ, người có tông,\nNhư cây có cội, như sông có nguồn.', source: 'Ca dao Việt Nam' },
    { type: 'Tục ngữ', text: 'Uống nước nhớ nguồn, ăn quả nhớ kẻ trồng cây.', source: 'Tục ngữ Việt Nam' },
    { type: 'Ca dao', text: 'Bầu ơi thương lấy bí cùng,\nTuy rằng khác giống nhưng chung một giàn.', source: 'Ca dao Việt Nam' },
    { type: 'Ca dao', text: 'Nhiễu điều phủ lấy giá gương,\nNgười trong một nước phải thương nhau cùng.', source: 'Ca dao Việt Nam' },
    { type: 'Tục ngữ', text: 'Con có cha như nhà có nóc,\nCon không cha như nòng nọc đứt đuôi.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Một giọt máu đào hơn ao nước lã.', source: 'Tục ngữ Việt Nam' },
    { type: 'Ca dao', text: 'Đêm nằm nghĩ lại mà thương,\nCông cha nghĩa mẹ tựa dường biển khơi.', source: 'Ca dao Việt Nam' },
    { type: 'Tục ngữ', text: 'Gia hòa vạn sự hưng.', source: 'Ngạn ngữ Á Đông' },

    // An cư – Nhà cửa – Xây dựng – Lập nghiệp
    { type: 'Tục ngữ', text: 'An cư thì mới lạc nghiệp.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Nhà sạch thì mát, bát sạch ngon cơm.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Lấy vợ hiền hòa, làm nhà hướng Nam.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Tấc đất tấc vàng.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Có công mài sắt, có ngày nên kim.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Lửa thử vàng, gian nan thử sức.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Kiến tha lâu cũng đầy tổ.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Chớ thấy sóng cả mà ngã tay chèo.', source: 'Tục ngữ Việt Nam' },
    { type: 'Ca dao', text: 'Ai ơi đừng bỏ ruộng hoang,\nBao nhiêu tấc đất, tấc vàng bấy nhiêu.', source: 'Ca dao Việt Nam' },
    { type: 'Tục ngữ', text: 'Bán anh em xa, mua láng giềng gần.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Một cây làm chẳng nên non,\nBa cây chụm lại nên hòn núi cao.', source: 'Ca dao Việt Nam' },
    { type: 'Tục ngữ', text: 'Đất lành chim đậu.', source: 'Tục ngữ Việt Nam' },

    // Đạo làm người – Đức hạnh – Tâm an
    { type: 'Danh ngôn', text: 'Thiện căn ở tại lòng ta,\nChữ tâm kia mới bằng ba chữ tài.', source: 'Nguyễn Du — Truyện Kiều' },
    { type: 'Tục ngữ', text: 'Ở hiền gặp lành, gieo nhân nào gặt quả nấy.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Đói cho sạch, rách cho thơm.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Giấy rách phải giữ lấy lề.', source: 'Tục ngữ Việt Nam' },
    { type: 'Ca dao', text: 'Lời nói chẳng mất tiền mua,\nLựa lời mà nói cho vừa lòng nhau.', source: 'Ca dao Việt Nam' },
    { type: 'Tục ngữ', text: 'Một điều nhịn, chín điều lành.', source: 'Tục ngữ Việt Nam' },
    { type: 'Danh ngôn', text: 'Việc nhân nghĩa cốt ở yên dân.', source: 'Nguyễn Trãi — Bình Ngô Đại Cáo' },
    { type: 'Tục ngữ', text: 'Tốt gỗ hơn tốt nước sơn.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Cây ngay không sợ chết đứng.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Gần mực thì đen, gần đèn thì rạng.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Đức năng thắng số.', source: 'Ngạn ngữ Á Đông' },
    { type: 'Tục ngữ', text: 'Tâm bình thế giới bình.', source: 'Lời hay ý đẹp' },
    { type: 'Ca dao', text: 'Trong đầm gì đẹp bằng sen,\nLá xanh bông trắng lại chen nhị vàng.', source: 'Ca dao Việt Nam' },
    { type: 'Tục ngữ', text: 'Thương người như thể thương thân.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Một miếng khi đói bằng một gói khi no.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Lá lành đùm lá rách.', source: 'Tục ngữ Việt Nam' },

    // Học hành – Trí tuệ – Thời gian
    { type: 'Tục ngữ', text: 'Đi một ngày đàng, học một sàng khôn.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Học ăn, học nói, học gói, học mở.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Không thầy đố mày làm nên.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Học thầy không tày học bạn.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Một chữ cũng là thầy, nửa chữ cũng là thầy.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Ngọc càng mài càng sáng, vàng càng luyện càng trong.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Thời gian là vàng bạc.', source: 'Ngạn ngữ' },
    { type: 'Tục ngữ', text: 'Biết người biết ta, trăm trận trăm thắng.', source: 'Binh pháp cổ điển' },
    { type: 'Danh ngôn', text: 'Hiền tài là nguyên khí của quốc gia.', source: 'Thân Nhân Trung' },
    { type: 'Tục ngữ', text: 'Cần cù bù thông minh.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Thất bại là mẹ thành công.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Muốn sang thì bắc cầu kiều,\nMuốn con hay chữ thì yêu lấy thầy.', source: 'Ca dao Việt Nam' },

    // Thiên nhiên – Sức khỏe – Cuộc sống an nhiên
    { type: 'Ca dao', text: 'Chuồn chuồn bay thấp thì mưa,\nBay cao thì nắng, bay vừa thì râm.', source: 'Ca dao Việt Nam' },
    { type: 'Tục ngữ', text: 'Đêm tháng Năm chưa nằm đã sáng,\nNgày tháng Mười chưa cười đã tối.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Sức khỏe là vàng.', source: 'Ngạn ngữ' },
    { type: 'Tục ngữ', text: 'Một nụ cười bằng mười thang thuốc bổ.', source: 'Tục ngữ Việt Nam' },
    { type: 'Danh ngôn', text: 'Giữ tâm thanh thản là liều thuốc dưỡng sinh quý nhất.', source: 'Hải Thượng Lãn Ông' },
    { type: 'Tục ngữ', text: 'Ăn kỹ no lâu, cày sâu tốt lúa.', source: 'Tục ngữ Việt Nam' },
    { type: 'Tục ngữ', text: 'Mưa dầm thấm lâu.', source: 'Tục ngữ Việt Nam' },
    { type: 'Ca dao', text: 'Trăm năm bia đá thì mòn,\nNghìn năm bia miệng vẫn còn trơ trơ.', source: 'Ca dao Việt Nam' },
    { type: 'Ca dao', text: 'Đường đi khó không khó vì ngăn sông cách núi,\nMà khó vì lòng người ngại núi e sông.', source: 'Nguyễn Bá Học' },
    { type: 'Tục ngữ', text: 'Nhất tự vi sư, bán tự vi sư.', source: 'Ngạn ngữ Á Đông' },
    { type: 'Tục ngữ', text: 'Vạn sự khởi đầu nan, gian nan đừng vội nản.', source: 'Tục ngữ Việt Nam' },
    { type: 'Ca dao', text: 'Hoa thơm ai chẳng nâng niu,\nNgười khôn ai chẳng kính yêu mọi bề.', source: 'Ca dao Việt Nam' }
  ];

  // 2. 24 cặp Câu đối (Vế Xuất – Vế Đối) chia theo nhóm chủ đề & mùa
  const COUPLETS_SPRING = [
    { left: 'Xuân an khang đức tài như ý', right: 'Niên thịnh vượng phúc thọ vô biên', tag: 'Câu đối Tết' },
    { left: 'Tân niên hạnh phúc bình an tiến', right: 'Xuân nhật vinh hoa phú quý lai', tag: 'Câu đối Xuân' },
    { left: 'Thịt mỡ dưa hành câu đối đỏ', right: 'Cây nêu tràng pháo bánh chưng xanh', tag: 'Câu đối Tết cổ truyền' },
    { left: 'Trời thêm tuổi mới người thêm thọ', right: 'Xuân khắp dương gian phúc khắp nhà', tag: 'Câu đối Xuân' },
    { left: 'Phúc mãn đường niên tăng phú quý', right: 'Đức lưu quang nhật tiến vinh hoa', tag: 'Câu đối Phúc Đức' },
    { left: 'Đào mai khoe sắc đón xuân sang', right: 'Phúc lộc đầy nhà mừng năm mới', tag: 'Câu đối Tết' },
    { left: 'Cung chúc tân niên vạn sự thành', right: 'An khang thịnh vượng thiên niên phúc', tag: 'Câu đối Xuân' },
    { left: 'Niên niên như ý xuân an lạc', right: 'Tuế tuế bình an nhật cát tường', tag: 'Câu đối Tết' }
  ];

  const COUPLETS_GENERAL = [
    // Gia đạo – An cư – Nhà cửa (rất hợp tinh thần mk-xd.com)
    { left: 'Tích đức tu nhân thiên tải thịnh', right: 'An cư lạc nghiệp vạn niên hưng', tag: 'Câu đối An cư' },
    { left: 'Đất lành chim đậu phúc sinh tài', right: 'Nhà ấm người hòa lộc mãn đường', tag: 'Câu đối Gia đạo' },
    { left: 'Cửa rộng đón lành thêm vượng khí', right: 'Nhà yên tích thiện vững cơ đồ', tag: 'Câu đối Nhà cửa' },
    { left: 'Tổ tông công đức thiên niên thịnh', right: 'Tử hiếu tôn hiền vạn đại vinh', tag: 'Câu đối Hiếu nghĩa' },
    { left: 'Gia hòa vạn sự giai hưng thịnh', right: 'Tâm tĩnh bách niên tự thái bình', tag: 'Câu đối Gia đạo' },
    { left: 'Nhân nghĩa giữ bền muôn thuở sáng', right: 'Phúc lành vun đắp bốn mùa tươi', tag: 'Câu đối Phúc Đức' },
    // Tâm an – Đức hạnh – Trí tuệ
    { left: 'Tâm sáng như gương soi vạn vật', right: 'Đức dày tựa biển nạp trăm sông', tag: 'Câu đối Tu tâm' },
    { left: 'Tĩnh tâm đối cảnh sinh minh tuệ', right: 'Hòa khí đãi nhân kết thiện duyên', tag: 'Câu đối An nhiên' },
    { left: 'Cần kiệm lập thân nền vững chắc', right: 'Nhân từ xử thế phúc dài lâu', tag: 'Câu đối Lập thân' },
    { left: 'Vững chí bền gan vượt sóng gió', right: 'Sáng lòng ngay dạ đón hanh thông', tag: 'Câu đối Chí khí' },
    { left: 'Một chữ nhẫn tròn trăm mối thuận', right: 'Hai từ hiếu trọn vạn điều lành', tag: 'Câu đối Đạo đức' },
    { left: 'Sách mở trí khôn soi nẻo thiện', right: 'Tâm nuôi đức sáng rạng đường đời', tag: 'Câu đối Trí tuệ' }
  ];

  const COUPLETS_SEASON = {
    summer: [
      { left: 'Hạ chí sen hồng hương tỏa ngát', right: 'Tâm thanh gió mát phúc tràn đầy', tag: 'Câu đối Mùa Hạ' },
      { left: 'Nắng sớm bừng lên muôn sức sống', right: 'Cây xanh che bóng vạn bình an', tag: 'Câu đối Mùa Hạ' }
    ],
    autumn: [
      { left: 'Thu sang trăng sáng soi thềm ngọc', right: 'Cúc nở hương thanh ấm cửa nhà', tag: 'Câu đối Mùa Thu' },
      { left: 'Gió thu nhẹ thổi lòng thanh thản', right: 'Lộc biếc đơm hoa phúc đủ đầy', tag: 'Câu đối Mùa Thu' }
    ],
    winter: [
      { left: 'Đông hàn tuyết điểm thêm thanh khiết', right: 'Bếp ấm sum vầy trọn bình an', tag: 'Câu đối Mùa Đông' },
      { left: 'Cuối năm tĩnh lặng gom thành quả', right: 'Đón tiết xuân sang mở vận lành', tag: 'Câu đối Mùa Đông' }
    ]
  };

  // 3. Ca dao & Câu đối đặc trưng theo đúng Ngày Lễ / Tết
  const HOLIDAY_SPECIALS = {
    'Mùng 1 Tết Nguyên Đán': {
      quote: { type: 'Ca dao Tết', text: 'Mùng một Tết cha, mùng hai Tết mẹ,\nMùng ba Tết thầy, trọn nghĩa vẹn tình.', source: 'Ca dao Việt Nam' },
      couplet: COUPLETS_SPRING[0]
    },
    'Mùng 2 Tết Nguyên Đán': {
      quote: { type: 'Thơ Xuân', text: 'Thịt mỡ, dưa hành, câu đối đỏ,\nCây nêu, tràng pháo, bánh chưng xanh.', source: 'Câu đối Tết cổ truyền' },
      couplet: COUPLETS_SPRING[2]
    },
    'Mùng 3 Tết Nguyên Đán': {
      quote: { type: 'Ca dao Tết', text: 'Xuân về hoa nở khắp muôn nơi,\nPhúc lộc an khang đến mọi người.', source: 'Chúc Xuân cổ truyền' },
      couplet: COUPLETS_SPRING[3]
    },
    'Tết Ông Công Ông Táo': {
      quote: { type: 'Ca dao', text: 'Hai mươi ba tháng Chạp đưa ông,\nCá chép hóa rồng vượt vũ môn.', source: 'Dân gian Việt Nam' },
      couplet: { left: 'Bếp lửa ấm êm giữ hòa khí', right: 'Táo Quân tâu phúc đón xuân lành', tag: 'Câu đối Ông Táo' }
    },
    'Tất Niên': {
      quote: { type: 'Ca dao', text: 'Dù ai đi ngược về xuôi,\nChiều ba mươi Tết nhớ nồi bánh chưng.', source: 'Ca dao Việt Nam' },
      couplet: { left: 'Tống cựu nghênh tân trừ phiền muộn', right: 'Đoàn viên sum họp đón cát tường', tag: 'Câu đối Giao Thừa' }
    },
    'Tết Nguyên Tiêu': {
      quote: { type: 'Tục ngữ', text: 'Cúng quanh năm không bằng Rằm tháng Giêng.', source: 'Tục ngữ Việt Nam' },
      couplet: { left: 'Thượng Nguyên trăng rạng soi phúc trạch', right: 'Đầu xuân tâm sáng mở tài hoa', tag: 'Câu đối Nguyên Tiêu' }
    },
    'Giỗ Tổ Hùng Vương': {
      quote: { type: 'Ca dao', text: 'Dù ai đi ngược về xuôi,\nNhớ ngày Giỗ Tổ mùng mười tháng ba.', source: 'Ca dao Việt Nam' },
      couplet: { left: 'Cây có cội ngàn năm xanh lá', right: 'Nước có nguồn vạn thuở chảy xuôi', tag: 'Câu đối Giỗ Tổ' }
    },
    'Tết Thanh Minh': {
      quote: { type: 'Danh ngôn', text: 'Thanh minh trong tiết tháng ba,\nLễ là tảo mộ, hội là đạp thanh.', source: 'Nguyễn Du — Truyện Kiều' },
      couplet: { left: 'Uống nước nhớ nguồn ơn tiên tổ', right: 'Vun cây bồi gốc phúc cháu con', tag: 'Câu đối Thanh Minh' }
    },
    'Tết Đoan Ngọ': {
      quote: { type: 'Ca dao', text: 'Tháng Năm ngày tết Đoan Dương,\nRượu nếp trái ngọt thơm hương đất trời.', source: 'Dân gian Việt Nam' },
      couplet: { left: 'Đoan Ngọ nắng trong trừ chướng khí', right: 'Mùa hè quả ngọt dưỡng an khang', tag: 'Câu đối Đoan Ngọ' }
    },
    'Lễ Vu Lan': {
      quote: { type: 'Ca dao', text: 'Đi khắp thế gian không ai tốt bằng mẹ,\nGánh nặng cuộc đời không ai khổ bằng cha.', source: 'Ca dao Việt Nam' },
      couplet: { left: 'Biển rộng trời cao ơn sinh dưỡng', right: 'Tâm thành hiếu đạo sáng muôn đời', tag: 'Câu đối Vu Lan' }
    },
    'Tết Trung Thu': {
      quote: { type: 'Ca dao', text: 'Thùng thình thùng thình trống rộn ràng ngoài đình,\nCó con sư tử vui múa quanh vòng quanh.', source: 'Đồng dao Trung Thu' },
      couplet: { left: 'Trăng tròn tháng Tám ngời nhân thế', right: 'Bánh ngọt trà thơm ấm đoàn viên', tag: 'Câu đối Trung Thu' }
    },
    'Tết Dương Lịch': {
      quote: { type: 'Lời chúc', text: 'Khởi đầu năm mới tâm an lạc,\nMở lối thành công vạn sự lành.', source: 'Lời hay đầu năm' },
      couplet: { left: 'Năm mới khởi hành thêm vững bước', right: 'Ngày lành mở vận trọn hanh thông', tag: 'Câu đối Năm Mới' }
    },
    'Giáng Sinh': {
      quote: { type: 'Lời chúc', text: 'Giữa mùa đông lạnh, lòng nhân ái và sự sẻ chia là ngọn lửa ấm áp nhất.', source: 'Lời hay mùa lễ hội' },
      couplet: { left: 'Đông lành an ấm tình thân ái', right: 'Đêm sáng sao ngời phúc bình yên', tag: 'Câu đối Mùa Đông' }
    }
  };

  function getDailyFolklore(dd, mm, yy, lunar, seasonId, holidays = [], offset = 0) {
    // 1. Check exact holiday match first when offset === 0
    if (offset === 0 && holidays && holidays.length) {
      for (const h of holidays) {
        for (const key of Object.keys(HOLIDAY_SPECIALS)) {
          if (h.name.includes(key)) {
            return HOLIDAY_SPECIALS[key];
          }
        }
      }
    }

    const seed = (lunar.jd || 2461404) + offset;
    const quoteIdx = ((seed % DAILY_QUOTES.length) + DAILY_QUOTES.length) % DAILY_QUOTES.length;
    const quote = DAILY_QUOTES[quoteIdx];

    // Pick couplet pool matching season
    let coupletPool;
    if (seasonId === 'spring') {
      coupletPool = COUPLETS_SPRING;
    } else if (COUPLETS_SEASON[seasonId]) {
      coupletPool = [...COUPLETS_GENERAL, ...COUPLETS_SEASON[seasonId]];
    } else {
      coupletPool = COUPLETS_GENERAL;
    }
    const cIdx = (((seed + 7) % coupletPool.length) + coupletPool.length) % coupletPool.length;

    return {
      quote,
      couplet: coupletPool[cIdx]
    };
  }

  return {
    DAILY_QUOTES,
    COUPLETS_SPRING,
    COUPLETS_GENERAL,
    COUPLETS_SEASON,
    HOLIDAY_SPECIALS,
    getDailyFolklore
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = VietnameseFolklore;
}
