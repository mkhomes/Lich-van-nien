# Lịch Vạn Niên, Tử Vi 12 Con Giáp 2027 & Phong Thủy Bát Trạch

Ứng dụng **Lịch Vạn Niên, Tử Vi 12 Con Giáp, Phong Thủy Bát Trạch & Văn Khấn Cổ Truyền Việt Nam** (Web + Android APK + 3 Home Screen Widgets), phát triển miễn phí bởi **mk-xd.com (MK-XDNHA)**, tích hợp bộ dữ liệu chuẩn hóa năm **Đinh Mùi 2027**.

## Cấu trúc dự án

- `index.html`, `styles.css`, `app.js` — Giao diện Neumorphism 4 phân hệ (Lịch Tờ Bloc, Tử Vi 12 Con Giáp, Phong Thủy Bát Trạch, Văn Khấn Cổ Truyền).
- `engine.js`, `visuals.js`, `folklore.js`, `vankhan.js`, `tuvi2027_data.js` — Bộ máy tính Âm lịch UTC+7, Can Chi, 24 Tiết khí, Giờ Hoàng Đạo, Ca dao – Câu đối, 31 bài Văn khấn và dữ liệu offline năm 2027.
- `build_data_2027.py` & `validate_data_2027.py` — Pipeline Python dùng `tuvi-mcp-server` (`tuvi_mcp.Horoscope`) + dữ liệu thô Nhật Nguyệt để xuất và kiểm định 2 file JSON UTF-8 năm 2027.
- `data/lich_van_su_2027.json` — Đủ **365 ngày năm 2027** (`2027-01-01` → `2027-12-31`): Dương/Âm lịch, Can Chi, Hoàng/Hắc Đạo, 12 Trực, **28 Nhị Thập Bát Tú**, **24 Tiết khí** (kèm giờ giao tiết UTC+7), hướng xuất hành, ngày kỵ dân gian, lễ hội Việt Nam và 12 giờ trong ngày.
- `data/van_han_60_hoa_giap_2027.json` — Đủ **60 Hoa Giáp (`1960–2020`, 61 năm) × 2 giới tính (`Nam` / `Nữ`) = 122 hồ sơ**: Thiên Bàn, Cục, Mệnh/Thân chủ, Cách Cục Trung Châu Phái, Sao Cửu Diệu, Bát Hạn, Tam Tai / Kim Lâu / Hoang Ốc, và **Lưu Niên 2027** (Đại Hạn, Tiểu Hạn, 7 Lưu Tinh).
- `data/raw/` — Kho dữ liệu nguồn mở [Nhat-Nguyet/du-lieu-am-lich](https://github.com/Nhat-Nguyet/du-lieu-am-lich) (CC BY 4.0).
- `android/` — Mã nguồn Android Native WebView + 3 Home Screen Widgets (`Mini 2×2`, `Bloc Sứ Trắng 4×2`, `Kính Mờ Tối 4×2`) và script build `build_apk.sh`.

## Tái tạo & kiểm định dữ liệu 2027

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python build_data_2027.py
.venv/bin/python validate_data_2027.py
```

## Nguồn dữ liệu & Giấy phép

- **TuViMCP (`tuvi-mcp-server`)**: [nmhaaa3218/TuViMCP](https://github.com/nmhaaa3218/TuViMCP) — Apache-2.0 License (Hệ phái Thiên Lương — Trung Châu Phái).
- **Dữ liệu Âm lịch Việt Nam**: [Nhat-Nguyet/du-lieu-am-lich](https://github.com/Nhat-Nguyet/du-lieu-am-lich) — CC BY 4.0 (`data/raw/LICENSE`, `data/raw/CITATION.cff`).
