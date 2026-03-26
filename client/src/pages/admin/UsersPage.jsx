import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getUsersApi, updateUserStatusApi } from '../../services/adminService';

export default function UsersPage() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', status: '', search: '' });

  const fetchUsers = () => {
    setLoading(true);
    const params = {};
    if (filters.role) params.role = filters.role;
    if (filters.status) params.status = filters.status;
    if (filters.search) params.search = filters.search;
    getUsersApi(params)
      .then(({ data }) => setUsers(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [filters.role, filters.status]);

  const handleStatusChange = async (id, status) => {
    try {
      await updateUserStatusApi(id, { status });
      toast.success(`User ${status}`);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{t('admin.userManagement')}</h1>
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder={t('admin.search')}
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
          className="px-3 py-2 border border-gray-300 rounded-md"
        />
        <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })} className="px-3 py-2 border border-gray-300 rounded-md">
          <option value="">All Roles</option>
          <option value="buyer">{t('auth.buyer')}</option>
          <option value="vendor">{t('auth.vendor')}</option>
        </select>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="px-3 py-2 border border-gray-300 rounded-md">
          <option value="">All Status</option>
          <option value="pending">{t('status.pending')}</option>
          <option value="approved">{t('status.approved')}</option>
          <option value="suspended">{t('status.suspended')}</option>
          <option value="rejected">{t('status.rejected')}</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.name')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.email')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.role')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.company')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.status')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-6 py-4 text-sm">{u.firstName} {u.lastName}</td>
                  <td className="px-6 py-4 text-sm">{u.email}</td>
                  <td className="px-6 py-4 text-sm capitalize">{u.role}</td>
                  <td className="px-6 py-4 text-sm">{u.businessProfile?.companyName}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${
                      u.status === 'approved' ? 'bg-green-100 text-green-700' :
                      u.status === 'suspended' ? 'bg-red-100 text-red-700' :
                      u.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>{t(`status.${u.status}`)}</span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2 rtl:space-x-reverse">
                    {u.status === 'approved' && (
                      <button onClick={() => handleStatusChange(u.id, 'suspended')} className="px-3 py-1 bg-red-600 text-white rounded text-xs">{t('admin.suspend')}</button>
                    )}
                    {u.status === 'suspended' && (
                      <button onClick={() => handleStatusChange(u.id, 'approved')} className="px-3 py-1 bg-green-600 text-white rounded text-xs">{t('admin.activate')}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
