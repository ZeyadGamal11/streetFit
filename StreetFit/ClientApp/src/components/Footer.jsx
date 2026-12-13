import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const Footer = () => {
  const { t } = useLanguage();

  return (
    <footer className="w-full font-sans text-gray-300 mt-auto border-t border-brand-500">
      {/* Top Section - Newsletter / Call to Action */}
      <div className="bg-street-950 py-16 px-6 sm:px-12 lg:px-24 flex flex-col md:flex-row justify-between items-center gap-8 border-b border-street-200 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
        <div className="relative z-10 w-full flex flex-col md:flex-row justify-between items-center gap-8">
            <h2 className="text-4xl md:text-5xl font-heading font-bold uppercase text-white max-w-md leading-tight tracking-wide">
            {t('joinRevolution').split('.')[0]}<span className="text-brand-500">.</span>
            </h2>
            <form 
            className="flex w-full md:w-auto max-w-lg items-center border border-street-100 bg-street-900 focus-within:border-brand-500 transition-colors shadow-[0_0_15px_rgba(0,0,0,0.5)]"
            onSubmit={(e) => e.preventDefault()}
            >
            <input 
                type="email" 
                placeholder={t('yourEmail')} 
                className="w-full bg-transparent text-white px-4 py-4 outline-none placeholder-gray-500 font-bold tracking-wider text-sm"
                required
            />
            <button 
                type="submit" 
                className="bg-brand-500 text-street-900 font-bold uppercase tracking-wider px-8 py-4 hover:bg-brand-400 transition-all whitespace-nowrap shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)]"
            >
                {t('subscribe')}
            </button>
            </form>
        </div>
      </div>

      {/* Bottom Section - Links and Info */}
      <div className="bg-street-900 py-16 px-6 sm:px-12 lg:px-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 max-w-7xl mx-auto">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <Link to="/" className="text-3xl font-heading font-bold text-white tracking-widest flex items-center gap-2">
              STREET<span className="text-brand-500">FIT</span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed">
              {t('footerDesc')}
            </p>
            <div className="pt-2">
              <p className="font-bold text-white uppercase tracking-wider text-sm flex items-center gap-2">
                  <span className="w-2 h-2 bg-brand-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(204,255,0,0.8)]"></span>
                  {t('liveSessions')}
              </p>
            </div>
          </div>

          {/* Shop Column */}
          <div>
            <h3 className="text-white font-heading font-bold text-xl uppercase tracking-wider mb-6">{t('marketFooter')}</h3>
            <ul className="space-y-3 text-sm font-semibold text-gray-400">
              <li><Link to="/store" className="hover:text-brand-500 transition-colors uppercase tracking-wider">{t('pullUpBars')}</Link></li>
              <li><Link to="/store" className="hover:text-brand-500 transition-colors uppercase tracking-wider">{t('pushUpStands')}</Link></li>
              <li><Link to="/store" className="hover:text-brand-500 transition-colors uppercase tracking-wider">{t('apparel')}</Link></li>
              <li><Link to="/store" className="hover:text-brand-500 transition-colors uppercase tracking-wider">{t('accessories')}</Link></li>
            </ul>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-white font-heading font-bold text-xl uppercase tracking-wider mb-6">{t('hub')}</h3>
            <ul className="space-y-3 text-sm font-semibold text-gray-400">
              <li><Link to="/booking" className="hover:text-brand-500 transition-colors uppercase tracking-wider">{t('findCoach')}</Link></li>
              <li><Link to="/dashboard" className="hover:text-brand-500 transition-colors uppercase tracking-wider">{t('parksAndGyms')}</Link></li>
              <li><Link to="/about" className="hover:text-brand-500 transition-colors uppercase tracking-wider">{t('communityHistory')}</Link></li>
              <li><Link to="/contact" className="hover:text-brand-500 transition-colors uppercase tracking-wider">{t('support')}</Link></li>
            </ul>
          </div>

          {/* Social Column */}
          <div>
            <h3 className="text-white font-heading font-bold text-xl uppercase tracking-wider mb-6">{t('connect')}</h3>
            <ul className="space-y-3 text-sm font-semibold text-gray-400">
              <li><a href="#" className="hover:text-brand-500 transition-colors uppercase tracking-wider flex items-center gap-2"><span>→</span> Facebook</a></li>
              <li><a href="#" className="hover:text-brand-500 transition-colors uppercase tracking-wider flex items-center gap-2"><span>→</span> Instagram</a></li>
              <li><a href="#" className="hover:text-brand-500 transition-colors uppercase tracking-wider flex items-center gap-2"><span>→</span> YouTube</a></li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="mt-16 pt-8 border-t border-street-200 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-500 max-w-7xl mx-auto">
          <p>{t('copyright')}</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">{t('privacyPolicy')}</a>
            <a href="#" className="hover:text-white transition-colors">{t('termsOfService')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
