package com.example.core

import com.example.data.Gender

enum class CungPhi(
    val number: Int,
    val label: String,
    val element: String,
    val isEastGroup: Boolean,
    val luckyColors: String,
    val luckyNumbers: String
) {
    KHAM(1, "Khảm", "Thủy", true, "Đen, Xanh dương, Trắng, Ánh kim", "1, 6, 7"),
    KHON(2, "Khôn", "Thổ", false, "Vàng đất, Nâu, Đỏ, Cam, Tím", "2, 5, 8, 9"),
    CHAN(3, "Chấn", "Mộc", true, "Xanh lá, Đen, Xanh dương", "1, 3, 4"),
    TON(4, "Tốn", "Mộc", true, "Xanh lá, Xanh ngọc, Đen, Xanh dương", "1, 3, 4"),
    CAN(6, "Càn", "Kim", false, "Trắng, Bạc, Vàng kim, Nâu đất", "2, 5, 6, 7, 8"),
    DOAI(7, "Đoài", "Kim", false, "Trắng, Xám bạc, Vàng, Nâu", "2, 5, 6, 7, 8"),
    CAN_MNT(8, "Cấn", "Thổ", false, "Vàng đất, Nâu, Đỏ, Hồng, Tím", "2, 5, 8, 9"),
    LY(9, "Ly", "Hỏa", true, "Đỏ, Cam, Hồng, Tím, Xanh lá", "3, 4, 9")
}

enum class CompassDirection(
    val label: String,
    val shortLabel: String,
    val centerDegree: Float
) {
    BAC("Bắc", "B", 0f),
    DONG_BAC("Đông Bắc", "ĐB", 45f),
    DONG("Đông", "Đ", 90f),
    DONG_NAM("Đông Nam", "ĐN", 135f),
    NAM("Nam", "N", 180f),
    TAY_NAM("Tây Nam", "TN", 225f),
    TAY("Tây", "T", 270f),
    TAY_BAC("Tây Bắc", "TB", 315f);

    companion object {
        fun fromDegrees(deg: Float): CompassDirection {
            val normalized = ((deg % 360f) + 360f) % 360f
            val index = (((normalized + 22.5f) / 45f).toInt()) % 8
            return entries[index]
        }
    }
}

enum class DuNien(
    val label: String,
    val isGood: Boolean,
    val rank: Int, // 1 best .. 4 least good; -1 mild bad .. -4 worst
    val shortMeaning: String
) {
    SINH_KHI("Sinh Khí", true, 1, "Thu hút tài lộc, danh tiếng, thăng quan phát tài."),
    THIEN_Y("Thiên Y", true, 2, "Cải thiện sức khỏe, trường thọ, gặp quý nhân che chở."),
    DIEN_NIEN("Diên Niên", true, 3, "Củng cố quan hệ gia đình, tình duyên bền vững."),
    PHUC_VI("Phục Vị", true, 4, "Vững vàng tinh thần, học hành thi cử hanh thông."),
    HOA_HAI("Họa Hại", false, -1, "Dễ gặp thị phi nhỏ, trục trặc lặt vặt."),
    LUC_SAT("Lục Sát", false, -2, "Xáo trộn tình cảm, dễ bất hòa, hao tâm tổn trí."),
    NGU_QUY("Ngũ Quỷ", false, -3, "Dễ mất hòa khí, công việc trắc trở bất ngờ."),
    TUYET_MENH("Tuyệt Mệnh", false, -4, "Kỵ cửa chính & phòng ngủ; nên dùng đặt bếp/WC trấn hung.")
}

data class DirectionEvaluation(
    val direction: CompassDirection,
    val duNien: DuNien
)

data class RoomRecommendation(
    val roomName: String,
    val suggestedPlacement: String,
    val detail: String,
    val isPriorityGood: Boolean
)

data class BatTrachProfile(
    val cungPhi: CungPhi,
    val groupName: String,
    val evaluations: List<DirectionEvaluation>
) {
    fun getDuNien(direction: CompassDirection): DuNien {
        return evaluations.first { it.direction == direction }.duNien
    }

    fun goodDirections(): List<DirectionEvaluation> =
        evaluations.filter { it.duNien.isGood }.sortedBy { it.duNien.rank }

    fun badDirections(): List<DirectionEvaluation> =
        evaluations.filter { !it.duNien.isGood }.sortedBy { it.duNien.rank }
}

object BatTrachEngine {

    // Exact Bat Trach Du Nien mapping per Cung Phi across all 8 CompassDirections
    // Order: BAC, DONG_BAC, DONG, DONG_NAM, NAM, TAY_NAM, TAY, TAY_BAC
    private val DU_NIEN_TABLE: Map<CungPhi, List<DuNien>> = mapOf(
        CungPhi.KHAM to listOf(
            DuNien.PHUC_VI, DuNien.NGU_QUY, DuNien.THIEN_Y, DuNien.SINH_KHI,
            DuNien.DIEN_NIEN, DuNien.TUYET_MENH, DuNien.HOA_HAI, DuNien.LUC_SAT
        ),
        CungPhi.KHON to listOf(
            DuNien.TUYET_MENH, DuNien.SINH_KHI, DuNien.HOA_HAI, DuNien.NGU_QUY,
            DuNien.LUC_SAT, DuNien.PHUC_VI, DuNien.THIEN_Y, DuNien.DIEN_NIEN
        ),
        CungPhi.CHAN to listOf(
            DuNien.THIEN_Y, DuNien.LUC_SAT, DuNien.PHUC_VI, DuNien.DIEN_NIEN,
            DuNien.SINH_KHI, DuNien.HOA_HAI, DuNien.TUYET_MENH, DuNien.NGU_QUY
        ),
        CungPhi.TON to listOf(
            DuNien.SINH_KHI, DuNien.TUYET_MENH, DuNien.DIEN_NIEN, DuNien.PHUC_VI,
            DuNien.THIEN_Y, DuNien.NGU_QUY, DuNien.LUC_SAT, DuNien.HOA_HAI
        ),
        CungPhi.CAN to listOf(
            DuNien.LUC_SAT, DuNien.THIEN_Y, DuNien.NGU_QUY, DuNien.HOA_HAI,
            DuNien.TUYET_MENH, DuNien.DIEN_NIEN, DuNien.SINH_KHI, DuNien.PHUC_VI
        ),
        CungPhi.DOAI to listOf(
            DuNien.HOA_HAI, DuNien.DIEN_NIEN, DuNien.TUYET_MENH, DuNien.LUC_SAT,
            DuNien.NGU_QUY, DuNien.THIEN_Y, DuNien.PHUC_VI, DuNien.SINH_KHI
        ),
        CungPhi.CAN_MNT to listOf(
            DuNien.NGU_QUY, DuNien.PHUC_VI, DuNien.LUC_SAT, DuNien.TUYET_MENH,
            DuNien.HOA_HAI, DuNien.SINH_KHI, DuNien.DIEN_NIEN, DuNien.THIEN_Y
        ),
        CungPhi.LY to listOf(
            DuNien.DIEN_NIEN, DuNien.HOA_HAI, DuNien.SINH_KHI, DuNien.THIEN_Y,
            DuNien.PHUC_VI, DuNien.LUC_SAT, DuNien.NGU_QUY, DuNien.TUYET_MENH
        )
    )

    private fun reduceToOneDigit(value: Int): Int {
        var n = kotlin.math.abs(value)
        while (n > 9) {
            var s = 0
            while (n > 0) {
                s += n % 10
                n /= 10
            }
            n = s
        }
        return if (n == 0) 9 else n
    }

    /**
     * Computes Cung Phi Bat Trach mathematically from Lunar Birth Year and Gender.
     * Male: 11 - temp (wrapped mod 9, 0->9, 5->2 Khôn)
     * Female: 4 + temp (wrapped mod 9, 0->9, 5->8 Cấn)
     */
    fun calculateCungPhi(birthLunarYear: Int, gender: Gender): CungPhi {
        val temp = reduceToOneDigit(birthLunarYear)
        var quai = if (gender == Gender.NAM) {
            11 - temp
        } else {
            4 + temp
        }
        quai = ((quai - 1) % 9 + 9) % 9 + 1
        if (quai == 5) {
            quai = if (gender == Gender.NAM) 2 else 8
        }
        return when (quai) {
            1 -> CungPhi.KHAM
            2 -> CungPhi.KHON
            3 -> CungPhi.CHAN
            4 -> CungPhi.TON
            6 -> CungPhi.CAN
            7 -> CungPhi.DOAI
            8 -> CungPhi.CAN_MNT
            else -> CungPhi.LY
        }
    }

    fun buildProfile(birthLunarYear: Int, gender: Gender): BatTrachProfile {
        val cung = calculateCungPhi(birthLunarYear, gender)
        val table = DU_NIEN_TABLE[cung]!!
        val evals = CompassDirection.entries.mapIndexed { idx, dir ->
            DirectionEvaluation(dir, table[idx])
        }
        val groupName = if (cung.isEastGroup) "Đông Tứ Mệnh" else "Tây Tứ Mệnh"
        return BatTrachProfile(cung, groupName, evals)
    }

    fun buildArchitecturalAdvice(
        profile: BatTrachProfile,
        houseFacing: CompassDirection
    ): Pair<String, List<RoomRecommendation>> {
        val houseDuNien = profile.getDuNien(houseFacing)
        val good = profile.goodDirections()
        val bad = profile.badDirections()

        val sinhKhi = good[0]
        val thienY = good[1]
        val dienNien = good[2]
        val phucVi = good[3]
        val worst = bad.minByOrNull { it.duNien.rank } ?: bad.first()
        val secondBad = bad.filter { it.direction != worst.direction }.firstOrNull() ?: bad.last()

        val houseAssessment = if (houseDuNien.isGood) {
            "Nhà hướng ${houseFacing.label} thuộc cung ${houseDuNien.label} — Rất hợp với tuổi ${profile.cungPhi.label} (${profile.groupName})."
        } else {
            "Nhà hướng ${houseFacing.label} phạm ${houseDuNien.label} — Nên áp dụng nguyên tắc Tọa hung hướng cát & giải pháp hóa giải bên dưới."
        }

        val recommendations = listOf(
            RoomRecommendation(
                roomName = "Cửa chính",
                suggestedPlacement = if (houseDuNien.isGood) "Hướng ${houseFacing.label} (${houseDuNien.label})" else "Ưu tiên xoay về ${sinhKhi.direction.label} (${sinhKhi.duNien.label})",
                detail = if (houseDuNien.isGood) {
                    "Giữ thông thoáng, đón sinh khí trực tiếp; kích thước thông thủy chọn cung số đỏ Thước Lỗ Ban 52.2cm."
                } else {
                    "Có thể bố trí sảnh đệm, bình phong hoặc cửa phụ quay về ${sinhKhi.direction.label}/${thienY.direction.label} để dẫn khí lành."
                },
                isPriorityGood = true
            ),
            RoomRecommendation(
                roomName = "Bếp nấu (Tọa hung hướng cát)",
                suggestedPlacement = "Đặt tại ${worst.direction.label} (${worst.duNien.label}), nhìn về ${thienY.direction.label} (${thienY.duNien.label})",
                detail = "Áp dụng chuẩn Tọa hung hướng cát: lửa bếp thiêu đốt hung khí tại ${worst.direction.label}, miệng bếp đón vượng khí ${thienY.duNien.label}.",
                isPriorityGood = true
            ),
            RoomRecommendation(
                roomName = "Bàn thờ",
                suggestedPlacement = "Tọa cát tại ${phucVi.direction.label}, hướng về ${sinhKhi.direction.label} hoặc ${dienNien.direction.label}",
                detail = "Vị trí trang nghiêm, yên tĩnh, tránh tựa lưng trực tiếp vào tường khu vệ sinh hoặc đặt dưới dầm xà.",
                isPriorityGood = true
            ),
            RoomRecommendation(
                roomName = "Phòng ngủ chính",
                suggestedPlacement = "Vùng ${dienNien.direction.label} (${dienNien.duNien.label}) hoặc ${thienY.direction.label} (${thienY.duNien.label})",
                detail = "Đầu giường tựa vững chắc vào cung tốt để nuôi dưỡng sức khỏe và giữ gìn hòa khí gia đình.",
                isPriorityGood = true
            ),
            RoomRecommendation(
                roomName = "Khu vệ sinh / Bể phốt",
                suggestedPlacement = "Đặt tại ${secondBad.direction.label} (${secondBad.duNien.label}) hoặc ${worst.direction.label}",
                detail = "Đặt tại cung xấu để trấn áp uế khí, tuyệt đối tránh đặt tại trung cung (giữa nhà) hoặc phía trên bếp/giường ngủ.",
                isPriorityGood = false
            )
        )

        return houseAssessment to recommendations
    }

    fun getRemedyForHouse(profile: BatTrachProfile, houseFacing: CompassDirection): String {
        val dn = profile.getDuNien(houseFacing)
        if (dn.isGood) {
            return "Hướng nhà đã đắc cát (${dn.label}). Nên sử dụng gam màu bản mệnh (${profile.cungPhi.luckyColors}) ở sảnh đón và giữ ánh sáng tự nhiên dồi dào."
        }
        val goodDir = profile.goodDirections().first()
        return "Hóa giải ${dn.label}: Dùng nguyên tắc Đa cát thắng tiểu hung — đặt bếp nấu quay mặt về ${goodDir.direction.label} (${goodDir.duNien.label}), bố trí thảm/bình phong màu ${profile.cungPhi.luckyColors} ngay sau cửa chính, hoặc treo vật phẩm phong thủy hợp hành ${profile.cungPhi.element}."
    }
}
