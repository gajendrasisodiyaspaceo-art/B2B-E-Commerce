import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShoppingCart, Trash2, Package, Minus, Plus } from 'lucide-react';
import { getCartApi, updateCartItemApi, removeCartItemApi, clearCartApi } from '../../services/buyerService';

export default function CartPage() {
  const { t } = useTranslation();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCart = () => {
    setLoading(true);
    getCartApi()
      .then(({ data }) => setCart(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCart(); }, []);

  const handleUpdateQty = async (itemId, newQty) => {
    if (newQty < 1) return;
    try {
      await updateCartItemApi(itemId, { quantity: newQty });
      fetchCart();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeCartItemApi(itemId);
      toast.success(t('buyer.itemRemoved'));
      fetchCart();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleClear = async () => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await clearCartApi();
      toast.success(t('buyer.cartCleared'));
      fetchCart();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * parseFloat(item.unitPrice)), 0);
  const tax = Math.round(subtotal * 0.15 * 100) / 100;
  const total = subtotal + tax;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <ShoppingCart size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('buyer.shoppingCart')}</h1>
          <span className="text-sm text-gray-400">({items.length} {t('buyer.items')})</span>
        </div>
        {items.length > 0 && (
          <button onClick={handleClear} className="flex items-center gap-2 px-4 py-2.5 border border-red-200 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 transition">
            <Trash2 size={14} /> {t('buyer.clearCart')}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-[20px] p-10 text-center">
          <ShoppingCart size={48} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-400 mb-4">{t('buyer.emptyCart')}</p>
          <Link to="/buyer/marketplace" className="inline-flex px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">
            {t('buyer.browseProducts')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Items Table */}
          <div className="lg:col-span-2 bg-white rounded-[20px] overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.product')}</th>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('vendor.price')}</th>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.quantity')}</th>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-400 uppercase">{t('buyer.total')}</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {item.product?.images?.[0] ? (
                          <img src={item.product.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        ) : (
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Package size={16} className="text-gray-400" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium">{item.product?.name}</p>
                          {item.variant && <p className="text-xs text-gray-400">{item.variant.sku}</p>}
                          <p className="text-xs text-gray-400">{item.product?.vendor?.businessProfile?.companyName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">${parseFloat(item.unitPrice).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center border border-gray-200 rounded-lg w-fit">
                        <button onClick={() => handleUpdateQty(item.id, item.quantity - 1)} className="px-2 py-1 hover:bg-gray-50">
                          <Minus size={14} />
                        </button>
                        <span className="px-3 py-1 text-sm border-x border-gray-200">{item.quantity}</span>
                        <button onClick={() => handleUpdateQty(item.id, item.quantity + 1)} className="px-2 py-1 hover:bg-gray-50">
                          <Plus size={14} />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold">${(item.quantity * parseFloat(item.unitPrice)).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => handleRemove(item.id)} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cart Summary */}
          <div className="bg-white rounded-[20px] p-6 h-fit">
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
            <Link
              to="/buyer/checkout"
              className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
            >
              {t('buyer.proceedToCheckout')}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
