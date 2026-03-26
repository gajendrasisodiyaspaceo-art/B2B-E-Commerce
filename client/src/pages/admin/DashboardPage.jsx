import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getDashboardApi } from '../../services/adminService';

export default function DashboardPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardApi()
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  const cards = [
    { label: t('admin.totalBuyers'), value: stats?.totalBuyers || 0, color: 'bg-blue-500' },
    { label: t('admin.totalVendors'), value: stats?.totalVendors || 0, color: 'bg-green-500' },
    { label: t('admin.pendingVerifications'), value: stats?.pendingVerifications || 0, color: 'bg-yellow-500' },
    { label: t('admin.totalCategories'), value: stats?.totalCategories || 0, color: 'bg-purple-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{t('admin.dashboard')}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-lg shadow p-6">
            <div className={`w-12 h-12 ${card.color} rounded-lg mb-4 flex items-center justify-center text-white text-xl font-bold`}>
              {card.value}
            </div>
            <p className="text-gray-600 text-sm">{card.label}</p>
            <p className="text-2xl font-bold mt-1">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
