import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getVerificationsApi, updateVerificationApi } from '../../services/adminService';

export default function VerificationsPage() {
  const { t } = useTranslation();
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectionModal, setRejectionModal] = useState({ open: false, id: null });
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchVerifications = () => {
    setLoading(true);
    getVerificationsApi({ status: 'pending' })
      .then(({ data }) => setVerifications(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchVerifications(); }, []);

  const handleApprove = async (id) => {
    try {
      await updateVerificationApi(id, { status: 'approved' });
      toast.success('Business approved');
      fetchVerifications();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleReject = async () => {
    try {
      await updateVerificationApi(rejectionModal.id, { status: 'rejected', rejectionReason });
      toast.success('Business rejected');
      setRejectionModal({ open: false, id: null });
      setRejectionReason('');
      fetchVerifications();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{t('admin.verifications')}</h1>
      {verifications.length === 0 ? (
        <p className="text-gray-500">{t('common.noData')}</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.company')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.role')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.email')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.industry')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {verifications.map((v) => (
                <tr key={v.id}>
                  <td className="px-6 py-4 text-sm">{v.companyName}</td>
                  <td className="px-6 py-4 text-sm capitalize">{v.user?.role}</td>
                  <td className="px-6 py-4 text-sm">{v.user?.email}</td>
                  <td className="px-6 py-4 text-sm">{v.industry}</td>
                  <td className="px-6 py-4 text-sm space-x-2 rtl:space-x-reverse">
                    <button onClick={() => handleApprove(v.id)} className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700">{t('admin.approve')}</button>
                    <button onClick={() => setRejectionModal({ open: true, id: v.id })} className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700">{t('admin.reject')}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectionModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-lg font-bold mb-4">{t('admin.rejectionReason')}</h3>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setRejectionModal({ open: false, id: null })} className="px-4 py-2 border rounded-md">{t('admin.cancel')}</button>
              <button onClick={handleReject} className="px-4 py-2 bg-red-600 text-white rounded-md">{t('admin.reject')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
