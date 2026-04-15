import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FileText, Plus, Eye, X } from 'lucide-react';
import { getQuotesApi, createQuoteApi } from '../../services/buyerService';
import { getPublicProductsApi } from '../../services/publicService';
import StatusBadge from '../../components/ui/StatusBadge';
import FilterPills from '../../components/ui/FilterPills';

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'requested', label: 'Requested' },
  { value: 'responded', label: 'Responded' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
];

export default function QuotesPage() {
  const { t } = useTranslation();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [quoteForm, setQuoteForm] = useState({
    vendorId: '',
    notes: '',
    items: [{ productId: '', variantId: '', quantity: 1 }],
  });

  const fetchQuotes = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (statusFilter) params.status = statusFilter;

    getQuotesApi(params)
      .then(({ data }) => {
        setQuotes(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchQuotes(); }, [statusFilter]);

  const openCreateModal = () => {
    getPublicProductsApi({ limit: 100 })
      .then(({ data }) => setProducts(data.data))
      .catch(console.error);
    setQuoteForm({ vendorId: '', notes: '', items: [{ productId: '', variantId: '', quantity: 1 }] });
    setModal(true);
  };

  const handleProductSelect = (index, productId) => {
    const items = [...quoteForm.items];
    items[index].productId = productId;
    items[index].variantId = '';

    // Auto-set vendor from product
    const product = products.find(p => p.id === productId);
    if (product && !quoteForm.vendorId) {
      setQuoteForm({ ...quoteForm, vendorId: product.vendorId || product.vendor?.id, items });
    } else {
      setQuoteForm({ ...quoteForm, items });
    }
  };

  const addItem = () => {
    setQuoteForm({
      ...quoteForm,
      items: [...quoteForm.items, { productId: '', variantId: '', quantity: 1 }],
    });
  };

  const removeItem = (index) => {
    const items = quoteForm.items.filter((_, i) => i !== index);
    setQuoteForm({ ...quoteForm, items: items.length ? items : [{ productId: '', variantId: '', quantity: 1 }] });
  };

  const handleCreateQuote = async () => {
    try {
      const filteredItems = quoteForm.items.filter(i => i.productId);
      if (filteredItems.length === 0) {
        toast.error(t('buyer.addAtLeastOneItem'));
        return;
      }
      if (!quoteForm.vendorId) {
        toast.error(t('buyer.selectVendor'));
        return;
      }

      await createQuoteApi({
        vendorId: quoteForm.vendorId,
        notes: quoteForm.notes,
        items: filteredItems.map(i => ({
          productId: i.productId,
          variantId: i.variantId || null,
          quantity: parseInt(i.quantity) || 1,
        })),
      });

      toast.success(t('buyer.quoteCreated'));
      setModal(false);
      fetchQuotes();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading && quotes.length === 0) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <FileText size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('buyer.quoteRequests')}</h1>
        </div>
        <button onClick={openCreateModal} className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">
          <Plus size={16} /> {t('buyer.createQuote')}
        </button>
      </div>

      {/* Filters */}
      <FilterPills options={statusOptions} value={statusFilter} onChange={setStatusFilter} />

      {/* Table */}
      <div className="bg-white rounded-[20px] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.vendor')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.items')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.total')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('admin.status')}</th>
              <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.date')}</th>
              <th className="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody>
            {quotes.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">{t('common.noData')}</td></tr>
            ) : (
              quotes.map(quote => (
                <tr key={quote.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="px-6 py-4 text-sm">{quote.vendor?.businessProfile?.companyName || '—'}</td>
                  <td className="px-6 py-4 text-sm">{quote.items?.length || 0}</td>
                  <td className="px-6 py-4 text-sm font-medium">{quote.totalAmount ? `$${parseFloat(quote.totalAmount).toFixed(2)}` : '—'}</td>
                  <td className="px-6 py-4"><StatusBadge status={quote.status} /></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(quote.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <Link to={`/buyer/quotes/${quote.id}`} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition">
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
              onClick={() => fetchQuotes(page)}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                page === pagination.page ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}

      {/* Create Quote Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 overflow-y-auto py-10">
          <div className="bg-white p-6 rounded-2xl w-[560px] shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-heading font-bold">{t('buyer.createQuote')}</h3>
              <button onClick={() => setModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              {/* Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">{t('buyer.items')}</label>
                  <button onClick={addItem} className="text-xs text-primary-600 font-medium hover:underline">+ {t('buyer.addItem')}</button>
                </div>
                <div className="space-y-2">
                  {quoteForm.items.map((item, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <select
                        value={item.productId}
                        onChange={(e) => handleProductSelect(i, e.target.value)}
                        className="flex-1 px-3 py-2 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="">{t('buyer.selectProduct')}</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name} (${parseFloat(p.basePrice).toFixed(2)})</option>)}
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => {
                          const items = [...quoteForm.items];
                          items[i].quantity = e.target.value;
                          setQuoteForm({ ...quoteForm, items });
                        }}
                        className="w-20 px-3 py-2 bg-[#F6F7F8] border-0 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder={t('buyer.qty')}
                      />
                      <button onClick={() => removeItem(i)} className="text-gray-400 hover:text-red-500"><X size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.notes')}</label>
                <textarea
                  value={quoteForm.notes}
                  onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">{t('admin.cancel')}</button>
              <button onClick={handleCreateQuote} className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">{t('buyer.sendQuoteRequest')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
