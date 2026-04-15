import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { MapPin, Plus, Pencil, Trash2, Star, X } from 'lucide-react';
import { getAddressesApi, createAddressApi, updateAddressApi, deleteAddressApi } from '../../services/buyerService';

const emptyForm = {
  label: '', addressLine1: '', addressLine2: '', city: '', state: '', country: '', postalCode: '', contactName: '', contactPhone: '', isDefault: false,
};

export default function AddressesPage() {
  const { t } = useTranslation();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState(emptyForm);

  const fetchAddresses = () => {
    setLoading(true);
    getAddressesApi()
      .then(({ data }) => setAddresses(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAddresses(); }, []);

  const openAdd = () => {
    setForm(emptyForm);
    setModal({ open: true, editing: null });
  };

  const openEdit = (addr) => {
    setForm({
      label: addr.label || '',
      addressLine1: addr.addressLine1 || '',
      addressLine2: addr.addressLine2 || '',
      city: addr.city || '',
      state: addr.state || '',
      country: addr.country || '',
      postalCode: addr.postalCode || '',
      contactName: addr.contactName || '',
      contactPhone: addr.contactPhone || '',
      isDefault: addr.isDefault || false,
    });
    setModal({ open: true, editing: addr.id });
  };

  const handleSave = async () => {
    try {
      if (modal.editing) {
        await updateAddressApi(modal.editing, form);
        toast.success(t('buyer.addressUpdated'));
      } else {
        await createAddressApi(form);
        toast.success(t('buyer.addressCreated'));
      }
      setModal({ open: false, editing: null });
      fetchAddresses();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await deleteAddressApi(id);
      toast.success(t('buyer.addressDeleted'));
      fetchAddresses();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await updateAddressApi(id, { isDefault: true });
      toast.success(t('buyer.defaultSet'));
      fetchAddresses();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading && addresses.length === 0) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
            <MapPin size={20} className="text-primary-600" />
          </div>
          <h1 className="text-xl font-heading font-bold">{t('buyer.deliveryAddresses')}</h1>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">
          <Plus size={16} /> {t('buyer.addAddress')}
        </button>
      </div>

      {/* Address Cards */}
      {addresses.length === 0 ? (
        <div className="text-center py-10 text-gray-400">{t('common.noData')}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {addresses.map(addr => (
            <div key={addr.id} className="bg-white rounded-[20px] p-5 relative">
              {addr.isDefault && (
                <span className="absolute top-4 end-4 inline-flex items-center gap-1 px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-semibold rounded-full">
                  <Star size={12} /> {t('buyer.default')}
                </span>
              )}
              <h3 className="font-semibold text-sm mb-2">{addr.label || t('buyer.address')}</h3>
              <p className="text-sm text-gray-600">{addr.addressLine1}</p>
              {addr.addressLine2 && <p className="text-sm text-gray-600">{addr.addressLine2}</p>}
              <p className="text-sm text-gray-600">{addr.city}{addr.state ? `, ${addr.state}` : ''} {addr.postalCode}</p>
              <p className="text-sm text-gray-600">{addr.country}</p>
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-400">{addr.contactName}</p>
                <p className="text-xs text-gray-400">{addr.contactPhone}</p>
              </div>
              <div className="flex items-center gap-1 mt-3">
                <button onClick={() => openEdit(addr)} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-primary-50 hover:text-primary-600 transition">
                  <Pencil size={15} />
                </button>
                <button onClick={() => handleDelete(addr.id)} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition">
                  <Trash2 size={15} />
                </button>
                {!addr.isDefault && (
                  <button onClick={() => handleSetDefault(addr.id)} className="ms-auto text-xs text-primary-600 font-medium hover:underline">
                    {t('buyer.setDefault')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 overflow-y-auto py-10">
          <div className="bg-white p-6 rounded-2xl w-[560px] shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-heading font-bold">{modal.editing ? t('buyer.editAddress') : t('buyer.addAddress')}</h3>
              <button onClick={() => setModal({ open: false, editing: null })} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.label')}</label>
                <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder={t('buyer.labelPlaceholder')} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.addressLine1')} *</label>
                <input value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.addressLine2')}</label>
                <input value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.city')} *</label>
                  <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.state')}</label>
                  <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.country')} *</label>
                  <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.postalCode')}</label>
                  <input value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('buyer.contactName')} *</label>
                  <input value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.contactPhone')} *</label>
                  <input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className="w-full px-4 py-3 bg-[#F6F7F8] border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                <span className="text-sm">{t('buyer.setAsDefault')}</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setModal({ open: false, editing: null })} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition">{t('admin.cancel')}</button>
              <button onClick={handleSave} className="px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition">{t('admin.save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
