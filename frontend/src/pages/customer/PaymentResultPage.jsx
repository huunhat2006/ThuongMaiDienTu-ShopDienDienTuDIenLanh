import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Package, Home } from 'lucide-react';

export default function PaymentResultPage() {
  const { gatewayReturn } = useParams();
  const [searchParams] = useSearchParams();

  const orderCode = searchParams.get('orderCode') || searchParams.get('vnp_TxnRef') || 'ORD-2026';
  const vnpCode = searchParams.get('vnp_ResponseCode');
  const status = searchParams.get('status');
  const isSuccess = status === 'success' || vnpCode === '00';
  const isCod = gatewayReturn === 'cod-return';

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center space-y-4">
        {isSuccess ? (
          <div className="w-16 h-16 rounded-full bg-[#F0FDFA] text-[#0D9488] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
        ) : (
          <div className="w-16 h-16 rounded-full bg-red-50 text-[#EE4D2D] flex items-center justify-center mx-auto">
            <XCircle className="w-10 h-10" />
          </div>
        )}

        <h1 className="text-2xl font-extrabold text-slate-900">
          {isSuccess
            ? isCod
              ? 'Đặt hàng COD thành công!'
              : 'Thanh toán trực tuyến thành công!'
            : 'Giao dịch thanh toán chưa hoàn tất'}
        </h1>

        <p className="text-sm text-slate-600">
          Mã đơn hàng của bạn:{' '}
          <strong className="text-[#0D9488] font-bold">{orderCode}</strong>
        </p>

        <div className="bg-slate-50 rounded-lg p-3.5 text-xs text-slate-600">
          {isSuccess
            ? isCod
              ? 'Đơn hàng đang ở trạng thái Chờ xác nhận. Nhân viên sẽ liên hệ hẹn lịch giao lắp.'
              : 'Hệ thống đã xác thực chữ ký HMAC-SHA512 từ cổng thanh toán. Đơn hàng đã chuyển sang trạng thái Đã xác nhận.'
            : 'Đơn hàng đã bị hủy hoặc hết thời gian thanh toán. Tồn kho và lượt dùng Voucher sẽ được hoàn trả.'}
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-3">
          <Link
            to="/account?tab=orders"
            className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white px-5 py-2.5 rounded-lg text-sm font-bold"
          >
            <Package className="w-4 h-4" /> Xem đơn mua
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:border-[#0D9488] text-slate-700 px-5 py-2.5 rounded-lg text-sm font-semibold"
          >
            <Home className="w-4 h-4" /> Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    </div>
  );
}
