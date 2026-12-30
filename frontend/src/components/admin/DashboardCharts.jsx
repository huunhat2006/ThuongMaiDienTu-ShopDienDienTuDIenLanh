import { useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ChartNoAxesCombined } from 'lucide-react';
import { BADGE_CONFIG } from './StatusBadge.jsx';
import { formatVnd } from '../../utils/formatCurrency.js';

const colors = {
  PENDING_PAYMENT: '#F59E0B', PENDING_CONFIRMATION: '#64748B', CONFIRMED: '#14B8A6',
  SHIPPING: '#0D9488', COMPLETED: '#0F766E', CANCELLED: '#EF4444', RETURNED: '#9F1239',
  POSITIVE: '#0D9488', NEUTRAL: '#64748B', NEGATIVE: '#EF4444',
};
const sentiments = { POSITIVE: 'Tích cực', NEUTRAL: 'Trung lập', NEGATIVE: 'Tiêu cực' };
const shortMoney = new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 });
const tick = { fill: '#64748B', fontSize: 11 };

function periodLabel(value) {
  const [year, month, day] = value.split('-');
  return day ? day + '/' + month : month + '/' + year.slice(-2);
}

function Panel({ title, note, filled, children, action }) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap justify-between gap-2 mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">{note}</p>
        </div>
        {action}
      </div>
      <div className="h-72 min-w-0 text-xs">
        {filled ? children : (
          <div className="h-full grid place-content-center justify-items-center gap-2 bg-[#F0FDFA] rounded-lg text-slate-600">
            <ChartNoAxesCombined className="text-teal-600" />
            Chưa có dữ liệu trong kỳ này
          </div>
        )}
      </div>
    </section>
  );
}

function SalesChart({ rows, byCategory = false }) {
  const Chart = byCategory ? BarChart : LineChart;
  const Series = byCategory ? Bar : Line;
  const style = byCategory ? { radius: [4, 4, 0, 0], maxBarSize: 28 } :
    { type: 'monotone', strokeWidth: 2.5, dot: { r: 2 }, activeDot: { r: 4 } };
  return (
    <ResponsiveContainer width="100%" height="100%">
      <Chart data={rows} margin={{ top: 8, right: 0, bottom: 4, left: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 4" stroke="#E2E8F0" />
        <XAxis dataKey={byCategory ? 'name' : 'period'} tickLine={false} axisLine={false} tick={tick}
          minTickGap={12} tickFormatter={byCategory ? name => name.length > 12 ? name.slice(0, 11) + '…' : name : periodLabel} />
        <YAxis yAxisId="money" width={56} tick={tick} tickLine={false} axisLine={false} tickFormatter={shortMoney.format} />
        <YAxis yAxisId="count" width={34} orientation="right" allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip labelFormatter={byCategory ? undefined : periodLabel}
          formatter={(value, name, item) => [item.dataKey === 'revenue' ? formatVnd(value) : value.toLocaleString('vi-VN'), name]}
          contentStyle={{ borderRadius: 10, borderColor: '#CCFBF1' }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ paddingTop: 12 }} />
        <Series {...style} isAnimationActive={false} yAxisId="money" dataKey="revenue" name="Doanh thu" stroke="#0D9488" fill="#0D9488" />
        <Series {...style} isAnimationActive={false} yAxisId="count" dataKey={byCategory ? 'quantity' : 'orders'}
          name={byCategory ? 'Sản phẩm bán ra' : 'Đơn hàng'} stroke="#F59E0B" fill="#F59E0B" />
      </Chart>
    </ResponsiveContainer>
  );
}

export default function DashboardCharts({ data }) {
  const [showAI, setShowAI] = useState(false);
  const { trend, categories, statuses } = data;
  const slices = (showAI ? data.sentiments : statuses).filter(row => row.count > 0).map(row => ({
    key: row.status || row.sentiment, count: row.count,
    name: showAI ? sentiments[row.sentiment] : BADGE_CONFIG[row.status]?.label || row.status,
  }));
  const total = slices.reduce((sum, row) => sum + row.count, 0);
  return (
    <div className="space-y-5">
      <Panel title="Doanh thu và số đơn" note="Doanh thu sau giảm giá của đơn hoàn thành và số đơn tạo trong kỳ."
        filled={trend.some(row => row.orders > 0)}>
        <SalesChart rows={trend} />
      </Panel>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Theo danh mục" note="Đơn hoàn thành, tính theo giá bán trước voucher."
          filled={categories.some(row => row.quantity > 0)}>
          <SalesChart rows={categories} byCategory />
        </Panel>
        <Panel title={showAI ? 'Cảm xúc đánh giá' : 'Trạng thái đơn hàng'} filled={total > 0}
          note={showAI ? 'Theo bản tóm tắt AI cập nhật trong kỳ.' : 'Theo ngày tạo đơn.'}
          action={<button className="self-start rounded-lg bg-[#F0FDFA] px-3 py-2 text-xs font-semibold text-[#0F766E] hover:bg-teal-100"
            onClick={() => setShowAI(!showAI)}>{showAI ? 'Xem đơn hàng' : 'Xem cảm xúc AI'}</button>}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={slices} nameKey="name" dataKey="count" innerRadius="57%" outerRadius="87%"
                paddingAngle={slices.length > 1 ? 2 : 0} isAnimationActive={false}>
                {slices.map(row => <Cell key={row.key} fill={colors[row.key]} />)}
              </Pie>
              <Tooltip formatter={value => value + ' (' + (100 * value / total).toFixed(1) + '%)'} />
              <Legend iconType="circle" iconSize={8} formatter={(value, entry) => value + ' · ' + entry.payload.count} />
            </PieChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  );
}
