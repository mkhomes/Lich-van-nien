package com.mkxd.lichvannien;

/**
 * Pure-Java Vietnamese Lunar Calendar (UTC+7), Can Chi, Gio Hoang Dao,
 * 12 Truc, Seasonal Theme, Holiday/Tet & Profile Day Scoring Engine.
 * Mathematically 100% identical to web engine.js for zero-WebView Android Widgets.
 */
public final class LunarCalc {

    private static final double VN_TZ = 7.0;

    public static final String[] CAN = {
        "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"
    };
    public static final String[] CHI = {
        "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"
    };
    public static final String[] WEEKDAYS_VN = {
        "Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"
    };
    public static final String[] LUNAR_MONTH_NAMES = {
        "", "Tháng Giêng", "Tháng Hai", "Tháng Ba", "Tháng Tư", "Tháng Năm", "Tháng Sáu",
        "Tháng Bảy", "Tháng Tám", "Tháng Chín", "Tháng Mười", "Tháng Một", "Tháng Chạp"
    };

    private static final int[][] HOANG_DAO_HOURS_BY_CHI = {
        {0, 1, 3, 6, 8, 9},
        {2, 3, 5, 8, 10, 11},
        {0, 1, 4, 5, 7, 10},
        {0, 2, 3, 6, 7, 9},
        {2, 4, 5, 8, 9, 11},
        {1, 4, 6, 7, 10, 11},
        {0, 1, 3, 6, 8, 9},
        {2, 3, 5, 8, 10, 11},
        {0, 1, 4, 5, 7, 10},
        {0, 2, 3, 6, 7, 9},
        {2, 4, 5, 8, 9, 11},
        {1, 4, 6, 7, 10, 11}
    };

    private static final int[][] HOANG_DAO_DAYS_BY_MONTH = {
        {},
        {0, 1, 5, 7}, {2, 3, 7, 9}, {4, 5, 9, 11},
        {6, 7, 11, 1}, {8, 9, 1, 3}, {10, 11, 3, 5},
        {0, 1, 5, 7}, {2, 3, 7, 9}, {4, 5, 9, 11},
        {6, 7, 11, 1}, {8, 9, 1, 3}, {10, 11, 3, 5}
    };

    private static final int[][] HAC_DAO_DAYS_BY_MONTH = {
        {},
        {6, 3, 11, 9}, {8, 5, 1, 11}, {10, 7, 3, 1},
        {0, 9, 5, 3}, {2, 11, 7, 5}, {4, 1, 9, 7},
        {6, 3, 11, 9}, {8, 5, 1, 11}, {10, 7, 3, 1},
        {0, 9, 5, 3}, {2, 11, 7, 5}, {4, 1, 9, 7}
    };

    private static final String[] TRUC_NAMES = {
        "Kiến", "Trừ", "Mãn", "Bình", "Định", "Chấp",
        "Phá", "Nguy", "Thành", "Thu", "Khai", "Bế"
    };
    private static final double[] TRUC_SCORES = {
        0.5, 0.5, 1.0, 0.3, 1.0, 0.2, -1.5, -1.0, 1.5, 0.4, 1.5, -1.0
    };

    private static final int[] LUC_HOP = {1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2};
    private static final int[] LUC_HAI = {7, 6, 5, 4, 3, 2, 1, 0, 11, 10, 9, 8};
    private static final int[] TUONG_PHA = {9, 4, 11, 6, 1, 8, 3, 10, 5, 0, 7, 2};
    private static final int[][] TAM_HOP = {{8, 0, 4}, {2, 6, 10}, {5, 9, 1}, {11, 3, 7}};

    private static final String[] DAILY_PROVERBS = {
        "Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.",
        "Một điều nhịn, chín điều lành.",
        "Có công mài sắt, có ngày nên kim.",
        "Uống nước nhớ nguồn, ăn quả nhớ kẻ trồng cây.",
        "Lá lành đùm lá rách, hòa khí sinh tài.",
        "Đất lành chim đậu, nhà ấm người hòa.",
        "Đi một ngày đàng, học một sàng khôn.",
        "Tích tiểu thành đại, góp gió thành bão.",
        "Tâm an vạn sự an, lòng thiện phúc tự lai.",
        "Chậm mà chắc, bền bỉ ắt thành công.",
        "Gần mực thì đen, gần đèn thì rạng.",
        "Thất bại là mẹ thành công, kiên tâm ắt tới đích.",
        "Thuận vợ thuận chồng, tát biển Đông cũng cạn.",
        "Anh em như thể tay chân, rách lành đùm bọc.",
        "Ở hiền gặp lành, gieo nhân tốt gặt quả ngọt.",
        "Cây ngay không sợ chết đứng, lòng ngay chẳng ngại gian nan.",
        "Học ăn, học nói, học gói, học mở.",
        "Kính lão đắc thọ, hiếu thảo trọn đạo làm con.",
        "Tiên học lễ, hậu học văn.",
        "Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.",
        "Đoàn kết là sức mạnh, đồng lòng việc khó cũng xong.",
        "Nhất tự vi sư, bán tự vi sư.",
        "Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.",
        "Khó khăn rèn chí lớn, gian nan thử lòng người.",
        "Giữ chữ tín hơn giữ vàng, tâm sáng đường rộng mở.",
        "Mỗi ngày chọn một niềm vui, đời thêm an yên rạng rỡ.",
        "Biết đủ là giàu, biết dừng là khôn, biết nhường là phúc.",
        "Nụ cười là thang thuốc bổ, hòa nhã là cửa đón lộc."
    };

    private static final String[] HY_THAN_SHORT = {
        "Đông Bắc", "Tây Bắc", "Tây Nam", "Nam", "Đông Nam",
        "Đông Bắc", "Tây Bắc", "Tây Nam", "Nam", "Đông Nam"
    };

    private static final String[] SOLAR_MONTH_VN_UPPER = {
        "", "THÁNG MỘT", "THÁNG HAI", "THÁNG BA", "THÁNG TƯ", "THÁNG NĂM", "THÁNG SÁU",
        "THÁNG BẢY", "THÁNG TÁM", "THÁNG CHÍN", "THÁNG MƯỜI", "THÁNG MƯỜI MỘT", "THÁNG MƯỜI HAI"
    };
    private static final String[] LUNAR_MONTH_VN_UPPER = {
        "", "THÁNG GIÊNG", "THÁNG HAI", "THÁNG BA", "THÁNG TƯ", "THÁNG NĂM", "THÁNG SÁU",
        "THÁNG BẢY", "THÁNG TÁM", "THÁNG CHÍN", "THÁNG MƯỜI", "THÁNG MƯỜI MỘT", "THÁNG CHẠP"
    };
    private static final String[] SOLAR_MONTH_EN = {
        "", "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    };
    private static final String[] WEEKDAYS_EN_UPPER = {
        "SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"
    };
    private static final String[] TU_28_NAMES = {
        "Sao Giác", "Sao Cang", "Sao Đê", "Sao Phòng", "Sao Tâm", "Sao Vĩ", "Sao Cơ",
        "Sao Đẩu", "Sao Ngưu", "Sao Nữ", "Sao Hư", "Sao Nguy", "Sao Thất", "Sao Bích",
        "Sao Khuê", "Sao Lâu", "Sao Vị", "Sao Mão", "Sao Tất", "Sao Chủy", "Sao Sâm",
        "Sao Tỉnh", "Sao Quỷ", "Sao Liễu", "Sao Tinh", "Sao Trương", "Sao Dực", "Sao Chẩn"
    };
    // 30 Nap Am elements (indexed by sexagenary / 2)
    private static final String[] NAP_AM_ELEMENTS = {
        "Kim", "Hỏa", "Mộc", "Thổ", "Kim", "Hỏa", "Thủy", "Thổ", "Kim", "Mộc",
        "Thủy", "Thổ", "Hỏa", "Mộc", "Thủy", "Kim", "Hỏa", "Mộc", "Thổ", "Kim",
        "Hỏa", "Thủy", "Thổ", "Kim", "Mộc", "Thủy", "Thổ", "Hỏa", "Mộc", "Thủy"
    };

    public static final class DaySummary {
        public int solarDay, solarMonth, solarYear;
        public int lunarDay, lunarMonth, lunarYear, lunarLeap, jd;
        public int dayOfWeek; // 0=Sunday .. 6=Saturday
        public String weekdayName;
        public String weekdayUpper;
        public String englishWeekday;
        public String solarMonthUpper;
        public String englishMonth;
        public String dayCanChi, monthCanChi, yearCanChi, firstHourCanChi;
        public String lunarMonthName;
        public String lunarMonthUpper;
        public boolean lunarMonthIsFull;
        public String trucName;
        public String napAmElement;
        public String tu28Name;
        public int blocWeekNum;
        public int dayOfYear;
        public int[] weekStripDays; // 7 days Mon..Sun
        public int todayWeekMonIdx; // 0=Mon..6=Sun
        public String hoangDaoHoursCompact;
        public String departureDir;
        public String seasonId; // spring | summer | autumn | winter
        public String status;   // great | good | neutral | bad
        public String statusLabel;
        public int scorePct;
        public String holidayName; // null if none
        public boolean isFestive;
        public String quote;
    }

    private static int floorInt(double d) {
        return (int) Math.floor(d);
    }

    public static int jdFromDate(int dd, int mm, int yy) {
        int a = floorInt((14 - mm) / 12.0);
        int y = yy + 4800 - a;
        int m = mm + 12 * a - 3;
        int jd = dd + floorInt((153 * m + 2) / 5.0) + 365 * y + floorInt(y / 4.0)
            - floorInt(y / 100.0) + floorInt(y / 400.0) - 32045;
        if (jd < 2299161) {
            jd = dd + floorInt((153 * m + 2) / 5.0) + 365 * y + floorInt(y / 4.0) - 32083;
        }
        return jd;
    }

    private static int getNewMoonDay(int k, double tz) {
        double T = k / 1236.85;
        double T2 = T * T;
        double T3 = T2 * T;
        double dr = Math.PI / 180.0;
        double jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
        jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
        double M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
        double Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
        double F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
        double C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
        C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
        C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
        C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
        C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
        C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
        C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
        double deltat;
        if (T < -11.0) {
            deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
        } else {
            deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
        }
        double jdNew = jd1 + C1 - deltat;
        return floorInt(jdNew + 0.5 + tz / 24.0);
    }

    private static int getSunLongitude(int jdn, double tz) {
        double T = (jdn - 2451545.5 - tz / 24.0) / 36525.0;
        double T2 = T * T;
        double dr = Math.PI / 180.0;
        double M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
        double L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
        double DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
        DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
        double L = (L0 + DL) * dr;
        L = L - Math.PI * 2.0 * floorInt(L / (Math.PI * 2.0));
        double deg = ((L * 180.0 / Math.PI) + 360.0) % 360.0;
        return floorInt(deg / 30.0);
    }

    private static int getLunarMonth11(int yy, double tz) {
        int off = jdFromDate(31, 12, yy) - 2415021;
        int k = floorInt(off / 29.530588853);
        int nm = getNewMoonDay(k, tz);
        int sunLong = getSunLongitude(nm, tz);
        if (sunLong >= 9) {
            nm = getNewMoonDay(k - 1, tz);
        }
        return nm;
    }

    private static int getLeapMonthOffset(int a11, double tz) {
        int k = floorInt((a11 - 2415021.076998695) / 29.530588853 + 0.5);
        int last;
        int i = 1;
        int arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
        do {
            last = arc;
            i++;
            arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
        } while (arc != last && i < 14);
        return i - 1;
    }

    /** Returns {lunarDay, lunarMonth, lunarYear, lunarLeap, jd}. */
    public static int[] convertSolar2Lunar(int dd, int mm, int yy) {
        int dayNumber = jdFromDate(dd, mm, yy);
        int k = floorInt((dayNumber - 2415021.076998695) / 29.530588853);
        int monthStart = getNewMoonDay(k + 1, VN_TZ);
        if (monthStart > dayNumber) {
            monthStart = getNewMoonDay(k, VN_TZ);
        }
        int a11 = getLunarMonth11(yy, VN_TZ);
        int b11 = a11;
        int lunarYear;
        if (a11 >= monthStart) {
            lunarYear = yy;
            a11 = getLunarMonth11(yy - 1, VN_TZ);
        } else {
            lunarYear = yy + 1;
            b11 = getLunarMonth11(yy + 1, VN_TZ);
        }
        int lunarDay = dayNumber - monthStart + 1;
        int diff = floorInt((monthStart - a11) / 29.0);
        int lunarLeap = 0;
        int lunarMonth = diff + 11;
        if (b11 - a11 > 365) {
            int leapMonthDiff = getLeapMonthOffset(a11, VN_TZ);
            if (diff >= leapMonthDiff) {
                lunarMonth = diff + 10;
                if (diff == leapMonthDiff) {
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
        return new int[]{lunarDay, lunarMonth, lunarYear, lunarLeap, dayNumber};
    }

    private static boolean contains(int[] arr, int val) {
        for (int x : arr) {
            if (x == val) return true;
        }
        return false;
    }

    private static String detectHoliday(int dd, int mm, int yy, int ld, int lm, int leap) {
        if (leap == 0) {
            if (lm == 1 && ld == 1) return "Mùng 1 Tết Nguyên Đán";
            if (lm == 1 && ld == 2) return "Mùng 2 Tết";
            if (lm == 1 && ld == 3) return "Mùng 3 Tết";
            if (lm == 1 && ld == 4) return "Mùng 4 Tết";
            if (lm == 1 && ld == 5) return "Mùng 5 Tết";
            if (lm == 1 && ld == 10) return "Vía Thần Tài";
            if (lm == 1 && ld == 15) return "Tết Nguyên Tiêu";
            if (lm == 3 && ld == 3) return "Tết Hàn Thực";
            if (lm == 3 && ld == 10) return "Giỗ Tổ Hùng Vương";
            if (lm == 4 && ld == 15) return "Lễ Phật Đản";
            if (lm == 5 && ld == 5) return "Tết Đoan Ngọ";
            if (lm == 7 && ld == 15) return "Lễ Vu Lan";
            if (lm == 8 && ld == 15) return "Tết Trung Thu";
            if (lm == 12 && ld == 23) return "Ông Công Ông Táo";
            // Giao Thừa check (tomorrow is 1/1 lunar)
            if (lm == 12 && ld >= 29) {
                java.util.Calendar cal = java.util.Calendar.getInstance();
                cal.set(yy, mm - 1, dd);
                cal.add(java.util.Calendar.DAY_OF_MONTH, 1);
                int[] nextL = convertSolar2Lunar(
                    cal.get(java.util.Calendar.DAY_OF_MONTH),
                    cal.get(java.util.Calendar.MONTH) + 1,
                    cal.get(java.util.Calendar.YEAR)
                );
                if (nextL[0] == 1 && nextL[1] == 1 && nextL[3] == 0) {
                    return "Đêm Giao Thừa";
                }
            }
        }
        if (mm == 1 && dd == 1) return "Tết Dương Lịch";
        if (mm == 4 && dd == 30) return "Giải phóng Miền Nam";
        if (mm == 5 && dd == 1) return "Quốc tế Lao động";
        if (mm == 9 && dd == 2) return "Quốc Khánh 2/9";
        if (mm == 12 && dd == 24) return "Đêm Giáng Sinh";
        if (mm == 12 && dd == 25) return "Lễ Giáng Sinh";
        return null;
    }

    public static int[] jdToDate(int jd) {
        int a, b, c;
        if (jd > 2299160) {
            a = jd + 32044;
            b = floorInt((4 * a + 3) / 146097.0);
            c = a - floorInt((b * 146097) / 4.0);
        } else {
            b = 0;
            c = jd + 32082;
        }
        int d = floorInt((4 * c + 3) / 1461.0);
        int e = c - floorInt((1461 * d) / 4.0);
        int m = floorInt((5 * e + 2) / 153.0);
        int day = e - floorInt((153 * m + 2) / 5.0) + 1;
        int month = m + 3 - 12 * floorInt(m / 10.0);
        int year = b * 100 + d - 4800 + floorInt(m / 10.0);
        return new int[]{day, month, year};
    }

    private static int getSexagenaryIndex(int canIdx, int chiIdx) {
        for (int i = 0; i < 60; i++) {
            if (i % 10 == canIdx && i % 12 == chiIdx) return i;
        }
        return 0;
    }

    public static DaySummary computeDay(int dd, int mm, int yy, int dayOfWeek0Sun, int profileBirthYear) {
        int[] l = convertSolar2Lunar(dd, mm, yy);
        int ld = l[0], lm = l[1], ly = l[2], leap = l[3], jd = l[4];

        DaySummary s = new DaySummary();
        s.solarDay = dd;
        s.solarMonth = mm;
        s.solarYear = yy;
        s.lunarDay = ld;
        s.lunarMonth = lm;
        s.lunarYear = ly;
        s.lunarLeap = leap;
        s.jd = jd;
        s.dayOfWeek = dayOfWeek0Sun;
        s.weekdayName = WEEKDAYS_VN[dayOfWeek0Sun];
        s.weekdayUpper = WEEKDAYS_VN[dayOfWeek0Sun].toUpperCase(java.util.Locale.ROOT);
        s.englishWeekday = WEEKDAYS_EN_UPPER[dayOfWeek0Sun];
        s.solarMonthUpper = (mm >= 1 && mm <= 12) ? SOLAR_MONTH_VN_UPPER[mm] : ("THÁNG " + mm);
        s.englishMonth = (mm >= 1 && mm <= 12) ? SOLAR_MONTH_EN[mm] : "";
        s.lunarMonthName = (lm >= 1 && lm <= 12) ? LUNAR_MONTH_NAMES[lm] : ("Tháng " + lm);

        // Lunar month length (Đ) 30 vs (T) 29
        int monthStartJd = jd - (ld - 1);
        int[] d30 = jdToDate(monthStartJd + 29);
        int[] l30 = convertSolar2Lunar(d30[0], d30[1], d30[2]);
        s.lunarMonthIsFull = (l30[0] == 30);
        String lmUp = (lm >= 1 && lm <= 12) ? LUNAR_MONTH_VN_UPPER[lm] : ("THÁNG " + lm);
        s.lunarMonthUpper = lmUp + (leap != 0 ? " NHUẬN" : "") + (s.lunarMonthIsFull ? " (Đ)" : " (T)");

        // Bloc Week & Day of Year & 7-day strip (Mon..Sun)
        int jan1Jd = jdFromDate(1, 1, yy);
        s.dayOfYear = jd - jan1Jd + 1;
        int jan1Dow0Sun = (jan1Jd + 1) % 7;
        int jan1DowMon0 = (jan1Dow0Sun + 6) % 7;
        int week1MonJd = jan1Jd - jan1DowMon0;
        s.blocWeekNum = floorInt((jd - week1MonJd) / 7.0) + 1;

        int dowMon0 = (dayOfWeek0Sun + 6) % 7;
        s.todayWeekMonIdx = dowMon0;
        s.weekStripDays = new int[7];
        int curMonJd = jd - dowMon0;
        for (int i = 0; i < 7; i++) {
            s.weekStripDays[i] = jdToDate(curMonJd + i)[0];
        }

        int dayCan = (jd + 9) % 10;
        int dayChi = (jd + 1) % 12;
        int monthChi = (lm + 1) % 12;
        int monthCan = ((ly * 12 + lm + 3) % 10 + 10) % 10;
        int yearCan = ((ly + 6) % 10 + 10) % 10;
        int yearChi = ((ly + 8) % 12 + 12) % 12;
        int firstHourCan = (dayCan * 2) % 10;

        s.dayCanChi = CAN[dayCan] + " " + CHI[dayChi];
        s.monthCanChi = CAN[monthCan] + " " + CHI[monthChi];
        s.yearCanChi = CAN[yearCan] + " " + CHI[yearChi];
        s.firstHourCanChi = CAN[firstHourCan] + " " + CHI[0];
        s.napAmElement = NAP_AM_ELEMENTS[getSexagenaryIndex(dayCan, dayChi) / 2];
        int tuIdx = ((jd - 2461413) % 28 + 28) % 28;
        s.tu28Name = TU_28_NAMES[tuIdx];
        s.departureDir = HY_THAN_SHORT[dayCan];

        // 12 Truc
        int trucIdx = (dayChi - monthChi + 12) % 12;
        s.trucName = TRUC_NAMES[trucIdx];

        // Gio Hoang Dao
        int[] hdChis = HOANG_DAO_HOURS_BY_CHI[dayChi];
        StringBuilder hb = new StringBuilder();
        for (int i = 0; i < hdChis.length; i++) {
            if (i > 0) hb.append(" • ");
            hb.append(CHI[hdChis[i]]);
        }
        s.hoangDaoHoursCompact = hb.toString();

        // Season (same rules as engine.js)
        if (lm == 12 || lm == 1 || lm == 2) {
            s.seasonId = "spring";
        } else if (mm >= 4 && mm <= 6) {
            s.seasonId = "summer";
        } else if (mm >= 7 && mm <= 9) {
            s.seasonId = "autumn";
        } else {
            s.seasonId = "winter";
        }

        // Profile Day Scoring
        int userChi = ((profileBirthYear + 8) % 12 + 12) % 12;
        double score = 0.0;
        boolean isHD = contains(HOANG_DAO_DAYS_BY_MONTH[lm], dayChi);
        boolean isHac = contains(HAC_DAO_DAYS_BY_MONTH[lm], dayChi);
        if (isHD) score += 2.0;
        else if (isHac) score -= 1.8;
        score += TRUC_SCORES[trucIdx];

        boolean isLucXung = ((dayChi - userChi + 12) % 12) == 6;
        if (isLucXung) {
            score -= 3.5;
        } else if (LUC_HOP[dayChi] == userChi) {
            score += 2.0;
        } else {
            boolean isTamHop = false;
            for (int[] grp : TAM_HOP) {
                if (contains(grp, dayChi) && contains(grp, userChi) && dayChi != userChi) {
                    isTamHop = true;
                    break;
                }
            }
            if (isTamHop) score += 2.0;
            else if (LUC_HAI[dayChi] == userChi) score -= 1.5;
            else if (TUONG_PHA[dayChi] == userChi) score -= 1.0;
        }

        if (ld == 3 || ld == 7 || ld == 13 || ld == 18 || ld == 22 || ld == 27) score -= 2.2;
        if (ld == 5 || ld == 14 || ld == 23) score -= 2.0;

        if (isLucXung || score <= -2.2) {
            s.status = "bad";
            s.statusLabel = isLucXung ? "Xung tuổi" : "Ngày xấu";
        } else if (score >= 3.2) {
            s.status = "great";
            s.statusLabel = "Đại Cát";
        } else if (score >= 1.5) {
            s.status = "good";
            s.statusLabel = "Ngày tốt";
        } else {
            s.status = "neutral";
            s.statusLabel = "Bình hòa";
        }

        int pct = (int) Math.round(54.0 + score * 7.8);
        if (isLucXung) pct = Math.min(pct, 38);
        s.scorePct = Math.max(15, Math.min(96, pct));

        s.holidayName = detectHoliday(dd, mm, yy, ld, lm, leap);
        s.isFestive = (dayOfWeek0Sun == 0) || (s.holidayName != null);

        // Daily proverb / quote
        if (s.holidayName != null && s.holidayName.contains("Tết")) {
            s.quote = "Xuân an khang đức tài như ý — Niên thịnh vượng phúc thọ vô biên.";
        } else {
            int qIdx = ((jd % DAILY_PROVERBS.length) + DAILY_PROVERBS.length) % DAILY_PROVERBS.length;
            s.quote = DAILY_PROVERBS[qIdx];
        }
        return s;
    }
}
