import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ClipboardList, Eye } from 'lucide-react';
import { getOrdersApi } from '../../services/buyerService';
import StatusBadge from '../../components/ui/StatusBadge';
import SearchBar from '../../components/ui/SearchBar';
import FilterPills from '../../components/ui/FilterPills';

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function OrdersPage() {
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (statusFilter) params.status = statusFilter;
    if (search) params.search = search;

    getOrdersApi(params)
      .then(({ data }) => {
        setOrders(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [statusFilter]);

  if (loading && orders.length === 0) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <ClipboardList size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('buyer.myOrders')}</h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-64">
          <SearchBar value={search} onChange={setSearch} onSearch={() => fetchOrders()} placeholder={t('buyer.searchByPO')} />
        </div>
        <FilterPills options={statusOptions} value={statusFilter} onChange={setStatusFilter} />
      </div>

      {/* Table */}
      <div className="bg-white rounded-[20px] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.poNumber')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.vendor')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.total')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('admin.status')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.date')}</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">{t('common.noData')}</td></tr>
            ) : (
              orders.map(order => (
                <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-6 py-4">
                    <Link to={`/buyer/orders/${order.id}`} className="text-sm font-medium text-primary-600 hover:underline">{order.poNumber}</Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{order.vendor?.businessProfile?.companyName || '—'}</td>
                  <td className="px-6 py-4 text-sm font-medium">${parseFloat(order.totalAmount).toFixed(2)}</td>
                  <td className="px-6 py-4"><StatusBadge status={order.status} /></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <Link to={`/buyer/orders/${order.id}`} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition">
                      <Eye size={15} />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => fetchOrders(page)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                page === pagination.page ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
