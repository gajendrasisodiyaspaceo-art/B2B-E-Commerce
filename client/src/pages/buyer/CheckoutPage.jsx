import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CreditCard, Package, CheckCircle } from 'lucide-react';
import { getCartApi, getAddressesApi, placeOrderApi } from '../../services/buyerService';

export default function CheckoutPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 30');
  const [notes, setNotes] = useState('');
  const [orderResult, setOrderResult] = useState(null);

  useEffect(() => {
    Promise.all([getCartApi(), getAddressesApi()])
      .then(([cartRes, addrRes]) => {
        setCart(cartRes.data.data);
        setAddresses(addrRes.data.data);
        const defaultAddr = addrRes.data.data.find(a => a.isDefault);
        if (defaultAddr) setSelectedAddress(defaultAddr.id);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * parseFloat(item.unitPrice)), 0);
  const tax = Math.round(subtotal * 0.15 * 100) / 100;
  const total = subtotal + tax;

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error(t('buyer.selectAddress'));
      return;
    }
    if (items.length === 0) {
      toast.error(t('buyer.emptyCart'));
      return;
    }

    setPlacing(true);
    try {
      const orderItems = items.map(item => ({
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
        unitPrice: parseFloat(item.unitPrice),
      }));

      const { data } = await placeOrderApi({
        deliveryAddressId: selectedAddress,
        paymentTerms,
        notes,
        items: orderItems,
      });

      setOrderResult(data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  // Success screen
  if (orderResult) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <CheckCircle size={64} className="mx-auto text-green-500" />
        <h1 className="text-2xl font-heading font-bold">{t('buyer.orderPlaced')}</h1>
        <p className="text-gray-500">{t('buyer.orderPlacedDesc')}</p>
        <div className="space-y-2">
          {orderResult.map(order => (
            <div key={order.id} className="bg-white rounded-xl p-4">
              <p className="text-sm font-semibold text-primary-600">{order.poNumber}</p>
              <p className="text-xs text-gray-400">${parseFloat(order.totalAmount).toFixed(2)}</p>
            </div>
          ))}
        </div>
        <button
          onClick={() => navigate('/buyer/orders')}
          className="px-6 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
        >
          {t('buyer.viewOrders')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <CreditCard size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('buyer.checkout')}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {/* Delivery Address */}
          <div className="bg-white rounded-[20px] p-6">
            <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.deliveryAddress')}</h3>
            {addresses.length === 0 ? (
              <p className="text-sm text-gray-400">{t('buyer.noAddresses')}</p>
            ) : (
              <div className="space-y-2">
                {addresses.map(addr => (
                  <label key={addr.id} className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition ${selectedAddress === addr.id ? 'bg-primary-50 border-2 border-primary-500' : 'bg-gray-50 border-2 border-transparent hover:border-gray-200'}`}>
                    <input type="radio" name="address" checked={selectedAddress === addr.id} onChange={() => setSelectedAddress(addr.id)} className="mt-1 text-primary-600 focus:ring-primary-500" />
                    <div>
                      <p className="text-sm font-medium">{addr.label || t('buyer.address')}</p>
                      <p className="text-xs text-gray-500">{addr.addressLine1}, {addr.city}, {addr.country}</p>
                      <p className="text-xs text-gray-400">{addr.contactName} - {addr.contactPhone}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Payment Terms */}
          <div className="bg-white rounded-[20px] p-6">
            <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.paymentTerms')}</h3>
            <select
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="Net 15">Net 15</option>
              <option value="Net 30">Net 30</option>
              <option value="Net 60">Net 60</option>
              <option value="COD">{t('buyer.cashOnDelivery')}</option>
            </select>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-[20px] p-6">
            <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.orderNotes')}</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder={t('buyer.notesPlaceholder')}
              className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            />
          </div>

          {/* Review Items */}
          <div className="bg-white rounded-[20px] p-6">
            <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.reviewItems')}</h3>
            <div className="space-y-3">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-3">
                  {item.product?.images?.[0] ? (
                    <img src={item.product.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Package size={16} className="text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.product?.name}</p>
                    {item.variant && <p className="text-xs text-gray-400">{item.variant.sku}</p>}
                  </div>
                  <span className="text-sm text-gray-500">x{item.quantity}</span>
                  <span className="text-sm font-medium">${(item.quantity * parseFloat(item.unitPrice)).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-[20px] p-6 h-fit sticky top-24">
          <h3 className="font-heading font-bold text-sm mb-4">{t('buyer.orderSummary')}</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">{t('buyer.subtotal')}</span>
              <span className="font-medium">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">{t('buyer.tax')} (15%)</span>
              <span className="font-medium">${tax.toFixed(2)}</span>
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between">
              <span className="font-semibold">{t('buyer.total')}</span>
              <span className="text-lg font-bold text-primary-600">${total.toFixed(2)}</span>
            </div>
          </div>
          <button
            onClick={handlePlaceOrder}
            disabled={placing || !selectedAddress}
            className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {placing ? t('common.loading') : t('buyer.placeOrder')}
          </button>
        </div>
      </div>
    </div>
  );
}
