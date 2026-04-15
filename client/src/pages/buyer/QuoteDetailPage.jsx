import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ArrowLeft, FileText, Check, X, ShoppingCart, Building2 } from 'lucide-react';
import { getQuoteApi, acceptQuoteApi, rejectQuoteApi } from '../../services/buyerService';
import StatusBadge from '../../components/ui/StatusBadge';

export default function QuoteDetailPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getQuoteApi(id)
      .then(({ data }) => setQuote(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleAccept = async () => {
    try {
      await acceptQuoteApi(id);
      toast.success(t('buyer.quoteAccepted'));
      setQuote({ ...quote, status: 'accepted' });
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleReject = async () => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await rejectQuoteApi(id);
      toast.success(t('buyer.quoteRejected'));
      setQuote({ ...quote, status: 'rejected' });
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;
  if (!quote) return <div className="text-center py-10">{t('common.noData')}</div>;

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link to="/buyer/quotes" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 transition">
        <ArrowLeft size={16} /> {t('buyer.backToQuotes')}
      </Link>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <FileText size={20} className="text-primary-600" />
          </div>
          <div>
            <h1 className="text-xl font-heading font-bold">{t('buyer.quoteDetail')}</h1>
            <p className="text-xs text-gray-400">{new Date(quote.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
        <StatusBadge status={quote.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {/* Items Table */}
          <div className="bg-white rounded-[20px] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-heading font-bold text-sm">{t('buyer.items')}</h3>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.product')}</th>
                  <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.quantity')}</th>
                  <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.offeredPrice')}</th>
                  <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.lineTotal')}</th>
                </tr>
              </thead>
              <tbody>
                {quote.items?.map(item => (
                  <tr key={item.id} className="border-b border-gray-50">
                    <td className="px-6 py-3">
                      <p className="text-sm font-medium">{item.product?.name || '—'}</p>
                      {item.variant && <p className="text-xs text-gray-400">{item.variant.sku}</p>}
                    </td>
                    <td className="px-6 py-3 text-sm">{item.quantity}</td>
                    <td className="px-6 py-3 text-sm font-medium">
                      {item.unitPrice ? `$${parseFloat(item.unitPrice).toFixed(2)}` : '—'}
                    </td>
                    <td className="px-6 py-3 text-sm font-medium">
                      {item.unitPrice ? `$${(item.quantity * parseFloat(item.unitPrice)).toFixed(2)}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Notes */}
          {quote.notes && (
            <div className="bg-white rounded-[20px] p-6">
              <h3 className="font-heading font-bold text-sm mb-2">{t('buyer.notes')}</h3>
              <p className="text-sm text-gray-600">{quote.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Summary */}
          <div className="bg-white rounded-[20px] p-6">
            <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.quoteSummary')}</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('buyer.totalAmount')}</span>
                <span className="font-bold text-primary-600">
                  {quote.totalAmount ? `$${parseFloat(quote.totalAmount).toFixed(2)}` : '—'}
                </span>
              </div>
              {quote.validUntil && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t('buyer.validUntil')}</span>
                  <span>{new Date(quote.validUntil).toLocaleDateString()}</span>
                </div>
              )}
            </div>

            {/* Actions */}
            {quote.status === 'responded' && (
              <div className="flex gap-2 mt-4">
                <button
                  onClick={handleAccept}
                  className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold hover:bg-green-700 transition"
                >
                  <Check size={14} /> {t('buyer.accept')}
                </button>
                <button
                  onClick={handleReject}
                  className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 bg-red-500 text-white rounded-xl text-sm font-semibold hover:bg-red-600 transition"
                >
                  <X size={14} /> {t('buyer.reject')}
                </button>
              </div>
            )}

            {quote.status === 'accepted' && (
              <button
                onClick={() => navigate('/buyer/checkout')}
                className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
              >
                <ShoppingCart size={14} /> {t('buyer.placeOrderFromQuote')}
              </button>
            )}
          </div>

          {/* Vendor Info */}
          {quote.vendor?.businessProfile && (
            <div className="bg-white rounded-[20px] p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Building2 size={18} className="text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{quote.vendor.businessProfile.companyName}</p>
                  <p className="text-xs text-gray-400">{t('buyer.vendor')}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
