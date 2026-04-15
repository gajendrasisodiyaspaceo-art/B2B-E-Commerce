import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, Eye, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { getPublicProductsApi, getPublicCategoriesApi } from '../../services/publicService';
import { addToCartApi } from '../../services/buyerService';
import SearchBar from '../../components/ui/SearchBar';

export default function MarketplacePage() {
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const fetchProducts = (page = 1) => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (search) params.search = search;
    if (categoryFilter) params.categoryId = categoryFilter;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    getPublicProductsApi(params)
      .then(({ data }) => {
        setProducts(data.data);
        setPagination(data.pagination);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getPublicCategoriesApi()
      .then(({ data }) => setCategories(data.data))
      .catch(console.error);
  }, []);

  useEffect(() => { fetchProducts(); }, [categoryFilter]);

  const handleAddToCart = async (product) => {
    try {
      await addToCartApi({ productId: product.id, quantity: product.minOrderQty || 1 });
      toast.success(t('buyer.addedToCart'));
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
          <ShoppingBag size={20} className="text-primary-600" />
        </div>
        <h1 className="text-xl font-heading font-bold">{t('buyer.marketplace')}</h1>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-64">
          <SearchBar value={search} onChange={setSearch} onSearch={() => fetchProducts()} placeholder={t('buyer.searchProducts')} />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">{t('vendor.allCategories')}</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input
          type="number"
          placeholder={t('buyer.minPrice')}
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          className="w-28 px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <input
          type="number"
          placeholder={t('buyer.maxPrice')}
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="w-28 px-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button onClick={() => fetchProducts()} className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">
          {t('buyer.applyFilters')}
        </button>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : products.length === 0 ? (
        <div className="text-center py-10 text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-[20px] overflow-hidden hover:shadow-lg transition">
              <div className="aspect-[4/3] bg-gray-100 flex items-center justify-center">
                {product.images?.[0] ? (
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <Package size={40} className="text-gray-300" />
                )}
              </div>
              <div className="p-4 space-y-2">
                <h3 className="text-sm font-semibold line-clamp-1">{product.name}</h3>
                <p className="text-xs text-gray-400">{product.vendor?.businessProfile?.companyName || '—'}</p>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-primary-600">${parseFloat(product.basePrice).toFixed(2)}</span>
                  <span className="text-xs text-gray-400">{t('buyer.minQty')}: {product.minOrderQty}</span>
                </div>
                {product.category && (
                  <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">{product.category.name}</span>
                )}
                <div className="flex gap-2 pt-1">
                  <Link
                    to={`/buyer/marketplace/${product.id}`}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-50 transition"
                  >
                    <Eye size={14} /> {t('buyer.viewDetails')}
                  </Link>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-primary-600 text-white rounded-xl text-xs font-semibold hover:bg-primary-700 transition"
                  >
                    <ShoppingCart size={14} /> {t('buyer.addToCart')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => fetchProducts(page)}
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
