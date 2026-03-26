import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function VerificationPending() {
  const { t } = useTranslation();

  return (
    <div className="bg-white p-8 rounded-lg shadow-md text-center">
      <div className="text-6xl mb-4">&#9203;</div>
      <h2 className="text-2xl font-bold mb-4">{t('auth.verificationPending')}</h2>
      <Link to="/login" className="text-primary-600 hover:underline">{t('auth.login')}</Link>
    </div>
  );
}
