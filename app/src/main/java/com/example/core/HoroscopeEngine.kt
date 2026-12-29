package com.example.core

import com.example.data.Gender

data class ZodiacInfo(
    val chiIndex: Int,
    val name: String,
    val slug: String,
    val element: String,
    val traits: String
)

enum class StarNature(val label: String) {
    CAT("Cát tinh"),
    BINH("Trung bình"),
    HUNG("Hung tinh")
}

data class CuuDieuStar(
    val name: String,
    val nature: StarNature,
    val description: String
)

data class MonthlyHighlight(
    val lunarMonth: Int,
    val canChiMonth: String,
    val isGood: Boolean,
    val note: String
)

data class HoroscopeResult(
    val targetYear: Int,
    val targetYearCanChi: String,
    val birthLunarYear: Int,
    val birthCanChi: String,
    val zodiac: ZodiacInfo,
    val napAm: String,
    val napAmElement: String,
    val lunarAge: Int,
    val ratingLabel: String,
    val stars: Int, // 1..5
    val overviewAdvice: String,
    val comparisonBadge: String,
    val comparisonDelta: Int, // >0 better, 0 similar, <0 lower
    val decadeRange: String,
    val yearInDecade: Int, // 1..10
    val decadeAdvice: String,
    val cuuDieuStar: CuuDieuStar,
    val tamTaiStatus: String,
    val isTamTai: Boolean,
    val kimLauStatus: String,
    val isKimLau: Boolean,
    val hoangOcStatus: String,
    val isHoangOcGood: Boolean,
    val highlightLove: String,
    val highlightCareer: String,
    val highlightHomeWealth: String,
    val detailHealth: String,
    val detailCareerFinance: String,
    val detailLove: String,
    val detailTravel: String,
    val goodMonths: List<MonthlyHighlight>,
    val cautionMonths: List<MonthlyHighlight>
)

object HoroscopeEngine {

    val ZODIACS = listOf(
        ZodiacInfo(0, "Tý", "ty", "Thủy", "Thông minh, lanh lợi, giỏi thích nghi và có trực giác sắc bén."),
        ZodiacInfo(1, "Sửu", "suu", "Thổ", "Kiên định, bền bỉ, thực tế và đáng tin cậy trong công việc."),
        ZodiacInfo(2, "Dần", "dan", "Mộc", "Mạnh mẽ, dũng cảm, có tinh thần tiên phong và quyết đoán."),
        ZodiacInfo(3, "Mão", "mao", "Mộc", "Tinh tế, khéo léo, nhân hậu và giàu cảm xúc nghệ thuật."),
        ZodiacInfo(4, "Thìn", "thin", "Thổ", "Rộng lượng, giàu khát vọng, có khí chất lãnh đạo tự nhiên."),
        ZodiacInfo(5, "Tỵ", "ti", "Hỏa", "Sâu sắc, điềm tĩnh, suy tính thấu đáo và rất nhạy bén."),
        ZodiacInfo(6, "Ngọ", "ngo", "Hỏa", "Nhiệt huyết, yêu tự do, năng động và giàu sức sáng tạo."),
        ZodiacInfo(7, "Mùi", "mui", "Thổ", "Ôn hòa, chu đáo, giàu lòng trắc ẩn và khéo giữ hòa khí."),
        ZodiacInfo(8, "Thân", "than", "Kim", "Nhanh trí, linh hoạt, ứng biến tốt và luôn giàu năng lượng."),
        ZodiacInfo(9, "Dậu", "dau", "Kim", "Chỉn chu, thẳng thắn, chăm chỉ và có mắt thẩm mỹ tinh tường."),
        ZodiacInfo(10, "Tuất", "tuat", "Thổ", "Trung thành, chính trực, trọng nghĩa tình và giàu trách nhiệm."),
        ZodiacInfo(11, "Hợi", "hoi", "Thủy", "Chân thành, lạc quan, khoan dung và có duyên phúc lộc.")
    )

    // 30 Nạp Âm pairs (60 Hoa Giáp indexed by pair = sexagenaryIndex / 2)
    private val NAP_AM_30 = listOf(
        "Hải Trung Kim" to "Kim",
        "Lư Trung Hỏa" to "Hỏa",
        "Đại Lâm Mộc" to "Mộc",
        "Lộ Bàng Thổ" to "Thổ",
        "Kiếm Phong Kim" to "Kim",
        "Sơn Đầu Hỏa" to "Hỏa",
        "Giản Hạ Thủy" to "Thủy",
        "Thành Đầu Thổ" to "Thổ",
        "Bạch Lạp Kim" to "Kim",
        "Dương Liễu Mộc" to "Mộc",
        "Tuyền Trung Thủy" to "Thủy",
        "Ốc Thượng Thổ" to "Thổ",
        "Tích Lịch Hỏa" to "Hỏa",
        "Tùng Bách Mộc" to "Mộc",
        "Trường Lưu Thủy" to "Thủy",
        "Sa Trung Kim" to "Kim",
        "Sơn Hạ Hỏa" to "Hỏa",
        "Bình Địa Mộc" to "Mộc",
        "Bích Thượng Thổ" to "Thổ",
        "Kim Bạch Kim" to "Kim",
        "Phúc Đăng Hỏa" to "Hỏa",
        "Thiên Hà Thủy" to "Thủy",
        "Đại Trạch Thổ" to "Thổ",
        "Thoa Xuyến Kim" to "Kim",
        "Tang Đố Mộc" to "Mộc",
        "Đại Khê Thủy" to "Thủy",
        "Sa Trung Thổ" to "Thổ",
        "Thiên Thượng Hỏa" to "Hỏa",
        "Thạch Lựu Mộc" to "Mộc",
        "Đại Hải Thủy" to "Thủy"
    )

    // Traditional Cửu Diệu sequence for Male (index = (tuoiMu - 1) % 9)
    private val MALE_CUU_DIEU = listOf(
        CuuDieuStar("La Hầu", StarNature.HUNG, "Cẩn trọng lời ăn tiếng nói, tranh chấp nhỏ và sức khỏe vùng đầu."),
        CuuDieuStar("Thổ Tú", StarNature.BINH, "Vận khí trung bình, dễ gặp trở ngại nhẹ lúc đầu năm nhưng sau sẽ êm."),
        CuuDieuStar("Thủy Diệu", StarNature.CAT, "Cát tinh tài lộc, thuận lợi kinh doanh và đi xa, lưu ý tháng 4 & 8 âm."),
        CuuDieuStar("Thái Bạch", StarNature.HUNG, "Chủ hao tài hoặc chi tiêu lớn, nên giữ vững tài chính và tránh đầu tư liều."),
        CuuDieuStar("Thái Dương", StarNature.CAT, "Đại cát tinh soi sáng công danh, sự nghiệp thăng tiến và gặp quý nhân."),
        CuuDieuStar("Vân Hán", StarNature.BINH, "Bình hòa, nên giữ thái độ điềm đạm, cẩn trọng giấy tờ và sức khỏe."),
        CuuDieuStar("Kế Đô", StarNature.HUNG, "Dễ sinh lo nghĩ buồn phiền; nên sống lạc quan và quan tâm gia đình."),
        CuuDieuStar("Thái Âm", StarNature.CAT, "Rất tốt cho bất động sản, nhà cửa, tài lộc và tin vui gia đạo."),
        CuuDieuStar("Mộc Đức", StarNature.CAT, "An vui, gặp nhiều may mắn về công việc và nhân duyên tốt đẹp.")
    )

    // Traditional Cửu Diệu sequence for Female (index = (tuoiMu - 1) % 9)
    private val FEMALE_CUU_DIEU = listOf(
        CuuDieuStar("Kế Đô", StarNature.HUNG, "Dễ suy nghĩ nhiều hoặc áp lực tinh thần; giữ tâm an và chăm sóc sức khỏe."),
        CuuDieuStar("Vân Hán", StarNature.BINH, "Trung bình ổn định, nên cẩn trọng khi ký kết và tránh tranh cãi."),
        CuuDieuStar("Mộc Đức", StarNature.CAT, "Cát tinh hòa hợp, thuận lợi gia đạo, học hành và tài chính."),
        CuuDieuStar("Thái Âm", StarNature.CAT, "Chủ cát khánh, lợi về điền sản, nhà cửa và niềm vui tình cảm."),
        CuuDieuStar("Thổ Tú", StarNature.BINH, "Giữ nhịp ổn định, tránh nóng vội, càng cuối năm càng vững vàng."),
        CuuDieuStar("La Hầu", StarNature.HUNG, "Chú ý lời nói, giữ gìn sức khỏe và hạn chế xung đột không đáng có."),
        CuuDieuStar("Thái Dương", StarNature.CAT, "Nhân duyên và công việc sáng tỏ, dễ đón cơ hội phát triển mới."),
        CuuDieuStar("Thái Bạch", StarNature.HUNG, "Cần kiểm soát chi tiêu và thận trọng khi cho vay mượn, bảo lãnh."),
        CuuDieuStar("Thủy Diệu", StarNature.CAT, "Tài lộc hanh thông, tin vui từ phương xa, cẩn thận sông nước tháng 4 & 8.")
    )

    private val HOANG_OC_6 = listOf(
        Triple("Nhất Cát", true, "Thuận lợi an cư, mọi việc hanh thông."),
        Triple("Nhì Nghi", true, "Vượng khí hưng thịnh, tài lộc sinh sôi."),
        Triple("Tam Địa Sát", false, "Không thuận cho động thổ xây mới, cần thận trọng sức khỏe."),
        Triple("Tứ Tấn Tài", true, "Cát lợi, dễ đón phúc lộc và cơ hội phát triển nhà cửa."),
        Triple("Ngũ Thọ Tử", false, "Dễ gặp bất đồng trong gia đạo, không nên tự đứng tuổi làm nhà."),
        Triple("Lục Hoang Ốc", false, "Khó thành tựu lớn khi khởi công, nên mượn tuổi nếu xây dựng.")
    )

    fun getZodiac(lunarYear: Int): ZodiacInfo {
        val chi = VietnameseLunarEngine.getYearChiIndex(lunarYear)
        return ZODIACS[chi]
    }

    fun getNapAm(lunarYear: Int): Pair<String, String> {
        val idx60 = ((lunarYear - 4) % 60 + 60) % 60
        return NAP_AM_30[idx60 / 2]
    }

    fun getCuuDieu(tuoiMu: Int, gender: Gender): CuuDieuStar {
        val idx = ((tuoiMu - 1) % 9 + 9) % 9
        return if (gender == Gender.NAM) MALE_CUU_DIEU[idx] else FEMALE_CUU_DIEU[idx]
    }

    fun checkTamTai(birthChi: Int, targetChi: Int): Pair<Boolean, String> {
        val tamTaiYears = when (birthChi) {
            8, 0, 4 -> listOf(2, 3, 4)    // Thân-Tý-Thìn -> Dần-Mão-Thìn
            2, 6, 10 -> listOf(8, 9, 10)  // Dần-Ngọ-Tuất -> Thân-Dậu-Tuất
            5, 9, 1 -> listOf(11, 0, 1)   // Tỵ-Dậu-Sửu -> Hợi-Tý-Sửu
            else -> listOf(5, 6, 7)       // Hợi-Mão-Mùi -> Tỵ-Ngọ-Mùi
        }
        val pos = tamTaiYears.indexOf(targetChi)
        return if (pos >= 0) {
            true to "Năm thứ ${pos + 1} Tam Tai (${VietnameseLunarEngine.DIA_CHI[targetChi]})"
        } else {
            false to "Không phạm Tam Tai"
        }
    }

    fun checkKimLau(tuoiMu: Int): Pair<Boolean, String> {
        return when (((tuoiMu % 9) + 9) % 9) {
            1 -> true to "Kim Lâu Thân (kỵ bản thân)"
            3 -> true to "Kim Lâu Thê (kỵ phu/thê)"
            6 -> true to "Kim Lâu Tử (kỵ con cái)"
            8 -> true to "Kim Lâu Lục Súc (kỵ gia súc, tài sản)"
            else -> false to "Không phạm Kim Lâu"
        }
    }

    fun checkHoangOc(tuoiMu: Int): Triple<Boolean, String, String> {
        val age = tuoiMu.coerceAtLeast(1)
        val tens = (age / 10) % 6
        val startIdx = if (tens == 0) 5 else (tens - 1)
        val idx = (startIdx + (age % 10)) % 6
        val (name, isGood, desc) = HOANG_OC_6[idx]
        return Triple(isGood, name, desc)
    }

    private fun elementRelationScore(birthElement: String, yearElement: String): Int {
        val generates = mapOf(
            "Kim" to "Thủy", "Thủy" to "Mộc", "Mộc" to "Hỏa", "Hỏa" to "Thổ", "Thổ" to "Kim"
        )
        val controls = mapOf(
            "Kim" to "Mộc", "Mộc" to "Thổ", "Thổ" to "Thủy", "Thủy" to "Hỏa", "Hỏa" to "Kim"
        )
        return when {
            generates[yearElement] == birthElement -> 3  // Năm sinh bản mệnh (tốt nhất)
            birthElement == yearElement -> 2             // Tương hòa
            generates[birthElement] == yearElement -> 0  // Bản mệnh sinh xuất (hơi hao lực)
            controls[birthElement] == yearElement -> 1   // Bản mệnh khắc xuất (chủ động nắm bắt)
            controls[yearElement] == birthElement -> -2  // Năm khắc bản mệnh (nhiều áp lực)
            else -> 0
        }
    }

    private fun computeRawScore(birthLunarYear: Int, gender: Gender, targetYear: Int): Int {
        val tuoiMu = (targetYear - birthLunarYear + 1).coerceAtLeast(1)
        val birthChi = VietnameseLunarEngine.getYearChiIndex(birthLunarYear)
        val targetChi = VietnameseLunarEngine.getYearChiIndex(targetYear)
        val (_, birthElem) = getNapAm(birthLunarYear)
        val (_, targetElem) = getNapAm(targetYear)
        val star = getCuuDieu(tuoiMu, gender)
        val (isTamTai, _) = checkTamTai(birthChi, targetChi)
        val (isKimLau, _) = checkKimLau(tuoiMu)
        val (isHoangOcGood, _, _) = checkHoangOc(tuoiMu)

        var score = 50
        score += elementRelationScore(birthElem, targetElem) * 7
        when (star.nature) {
            StarNature.CAT -> score += 14
            StarNature.BINH -> score += 2
            StarNature.HUNG -> score -= 12
        }
        // Branch harmony
        val isLucHop = (birthChi + targetChi) % 12 == 1
        val isTamHop = birthChi != targetChi && (birthChi % 4 == targetChi % 4)
        val isLucXung = (birthChi + 6) % 12 == targetChi
        if (isLucHop || isTamHop) score += 12
        if (birthChi == targetChi) score -= 6 // Năm tuổi
        if (isLucXung) score -= 14

        if (isTamTai) score -= 9
        if (isKimLau) score -= 5
        if (!isHoangOcGood) score -= 4 else score += 4

        return score.coerceIn(15, 96)
    }

    fun analyze(birthLunarYear: Int, gender: Gender, targetYear: Int): HoroscopeResult {
        val tuoiMu = (targetYear - birthLunarYear + 1).coerceAtLeast(1)
        val zodiac = getZodiac(birthLunarYear)
        val birthCanChi = VietnameseLunarEngine.getCanChiYear(birthLunarYear)
        val targetCanChi = VietnameseLunarEngine.getCanChiYear(targetYear)
        val (napAm, birthElem) = getNapAm(birthLunarYear)
        val (_, targetElem) = getNapAm(targetYear)
        val star = getCuuDieu(tuoiMu, gender)

        val birthChi = VietnameseLunarEngine.getYearChiIndex(birthLunarYear)
        val targetChi = VietnameseLunarEngine.getYearChiIndex(targetYear)
        val (isTamTai, tamTaiText) = checkTamTai(birthChi, targetChi)
        val (isKimLau, kimLauText) = checkKimLau(tuoiMu)
        val (isHoangOcGood, hoangOcName, hoangOcDesc) = checkHoangOc(tuoiMu)

        val score = computeRawScore(birthLunarYear, gender, targetYear)
        val prevScore = computeRawScore(birthLunarYear, gender, targetYear - 1)
        val delta = score - prevScore

        val stars = when {
            score >= 76 -> 5
            score >= 62 -> 4
            score >= 48 -> 3
            score >= 34 -> 2
            else -> 1
        }

        val ratingLabel = when (stars) {
            5 -> "RẤT THUẬN LỢI"
            4 -> "KHÁ THUẬN LỢI"
            3 -> "BÌNH HÒA"
            2 -> "KHÁ BẤT LỢI"
            else -> "CẦN THẬN TRỌNG"
        }

        val comparisonBadge = when {
            delta >= 8 -> "Khởi sắc rõ rệt hơn năm ${targetYear - 1}"
            delta in 3..7 -> "Khởi sắc hơn năm ${targetYear - 1}"
            delta in -2..2 -> "Ổn định tương đương năm ${targetYear - 1}"
            delta in -7..-3 -> "Kém hơn một chút năm ${targetYear - 1}"
            else -> "Cần cẩn trọng hơn năm ${targetYear - 1}"
        }

        // Đại vận 10 năm calculation (e.g. 46-55, 36-45, etc.)
        val decadeStart = ((tuoiMu - 6).coerceAtLeast(0) / 10) * 10 + 6
        val decadeEnd = decadeStart + 9
        val yearInDecade = (tuoiMu - decadeStart + 1).coerceIn(1, 10)
        val decadeAdvice = when {
            yearInDecade <= 3 -> "Giai đoạn khởi đầu chu kỳ mới, ưu tiên xây dựng nền tảng vững chắc và mở rộng tri thức."
            yearInDecade <= 7 -> "Giai đoạn phát triển mạnh mẽ nhất trong đại vận, thích hợp bứt phá và tích lũy tài sản."
            else -> "Giai đoạn củng cố thành quả, giữ gìn sức khỏe và chuẩn bị bước sang chu kỳ 10 năm kế tiếp."
        }

        val elemText = when (elementRelationScore(birthElem, targetElem)) {
            3 -> "ngũ hành năm ($targetElem) tương sinh mệnh $birthElem, được trợ lực tốt"
            2 -> "ngũ hành đồng hòa ($birthElem), khí vận vững vàng"
            1 -> "bản mệnh $birthElem chủ động chế ngự $targetElem, làm chủ được hoàn cảnh"
            0 -> "bản mệnh $birthElem sinh xuất cho $targetElem, nên cân bằng công sức & nghỉ ngơi"
            else -> "ngũ hành năm ($targetElem) khắc nhẹ mệnh $birthElem, cần điềm tĩnh ứng biến"
        }

        val overviewAdvice = when (stars) {
            5 -> "Năm $targetYear ($targetCanChi) mở ra vận hội rực rỡ cho tuổi $birthCanChi: $elemText. Mạnh dạn triển khai dự định quan trọng nhưng vẫn giữ sự khiêm nhường."
            4 -> "Vận trình năm $targetYear khá sáng và thuận lợi nhờ $elemText. Tận dụng các tháng vượng cát để thúc đẩy công việc và tích lũy dài hạn."
            3 -> "Năm $targetYear giữ nhịp ổn định, $elemText. Nên tiến từng bước chắc chắn, tránh nóng vội khi gặp biến động ngắn hạn."
            else -> "Năm $targetYear có vài thử thách đan xen do $elemText cùng sao ${star.name}. Ưu tiên bảo toàn tài chính, chăm sóc sức khỏe và lắng nghe người thân."
        }

        val highlightLove = when {
            star.name in listOf("Thái Âm", "Mộc Đức", "Thái Dương") -> "Gia đạo hài hòa, dễ đón tin vui gắn kết hoặc sự thấu hiểu sâu sắc hơn."
            star.name in listOf("Kế Đô", "La Hầu") -> "Cần lắng nghe và kiềm chế cảm xúc khi bất đồng để giữ êm ấm gia đình."
            else -> "Nhân duyên êm đềm, mối quan hệ lâu năm thêm bền chặt nhờ sự sẻ chia."
        }

        val highlightCareer = when {
            stars >= 4 -> "Cơ hội thăng tiến rõ rệt, dễ gặp quý nhân nâng đỡ và đạt mục tiêu lớn."
            stars == 3 -> "Công việc ổn định theo lộ trình, nên tập trung hoàn thiện kỹ năng chuyên môn."
            else -> "Áp lực cạnh tranh tăng nhẹ, tránh nhảy việc vội hoặc đầu tư thiếu kiểm chứng."
        }

        val highlightHomeWealth = when {
            !isKimLau && isHoangOcGood -> "Thuận lợi sửa sang, mua bán nhà cửa hoặc tích lũy tài sản bền vững."
            star.name == "Thái Âm" -> "Có duyên với điền sản và tài lộc bất ngờ, quản lý dòng tiền rõ ràng."
            isKimLau -> "Phạm $kimLauText: Nếu khởi công lớn nên cân nhắc mượn tuổi hợp phong thủy."
            else -> "Tài chính ở mức cân bằng, ưu tiên tiết kiệm dự phòng và chi tiêu có kế hoạch."
        }

        val detailHealth = if (star.nature == StarNature.HUNG) {
            "Chú ý giấc ngủ, giảm căng thẳng tinh thần và duy trì khám sức khỏe định kỳ; hạn chế thức khuya kéo dài."
        } else {
            "Thể trạng khá dẻo dai và tràn năng lượng. Duy trì vận động đều đặn và ăn uống điều độ để giữ phong độ."
        }

        val detailCareerFinance = "Sao chiếu mệnh ${star.name} (${star.nature.label}) cho thấy: ${star.description} Trong năm $targetCanChi, hãy bám sát kế hoạch tài chính quý và tránh vay mượn thiếu chứng từ."
        val detailLove = "Tuổi $birthCanChi thuộc mệnh $napAm: ${zodiac.traits} Trong năm mới, $highlightLove"
        val detailTravel = if (isTamTai || star.name == "Thủy Diệu") {
            "Di chuyển xa nên chuẩn bị chu đáo lịch trình, kiểm tra phương tiện kỹ càng và thận trọng vùng sông nước."
        } else {
            "Thuận lợi công tác, du lịch hoặc về thăm quê; các chuyến đi ngắn ngày thường mang lại tinh thần hứng khởi."
        }

        // Compute notable lunar months for this zodiac & target year
        val goodMonths = mutableListOf<MonthlyHighlight>()
        val cautionMonths = mutableListOf<MonthlyHighlight>()
        for (m in 1..12) {
            val monthChi = (m + 1) % 12
            val canChiM = VietnameseLunarEngine.getCanChiMonth(m, targetYear)
            val isLucHop = (monthChi + birthChi) % 12 == 1
            val isTamHop = monthChi != birthChi && (monthChi % 4 == birthChi % 4)
            val isXung = (monthChi + 6) % 12 == birthChi
            val isHai = ((monthChi == 0 && birthChi == 7) || (monthChi == 7 && birthChi == 0) ||
                (monthChi == 1 && birthChi == 6) || (monthChi == 6 && birthChi == 1) ||
                (monthChi == 2 && birthChi == 5) || (monthChi == 5 && birthChi == 2) ||
                (monthChi == 3 && birthChi == 4) || (monthChi == 4 && birthChi == 3) ||
                (monthChi == 8 && birthChi == 11) || (monthChi == 11 && birthChi == 8) ||
                (monthChi == 9 && birthChi == 10) || (monthChi == 10 && birthChi == 9))

            if (isLucHop || isTamHop) {
                goodMonths.add(
                    MonthlyHighlight(
                        lunarMonth = m,
                        canChiMonth = canChiM,
                        isGood = true,
                        note = if (isLucHop) "Lục hợp — đại cát khởi sự, cầu tài" else "Tam hợp — quý nhân trợ lực, thuận lợi"
                    )
                )
            } else if (isXung || isHai || (star.name in listOf("Thủy Diệu") && (m == 4 || m == 8))) {
                cautionMonths.add(
                    MonthlyHighlight(
                        lunarMonth = m,
                        canChiMonth = canChiM,
                        isGood = false,
                        note = when {
                            isXung -> "Tháng xung tuổi — thận trọng giao dịch & đi lại"
                            isHai -> "Tháng lục hại — giữ hòa khí, tránh vội vàng"
                            else -> "Lưu ý sao Thủy Diệu — cẩn trọng lời nói & sông nước"
                        }
                    )
                )
            }
        }

        // Ensure there are always insightful months shown even in unusual combinations
        if (goodMonths.isEmpty()) {
            goodMonths.add(MonthlyHighlight(1, VietnameseLunarEngine.getCanChiMonth(1, targetYear), true, "Khởi đầu thuận hòa"))
            goodMonths.add(MonthlyHighlight(9, VietnameseLunarEngine.getCanChiMonth(9, targetYear), true, "Ổn định tài lộc"))
        }
        if (cautionMonths.isEmpty()) {
            cautionMonths.add(MonthlyHighlight(7, VietnameseLunarEngine.getCanChiMonth(7, targetYear), false, "Chậm lại, rà soát kế hoạch"))
        }

        return HoroscopeResult(
            targetYear = targetYear,
            targetYearCanChi = targetCanChi,
            birthLunarYear = birthLunarYear,
            birthCanChi = birthCanChi,
            zodiac = zodiac,
            napAm = napAm,
            napAmElement = birthElem,
            lunarAge = tuoiMu,
            ratingLabel = ratingLabel,
            stars = stars,
            overviewAdvice = overviewAdvice,
            comparisonBadge = comparisonBadge,
            comparisonDelta = delta,
            decadeRange = "$decadeStart–$decadeEnd tuổi",
            yearInDecade = yearInDecade,
            decadeAdvice = decadeAdvice,
            cuuDieuStar = star,
            tamTaiStatus = tamTaiText,
            isTamTai = isTamTai,
            kimLauStatus = kimLauText,
            isKimLau = isKimLau,
            hoangOcStatus = "$hoangOcName — $hoangOcDesc",
            isHoangOcGood = isHoangOcGood,
            highlightLove = highlightLove,
            highlightCareer = highlightCareer,
            highlightHomeWealth = highlightHomeWealth,
            detailHealth = detailHealth,
            detailCareerFinance = detailCareerFinance,
            detailLove = detailLove,
            detailTravel = detailTravel,
            goodMonths = goodMonths,
            cautionMonths = cautionMonths
        )
    }
}
