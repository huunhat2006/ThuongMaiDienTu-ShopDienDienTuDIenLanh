import { useEffect, useState } from 'react';
import { storefrontApi } from '../../api/storefrontApi.js';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Clock, Package, Home } from 'lucide-react';

export default function PaymentResultPage() {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();

  const orderCode = searchParams.get('orderCode') || searchParams.get('vnp_TxnRef') || searchParams.get('orderId');

  useEffect(() => {
    if (!orderCode) return;
    let active = true;
    let timer;
    setOrder(null);
    setError('');
    async function check(attempt) {
      try {
        const current = await storefrontApi.getOrder(orderCode);
        if (!active) return;
        setOrder(current);
        if (current.orderStatus === 'PENDING_PAYMENT' && attempt < 5) {
          timer = setTimeout(() => check(attempt + 1), 2500);
        }
      } catch (err) {
        if (active) setError(err.message || 'Chưa xác minh được đơn hàng.');
      }
    }
    check(0);
    return () => { active = false; clearTimeout(timer); };
  }, [orderCode]);

  const isCod = order?.paymentMethod === 'COD';
  const cancelled = ['CANCELLED', 'RETURNED'].includes(order?.orderStatus);
  const isSuccess = order?.orderCode === orderCode && !cancelled && (isCod || order?.paymentStatus === 'PAID');
  const notice = !orderCode ? 'Thiếu mã đơn hàng' : error || (!order ? 'Đang kiểm tra đơn hàng…' :
    cancelled ? 'Đơn hàng đã hủy hoặc trả lại' : 'Đang chờ xác nhận thanh toán');

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center space-y-4">
        {isSuccess ? (
          <div className="w-16 h-16 rounded-full bg-[#F0FDFA] text-[#0D9488] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
        ) : orderCode && !cancelled && !error ? (
          <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Clock className="w-10 h-10" />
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
            : notice}
        </h1>

        <p className="text-sm text-slate-600">
          Mã đơn hàng của bạn:{' '}
          <strong className="text-[#0D9488] font-bold">{orderCode}</strong>
        </p>

        <div className="bg-slate-50 rounded-lg p-3.5 text-xs text-slate-600">
          {isSuccess
            ? isCod
              ? 'Cửa hàng đã ghi nhận đơn hàng thanh toán khi nhận hàng.'
              : 'Cửa hàng đã ghi nhận thanh toán cho đơn hàng này.'
            : 'Kiểm tra trạng thái mới nhất trong lịch sử đơn mua trước khi thực hiện giao dịch khác.'}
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
