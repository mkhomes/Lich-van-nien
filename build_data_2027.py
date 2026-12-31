#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
build_data_2027.py
------------------
Sinh 2 bộ dữ liệu JSON chuẩn UTF-8 cho năm Đinh Mùi 2027 và file bundle JS offline
bằng thư viện `tuvi-mcp-server` (`tuvi_mcp.Horoscope`, Hệ phái Thiên Lương, Apache-2.0)
kết hợp kho dữ liệu `Nhat-Nguyet/du-lieu-am-lich` (CC BY 4.0).

Đầu ra:
  1. data/lich_van_su_2027.json          — 365 ngày năm 2027 (Lịch vạn sự, Trực, 28 Tú, 24 Tiết khí, Giờ Hoàng Đạo)
  2. data/van_han_60_hoa_giap_2027.json  — 61 năm sinh (1960–2020) × 2 giới tính (Nam/Nữ) = 122 hồ sơ vận hạn & lưu niên 2027
  3. tuvi2027_data.js                    — Dữ liệu rút gọn cho ứng dụng Web & Android APK chạy 100% offline
"""

from __future__ import annotations

import datetime as dt
import json
from pathlib import Path
from typing import Any

from tuvi_mcp import Horoscope

ROOT = Path(__file__).resolve().parent
RAW_DIR = ROOT / "data" / "raw" / "data"
DATA_DIR = ROOT / "data"

THU_VI = [
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
    "Chủ Nhật",
]

CANS = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"]
CHIS = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]
CON_GIAP_MAP = {
    "Tý": "Tý (Chuột)",
    "Sửu": "Sửu (Trâu)",
    "Dần": "Dần (Hổ)",
    "Mão": "Mão (Mèo)",
    "Thìn": "Thìn (Rồng)",
    "Tỵ": "Tỵ (Rắn)",
    "Ngọ": "Ngọ (Ngựa)",
    "Mùi": "Mùi (Dê)",
    "Thân": "Thân (Khỉ)",
    "Dậu": "Dậu (Gà)",
    "Tuất": "Tuất (Chó)",
    "Hợi": "Hợi (Lợn)",
}

# 8 Hạn niên truyền thống theo tuổi mụ (từ 10 tuổi trở đi, chu kỳ 8 năm)
HAN_NIEN_INFO = {
    "Huỳnh Tuyền": ("Xấu", "Chủ về sức khỏe, dễ đau đầu chóng mặt; tránh đi sông nước và mưu sự mạo hiểm."),
    "Tam Kheo": ("Nhẹ", "Chủ về tay chân, xương khớp, mắt; cẩn trọng khi di chuyển, lao động."),
    "Ngũ Mộ": ("Trung bình", "Chủ về hao tài tốn của; tránh mua đồ không rõ nguồn gốc, giữ chặt tài chính."),
    "Thiên Tinh": ("Xấu", "Chủ về ăn uống ngộ độc và kiện tụng thị phi; chú ý lời ăn tiếng nói."),
    "Tán Tận": ("Xấu", "Chủ về hao tán tiền bạc, bệnh tật bất ngờ; giữ gìn sức khỏe và hạn chế đầu tư rủi ro."),
    "Thiên La": ("Trung bình", "Chủ về tâm lý bất an, lo âu hoặc rắc rối gia đạo; giữ tâm tĩnh, sống điều độ."),
    "Địa Võng": ("Trung bình", "Chủ về chuyện buồn phiền, thị phi nội bộ; tránh đi xa vào ban đêm."),
    "Diêm Vương": ("Trung bình", "Chủ về sức khỏe đường máu huyết (nữ giới cần cẩn trọng khi thai sản), nhưng lại thuận đường tài lộc nếu khỏe mạnh."),
}
HAN_NAM_SEQ = [
    "Huỳnh Tuyền", "Tam Kheo", "Ngũ Mộ", "Thiên Tinh",
    "Tán Tận", "Thiên La", "Địa Võng", "Diêm Vương",
]
HAN_NU_SEQ = [
    "Tán Tận", "Thiên Tinh", "Ngũ Mộ", "Tam Kheo",
    "Huỳnh Tuyền", "Diêm Vương", "Địa Võng", "Thiên La",
]

# Tam Tai: nhóm Tam Hợp tuổi -> 3 năm chi Tam Tai
TAM_TAI_GROUPS = {
    ("Thân", "Tý", "Thìn"): ("Dần", "Mão", "Thìn"),
    ("Dần", "Ngọ", "Tuất"): ("Thân", "Dậu", "Tuất"),
    ("Hợi", "Mão", "Mùi"): ("Tỵ", "Ngọ", "Mùi"),
    ("Tỵ", "Dậu", "Sửu"): ("Hợi", "Tý", "Sửu"),
}

KIM_LAU_MAP = {
    1: "Kim Lâu Thân (hại bản thân)",
    3: "Kim Lâu Thê (hại vợ/chồng)",
    6: "Kim Lâu Tử (hại con cái)",
    8: "Kim Lâu Súc (hại vật nuôi, kinh tế)",
}

HOANG_OC_NAMES = [
    ("Nhất Cát", False),
    ("Nhì Nghi", False),
    ("Tam Địa Sát", True),
    ("Tứ Tấn Tài", False),
    ("Ngũ Thọ Tử", True),
    ("Lục Hoang Ốc", True),
]


def load_raw_json(filename: str) -> Any:
    path = RAW_DIR / filename
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def clean_str(val: Any) -> str:
    if val is None:
        return ""
    return str(val).strip()


def calc_han_nien(tuoi_mu: int, gioi_tinh: str) -> dict[str, str]:
    if tuoi_mu < 10:
        return {
            "ten_han": "Chưa vào hạn",
            "muc_do": "Bình hòa",
            "mo_ta": "Tuổi nhỏ dưới 10 tuổi âm lịch chưa tính vòng Bát Hạn truyền thống.",
        }
    # Chu kỳ 8 hạn: lặp theo (tuoi_mu - 10) % 8 (bỏ qua bội 10 khi chuyển hàng chục theo bảng chuẩn Việt Nam)
    tens = tuoi_mu // 10
    units = tuoi_mu % 10
    if units == 0:
        idx = (tens - 1) % 8
    else:
        idx = (tens - 1 + units) % 8
    seq = HAN_NAM_SEQ if gioi_tinh == "Nam" else HAN_NU_SEQ
    ten = seq[idx]
    muc_do, mo_ta = HAN_NIEN_INFO[ten]
    return {"ten_han": ten, "muc_do": muc_do, "mo_ta": mo_ta}


def calc_tam_tai_2027(chi_sinh: str) -> dict[str, Any]:
    for group, tt_chis in TAM_TAI_GROUPS.items():
        if chi_sinh in group:
            return {
                "pham": "Mùi" in tt_chis,
                "chi_tam_tai": "; ".join(tt_chis),
            }
    return {"pham": False, "chi_tam_tai": ""}


def calc_kim_lau(tuoi_mu: int) -> dict[str, Any]:
    rem = tuoi_mu % 9
    if rem in KIM_LAU_MAP:
        return {"pham": True, "loai": KIM_LAU_MAP[rem]}
    return {"pham": False, "loai": "Không phạm"}


def calc_hoang_oc(tuoi_mu: int) -> dict[str, Any]:
    tens = tuoi_mu // 10
    units = tuoi_mu % 10
    idx = (tens - 1 + units) % 6 if tuoi_mu >= 10 else (tuoi_mu - 1) % 6
    ten_cung, pham = HOANG_OC_NAMES[idx]
    return {"pham": pham, "ten_cung": ten_cung}


def build_lich_van_su_2027() -> tuple[dict[str, Any], dict[str, Any]]:
    print("-> Đang nạp dữ liệu thô Nhật Nguyệt cho năm 2027...")
    lad_raw = load_raw_json("lich-am-duong-1900-2100.json")
    lad_by_date = {
        r["ngay_duong"]: r
        for r in lad_raw
        if str(r.get("ngay_duong", "")).startswith("2027-")
    }

    tiet_khi_raw = load_raw_json("moc-tiet-khi-1900-2100.json")
    tiet_khi_2027 = [
        {
            "ten": clean_str(r["ten"]),
            "ten_en": clean_str(r.get("ten_en")),
            "ngay_bat_dau": clean_str(r["ngay_bat_dau"]),
            "gio_utc7": f"{int(r['gio']):02d}:{int(r['phut']):02d}",
            "kinh_do_mat_troi": int(float(r["kinh_do"])),
        }
        for r in tiet_khi_raw
        if str(r.get("nam")) == "2027"
    ]
    tiet_khi_2027.sort(key=lambda x: (x["ngay_bat_dau"], x["gio_utc7"]))
    tiet_khi_by_date = {r["ngay_bat_dau"]: r for r in tiet_khi_2027}

    ngay_ky_raw = load_raw_json("ngay-ky-dan-gian-2026-2035.json")
    ngay_ky_by_date = {
        r["ngay_duong"]: r
        for r in ngay_ky_raw
        if str(r.get("ngay_duong", "")).startswith("2027-")
    }

    le_hoi_raw = load_raw_json("le-hoi-quy-doi-ngay-duong.json")
    le_hoi_by_date: dict[str, list[str]] = {}
    for r in le_hoi_raw:
        if str(r.get("nam")) == "2027":
            d = clean_str(r.get("ngay_duong"))
            ten = clean_str(r.get("le_hoi"))
            if d and ten:
                le_hoi_by_date.setdefault(d, [])
                if ten not in le_hoi_by_date[d]:
                    le_hoi_by_date[d].append(ten)

    # Dùng 1 thực thể Horoscope chuẩn để gọi hàm auspicious() của tuvi_mcp cho từng ngày
    helper_h = Horoscope.from_birth(
        name="Lịch 2027",
        year=1990,
        month=1,
        day=1,
        hour="12:00",
        gender="Nam",
        calendar="solar",
    )

    days_list: list[dict[str, Any]] = []
    compact_tu28: dict[str, list[str]] = {}
    compact_tiet_khi: dict[str, list[str]] = {}
    for tk in tiet_khi_2027:
        compact_tiet_khi[tk["ngay_bat_dau"]] = [tk["ten"], tk["gio_utc7"]]

    start = dt.date(2027, 1, 1)
    for offset in range(365):
        cur = start + dt.timedelta(days=offset)
        iso = cur.isoformat()
        aus = helper_h.auspicious(day=cur.day, month=cur.month, year=cur.year).to_dict()
        lad = lad_by_date[iso]
        ky = ngay_ky_by_date.get(iso, {})
        tk_today = tiet_khi_by_date.get(iso)

        ky_list: list[str] = []
        if ky.get("tam_nuong") == "co":
            ky_list.append("Tam Nương")
        if ky.get("nguyet_ky") == "co":
            ky_list.append("Nguyệt Kỵ")
        if ky.get("sat_chu_am") == "co":
            ky_list.append("Sát Chủ Âm")
        if ky.get("sat_chu_duong") == "co":
            ky_list.append("Sát Chủ Dương")
        if ky.get("tho_tu") == "co":
            ky_list.append("Thọ Tử")

        all_hours = []
        good_hours = []
        for g in aus["gio_hoang_dao"]:
            h_item = {
                "chi": clean_str(g["chi"]),
                "can_chi": clean_str(g["can_chi"]),
                "khung_gio": clean_str(g["khung_gio"]),
                "la_hoang_dao": bool(g["is_hoang_dao"]),
                "ten_sao": clean_str(g["ten_sao"]),
                "danh_gia": clean_str(g["danh_gia"]),
            }
            all_hours.append(h_item)
            if h_item["la_hoang_dao"]:
                good_hours.append({
                    "chi": h_item["chi"],
                    "can_chi": h_item["can_chi"],
                    "khung_gio": h_item["khung_gio"],
                    "ten_sao": h_item["ten_sao"],
                })

        nhd = aus["ngay_hoang_dao"]
        truc = aus["truc_ngay"]
        tu = aus["nhi_thap_bat_tu"]
        hxh = aus["huong_xuat_hanh"]

        ngay_am_i = int(lad["ngay_am"])
        thang_am_i = int(lad["thang_am"])
        nam_am_i = int(lad["nam_am"])
        thang_nhuan_b = lad.get("thang_nhuan") == "co"

        day_obj = {
            "ngay_duong": iso,
            "thu": THU_VI[cur.weekday()],
            "am_lich": {
                "ngay": ngay_am_i,
                "thang": thang_am_i,
                "nam": nam_am_i,
                "thang_nhuan": thang_nhuan_b,
                "can_chi_nam": clean_str(lad["can_chi_nam"]),
                "hien_thi": f"{ngay_am_i:02d}/{thang_am_i:02d}/{nam_am_i}{' (Nhuận)' if thang_nhuan_b else ''} ({clean_str(lad['can_chi_nam'])})",
            },
            "can_chi_ngay": clean_str(lad["can_chi_ngay"]),
            "can_chi_ngay_day_du": clean_str(aus["can_chi_ngay"]),
            "hoang_dao": {
                "la_hoang_dao": bool(nhd["is_hoang_dao"]),
                "loai": clean_str(nhd["loai"]),
                "ten_sao": clean_str(nhd["ten_sao"]),
                "danh_gia": clean_str(nhd["danh_gia"]),
            },
            "truc": {
                "ten": clean_str(truc["ten"]),
                "danh_gia": clean_str(truc["danh_gia"]),
                "loi_khuyen": clean_str(truc["loi_khuyen"]),
            },
            "nhi_thap_bat_tu": {
                "ten": clean_str(tu["ten"]),
                "ten_ngan": clean_str(lad["nhi_thap_bat_tu"]),
                "dong_vat": clean_str(tu["dong_vat"]),
                "danh_gia": clean_str(tu["danh_gia"]),
            },
            "tiet_khi": {
                "hien_tai": clean_str(lad["tiet_khi"]),
                "chi_tiet_hien_tai": clean_str(aus["tiet_khi_hien_tai"]),
                "chi_tiet_tiep_theo": clean_str(aus["tiet_khi_tiep_theo"]),
                "giao_trong_ngay": tk_today["ten"] if tk_today else "",
                "gio_giao_tiet": tk_today["gio_utc7"] if tk_today else "",
            },
            "huong_xuat_hanh": {
                "hy_than": clean_str(hxh["hy_than"]),
                "tai_than": clean_str(hxh["tai_than"]),
                "phuc_than": clean_str(hxh["phuc_than"]),
                "duong_quy_than": clean_str(hxh["duong_quy_than"]),
                "am_quy_than": clean_str(hxh["am_quy_than"]),
            },
            "ngay_ky_dan_gian": {
                "tam_nuong": ky.get("tam_nuong") == "co",
                "nguyet_ky": ky.get("nguyet_ky") == "co",
                "sat_chu_am": ky.get("sat_chu_am") == "co",
                "sat_chu_duong": ky.get("sat_chu_duong") == "co",
                "tho_tu": ky.get("tho_tu") == "co",
                "cac_ngay_ky": ky_list,
            },
            "le_hoi": le_hoi_by_date.get(iso, []),
            "gio_hoang_dao": good_hours,
            "tat_ca_12_gio": all_hours,
        }
        days_list.append(day_obj)

        # Compact bundle: [ten_tu, dong_vat, danh_gia_ngan, ky_str]
        dg_short = "Cát" if "Cát" in day_obj["nhi_thap_bat_tu"]["danh_gia"] else "Hung"
        compact_tu28[iso] = [
            day_obj["nhi_thap_bat_tu"]["ten"],
            day_obj["nhi_thap_bat_tu"]["dong_vat"],
            dg_short,
            ", ".join(ky_list),
        ]

    payload = {
        "metadata": {
            "nam": 2027,
            "can_chi_nam": "Đinh Mùi",
            "tong_so_ngay": len(days_list),
            "mui_gio": "UTC+7 (Asia/Ho_Chi_Minh)",
            "nguon_du_lieu": [
                "tuvi-mcp-server (nmhaaa3218/TuViMCP, Apache-2.0)",
                "du-lieu-am-lich (Nhat-Nguyet/du-lieu-am-lich, CC BY 4.0)",
            ],
            "ngay_tao": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        },
        "tiet_khi_2027": tiet_khi_2027,
        "ngay": days_list,
    }
    compact_part = {
        "tietKhi2027": compact_tiet_khi,
        "tu28": compact_tu28,
    }
    return payload, compact_part


def extract_palace_stars(palace: dict[str, Any]) -> tuple[list[str], list[str]]:
    chinh_tinh: list[str] = []
    phu_tinh: list[str] = []
    for s in palace.get("sao", []):
        name = clean_str(s.get("name"))
        if not name:
            continue
        attr = clean_str(s.get("attribute"))
        label = f"{name} ({attr})" if attr else name
        if s.get("type") == 1:
            chinh_tinh.append(label)
        elif len(phu_tinh) < 6:
            phu_tinh.append(name)
    return chinh_tinh, phu_tinh


def build_van_han_60_hoa_giap_2027() -> tuple[dict[str, Any], dict[str, Any]]:
    print("-> Đang tính vận hạn, sao chiếu mệnh & lưu niên 2027 cho 60 Hoa Giáp (1960–2020) × Nam/Nữ...")
    sao_raw = load_raw_json("9-sao-chieu-menh.json")
    hoa_giap_raw = load_raw_json("60-hoa-giap.json")
    tam_tai_raw = load_raw_json("tam-tai-kim-lau-hoang-oc.json")

    nap_am_by_cc = {
        clean_str(r["can_chi"]): (clean_str(r["ten_nap_am"]), clean_str(r["ngu_hanh_nap_am"]))
        for r in hoa_giap_raw
    }

    # Build lookup map tuổi mụ -> sao chiếu mệnh theo giới tính từ dữ liệu Nhật Nguyệt
    sao_nam_by_age: dict[int, dict[str, str]] = {}
    sao_nu_by_age: dict[int, dict[str, str]] = {}
    for s in sao_raw:
        info = {
            "ten_sao": clean_str(s["ten_sao"]),
            "phan_loai": clean_str(s["phan_loai"]),
            "dien_giai": clean_str(s["dien_giai"]),
        }
        for tok in str(s["tuoi_mu_nam"]).split(";"):
            tok = tok.strip()
            if tok.isdigit():
                sao_nam_by_age[int(tok)] = info
        for tok in str(s["tuoi_mu_nu"]).split(";"):
            tok = tok.strip()
            if tok.isdigit():
                sao_nu_by_age[int(tok)] = info

    # Cross-check table từ Nhật Nguyệt (1940–2010 cho năm 2027)
    tt_ref_2027 = {
        int(r["nam_sinh"]): r
        for r in tam_tai_raw
        if str(r.get("nam_xem")) == "2027" and str(r.get("nam_sinh", "")).isdigit()
    }

    records: list[dict[str, Any]] = []
    compact_hg: dict[str, Any] = {}

    for year in range(1960, 2021):
        can = CANS[(year + 6) % 10]
        chi = CHIS[(year + 8) % 12]
        can_chi = f"{can} {chi}"
        ten_nap_am, ngu_hanh = nap_am_by_cc[can_chi]
        tuoi_mu = 2027 - year + 1

        # Kiểm chứng Tam Tai / Kim Lâu / Hoang Ốc
        tt = calc_tam_tai_2027(chi)
        kl = calc_kim_lau(tuoi_mu)
        ho = calc_hoang_oc(tuoi_mu)

        if year in tt_ref_2027:
            ref = tt_ref_2027[year]
            assert tt["pham"] == (ref["pham_tam_tai"] == "co"), f"Tam Tai lệch năm {year}"
            assert kl["pham"] == (ref["pham_kim_lau"] == "co"), f"Kim Lâu lệch năm {year}"
            assert ho["pham"] == (ref["pham_hoang_oc"] == "co"), f"Hoang Ốc lệch năm {year}"

        for gender in ("Nam", "Nữ"):
            h = Horoscope.from_birth(
                name=f"Tuổi {can_chi} ({gender})",
                year=year,
                month=6,
                day=15,
                hour="12:00",
                gender=gender,
                calendar="lunar",
            )
            chart = h.chart().to_dict()
            tr = h.transit(year=2027, month=1, day=1).to_dict()

            tb = chart["thien_ban"]
            dia_ban = chart["dia_ban"]
            cung_by_so = {p["cung_so"]: p for p in dia_ban}

            menh_palace = next((p for p in dia_ban if p.get("cung_chu") == "Mệnh"), dia_ban[0])
            menh_chinh, _ = extract_palace_stars(menh_palace)

            dai_han = tr["dai_han"]
            dh_chinh, dh_phu = extract_palace_stars(dai_han)
            tieu_han = tr["tieu_han"]
            th_chinh, th_phu = extract_palace_stars(tieu_han)

            luu_tinh_list = []
            for st in tr.get("transit_stars", []):
                c_so = st.get("cung_so")
                cung_chu = clean_str(cung_by_so.get(c_so, {}).get("cung_chu", ""))
                luu_tinh_list.append({
                    "ten": clean_str(st.get("name")),
                    "chi": clean_str(st.get("chi")),
                    "cung_chu": cung_chu,
                })

            cach_cuc_list = []
            for cc in chart.get("cach_cuc", []):
                cach_cuc_list.append({
                    "ten": clean_str(cc.get("name")),
                    "loai": clean_str(cc.get("category")),
                    "mo_ta": clean_str(cc.get("description")),
                    "ly_do": clean_str(cc.get("reason")),
                })

            sao_map = sao_nam_by_age if gender == "Nam" else sao_nu_by_age
            sao_cm = sao_map.get(tuoi_mu)
            if not sao_cm:
                # Fallback chu kỳ 9 năm
                fallback_age = ((tuoi_mu - 1) % 9) + 1
                sao_cm = sao_map[fallback_age]

            han_nien = calc_han_nien(tuoi_mu, gender)
            g_code = "m" if gender == "Nam" else "f"
            ma_ho_so = f"{year}_{'nam' if gender == 'Nam' else 'nu'}"

            rec = {
                "ma_ho_so": ma_ho_so,
                "nam_sinh": year,
                "gioi_tinh": gender,
                "can_chi": can_chi,
                "con_giap": CON_GIAP_MAP[chi],
                "tuoi_mu_2027": tuoi_mu,
                "nap_am": ten_nap_am,
                "ngu_hanh": ngu_hanh,
                "moc_lap_la_so_mau": "15/06 Âm lịch, giờ Ngọ (12:00)",
                "thien_ban": {
                    "ban_menh": clean_str(tb["ban_menh"]),
                    "ten_cuc": clean_str(tb["ten_cuc"]),
                    "am_duong_menh": clean_str(tb["am_duong_menh"]),
                    "sinh_khac": clean_str(tb["sinh_khac"]),
                    "menh_chu": clean_str(tb["menh_chu"]),
                    "than_chu": clean_str(tb["than_chu"]),
                    "lai_nhan_cung": clean_str(tb["lai_nhan_cung"]),
                },
                "cung_menh": {
                    "cung_ten": clean_str(menh_palace["cung_ten"]),
                    "hanh_cung": clean_str(menh_palace["hanh_cung"]),
                    "chinh_tinh": menh_chinh if menh_chinh else ["Vô Chính Diệu"],
                },
                "cach_cuc": cach_cuc_list,
                "sao_chieu_menh_2027": sao_cm,
                "han_nien_2027": han_nien,
                "van_han_tuoi_2027": {
                    "tam_tai": tt,
                    "kim_lau": kl,
                    "hoang_oc": ho,
                },
                "luu_nien_2027": {
                    "nam_xem": 2027,
                    "can_chi_nam_xem": "Đinh Mùi",
                    "dai_han": {
                        "cung_chu": clean_str(dai_han["cung_chu"]),
                        "cung_ten": clean_str(dai_han["cung_ten"]),
                        "hanh_cung": clean_str(dai_han["hanh_cung"]),
                        "tuoi_bat_dau": int(dai_han["dai_han"]),
                        "chinh_tinh": dh_chinh if dh_chinh else ["Vô Chính Diệu"],
                        "phu_tinh_tieu_bieu": dh_phu,
                    },
                    "tieu_han": {
                        "cung_chu": clean_str(tieu_han["cung_chu"]),
                        "cung_ten": clean_str(tieu_han["cung_ten"]),
                        "hanh_cung": clean_str(tieu_han["hanh_cung"]),
                        "chinh_tinh": th_chinh if th_chinh else ["Vô Chính Diệu"],
                        "phu_tinh_tieu_bieu": th_phu,
                    },
                    "luu_tinh": luu_tinh_list,
                },
            }
            records.append(rec)

            # Compact JS entry for Web & Android APK
            compact_hg[f"{year}_{g_code}"] = {
                "cuc": rec["thien_ban"]["ten_cuc"],
                "sk": rec["thien_ban"]["sinh_khac"],
                "mc": rec["thien_ban"]["menh_chu"],
                "tc": rec["thien_ban"]["than_chu"],
                "dh": [
                    rec["luu_nien_2027"]["dai_han"]["cung_chu"],
                    rec["luu_nien_2027"]["dai_han"]["cung_ten"],
                    rec["luu_nien_2027"]["dai_han"]["tuoi_bat_dau"],
                    ", ".join(rec["luu_nien_2027"]["dai_han"]["chinh_tinh"]),
                ],
                "th": [
                    rec["luu_nien_2027"]["tieu_han"]["cung_chu"],
                    rec["luu_nien_2027"]["tieu_han"]["cung_ten"],
                    ", ".join(rec["luu_nien_2027"]["tieu_han"]["chinh_tinh"]),
                ],
                "lt": [
                    [x["ten"].replace("Lưu ", ""), x["chi"], x["cung_chu"]]
                    for x in luu_tinh_list
                ],
                "cc": [
                    [c["ten"], c["loai"], c["ly_do"]]
                    for c in cach_cuc_list[:3]
                ],
            }

    payload = {
        "metadata": {
            "nam_xem_han": 2027,
            "can_chi_nam_xem": "Đinh Mùi",
            "pham_vi_nam_sinh": "1960–2020 (đủ vòng 60 Hoa Giáp)",
            "tong_so_ho_so": len(records),
            "he_phai_tu_vi": "Thiên Lương — Trung Châu Phái (TuViMCP)",
            "quy_uoc_la_so_mau": "Lập lá số chuẩn hóa cho từng năm sinh tại 15/06 Âm lịch, giờ Ngọ (12:00) theo giới tính Nam/Nữ",
            "nguon_du_lieu": [
                "tuvi-mcp-server (nmhaaa3218/TuViMCP, Apache-2.0)",
                "du-lieu-am-lich (Nhat-Nguyet/du-lieu-am-lich, CC BY 4.0)",
            ],
            "ngay_tao": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        },
        "ho_so": records,
    }
    return payload, compact_hg


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    lich_payload, compact_lich = build_lich_van_su_2027()
    lich_path = DATA_DIR / "lich_van_su_2027.json"
    with lich_path.open("w", encoding="utf-8") as f:
        json.dump(lich_payload, f, ensure_ascii=False, indent=2)
    print(f"OK: Đã ghi {lich_path} ({lich_path.stat().st_size / 1024:.1f} KB, {len(lich_payload['ngay'])} ngày)")

    vh_payload, compact_hg = build_van_han_60_hoa_giap_2027()
    vh_path = DATA_DIR / "van_han_60_hoa_giap_2027.json"
    with vh_path.open("w", encoding="utf-8") as f:
        json.dump(vh_payload, f, ensure_ascii=False, indent=2)
    print(f"OK: Đã ghi {vh_path} ({vh_path.stat().st_size / 1024:.1f} KB, {len(vh_payload['ho_so'])} hồ sơ)")

    # Xuất bundle JS tối ưu dung lượng cho ứng dụng Web & Android APK
    bundle_obj = {
        "year": 2027,
        "attribution": "Nhật Nguyệt (CC BY 4.0) • TuViMCP Hệ phái Thiên Lương (Apache-2.0)",
        "tietKhi2027": compact_lich["tietKhi2027"],
        "tu28": compact_lich["tu28"],
        "hoaGiap": compact_hg,
    }
    js_path = ROOT / "tuvi2027_data.js"
    js_code = (
        "// Auto-generated by build_data_2027.py — DO NOT EDIT BY HAND\n"
        "// Sources: Nhat-Nguyet/du-lieu-am-lich (CC BY 4.0) & nmhaaa3218/TuViMCP (Apache-2.0)\n"
        "window.TuVi2027Data = "
        + json.dumps(bundle_obj, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
    )
    js_path.write_text(js_code, encoding="utf-8")
    print(f"OK: Đã ghi {js_path} ({js_path.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
