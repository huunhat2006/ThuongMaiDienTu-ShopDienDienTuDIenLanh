import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, Headphones, CreditCard } from 'lucide-react';
import { CATEGORIES } from '../../data/mockData.js';

export default function Footer() {
  return (
    <footer className="bg-white border-t-4 border-[#0D9488] mt-12 text-slate-600">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div>
          <h4 className="font-bold text-slate-900 mb-3">CHĂM SÓC KHÁCH HÀNG</h4>
          <ul className="space-y-2 text-xs">
            <li>Hotline tư vấn: <strong className="text-[#0D9488]">1900 6868</strong></li>
            <li>Email hỗ trợ: cskh@shopmini.vn</li>
            <li>Chính sách bảo hành chính hãng 12–36 tháng</li>
            <li>Hướng dẫn thanh toán COD, VNPay & MoMo</li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-3">NGÀNH HÀNG ĐIỆN MÁY</h4>
          <ul className="space-y-2 text-xs">
            {CATEGORIES.map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/products?categoryId=${cat.id}`}
                  className="hover:text-[#0D9488] transition"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-3">CAM KẾT DỊCH VỤ</h4>
          <ul className="space-y-2.5 text-xs">
            <li className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0D9488]" /> 100% Sản phẩm chính hãng
            </li>
            <li className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#0D9488]" /> Giao nhanh 2H & Lắp đặt miễn phí
            </li>
            <li className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#0D9488]" /> Trả góp 0% & Thanh toán Sandbox an toàn
            </li>
            <li className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#0D9488]" /> AI tóm tắt đánh giá khách quan
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-slate-900 mb-3">THANH TOÁN HỖ TRỢ</h4>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1.5 rounded border border-slate-200 bg-slate-50">COD</span>
            <span className="px-2.5 py-1.5 rounded border border-teal-200 bg-[#F0FDFA] text-[#0D9488]">
              VNPay Sandbox
            </span>
            <span className="px-2.5 py-1.5 rounded border border-pink-200 bg-pink-50 text-pink-700">
              MoMo Sandbox
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-4">
            © 2026 ShopMini Điện – Điện tử – Điện lạnh. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
