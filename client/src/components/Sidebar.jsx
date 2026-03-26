import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const adminLinks = [
  { to: '/admin/dashboard', key: 'nav.dashboard' },
  { to: '/admin/verifications', key: 'nav.verifications' },
  { to: '/admin/users', key: 'nav.users' },
  { to: '/admin/categories', key: 'nav.categories' },
];

export default function Sidebar({ links = adminLinks }) {
  const { t } = useTranslation();

  return (
    <aside className="w-64 bg-white border-e border-gray-200 min-h-screen p-4">
      <h2 className="text-xl font-bold text-primary-600 mb-6">{t('app.name')}</h2>
      <nav className="space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `block px-4 py-2 rounded-md text-sm transition ${
                isActive
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            {t(link.key)}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
