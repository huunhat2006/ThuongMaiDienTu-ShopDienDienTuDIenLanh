#!/usr/bin/env python3
"""
Deterministic SQL seed generator for ShopMini (Điện – Điện tử – Điện lạnh).
Generates exactly 180 products (30 products x 6 categories) with multi-SKU variants,
authentic Vietnamese titles, realistic prices, stock counts, specs_json, and attributes_json.

Output: database/seeds/S3__seed_products_skus_specs.sql
"""

from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

BRANDS = {
    1: ("Daikin", "DAIKIN"),
    2: ("Panasonic", "PANA"),
    3: ("Samsung", "SAMS"),
    4: ("LG", "LG"),
    5: ("Sony", "SONY"),
    6: ("Toshiba", "TOSH"),
    7: ("Sharp", "SHARP"),
    8: ("Electrolux", "ELEC"),
    9: ("Aqua", "AQUA"),
    10: ("Sunhouse", "SUNH"),
    11: ("Philips", "PHIL"),
    12: ("Kangaroo", "KANG"),
}


def slugify(text: str) -> str:
    text = text.replace("đ", "d").replace("Đ", "D")
    normalized = unicodedata.normalize("NFD", text)
    ascii_text = "".join(ch for ch in normalized if unicodedata.category(ch) != "Mn")
    slug = re.sub(r"[^a-zA-Z0-9\s-]", "", ascii_text).lower().strip()
    slug = re.sub(r"[\s-]+", "-", slug)
    return slug


def sql_str(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace("'", "''")
    return f"'{escaped}'"


def json_sql(data: dict) -> str:
    raw = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return sql_str(raw)


def build_ac_products() -> list[dict]:
    """Category 1: Điều hòa / Máy lạnh (30 products)."""
    specs_pool = [
        (1, "ATKF", "Inverter Lọc Bụi PM2.5 Luồng Gió Coanda", True, "R32", 1100, "Enzyme Blue + PM2.5", 24),
        (1, "FTKY", "Inverter 1 Chiều Cao Cấp Khử Khuẩn Streamer", True, "R32", 1050, "Streamer + PM2.5", 24),
        (1, "FTHF", "Inverter 2 Chiều Sưởi Ấm Làm Lạnh Nhanh", True, "R32", 1150, "Enzyme Blue", 24),
        (1, "FTKB", "Inverter Tiêu Chuẩn Bền Bỉ Dàn Đồng", True, "R32", 1180, "Phin lọc PM2.5", 24),
        (1, "FTKZ", "Inverter 5 Sao Cân Bằng Độ Ẩm Hybrid Cooling", True, "R32", 980, "Streamer kép", 24),
        (2, "XU-ZKH", "Inverter Nanoe-X Kháng Khuẩn Thế Hệ 3", True, "R32", 1020, "Nanoe-X + Nanoe-G", 24),
        (2, "PU-AKH", "Inverter Tiết Kiệm Điện Eco AI", True, "R32", 1090, "Nanoe-G", 24),
        (2, "YZ-WKH", "Inverter 2 Chiều Khử Mùi Ẩm Mốc", True, "R32", 1120, "Nanoe-G", 24),
        (2, "RU-AKH", "Inverter Làm Lạnh Nhanh iAuto-X", True, "R32", 1100, "Nanoe-G", 24),
        (2, "N-ZKH", "Tiêu Chuẩn Làm Lạnh Nhanh Powerful", False, "R32", 1320, "Lưới lọc thô", 12),
        (4, "V10API", "Dual Inverter Thanh Lọc Không Khí UVnano", True, "R32", 1040, "PM2.5 + UVnano", 24),
        (4, "V13WIN", "Dual Inverter Làm Lạnh Nhanh Jet Cool", True, "R32", 1110, "Màng lọc sơ cấp", 24),
        (4, "B10END", "Dual Inverter 2 Chiều Bảo Vệ Sức Khỏe", True, "R32", 1160, "Màng lọc chống dị ứng", 24),
        (4, "K09CH", "Tiêu Chuẩn Làm Lạnh Êm Ái", False, "R32", 1290, "Lưới lọc bụi mịn", 12),
        (3, "AR10CY", "WindFree Inverter Không Gió Buốt", True, "R32", 1030, "Copper Anti-bacteria", 24),
        (3, "AR13DY", "Digital Inverter Boost Làm Lạnh Tức Thì", True, "R32", 1080, "Easy Filter Plus", 24),
        (3, "AR18TY", "Digital Inverter Tiết Kiệm 73% Điện", True, "R32", 1250, "PM 1.0 Filter", 24),
        (3, "AR09TY", "Digital Inverter Chế Độ Ngủ Good Sleep", True, "R410A", 1120, "HD Filter", 24),
        (6, "RAS-H10", "Inverter Magic Coil Chống Bám Bẩn", True, "R32", 1070, "IAQ + Plasma Ion", 24),
        (6, "RAS-H13", "Inverter Ultra Fresh Diệt Khuẩn", True, "R32", 1110, "Leuconostoc Enzyme", 24),
        (6, "RAS-H18", "Inverter Công Suất Lớn Hybrid", True, "R32", 1380, "Magic Coil", 24),
        (6, "RAS-H09", "Tiêu Chuẩn Làm Lạnh Nhanh Hi Power", False, "R410A", 1260, "Lưới lọc chống nấm", 12),
        (7, "AH-X10", "J-Tech Inverter Plasmacluster Ion", True, "R32", 1060, "Plasmacluster Ion", 24),
        (7, "AH-X13", "J-Tech Inverter Gió Dịu Gentle Cool", True, "R32", 1130, "Lưới lọc Polypropylene", 24),
        (7, "AH-XP10", "J-Tech Inverter Lọc Khí AIoT WiFi", True, "R32", 1040, "Plasmacluster 7000", 24),
        (7, "AH-A9", "Tiêu Chuẩn Làm Lạnh Sâu Super Jet", False, "R32", 1280, "Lưới lọc bụi thô", 12),
        (9, "AQA-RV10", "PID Inverter Tự Làm Sạch Self Clean", True, "R32", 1090, "PM2.5 Silver Ion", 24),
        (9, "AQA-RUV13", "UVC Pro Inverter Diệt Khuẩn Không Khí", True, "R32", 1120, "UVC + PM2.5", 24),
        (9, "AQA-KCRV9", "Inverter Dàn Tản Nhiệt Xanh BlueFin", True, "R32", 1080, "Lưới lọc kháng khuẩn", 24),
        (9, "AQA-KCR9", "Tiêu Chuẩn Vận Hành Bền Bỉ", False, "R410A", 1300, "Lưới lọc bụi", 12),
    ]

    products = []
    for idx, (brand_id, code, desc_tag, inverter, gas_type, watts, filt, warranty) in enumerate(specs_pool, start=1):
        brand_name, brand_prefix = BRANDS[brand_id]
        if idx == 1:
            name = "Điều hòa Daikin Inverter ATKF Series"
            slug = "dieu-hoa-daikin-inverter-atkf-series"
            variants = [
                {
                    "sku": "DAIKIN-ATKF25-1HP",
                    "vname": "Daikin 1.0 HP - Phòng < 15m2",
                    "attrs": {"power_hp": "1.0HP", "btu": 9000, "color": "Trắng"},
                    "orig": 11200000,
                    "sale": 10000000,
                    "stock": 5,
                },
                {
                    "sku": "DAIKIN-ATKF35-1.5HP",
                    "vname": "Daikin 1.5 HP - Phòng 15-20m2",
                    "attrs": {"power_hp": "1.5HP", "btu": 12300, "color": "Trắng"},
                    "orig": 14500000,
                    "sale": 13000000,
                    "stock": 0,
                },
                {
                    "sku": "DAIKIN-ATKF50-2HP",
                    "vname": "Daikin 2.0 HP - Phòng 20-30m2",
                    "attrs": {"power_hp": "2.0HP", "btu": 18000, "color": "Trắng"},
                    "orig": 20500000,
                    "sale": 18490000,
                    "stock": 6,
                },
            ]
        else:
            name = f"Điều hòa {brand_name} {code} {desc_tag}"
            slug = slugify(f"{name}-{idx}")
            base = 8200000 + (idx % 6) * 900000 + (1200000 if inverter else 0)
            variants = [
                {
                    "sku": f"{brand_prefix}-{code}-{idx:02d}-1HP",
                    "vname": f"{brand_name} {code} 1.0 HP - Phòng < 15m2",
                    "attrs": {"power_hp": "1.0HP", "btu": 9000, "color": "Trắng"},
                    "orig": base + 1200000,
                    "sale": base,
                    "stock": 6 + (idx % 9),
                },
                {
                    "sku": f"{brand_prefix}-{code}-{idx:02d}-1.5HP",
                    "vname": f"{brand_name} {code} 1.5 HP - Phòng 15-20m2",
                    "attrs": {"power_hp": "1.5HP", "btu": 12000, "color": "Trắng"},
                    "orig": base + 3400000,
                    "sale": base + 2200000,
                    "stock": 0 if idx % 7 == 0 else (4 + idx % 8),
                },
            ]
        products.append(
            {
                "category_id": 1,
                "brand_id": brand_id,
                "name": name,
                "slug": slug,
                "title_seo": f"{name} Chính Hãng Bảo Hành {warranty} Tháng",
                "short_description": f"{name} trang bị {filt}, môi chất lạnh {gas_type}, công suất tiêu thụ {watts}W tối ưu điện năng.",
                "warranty_months": warranty,
                "specs_json": {
                    "inverter": inverter,
                    "gas_type": gas_type,
                    "power_watts": watts,
                    "air_filter": filt,
                    "origin": "Thái Lan" if brand_id in (1, 4, 6, 7) else "Malaysia",
                },
                "variants": variants,
            }
        )
    return products


def build_fridge_products() -> list[dict]:
    """Category 2: Tủ lạnh (30 products)."""
    specs_pool = [
        (2, "NR-BV", "Inverter Ngăn Đông Mềm Prime Fresh+", True, "R600a", 120, "Panorama + Ag Clean"),
        (2, "NR-DZ", "Inverter 4 Cửa Prime+ Edition", True, "R600a", 145, "Blue Ag+ diệt khuẩn"),
        (2, "NR-TL", "Inverter Ngăn Đá Trên Jumbo Freezer", True, "R600a", 110, "Ag Clean tinh thể bạc"),
        (2, "NR-CY", "Inverter 3 Cửa Ngăn Rau Fresh Safe", True, "R600a", 138, "Làm lạnh vòng cung"),
        (2, "NR-CW", "Inverter Làm Đá Tự Động Cao Cấp", True, "R600a", 150, "Nanoe-X toàn khoang"),
        (3, "RT35K", "Digital Inverter Twin Cooling Plus", True, "R600a", 125, "2 dàn lạnh độc lập"),
        (3, "RB30N", "Digital Inverter Ngăn Đông Mềm Optimal Fresh", True, "R600a", 118, "All-Around Cooling"),
        (3, "RS62R", "Side by Side SpaceMax Digital Inverter", True, "R600a", 185, "Vòm lạnh đa chiều"),
        (3, "RF48A", "Multidoor 4 Cửa Non-plumbing", True, "R600a", 175, "Twin Cooling Plus"),
        (3, "RT22M", "Digital Inverter Tiết Kiệm Điện 5 Sao", True, "R600a", 95, "Bộ lọc Deodorizer"),
        (4, "GN-D315", "Smart Inverter DoorCooling+ Lấy Nước Ngoài", True, "R600a", 122, "LinearCooling"),
        (4, "GV-B262", "Smart Inverter Ngăn Đá Dưới Gọn Đẹp", True, "R600a", 115, "DoorCooling+"),
        (4, "GR-D257", "Side by Side InstaView ThinQ WiFi", True, "R600a", 190, "Hygiene Fresh+"),
        (4, "GR-X257", "Side by Side Kính Gõ Sáng InstaView", True, "R600a", 195, "UVnano vòi nước"),
        (4, "GN-M208", "Smart Inverter Nhỏ Gọn Cho Gia Đình Trẻ", True, "R600a", 98, "Làm lạnh đa chiều"),
        (6, "GR-RB305", "Origin Inverter Ngăn Đông Mềm Ultra Fresh", True, "R600a", 116, "PureBio Ag+"),
        (6, "GR-RF610", "Origin Inverter 4 Cửa Mặt Gương", True, "R600a", 172, "Dual Cooling"),
        (6, "GR-A28", "Inverter Khử Mùi Ag+ Bio Tiết Kiệm Điện", True, "R600a", 104, "Luồng khí vòng cung"),
        (6, "GR-RT468", "Origin Inverter Làm Đá Tự Động", True, "R600a", 136, "PureBio Plasma"),
        (7, "SJ-X316", "J-Tech Inverter Cấp Đông Mềm Extra Cool", True, "R600a", 114, "Nano Ag+ Cu"),
        (7, "SJ-FX600", "J-Tech Inverter 4 Cửa Plasmacluster", True, "R600a", 168, "Hybrid Cooling"),
        (7, "SJ-SBX440", "Side by Side Mặt Thép Inox Chống Vân Tay", True, "R600a", 158, "Làm lạnh đa chiều"),
        (7, "SJ-X176", "J-Tech Inverter Mini Tiết Kiệm Không Gian", True, "R600a", 88, "Khử mùi Nano Ag+"),
        (9, "AQR-T260", "Twin Inverter Ngăn Magic Room -18°C đến 5°C", True, "R600a", 112, "DEO Fresh"),
        (9, "AQR-M525", "Multidoor 4 Cửa Kháng Khuẩn T.ABT", True, "R600a", 162, "Làm lạnh 360 độ"),
        (9, "AQR-S541", "Side by Side Bảng Điều Khiển Cảm Ứng", True, "R600a", 166, "DEO Fresh"),
        (9, "AQR-T160", "Tiêu Chuẩn Làm Lạnh Trực Tiếp", False, "R600a", 85, "Khử mùi Nano"),
        (8, "ETB3440", "NutriFresh Inverter Ngăn Rau TasteLock", True, "R600a", 124, "EvenTemp"),
        (8, "EBB3702", "NutriFresh Ngăn Đá Dưới WaterStream", True, "R600a", 130, "TasteGuard"),
        (8, "EQE4900", "UltimateTaste 4 Cửa Bảo Quản Tươi 7 Ngày", True, "R600a", 164, "360 Cooling"),
    ]

    products = []
    for idx, (brand_id, code, desc_tag, inverter, gas_type, watts, cooling) in enumerate(specs_pool, start=1):
        brand_name, brand_prefix = BRANDS[brand_id]
        name = f"Tủ lạnh {brand_name} {code} {desc_tag}"
        slug = slugify(f"{name}-{idx}")
        base_cap = 220 + (idx % 5) * 65
        base_price = 6800000 + (idx % 6) * 1800000
        variants = [
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-{base_cap}L",
                "vname": f"Dung tích {base_cap} Lít - Bạc Titan",
                "attrs": {"capacity_liters": base_cap, "color": "Bạc Titan"},
                "orig": base_price + 1300000,
                "sale": base_price,
                "stock": 5 + (idx % 10),
            },
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-{base_cap + 65}L",
                "vname": f"Dung tích {base_cap + 65} Lít - Đen Ánh Kim",
                "attrs": {"capacity_liters": base_cap + 65, "color": "Đen Ánh Kim"},
                "orig": base_price + 3500000,
                "sale": base_price + 2100000,
                "stock": 0 if idx % 8 == 0 else (3 + idx % 7),
            },
        ]
        products.append(
            {
                "category_id": 2,
                "brand_id": brand_id,
                "name": name,
                "slug": slug,
                "title_seo": f"{name} Tiết Kiệm Điện Chính Hãng",
                "short_description": f"{name} trang bị công nghệ {cooling}, gas {gas_type} thân thiện môi trường.",
                "warranty_months": 24,
                "specs_json": {
                    "inverter": inverter,
                    "gas_type": gas_type,
                    "power_watts": watts,
                    "cooling_tech": cooling,
                },
                "variants": variants,
            }
        )
    return products


def build_washer_products() -> list[dict]:
    """Category 3: Máy giặt (30 products)."""
    specs_pool = [
        (4, "FV1409", "AI DD Cửa Trước Giặt Hơi Nước Steam+", True, "Truyền động trực tiếp", 1400, 2000),
        (4, "FV1411", "TurboWash 360 Giặt Nhanh 39 Phút", True, "Truyền động trực tiếp", 1400, 2100),
        (4, "FV1410", "Giặt Sấy Kết Hợp AI DD ThinQ", True, "Truyền động trực tiếp", 1400, 2100),
        (4, "T2108", "Cửa Trên TurboDrum Đấm Nước Mạnh", True, "Truyền động trực tiếp", 700, 450),
        (4, "T2310", "Cửa Trên Lồng Đứng Smart Inverter", True, "Dây Curoa", 700, 480),
        (8, "EWF9024", "UltimateCare 300 Giặt Hơi Nước HygienicCare", True, "Dây Curoa EcoInverter", 1200, 2000),
        (8, "EWF1024", "UltimateCare 500 UltraMix Hòa Tan Nước Giặt", True, "Dây Curoa EcoInverter", 1200, 2000),
        (8, "EWF1142", "UltimateCare 700 Cảm Biến SensorWash", True, "EcoInverter", 1400, 2100),
        (8, "EWW1024", "Giặt Sấy Thông Minh UltimateCare 500", True, "EcoInverter", 1200, 2050),
        (8, "EWF8024", "Cửa Trước Gọn Nhẹ Cho Căn Hộ", True, "EcoInverter", 1200, 1950),
        (3, "WW90TP", "AI EcoBubble Tự Động Phân Bổ Nước Giặt", True, "Digital Inverter", 1400, 2000),
        (3, "WW10TP", "AI Control Giặt Hơi Nước Hygiene Steam", True, "Digital Inverter", 1400, 2050),
        (3, "WD95T", "Giặt Sấy AirWash Khử Mùi Không Dùng Nước", True, "Digital Inverter", 1400, 2100),
        (3, "WA95CG", "Cửa Trên EcoBubble Mâm Giặt Xoáy Kép", True, "Digital Inverter", 700, 500),
        (3, "WA12CG", "Cửa Trên Dung Tích Lớn Giặt Chăn Mền", True, "Digital Inverter", 700, 520),
        (6, "TW-BK95", "Cửa Trước GreatWaves Sức Mạnh Siêu Sóng", True, "Origin Inverter", 1200, 1950),
        (6, "TW-BH105", "Cửa Trước Siêu Bọt Khí Nano UFB", True, "Origin Inverter", 1400, 2000),
        (6, "AW-DUK11", "Cửa Trên Truyền Động Trực Tiếp SDD", True, "Truyền động trực tiếp", 700, 460),
        (6, "AW-M905", "Cửa Trên Lồng Đứng Mâm Giặt Thác Nước", False, "Dây Curoa", 700, 430),
        (2, "NA-V90FX", "Cửa Trước StainMaster+ Diệt Khuẩn 99.9%", True, "3Di Inverter", 1400, 1900),
        (2, "NA-V10FC", "Cửa Trước Tích Hợp Sấy Tiện Ích", True, "3Di Inverter", 1400, 1950),
        (2, "NA-FD10AR", "Cửa Trên TD Inverter Xoáy Nước Water Bazooka", True, "TD Inverter", 700, 460),
        (2, "NA-F85A", "Cửa Trên Lồng Đứng Tiêu Chuẩn", False, "Dây Curoa", 700, 420),
        (9, "AQD-D903", "Lồng Ngang 525mm Giặt Sạch Không Nhăn", True, "Truyền động trực tiếp", 1400, 1950),
        (9, "AQD-DDW10", "Cửa Trước AI Smart Wash Tự Cân Đồ", True, "Direct Drive", 1400, 2000),
        (9, "AQW-FR105", "Lồng Đứng Mâm Giặt Kháng Khuẩn ABT", True, "DD Inverter", 700, 470),
        (9, "AQW-S80", "Cửa Trên Giá Tiết Kiệm Cho Phòng Trọ", False, "Dây Curoa", 680, 410),
        (7, "ES-W95HV", "Cửa Trên Lồng Giặt Không Lỗ Eco Drum", False, "Dây Curoa", 730, 450),
        (7, "ES-FK954", "Cửa Trước Giặt Hơi Nước Thêm Đồ Khi Giặt", True, "J-Tech Inverter", 1200, 1900),
        (7, "ES-U85GV", "Cửa Trên Mâm Giặt Cá Heo Giảm Sờn Vải", False, "Dây Curoa", 720, 420),
    ]

    products = []
    for idx, (brand_id, code, desc_tag, inverter, motor, rpm, watts) in enumerate(specs_pool, start=1):
        brand_name, brand_prefix = BRANDS[brand_id]
        name = f"Máy giặt {brand_name} {code} {desc_tag}"
        slug = slugify(f"{name}-{idx}")
        cap_kg = 8.5 + (idx % 3) * 1.0
        base_price = 5600000 + (idx % 6) * 1450000 + (1500000 if rpm >= 1200 else 0)
        variants = [
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-{int(cap_kg*10)}KG",
                "vname": f"Khối lượng {cap_kg:g} kg - Trắng Tinh Khôi",
                "attrs": {"capacity_kg": cap_kg, "spin_rpm": rpm, "color": "Trắng"},
                "orig": base_price + 1200000,
                "sale": base_price,
                "stock": 4 + (idx % 9),
            },
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-{int((cap_kg+1.5)*10)}KG",
                "vname": f"Khối lượng {cap_kg + 1.5:g} kg - Xám Titan",
                "attrs": {"capacity_kg": cap_kg + 1.5, "spin_rpm": rpm, "color": "Xám Titan"},
                "orig": base_price + 2900000,
                "sale": base_price + 1700000,
                "stock": 0 if idx % 6 == 0 else (5 + idx % 6),
            },
        ]
        products.append(
            {
                "category_id": 3,
                "brand_id": brand_id,
                "name": name,
                "slug": slug,
                "title_seo": f"{name} Vận Hành Êm Ái",
                "short_description": f"{name} sử dụng động cơ {motor}, tốc độ vắt {rpm} vòng/phút.",
                "warranty_months": 24,
                "specs_json": {
                    "inverter": inverter,
                    "motor_type": motor,
                    "spin_rpm": rpm,
                    "power_watts": watts,
                },
                "variants": variants,
            }
        )
    return products


def build_tv_products() -> list[dict]:
    """Category 4: Tivi (30 products)."""
    specs_pool = [
        (5, "KD-X85L", "Google Tivi 4K HDR Bộ Xử Lý X1 120Hz", "4K Ultra HD", "LED", "Google TV", 120, 185),
        (5, "XR-X90L", "Google Tivi 4K Full Array LED XR Processor", "4K Ultra HD", "Full Array LED", "Google TV", 120, 210),
        (5, "XR-A80L", "Google Tivi OLED 4K Âm Thanh Màn Hình Acoustic", "4K Ultra HD", "OLED", "Google TV", 120, 240),
        (5, "KD-X75K", "Google Tivi 4K Tìm Kiếm Giọng Nói Tiếng Việt", "4K Ultra HD", "LED", "Google TV", 60, 155),
        (5, "K-S30", "Bravia 3 Google Tivi 4K HDR10 Triluminos", "4K Ultra HD", "LED", "Google TV", 60, 165),
        (3, "QA-Q60D", "Smart Tivi QLED 4K Quantum Dot AirSlim", "4K Ultra HD", "QLED", "Tizen OS", 60, 170),
        (3, "QA-Q80D", "Smart Tivi QLED 4K Direct Full Array 120Hz", "4K Ultra HD", "QLED", "Tizen OS", 120, 215),
        (3, "QA-QN85D", "Neo QLED 4K Mini LED Dolby Atmos", "4K Ultra HD", "Neo QLED", "Tizen OS", 120, 230),
        (3, "QA-S90D", "OLED 4K Bộ Xử Lý AI NQ4 Gen2 Gaming 144Hz", "4K Ultra HD", "OLED", "Tizen OS", 144, 245),
        (3, "UA-DU7700", "Crystal UHD 4K Điều Khiển Sạc Năng Lượng Mặt Trời", "4K Ultra HD", "Crystal LED", "Tizen OS", 60, 150),
        (4, "QNED80", "Smart Tivi QNED 4K Bộ Xử Lý Alpha 5 AI", "4K Ultra HD", "QNED", "webOS", 60, 175),
        (4, "QNED86", "Smart Tivi QNED 4K 120Hz FreeSync Gaming", "4K Ultra HD", "QNED", "webOS", 120, 205),
        (4, "OLED-C4", "OLED Evo 4K Alpha 9 AI Gen7 Siêu Mỏng", "4K Ultra HD", "OLED Evo", "webOS", 120, 235),
        (4, "OLED-G4", "OLED Evo 4K Treo Tường Gallery Design", "4K Ultra HD", "OLED Evo", "webOS", 144, 255),
        (4, "UT8050", "UHD 4K AI Magic Remote Điều Khiển Chuột Bay", "4K Ultra HD", "LED", "webOS", 60, 155),
        (2, "TH-LX650", "Android Tivi 4K Hexa Chroma Drive", "4K Ultra HD", "LED", "Android TV", 60, 160),
        (2, "TH-MX800", "Google Tivi 4K Dolby Vision Filmmaker Mode", "4K Ultra HD", "LED", "Google TV", 60, 175),
        (2, "TH-LZ1000", "OLED 4K Master HDR Chuẩn Rạp Chiếu Phim", "4K Ultra HD", "OLED", "My Home Screen", 120, 225),
        (2, "TH-MS600", "Android Tivi Full HD Viền Siêu Mỏng", "Full HD", "LED", "Android TV", 60, 95),
        (6, "55C350", "Google Tivi 4K Regza Engine ZR", "4K Ultra HD", "LED", "Google TV", 60, 150),
        (6, "55Z670", "Google Tivi QLED 4K 144Hz Loa Sub Tích Hợp", "4K Ultra HD", "QLED", "Google TV", 144, 195),
        (6, "65M550", "Google Tivi QLED 4K Dolby Vision Atmos", "4K Ultra HD", "QLED", "Google TV", 60, 185),
        (6, "43V35", "Android Tivi Full HD Giọng Nói Rảnh Tay", "Full HD", "LED", "Android TV", 60, 90),
        (7, "4T-C55FJ", "Google Tivi 4K Deep Chroma Display", "4K Ultra HD", "LED", "Google TV", 60, 160),
        (7, "4T-C65FV", "Aquos XLED 4K Mini LED 120Hz", "4K Ultra HD", "XLED", "Google TV", 120, 220),
        (7, "2T-C42EG", "Android Tivi Full HD Bảo Vệ 7 Tính Năng", "Full HD", "LED", "Android TV", 60, 88),
        (9, "AQT43K800", "Google Tivi 4K Bezel-less Tràn Viền", "4K Ultra HD", "LED", "Google TV", 60, 140),
        (9, "AQT55S80", "Google Tivi QLED 4K HLG MEMC Mượt Mà", "4K Ultra HD", "QLED", "Google TV", 60, 170),
        (9, "AQT65K85", "Google Tivi 4K Micro Dimming", "4K Ultra HD", "LED", "Google TV", 60, 190),
        (9, "AQT32K70", "Android Tivi HD Nhỏ Gọn Phòng Ngủ", "HD", "LED", "Android TV", 60, 65),
    ]

    products = []
    for idx, (brand_id, code, desc_tag, res, panel, os_name, hz, watts) in enumerate(specs_pool, start=1):
        brand_name, brand_prefix = BRANDS[brand_id]
        name = f"Tivi {brand_name} {code} {desc_tag}"
        slug = slugify(f"{name}-{idx}")
        base_inch = 43 if res != "4K Ultra HD" else (50 if idx % 2 == 0 else 55)
        base_price = 6200000 + (idx % 7) * 2300000 + (4500000 if "OLED" in panel else 0)
        variants = [
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-{base_inch}IN",
                "vname": f"{base_inch} Inch - {res} {hz}Hz",
                "attrs": {"screen_inch": base_inch, "resolution": res, "color": "Đen"},
                "orig": base_price + 2000000,
                "sale": base_price,
                "stock": 5 + (idx % 8),
            },
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-{base_inch + 10}IN",
                "vname": f"{base_inch + 10} Inch - {res} {hz}Hz",
                "attrs": {"screen_inch": base_inch + 10, "resolution": res, "color": "Đen"},
                "orig": base_price + 5400000,
                "sale": base_price + 3600000,
                "stock": 0 if idx % 9 == 0 else (3 + idx % 6),
            },
        ]
        products.append(
            {
                "category_id": 4,
                "brand_id": brand_id,
                "name": name,
                "slug": slug,
                "title_seo": f"{name} Hình Ảnh Sắc Nét",
                "short_description": f"{name} sử dụng tấm nền {panel} độ phân giải {res}, hệ điều hành {os_name}, tần số quét {hz}Hz.",
                "warranty_months": 24,
                "specs_json": {
                    "inverter": False,
                    "resolution": res,
                    "panel_type": panel,
                    "os": os_name,
                    "refresh_rate_hz": hz,
                    "power_watts": watts,
                },
                "variants": variants,
            }
        )
    return products


def build_appliance_products() -> list[dict]:
    """Category 5: Thiết bị gia dụng (30 products)."""
    specs_pool = [
        (11, "HD9270", "Nồi chiên không dầu Rapid Air Giảm 90% Dầu Mỡ", False, 2000, "Nhựa PP chịu nhiệt", 24),
        (11, "HD9285", "Nồi chiên không dầu Kết Nối WiFi NutriU", True, 2000, "Thép không gỉ", 24),
        (11, "HD9650", "Nồi chiên không dầu XXL Twin Turbostar", False, 2225, "Nhựa cao cấp", 24),
        (11, "HD4515", "Nồi cơm điện tử 8 Chế Độ Nấu Thông Minh", False, 860, "Lòng nồi hợp kim Bakuhanseki", 24),
        (11, "XC7055", "Máy hút bụi không dây PowerCyclone 12", True, 450, "Hợp kim nhôm", 24),
        (10, "SHD4026", "Nồi chiên không dầu Rapid Air Mặt Kính Quan Sát", False, 1750, "Inox 304 + Kính", 12),
        (10, "SHB9101", "Bếp từ đôi Inverter Mặt Kính Schott Ceran", True, 3600, "Kính cường lực", 36),
        (10, "SHD8915", "Nồi cơm điện cao tần IH Lòng Niêu", True, 1200, "Hợp kim nhôm phủ chống dính", 18),
        (10, "SHD4601", "Ấm siêu tốc Inox 2 Lớp Chống Bỏng", False, 1500, "Inox 304", 12),
        (10, "SHD5322", "Máy xay sinh tố đa năng Cối Thủy Tinh", False, 500, "Thủy tinh cường lực", 12),
        (2, "SR-CX188", "Nồi cơm điện tử Fuzzy Logic 16 Chương Trình", False, 765, "Lòng nồi 6 lớp chống dính", 12),
        (2, "SR-HL151", "Nồi cơm cao tần IH Công Nghệ Nhật Bản", True, 1200, "Lòng nồi phủ kim cương", 12),
        (2, "NN-GT35", "Lò vi sóng kết hợp nướng Đối Lưu", False, 1000, "Thép sơn tĩnh điện", 12),
        (2, "KY-A227", "Bếp từ đơn Cảm Ứng Cảm Biến Nhiệt IR", True, 2000, "Kính Ceramic", 12),
        (2, "NC-EG3000", "Bình thủy điện Giữ Nhiệt 4 Mức Độ", False, 700, "Lòng phủ than hoạt tính", 12),
        (7, "KS-COM18V", "Nồi cơm điện tử Nắp Gài Hẹn Giờ 12 Tiếng", False, 830, "Lòng nồi chống dính Poly-Flon", 12),
        (7, "R-G222VN", "Lò vi sóng Cơ Kèm Nướng Công Suất 1000W", False, 1000, "Khoang tráng men", 12),
        (7, "KF-AF70EV", "Nồi chiên không dầu Cảm Ứng 12 Chương Trình", False, 1850, "Thép không gỉ", 12),
        (7, "EJ-J856", "Máy ép chậm Nguyên Quả Giữ Trọn Vitamin", True, 200, "Nhựa Tritan không BPA", 12),
        (6, "RC-18DR1", "Nồi cơm điện cao tần Nắp Gài Nhiệt 3D", True, 1250, "Lòng nồi Binchotan", 12),
        (6, "RC-18NMF", "Nồi cơm điện tử Hầm Chậm Làm Bánh", False, 800, "Hợp kim dày 4mm", 12),
        (6, "ER-SM20", "Lò vi sóng Dễ Vệ Sinh 5 Mức Công Suất", False, 800, "Thép không gỉ", 12),
        (6, "UWK-1701", "Ấm đun siêu tốc Tự Ngắt Strix Anh Quốc", False, 2150, "Inox 304", 12),
        (12, "KG5212", "Bếp từ đôi Hồng Ngoại Kết Hợp", True, 4200, "Kính Crystallite", 24),
        (12, "KG18AF", "Nồi chiên hơi nước Steam Air Fryer", False, 1800, "Inox 304", 12),
        (12, "KG596", "Nồi cơm điện Tử Lòng Nồi Chống Dính Whitford", False, 860, "Hợp kim nhôm", 12),
        (12, "KG2055", "Máy lọc nước Nóng Lạnh RO 10 Lõi Hydrogen", True, 580, "Kính cường lực", 24),
        (8, "E7AF1", "Nồi chiên không dầu Explore 7 Cao Cấp", False, 1800, "Thép không gỉ", 24),
        (8, "E6AF1", "Nồi chiên không dầu Create 5 Cảm Ứng", False, 1750, "Nhựa chịu nhiệt", 24),
        (8, "EC41-6CR", "Máy hút bụi dạng hộp Không Túi 4 Bước Lọc", False, 2000, "Nhựa ABS cao cấp", 24),
    ]

    products = []
    for idx, (brand_id, code, desc_tag, inverter, watts, material, warranty) in enumerate(specs_pool, start=1):
        brand_name, brand_prefix = BRANDS[brand_id]
        name = f"{brand_name} {code} - {desc_tag}"
        slug = slugify(f"{name}-{idx}")
        cap_l = 1.8 if "Nồi cơm" in desc_tag or "Ấm" in desc_tag else (5.5 if "chiên" in desc_tag else 20.0)
        base_price = 990000 + (idx % 8) * 650000 + (1800000 if watts >= 2000 else 0)
        variants = [
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-STD",
                "vname": f"Phiên bản {cap_l:g}L / {watts}W - Đen Bạc",
                "attrs": {"capacity_liters": cap_l, "power_watts": watts, "color": "Đen Bạc"},
                "orig": base_price + 450000,
                "sale": base_price,
                "stock": 8 + (idx % 14),
            },
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-PRO",
                "vname": f"Phiên bản {round(cap_l + 1.2, 1):g}L / {watts}W - Inox Xám",
                "attrs": {"capacity_liters": round(cap_l + 1.2, 1), "power_watts": watts, "color": "Inox Xám"},
                "orig": base_price + 950000,
                "sale": base_price + 550000,
                "stock": 0 if idx % 10 == 0 else (6 + idx % 9),
            },
        ]
        products.append(
            {
                "category_id": 5,
                "brand_id": brand_id,
                "name": name,
                "slug": slug,
                "title_seo": f"{name} Chính Hãng Giá Tốt",
                "short_description": f"{name} công suất {watts}W, chất liệu {material}, an toàn và bền bỉ cho gia đình.",
                "warranty_months": warranty,
                "specs_json": {
                    "inverter": inverter,
                    "power_watts": watts,
                    "material": material,
                    "safety_lock": True,
                },
                "variants": variants,
            }
        )
    return products


def build_cooling_air_products() -> list[dict]:
    """Category 6: Thiết bị làm mát & lọc không khí (30 products)."""
    specs_pool = [
        (7, "FP-J30E", "Máy lọc không khí Plasmacluster Ion Màng HEPA", False, 50, 180, "HEPA + Lọc thô", 44),
        (7, "FP-J60E", "Máy lọc không khí Inverter Cảm Biến Bụi PM2.5", True, 38, 396, "HEPA + Than hoạt tính", 43),
        (7, "KC-G40E", "Máy lọc không khí Tạo Ẩm Thông Minh", True, 24, 240, "HEPA + Tạo ẩm 10 năm", 42),
        (7, "DW-D12A", "Máy hút ẩm Kiêm Lọc Khí Sấy Quần Áo", False, 160, 150, "Lọc thô + Ion", 45),
        (7, "FP-GM50E", "Máy lọc không khí Bắt Muỗi An Toàn", False, 51, 306, "HEPA H13", 46),
        (1, "MC30VVM", "Máy lọc không khí Phin Lọc HEPA Tĩnh Điện", False, 25, 180, "HEPA Tĩnh Điện", 37),
        (1, "MC40UVM", "Máy lọc không khí Công Nghệ Streamer Kép", True, 23, 240, "Streamer + HEPA", 41),
        (1, "MC55UVM", "Máy lọc không khí Bụi Mịn PM2.5 Điều Khiển Từ Xa", True, 37, 330, "Streamer + Ion Plasma", 44),
        (1, "MCK55TVM", "Máy lọc không khí Tạo Ẩm Cao Cấp Nhật Bản", True, 58, 330, "Streamer + HEPA + Tạo ẩm", 45),
        (4, "AS60GH", "Máy lọc không khí PuriCare 360 Hit Lọc 360 Độ", True, 41, 468, "HEPA H13 + Than hoạt tính", 43),
        (4, "AS65GD", "Máy lọc không khí PuriCare 360 1 Tầng Clean Booster", True, 48, 510, "Safe Plus H13", 45),
        (4, "AS10GD", "Máy lọc không khí PuriCare 360 2 Tầng Phòng Lớn", True, 70, 779, "Safe Plus H13", 48),
        (4, "MD16GQ", "Máy hút ẩm Dual Inverter Ngăn Ngừa Nấm Mốc", True, 215, 180, "Ionizer", 39),
        (2, "F-PXJ30A", "Máy lọc không khí Nanoe Khử Mùi Thuốc Lá", False, 30, 180, "HEPA Composite", 44),
        (2, "F-PXM35A", "Máy lọc không khí Nanoe Phòng Ngủ Êm Ái", False, 24, 210, "HEPA + Nanoe", 41),
        (2, "F-409K", "Quạt đứng Điều Khiển Từ Xa 3 Cấp Độ Gió", False, 51, 0, "Lồng quạt an toàn", 48),
        (2, "F-308NHB", "Quạt lửng Hẹn Giờ Gió Tự Nhiên 1/f Yuragi", False, 42, 0, "Động cơ bạc đạn", 46),
        (3, "AX34R3020", "Máy lọc không khí Màng Lọc 3 Lớp Cảm Biến Laser", True, 30, 264, "HEPA H13", 45),
        (3, "AX60R5080", "Máy lọc không khí Thổi Gió 3 Chiều SmartThings", True, 60, 467, "HEPA H13 + Khử mùi", 47),
        (11, "AC0850", "Máy lọc không khí Series 800i Compact WiFi", False, 20, 190, "NanoProtect HEPA", 42),
        (11, "AC1715", "Máy lọc không khí Series 1000i Quét 1000 Lần/Giây", True, 27, 300, "NanoProtect HEPA", 44),
        (11, "AC2939", "Máy lọc không khí Series 2000i Phòng 85m2", True, 46, 380, "NanoProtect HEPA + Carbon", 46),
        (10, "SHD7727", "Quạt điều hòa Làm Mát Không Khí Bình Nước 40L", False, 150, 0, "Tấm làm mát Cooling Pad", 55),
        (10, "SHD7717", "Quạt điều hòa Mini Phòng Ngủ Hẹn Giờ Tắt", False, 80, 0, "Tấm lọc bụi + Cooling Pad", 50),
        (10, "SHD7342", "Quạt đứng Động Cơ Đồng Bền Bỉ 5 Cánh", False, 50, 0, "Lồng quạt đan khít", 47),
        (12, "KG50F62", "Quạt điều hòa Tạo Ion Âm Làm Sạch Không Khí", False, 100, 0, "Cooling Pad + Ionizer", 52),
        (12, "KG50F79", "Quạt điều hòa Công Suất Lớn Quán Ăn Sân Vườn", False, 165, 0, "3 mặt lấy gió", 58),
        (12, "KG38AP", "Máy lọc không khí UV Diệt Khuẩn Màng HEPA", False, 35, 220, "HEPA + UV-C", 43),
        (6, "F-LSD10", "Quạt đứng DC Inverter 9 Cánh Siêu Êm 27dB", True, 30, 0, "Động cơ DC Inverter", 27),
        (6, "F-LSA20", "Quạt đứng 5 Cánh Tạo Gió Mát Tự Nhiên", False, 60, 0, "Động cơ bạc thau", 46),
    ]

    products = []
    for idx, (brand_id, code, desc_tag, inverter, watts, cadr, filt, noise) in enumerate(specs_pool, start=1):
        brand_name, brand_prefix = BRANDS[brand_id]
        name = f"{brand_name} {code} - {desc_tag}"
        slug = slugify(f"{name}-{idx}")
        area_m2 = 25 + (idx % 4) * 15
        base_price = 1850000 + (idx % 7) * 950000 + (1200000 if cadr >= 300 else 0)
        variants = [
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-{area_m2}M2",
                "vname": f"Phạm vi {area_m2}m2 - Trắng",
                "attrs": {"coverage_m2": area_m2, "power_watts": watts, "color": "Trắng"},
                "orig": base_price + 600000,
                "sale": base_price,
                "stock": 7 + (idx % 12),
            },
            {
                "sku": f"{brand_prefix}-{code}-{idx:02d}-{area_m2 + 15}M2",
                "vname": f"Phạm vi {area_m2 + 15}m2 - Xám Bạc",
                "attrs": {"coverage_m2": area_m2 + 15, "power_watts": watts + 10, "color": "Xám Bạc"},
                "orig": base_price + 1400000,
                "sale": base_price + 850000,
                "stock": 0 if idx % 11 == 0 else (5 + idx % 8),
            },
        ]
        products.append(
            {
                "category_id": 6,
                "brand_id": brand_id,
                "name": name,
                "slug": slug,
                "title_seo": f"{name} Lọc Bụi Làm Mát Hiệu Quả",
                "short_description": f"{name} công suất {watts}W, độ ồn {noise}dB, trang bị {filt}.",
                "warranty_months": 12 if brand_id in (10, 12) else 24,
                "specs_json": {
                    "inverter": inverter,
                    "power_watts": watts,
                    "cadr_m3h": cadr,
                    "filter_type": filt,
                    "noise_db": noise,
                },
                "variants": variants,
            }
        )
    return products


def main() -> None:
    all_products = (
        build_ac_products()
        + build_fridge_products()
        + build_washer_products()
        + build_tv_products()
        + build_appliance_products()
        + build_cooling_air_products()
    )

    assert len(all_products) == 180, f"Expected 180 products, got {len(all_products)}"
    per_cat = {}
    for p in all_products:
        per_cat[p["category_id"]] = per_cat.get(p["category_id"], 0) + 1
    assert all(count == 30 for count in per_cat.values()) and len(per_cat) == 6, f"Uneven distribution: {per_cat}"

    slugs = [p["slug"] for p in all_products]
    assert len(slugs) == len(set(slugs)), "Duplicate product slug detected"

    sku_codes = [v["sku"] for p in all_products for v in p["variants"]]
    assert len(sku_codes) == len(set(sku_codes)), "Duplicate SKU code detected"

    root_dir = Path(__file__).resolve().parents[2]
    out_path = root_dir / "database" / "seeds" / "S3__seed_products_skus_specs.sql"

    lines = [
        "-- S3: 180 Sản phẩm mẫu phân bổ đều 6 danh mục (30 SP/danh mục) & Biến thể SKU",
        "-- Sinh tự động bởi database/scripts/generate_seed_data.py",
        "",
        "INSERT INTO products (id, category_id, brand_id, name, slug, title_seo, short_description, warranty_months, specs_json, is_active) VALUES",
    ]

    prod_rows = []
    for pid, p in enumerate(all_products, start=1):
        prod_rows.append(
            f"({pid}, {p['category_id']}, {p['brand_id']}, {sql_str(p['name'])}, {sql_str(p['slug'])}, "
            f"{sql_str(p['title_seo'])}, {sql_str(p['short_description'])}, {p['warranty_months']}, "
            f"{json_sql(p['specs_json'])}, TRUE)"
        )
    lines.append(",\n".join(prod_rows) + ";")
    lines.append("")
    lines.append("INSERT INTO product_variants (id, product_id, sku_code, variant_name, attributes_json, original_price, sale_price, stock_quantity) VALUES")

    var_rows = []
    vid = 1
    for pid, p in enumerate(all_products, start=1):
        for v in p["variants"]:
            assert v["sale"] <= v["orig"] and v["stock"] >= 0
            var_rows.append(
                f"({vid}, {pid}, {sql_str(v['sku'])}, {sql_str(v['vname'])}, "
                f"{json_sql(v['attrs'])}, {v['orig']:.2f}, {v['sale']:.2f}, {v['stock']})"
            )
            vid += 1
    lines.append(",\n".join(var_rows) + ";")
    lines.append("")

    out_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"Generated {len(all_products)} products across {len(per_cat)} categories and {len(var_rows)} SKU variants -> {out_path}")


if __name__ == "__main__":
    main()
