import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { ArrowLeft, ShoppingCart, FileText, Package, Building2 } from 'lucide-react';
import { getPublicProductApi } from '../../services/publicService';
import { addToCartApi } from '../../services/buyerService';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    getPublicProductApi(id)
      .then(({ data }) => {
        setProduct(data.data);
        setQuantity(data.data.minOrderQty || 1);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const getCurrentPrice = () => {
    const base = selectedVariant ? parseFloat(selectedVariant.price) : parseFloat(product.basePrice);
    const tiers = selectedVariant ? selectedVariant.bulkPricingTiers : product.bulkPricingTiers;
    if (!tiers || tiers.length === 0) return base;
    const sorted = [...tiers].sort((a, b) => b.minQty - a.minQty);
    const tier = sorted.find(t => quantity >= t.minQty);
    return tier ? parseFloat(tier.price) : base;
  };

  const handleAddToCart = async () => {
    try {
      await addToCartApi({
        productId: product.id,
        variantId: selectedVariant?.id || null,
        quantity,
      });
      toast.success(t('buyer.addedToCart'));
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;
  if (!product) return <div className="text-center py-10">{t('common.noData')}</div>;

  const tiers = selectedVariant ? selectedVariant.bulkPricingTiers : product.bulkPricingTiers;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link to="/buyer/marketplace" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 transition">
        <ArrowLeft size={16} /> {t('buyer.backToMarketplace')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Image */}
        <div className="bg-white rounded-[20px] p-6">
          <div className="aspect-square bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden">
            {product.images?.[0] ? (
              <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <Package size={80} className="text-gray-300" />
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 mt-3">
              {product.images.map((img, i) => (
                <div key={i} className="w-16 h-16 rounded-lg overflow-hidden border-2 border-transparent hover:border-primary-500 cursor-pointer">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-4">
          <div className="bg-white rounded-[20px] p-6 space-y-4">
            <div>
              <h1 className="text-2xl font-heading font-bold">{product.name}</h1>
              {product.nameAr && <p className="text-sm text-gray-400 mt-1" dir="rtl">{product.nameAr}</p>}
            </div>

            {product.category && (
              <span className="inline-block px-3 py-1 bg-gray-100 text-gray-500 text-xs rounded-full">{product.category.name}</span>
            )}

            <div className="text-3xl font-bold text-primary-600">${getCurrentPrice().toFixed(2)}</div>

            {product.description && (
              <div>
                <h3 className="text-sm font-semibold mb-1">{t('vendor.description')}</h3>
                <p className="text-sm text-gray-600">{product.description}</p>
              </div>
            )}

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-2">{t('vendor.specifications')}</h3>
                <div className="space-y-1">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between text-sm">
                      <span className="text-gray-500">{key}</span>
                      <span className="font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Variant Selector */}
            {product.variants?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-2">{t('vendor.variants')}</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedVariant(null)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition ${
                      !selectedVariant ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {t('buyer.baseProduct')}
                  </button>
                  {product.variants.map(v => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-3 py-1.5 rounded-lg text-sm transition ${
                        selectedVariant?.id === v.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {v.sku} {v.attributes ? `(${Object.values(v.attributes).join(', ')})` : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bulk Pricing Table */}
            {tiers?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-2">{t('vendor.bulkPricing')}</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-start py-2 text-gray-400 font-medium">{t('vendor.minQty')}</th>
                      <th className="text-start py-2 text-gray-400 font-medium">{t('vendor.maxQty')}</th>
                      <th className="text-start py-2 text-gray-400 font-medium">{t('vendor.price')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tiers.map((tier, i) => (
                      <tr key={i} className="border-b border-gray-50">
                        <td className="py-2">{tier.minQty}</td>
                        <td className="py-2">{tier.maxQty || '∞'}</td>
                        <td className="py-2 font-medium">${parseFloat(tier.price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(Math.max(product.minOrderQty || 1, quantity - 1))} className="px-3 py-2.5 hover:bg-gray-50 text-sm font-medium">-</button>
                <input
                  type="number"
                  min={product.minOrderQty || 1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(product.minOrderQty || 1, parseInt(e.target.value) || 1))}
                  className="w-16 text-center py-2.5 text-sm border-x border-gray-200 focus:outline-none"
                />
                <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2.5 hover:bg-gray-50 text-sm font-medium">+</button>
              </div>
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition"
              >
                <ShoppingCart size={16} /> {t('buyer.addToCart')}
              </button>
            </div>

            <Link
              to={`/buyer/quotes?product=${product.id}`}
              className="flex items-center justify-center gap-2 px-4 py-2.5 border border-primary-600 text-primary-600 rounded-xl text-sm font-semibold hover:bg-primary-50 transition"
            >
              <FileText size={16} /> {t('buyer.requestQuote')}
            </Link>
          </div>

          {/* Vendor Info Card */}
          {product.vendor?.businessProfile && (
            <div className="bg-white rounded-[20px] p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Building2 size={18} className="text-primary-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{product.vendor.businessProfile.companyName}</p>
                  {product.vendor.businessProfile.industry && (
                    <p className="text-xs text-gray-400">{product.vendor.businessProfile.industry}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
