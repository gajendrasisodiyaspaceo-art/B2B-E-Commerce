import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ArrowLeft, ClipboardList, XCircle, Package, MapPin, Building2, Check } from 'lucide-react';
import { getOrderApi, cancelOrderApi } from '../../services/buyerService';
import StatusBadge from '../../components/ui/StatusBadge';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

function StatusTimeline({ currentStatus }) {
  const { t } = useTranslation();
  const isCancelled = currentStatus === 'cancelled';
  const currentIdx = STATUSES.indexOf(currentStatus);

  return (
    <div className="flex items-center gap-0 w-full">
      {STATUSES.map((status, i) => {
        const isCompleted = !isCancelled && i <= currentIdx;
        const isCurrent = !isCancelled && i === currentIdx;

        return (
          <div key={status} className="flex-1 flex flex-col items-center relative">
            {/* Connector line */}
            {i > 0 && (
              <div className={`absolute top-3 -start-1/2 w-full h-0.5 ${isCompleted ? 'bg-primary-600' : 'bg-gray-200'}`} />
            )}
            {/* Dot */}
            <div className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center ${
              isCompleted ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-400'
            } ${isCurrent ? 'ring-4 ring-primary-100' : ''}`}>
              {isCompleted && <Check size={14} />}
            </div>
            <span className={`text-xs mt-1.5 capitalize ${isCompleted ? 'text-primary-600 font-medium' : 'text-gray-400'}`}>
              {t(`status.${status}`)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrderApi(id)
      .then(({ data }) => setOrder(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await cancelOrderApi(id);
      toast.success(t('buyer.orderCancelled'));
      setOrder({ ...order, status: 'cancelled' });
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;
  if (!order) return <div className="text-center py-10">{t('common.noData')}</div>;

  return (
    <div className="space-y-6">
      {/* Back */}
      <Link to="/buyer/orders" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 transition">
        <ArrowLeft size={16} /> {t('buyer.backToOrders')}
      </Link>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <ClipboardList size={20} className="text-primary-600" />
          </div>
          <div>
            <h1 className="text-xl font-heading font-bold">{order.poNumber}</h1>
            <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          {order.status === 'pending' && (
            <button
              onClick={handleCancel}
              className="flex items-center gap-1 px-3 py-2 border border-red-200 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 transition"
            >
              <XCircle size={14} /> {t('buyer.cancelOrder')}
            </button>
          )}
        </div>
      </div>

      {/* Status Timeline */}
      <div className="bg-white rounded-[20px] p-6">
        <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.orderProgress')}</h3>
        {order.status === 'cancelled' ? (
          <div className="flex items-center gap-2 text-red-500">
            <XCircle size={20} />
            <span className="text-sm font-medium">{t('buyer.orderWasCancelled')}</span>
          </div>
        ) : (
          <StatusTimeline currentStatus={order.status} />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {/* Items Table */}
          <div className="bg-white rounded-[20px] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-heading font-bold text-sm">{t('buyer.orderItems')}</h3>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.product')}</th>
                  <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.quantity')}</th>
                  <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.price')}</th>
                  <th className="px-6 py-3 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.total')}</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map(item => (
                  <tr key={item.id} className="border-b border-gray-50">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        {item.product?.images?.[0] ? (
                          <img src={item.product.images[0]} alt="" className="w-8 h-8 rounded-lg object-cover" />
                        ) : (
                          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Package size={14} className="text-gray-400" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium">{item.product?.name || '—'}</p>
                          {item.variant && <p className="text-xs text-gray-400">{item.variant.sku}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-sm">{item.quantity}</td>
                    <td className="px-6 py-3 text-sm">${parseFloat(item.unitPrice).toFixed(2)}</td>
                    <td className="px-6 py-3 text-sm font-medium">${parseFloat(item.totalPrice).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Notes */}
          {order.notes && (
            <div className="bg-white rounded-[20px] p-6">
              <h3 className="font-heading font-bold text-sm mb-2">{t('buyer.notes')}</h3>
              <p className="text-sm text-gray-600">{order.notes}</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {/* Order Summary */}
          <div className="bg-white rounded-[20px] p-6">
            <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.orderSummary')}</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('buyer.subtotal')}</span>
                <span>${parseFloat(order.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('buyer.tax')}</span>
                <span>${parseFloat(order.taxAmount).toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between">
                <span className="font-semibold">{t('buyer.total')}</span>
                <span className="text-lg font-bold text-primary-600">${parseFloat(order.totalAmount).toFixed(2)}</span>
              </div>
              {order.paymentTerms && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t('buyer.paymentTerms')}</span>
                  <span>{order.paymentTerms}</span>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Address */}
          {order.deliveryAddress && (
            <div className="bg-white rounded-[20px] p-6">
              <div className="flex items-center gap-2 mb-3">
                <MapPin size={16} className="text-primary-600" />
                <h3 className="font-heading font-bold text-sm">{t('buyer.deliveryAddress')}</h3>
              </div>
              <p className="text-sm">{order.deliveryAddress.label || t('buyer.address')}</p>
              <p className="text-sm text-gray-600">{order.deliveryAddress.addressLine1}</p>
              {order.deliveryAddress.addressLine2 && <p className="text-sm text-gray-600">{order.deliveryAddress.addressLine2}</p>}
              <p className="text-sm text-gray-600">{order.deliveryAddress.city}, {order.deliveryAddress.country}</p>
              <p className="text-xs text-gray-400 mt-2">{order.deliveryAddress.contactName} - {order.deliveryAddress.contactPhone}</p>
            </div>
          )}

          {/* Vendor Info */}
          {order.vendor?.businessProfile && (
            <div className="bg-white rounded-[20px] p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Building2 size={18} className="text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{order.vendor.businessProfile.companyName}</p>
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
