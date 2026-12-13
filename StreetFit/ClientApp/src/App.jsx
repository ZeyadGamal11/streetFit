import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useLanguage } from './context/LanguageContext';
import Home from './pages/Home';
import AboutUs from './pages/AboutUs';
import Auth from './pages/Auth';
import Store from './pages/Store';
import Booking from './pages/Booking';
import UserDashboard from './pages/UserDashboard';
import TrainerDashboard from './pages/TrainerDashboard';
import GymDashboard from './pages/GymDashboard';
import TrainerConfig from './pages/TrainerConfig';
import GymConfig from './pages/GymConfig';
import TrainerProfile from './pages/TrainerProfile';
import Payment from './pages/Payment';
import Cart from './pages/Cart';
import ProductDetails from './pages/ProductDetails';
import PaymentConfirmation from './pages/PaymentConfirmation';
import AdminDashboard from './pages/AdminDashboard';
import GymProfileView from './pages/GymProfileView';

import Footer from './components/Footer';
import Chatbot from './components/Chatbot';

function App() {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-street-900 text-white font-sans selection:bg-brand-500 selection:text-street-900">
      <nav className="bg-street-950/80 backdrop-blur-md p-4 border-b border-street-200 sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/" className="text-3xl font-heading font-bold text-white uppercase tracking-widest flex items-center gap-2 group">
             <span className="text-brand-500 group-hover:drop-shadow-[0_0_10px_rgba(204,255,0,0.8)] transition-all">STREET</span>FIT
          </Link>
          <div className="flex items-center gap-6 font-semibold uppercase tracking-wider text-sm">
            <Link to="/" className="hover:text-brand-500 transition-colors">{t('home')}</Link>
            <Link to="/about" className="hover:text-brand-500 transition-colors">{t('about')}</Link>
            <Link to="/store" className="hover:text-brand-500 transition-colors">{t('store')}</Link>
            {user?.role === 'User' && (
              <Link to="/booking" className="hover:text-brand-500 transition-colors">{t('book')}</Link>
            )}
            
            {user ? (
              <>
                <Link to="/dashboard" className="hover:text-brand-500 transition-colors">{t('dashboard')}</Link>
                <button onClick={handleLogout} className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white px-5 py-2 rounded-none skew-x-[-10deg] shadow transition-all border border-red-500/30 hover:border-red-500 flex items-center justify-center">
                   <span className="skew-x-[10deg]">{t('logout')} ({user.role})</span>
                </button>
              </>
            ) : (
              <Link to="/auth" className="bg-brand-500 text-street-900 px-6 py-2 rounded-none skew-x-[-10deg] shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] hover:bg-brand-400 transition-all flex items-center justify-center font-bold">
                 <span className="skew-x-[10deg]">{t('signIn')}</span>
              </Link>
            )}

            <button 
              onClick={toggleLanguage}
              className="border border-brand-500/30 hover:border-brand-500 text-brand-500 hover:bg-brand-500/10 px-3 py-1.5 rounded transition-all text-xs font-bold uppercase tracking-widest"
            >
              {language === 'en' ? 'العربية' : 'EN'}
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-grow w-full">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/store" element={<Store />} />
          <Route path="/trainer/:id" element={<TrainerProfile />} />
          <Route path="/gym/:id" element={<GymProfileView />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/store/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={user ? <Cart /> : <Auth />} />
          <Route path="/payment" element={user ? <Payment /> : <Auth />} />
          <Route path="/confirmation" element={user ? <PaymentConfirmation /> : <Auth />} />
          <Route path="/dashboard" element={
            user?.role === 'Admin' ? <AdminDashboard /> :
            user?.role === 'Trainer' ? <TrainerDashboard /> :
            user?.role === 'Gym' ? <GymDashboard /> :
            user ? <UserDashboard /> : <Auth />
          } />
          <Route path="/trainer/config" element={user?.role === 'Trainer' ? <TrainerConfig /> : <Auth />} />
          <Route path="/gym/config" element={user?.role === 'Gym' ? <GymConfig /> : <Auth />} />
          <Route path="/gym/trainer-config/:trainerId" element={user?.role === 'Gym' ? <TrainerConfig /> : <Auth />} />
        </Routes>
      </main>

      <Footer />
      <Chatbot />
    </div>
  );
}

export default App;
