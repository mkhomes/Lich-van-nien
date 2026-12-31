#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
validate_data_2027.py
---------------------
Kiểm tra toàn vẹn cho 2 file JSON năm 2027:
  - data/lich_van_su_2027.json
  - data/van_han_60_hoa_giap_2027.json
Xác minh: không có giá trị null, không lỗi font/UTF-8 mojibake, đủ 365 ngày liên tục
và đủ 122 hồ sơ (61 năm sinh 1960–2020 × 2 giới tính Nam/Nữ).
"""

from __future__ import annotations

import datetime as dt
import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
LICH_PATH = ROOT / "data" / "lich_van_su_2027.json"
VH_PATH = ROOT / "data" / "van_han_60_hoa_giap_2027.json"

MOJIBAKE_PATTERNS = ("\ufffd", "Ã¡", "Ã ", "Ã¢", "Ãª", "Ã´", "Ã¹", "á»", "Ä", "Ä‘")


def find_nulls(obj: Any, path: str = "$") -> list[str]:
    hits: list[str] = []
    if obj is None:
        hits.append(path)
    elif isinstance(obj, dict):
        for k, v in obj.items():
            hits.extend(find_nulls(v, f"{path}.{k}"))
    elif isinstance(obj, list):
        for idx, v in enumerate(obj):
            hits.extend(find_nulls(v, f"{path}[{idx}]"))
    return hits


def check_utf8_text(path: Path) -> str:
    raw = path.read_bytes()
    text = raw.decode("utf-8", errors="strict")
    for pat in MOJIBAKE_PATTERNS:
        if pat in text:
            raise AssertionError(f"Phát hiện lỗi mã hóa / mojibake '{pat}' trong {path.name}")
    # Xác nhận có tiếng Việt có dấu (ensure_ascii=False)
    samples = ("Đinh Mùi", "Hoàng Đạo", "Thứ", "Lập Xuân") if path == LICH_PATH else ("Đinh Mùi", "Thiên Lương", "Lưu Thái Tuế")
    for sample in samples:
        if sample not in text:
            raise AssertionError(f"Thiếu chuỗi tiếng Việt chuẩn '{sample}' trong {path.name}")
    return text


def validate_lich() -> None:
    text = check_utf8_text(LICH_PATH)
    data = json.loads(text)

    nulls = find_nulls(data)
    assert not nulls, f"Phát hiện {len(nulls)} giá trị null trong lich_van_su_2027.json: {nulls[:5]}"

    tk = data.get("tiet_khi_2027", [])
    assert len(tk) == 24, f"Kỳ vọng 24 tiết khí, thực tế {len(tk)}"

    days = data.get("ngay", [])
    assert len(days) == 365, f"Kỳ vọng 365 ngày, thực tế {len(days)}"

    expected_dates = [(dt.date(2027, 1, 1) + dt.timedelta(days=i)).isoformat() for i in range(365)]
    actual_dates = [d["ngay_duong"] for d in days]
    assert actual_dates == expected_dates, "Danh sách ngày 2027 không liên tục hoặc bị trùng/thiếu!"

    for d in days:
        assert d["thu"], f"Thiếu thứ ngày {d['ngay_duong']}"
        assert d["am_lich"]["hien_thi"], f"Thiếu âm lịch ngày {d['ngay_duong']}"
        assert d["can_chi_ngay"], f"Thiếu can chi ngày {d['ngay_duong']}"
        assert d["truc"]["ten"] and d["truc"]["loi_khuyen"], f"Thiếu trực ngày {d['ngay_duong']}"
        assert d["nhi_thap_bat_tu"]["ten"] and d["nhi_thap_bat_tu"]["danh_gia"], f"Thiếu 28 Tú ngày {d['ngay_duong']}"
        assert d["tiet_khi"]["hien_tai"], f"Thiếu tiết khí ngày {d['ngay_duong']}"
        assert d["huong_xuat_hanh"]["hy_than"] and d["huong_xuat_hanh"]["tai_than"], f"Thiếu hướng xuất hành {d['ngay_duong']}"
        assert len(d["gio_hoang_dao"]) == 6, f"Số giờ hoàng đạo khác 6 tại {d['ngay_duong']}"
        assert len(d["tat_ca_12_gio"]) == 12, f"Số giờ trong ngày khác 12 tại {d['ngay_duong']}"

    tet = next(d for d in days if d["ngay_duong"] == "2027-02-06")
    assert tet["am_lich"]["ngay"] == 1 and tet["am_lich"]["thang"] == 1 and tet["am_lich"]["nam"] == 2027, \
        f"Sai Mùng 1 Tết Đinh Mùi 2027: {tet['am_lich']}"

    print(
        f"[PASS] lich_van_su_2027.json: 365/365 ngày, 24 tiết khí, 0 null, UTF-8 sạch. "
        f"Mùng 1 Tết 2027 = {tet['ngay_duong']} ({tet['can_chi_ngay']}, {tet['truc']['ten']}, {tet['nhi_thap_bat_tu']['ten']})"
    )


def validate_van_han() -> None:
    text = check_utf8_text(VH_PATH)
    data = json.loads(text)

    nulls = find_nulls(data)
    assert not nulls, f"Phát hiện {len(nulls)} giá trị null trong van_han_60_hoa_giap_2027.json: {nulls[:5]}"

    ho_so = data.get("ho_so", [])
    assert len(ho_so) == 122, f"Kỳ vọng 122 hồ sơ (61 năm × 2 giới tính), thực tế {len(ho_so)}"

    seen = set()
    for r in ho_so:
        key = (r["nam_sinh"], r["gioi_tinh"])
        assert key not in seen, f"Trùng hồ sơ {key}"
        seen.add(key)

        assert 1960 <= r["nam_sinh"] <= 2020
        assert r["gioi_tinh"] in ("Nam", "Nữ")
        assert r["can_chi"] and r["con_giap"] and r["nap_am"] and r["ngu_hanh"]
        tb = r["thien_ban"]
        assert tb["ban_menh"] and tb["ten_cuc"] and tb["menh_chu"] and tb["than_chu"]
        assert r["sao_chieu_menh_2027"]["ten_sao"] and r["sao_chieu_menh_2027"]["dien_giai"]
        assert r["han_nien_2027"]["ten_han"]
        ln = r["luu_nien_2027"]
        assert ln["dai_han"]["cung_chu"] and ln["tieu_han"]["cung_chu"]
        assert len(ln["luu_tinh"]) >= 7, f"Thiếu lưu tinh tại {key}"

    expected_keys = {(y, g) for y in range(1960, 2021) for g in ("Nam", "Nữ")}
    assert seen == expected_keys, "Thiếu cặp (năm sinh, giới tính) trong dải 1960–2020!"

    sample = next(r for r in ho_so if r["nam_sinh"] == 1980 and r["gioi_tinh"] == "Nam")
    print(
        f"[PASS] van_han_60_hoa_giap_2027.json: 122/122 hồ sơ (1960–2020 × Nam/Nữ), 0 null, UTF-8 sạch. "
        f"Mẫu 1980 Nam ({sample['can_chi']}): {sample['thien_ban']['ten_cuc']}, "
        f"Sao {sample['sao_chieu_menh_2027']['ten_sao']}, Đại Hạn {sample['luu_nien_2027']['dai_han']['cung_chu']}."
    )


if __name__ == "__main__":
    try:
        validate_lich()
        validate_van_han()
    except Exception as exc:
        print(f"[FAIL] {exc}", file=sys.stderr)
        sys.exit(1)
