import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LayoutGrid, ShoppingBag, FileText, ClipboardList } from 'lucide-react';
import { getBuyerDashboardApi } from '../../services/buyerService';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';

export default function BuyerDashboardPage() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBuyerDashboardApi()
      .then(({ data }) => setData(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <LayoutGrid size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('buyer.dashboard')}</h1>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label={t('buyer.totalOrders')} value={data?.totalOrders || 0} />
        <StatCard label={t('buyer.pendingQuotes')} value={data?.pendingQuotes || 0} />
        <StatCard label={t('buyer.activeOrders')} value={data?.activeOrders || 0} />
        <StatCard label={t('buyer.totalSpent')} value={`$${(data?.totalSpent || 0).toFixed(2)}`} />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('vendor.quickActions')}</h3>
        <div className="flex gap-3">
          <Link
            to="/buyer/marketplace"
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
          >
            <ShoppingBag size={16} /> {t('buyer.browseProducts')}
          </Link>
          <Link
            to="/buyer/quotes"
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            <FileText size={16} /> {t('buyer.viewQuotes')}
          </Link>
          <Link
            to="/buyer/orders"
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            <ClipboardList size={16} /> {t('buyer.viewOrders')}
          </Link>
        </div>
      </div>

      {/* Recent Orders */}
      {data?.recentOrders?.length > 0 && (
        <div className="bg-white rounded-[20px] overflow-hidden">
          <div className="px-6 py-4 flex items-center justify-between border-b border-gray-100">
            <h3 className="font-heading font-bold text-sm">{t('buyer.recentOrders')}</h3>
            <Link to="/buyer/orders" className="text-xs text-primary-600 font-medium hover:underline">{t('admin.viewAll')}</Link>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.poNumber')}</th>
                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.vendor')}</th>
                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.total')}</th>
                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('admin.status')}</th>
              </tr>
            </thead>
            <tbody>
              {data.recentOrders.map(order => (
                <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-6 py-3">
                    <Link to={`/buyer/orders/${order.id}`} className="text-sm font-medium text-primary-600 hover:underline">{order.poNumber}</Link>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-500">{order.vendor?.businessProfile?.companyName || '—'}</td>
                  <td className="px-6 py-3 text-sm font-medium">${parseFloat(order.totalAmount).toFixed(2)}</td>
                  <td className="px-6 py-3"><StatusBadge status={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
