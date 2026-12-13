import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('User');
  const [locationScope, setLocationScope] = useState('Cairo');
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const { addToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (isLogin) {
        const response = await api.post('/auth/login', {
          email,
          password
        });
        login(response.data);
        addToast('Welcome back!', 'success');
        
        const returnTo = location.state?.returnTo || '/dashboard';
        navigate(returnTo);
      } else {
        const registerResponse = await api.post('/auth/register', {
          email,
          password,
          fullName,
          role,
          location: role === 'Gym' ? locationScope : null
        });
        
        if (role === 'Trainer') {
          // If trainer, we should redirect to payment page for subscription
          addToast('Registration successful! Please complete subscription payment.', 'success');
          navigate('/payment', {
            state: {
              trainerId: registerResponse.data.profileId || 0, // Profile ID returned from backend
              trainerName: fullName,
              price: 300,
              sessionName: 'Trainer Subscription (Monthly)',
              sessionDuration: 30, // Days
              sessionDateTime: new Date().toISOString()
            }
          });
          return;
        }

        // Auto switch to login after successful register
        setIsLogin(true);
        addToast('Registration successful! Please sign in.', 'success');
        setError('Registration successful! Please sign in.');
      }
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || 'An error occurred. Please try again.';
      setError(msg);
      addToast(msg, 'error');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 bg-gray-800 p-8 rounded-2xl border border-gray-700 shadow-2xl">
      <h2 className="text-3xl font-bold mb-6 text-center">{isLogin ? t('welcomeBack') : t('joinMovement')}</h2>
      
      {error && <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded text-red-500 text-sm text-center">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{t('fullNameLabel')}</label>
            <input 
              type="text" 
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-white" 
              placeholder="John Doe" 
              required={!isLogin}
            />
          </div>
        )}
        
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">{t('emailLabel')}</label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-white" 
            placeholder="you@example.com" 
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-1">{t('passwordLabel')}</label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-white" 
            placeholder="••••••••" 
            required
          />
        </div>

        {!isLogin && (
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{t('roleLabel')}</label>
            <select 
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-white"
            >
              <option value="User">{t('athlete')}</option>
              <option value="Trainer">{t('trainer')}</option>
              <option value="Gym">{t('gymOwner')}</option>
            </select>
          </div>
        )}

        {!isLogin && role === 'Gym' && (
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{t('scopeLocation')}</label>
            <select 
              value={locationScope}
              onChange={(e) => setLocationScope(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all text-white"
            >
              <option value="Cairo">{t('cairo')}</option>
              <option value="Giza">{t('giza')}</option>
            </select>
          </div>
        )}

        {!isLogin && role === 'Trainer' && (
          <div className="bg-gray-900 p-4 rounded-lg border border-brand-500/50">
            <h3 className="text-brand-500 font-bold mb-2">{t('trainerSubPlan')}</h3>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-300">{t('normalSubscription')}</span>
              <span className="font-bold text-white">300 {t('egp')} {t('perMonth')}</span>
            </div>
            <ul className="text-sm text-gray-400 list-disc list-inside space-y-1">
              <li>{t('createProfile')}</li>
              <li>{t('acceptBookings')}</li>
              <li>{t('manageAvailability')}</li>
              <li>{t('trackRevenue')}</li>
            </ul>
            <p className="text-xs text-brand-500 mt-3">{t('redirectPayment')}</p>
          </div>
        )}

        <button type="submit" className="w-full bg-brand-500 hover:bg-brand-400 text-gray-900 font-bold py-3 rounded-lg shadow-lg transition-colors mt-6">
          {isLogin ? t('signIn') : t('createAccount')}
        </button>
      </form>

      <p className="mt-6 text-center text-gray-400 text-sm">
        {isLogin ? t('noAccount') + ' ' : t('hasAccount') + ' '}
        <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-brand-500 hover:underline font-semibold" type="button">
          {isLogin ? t('signUp') : t('logIn')}
        </button>
      </p>
    </div>
  );
}
