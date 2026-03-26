import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getCategoriesApi, createCategoryApi, updateCategoryApi, deleteCategoryApi } from '../../services/adminService';

export default function CategoriesPage() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState({ name: '', nameAr: '', parentId: '' });

  const fetchCategories = () => {
    setLoading(true);
    getCategoriesApi()
      .then(({ data }) => setCategories(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const openAdd = () => {
    setForm({ name: '', nameAr: '', parentId: '' });
    setModal({ open: true, editing: null });
  };

  const openEdit = (cat) => {
    setForm({ name: cat.name, nameAr: cat.nameAr, parentId: cat.parentId || '' });
    setModal({ open: true, editing: cat.id });
  };

  const handleSave = async () => {
    try {
      const data = { name: form.name, nameAr: form.nameAr, parentId: form.parentId || null };
      if (modal.editing) {
        await updateCategoryApi(modal.editing, data);
        toast.success('Category updated');
      } else {
        await createCategoryApi(data);
        toast.success('Category created');
      }
      setModal({ open: false, editing: null });
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await deleteCategoryApi(id);
      toast.success('Category deleted');
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const flatCategories = [];
  const flatten = (cats, depth = 0) => {
    cats.forEach((cat) => {
      flatCategories.push({ ...cat, depth });
      if (cat.children?.length) flatten(cat.children, depth + 1);
    });
  };
  flatten(categories);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{t('admin.categoryManagement')}</h1>
        <button onClick={openAdd} className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">{t('admin.addCategory')}</button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.categoryName')}</th>
              <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.categoryNameAr')}</th>
              <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {flatCategories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-6 py-4 text-sm">
                  <span style={{ paddingInlineStart: `${cat.depth * 24}px` }}>
                    {cat.depth > 0 && '\u2514 '}{cat.name}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm" dir="rtl">{cat.nameAr}</td>
                <td className="px-6 py-4 text-sm space-x-2 rtl:space-x-reverse">
                  <button onClick={() => openEdit(cat)} className="px-3 py-1 bg-primary-600 text-white rounded text-xs">{t('admin.editCategory')}</button>
                  <button onClick={() => handleDelete(cat.id)} className="px-3 py-1 bg-red-600 text-white rounded text-xs">{t('admin.delete')}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-lg font-bold mb-4">{modal.editing ? t('admin.editCategory') : t('admin.addCategory')}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.categoryName')}</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.categoryNameAr')}</label>
                <input dir="rtl" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.parentCategory')}</label>
                <select value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                  <option value="">{t('admin.noParent')}</option>
                  {flatCategories.filter((c) => c.id !== modal.editing).map((c) => (
                    <option key={c.id} value={c.id}>{'\u2014'.repeat(c.depth)} {c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setModal({ open: false, editing: null })} className="px-4 py-2 border rounded-md">{t('admin.cancel')}</button>
              <button onClick={handleSave} className="px-4 py-2 bg-primary-600 text-white rounded-md">{t('admin.save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
