import { useState, useEffect } from 'react';
import api, { getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import heroImage from '../assets/profile.jpeg';

const gymsData = [
  { id: 1, name: 'Maadi Park', type: 'Outdoor', rating: '4.7', img: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=400&auto=format&fit=crop' },
  { id: 2, name: 'The Yard Gym', type: 'Indoor', rating: '4.8', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop' },
  { id: 3, name: 'Nasr City Park', type: 'Outdoor', rating: '4.6', img: 'https://images.unsplash.com/photo-1554284126-aa88f22d8b74?q=80&w=400&auto=format&fit=crop' },
  { id: 4, name: 'The Box Gym', type: 'Indoor', rating: '4.8', img: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=400&auto=format&fit=crop' }
];

const storeData = [
  { id: 1, name: 'Pull Up Bar', price: 450, img: 'https://images.unsplash.com/photo-1598266663439-2056e6900339?q=80&w=400&auto=format&fit=crop' },
  { id: 2, name: 'Resistance Band Set', price: 250, img: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?q=80&w=400&auto=format&fit=crop' },
  { id: 3, name: 'Gymnastic Rings', price: 300, img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=400&auto=format&fit=crop' },
  { id: 4, name: 'Wrist Wraps', price: 150, img: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?q=80&w=400&auto=format&fit=crop' }
];

export default function Home() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [coaches, setCoaches] = useState([]);

  // Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [searchDate, setSearchDate] = useState('');

  // Stats state
  const [stats, setStats] = useState({
    trainers: 500,
    gyms: 200,
    activeUsers: 10000,
    bookings: 50000
  });

  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 3;

    const fetchData = async () => {
      try {
        const [trainersRes, statsRes] = await Promise.all([
          api.get('/trainers'),
          api.get('/trainers/public-stats')
        ]);
        setCoaches(trainersRes.data.slice(0, 4));
        if (statsRes.data) {
          setStats(statsRes.data);
        }
      } catch (err) {
        console.error("Failed to fetch home data", err);
        try {
          const trainersRes = await api.get('/trainers');
          setCoaches(trainersRes.data.slice(0, 4));
        } catch (innerErr) {
          if (retryCount < maxRetries) {
            retryCount++;
            setTimeout(fetchData, 1000 * retryCount);
          } else {
            addToast('Failed to load featured athletes.', 'error');
          }
        }
      }
    };
    fetchData();
  }, [addToast]);

  const handleSearch = () => {
    navigate('/booking', {
      state: {
        searchQuery,
        location: searchLocation,
        date: searchDate
      }
    });
  };

  const handleGetStarted = (path = '/booking') => {
    if (!user) {
      navigate('/auth');
    } else if (user.role === 'User') {
      navigate(path);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="bg-[#111111] min-h-screen text-white font-sans selection:bg-brand-500 selection:text-street-900">
      
      {/* Hero Section */}
      <section className="relative w-full pt-32 pb-20 border-b border-street-200" style={{ backgroundImage: `url(${heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/90 to-transparent z-10"></div>
        
        <div className="container mx-auto px-6 relative z-20">
          <div className="w-full md:w-2/3 space-y-6">
            <h1 className="text-5xl md:text-7xl font-heading font-bold uppercase tracking-tight leading-tight text-white drop-shadow-lg">
              {t('heroTitle1')} <br /> <span className="text-brand-500">{t('heroTitle2')}</span>
            </h1>
            <p className="text-lg text-gray-300 max-w-xl mb-8">
              {t('heroSubtitle')}
            </p>
            
            {/* Search Bar */}
            <div className="bg-white rounded-lg p-2 flex flex-col md:flex-row items-center gap-2 max-w-3xl">
              <div className="flex-1 flex items-center px-4 w-full border-b md:border-b-0 md:border-r border-gray-200 pb-2 md:pb-0">
                <span className="text-gray-400 mr-2">🔍</span>
                <input 
                  type="text" 
                  placeholder={t('findSession')} 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-black focus:outline-none bg-transparent" 
                />
              </div>
              <div className="flex-1 flex items-center px-4 w-full border-b md:border-b-0 md:border-r border-gray-200 pb-2 md:pb-0">
                <select 
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="w-full text-gray-500 focus:outline-none bg-transparent appearance-none"
                >
                  <option value="">{t('selectLocation')}</option>
                  <option value="cairo">{t('cairo')}</option>
                  <option value="giza">{t('giza')}</option>
                </select>
              </div>
              <div className="flex-1 flex items-center px-4 w-full pb-2 md:pb-0">
                <input 
                  type="date" 
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                  className="w-full text-gray-500 focus:outline-none bg-transparent" 
                />
              </div>
              <button 
                onClick={handleSearch}
                className="bg-brand-500 text-street-900 font-bold px-8 py-3 rounded-md hover:bg-brand-400 transition-colors w-full md:w-auto"
              >
                {t('search')}
              </button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 pt-8">
              <div className="flex items-center gap-3">
                <span className="text-3xl">👥</span>
                <div>
                  <p className="font-bold text-xl leading-none">{stats.trainers}+</p>
                  <p className="text-gray-400 text-xs uppercase tracking-wider">{t('trainers')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-3xl">🏛️</span>
                <div>
                  <p className="font-bold text-xl leading-none">{stats.gyms}+</p>
                  <p className="text-gray-400 text-xs uppercase tracking-wider">{t('gymsParks')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-3xl">🏃</span>
                <div>
                  <p className="font-bold text-xl leading-none">{stats.activeUsers >= 1000 ? `${(stats.activeUsers / 1000).toFixed(0)}K` : stats.activeUsers}+</p>
                  <p className="text-gray-400 text-xs uppercase tracking-wider">{t('activeUsers')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-3xl">📅</span>
                <div>
                  <p className="font-bold text-xl leading-none">{stats.bookings >= 1000 ? `${(stats.bookings / 1000).toFixed(0)}K` : stats.bookings}+</p>
                  <p className="text-gray-400 text-xs uppercase tracking-wider">{t('sessionsBooked')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 container mx-auto px-6">
        <h2 className="text-3xl font-heading font-bold uppercase tracking-wide text-center mb-16">
          {t('howItWorks').split('STREET FIT')[0]} <span className="text-brand-500">STREET FIT</span> {t('howItWorks').split('STREET FIT')[1] || ''}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '1', title: t('step1Title'), desc: t('step1Desc'), icon: '🔍' },
            { step: '2', title: t('step2Title'), desc: t('step2Desc'), icon: '📅' },
            { step: '3', title: t('step3Title'), desc: t('step3Desc'), icon: '💪' },
            { step: '4', title: t('step4Title'), desc: t('step4Desc'), icon: '⭐' }
          ].map((item, idx) => (
            <div key={idx} className="bg-street-900 border border-street-200 p-8 rounded-2xl text-center relative group hover:border-brand-500 transition-colors">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-brand-500 text-street-900 font-bold rounded-full flex items-center justify-center">
                {item.step}
              </div>
              <span className="text-4xl mb-4 block text-brand-500">{item.icon}</span>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Rated Trainers */}
      <section className="py-16 container mx-auto px-6 border-t border-street-200">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-heading font-bold uppercase tracking-wide text-brand-500">{t('topTrainers')}</h2>
            <button onClick={() => handleGetStarted('/booking')} className="text-brand-500 hover:text-brand-400 font-bold text-sm flex items-center gap-1">
                {t('viewAll')} →
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {coaches.map(coach => (
            <div key={coach.trainerProfileID} className="bg-street-900 border border-street-200 rounded-2xl overflow-hidden group hover:border-brand-500 transition-colors">
              <div className="h-48 overflow-hidden relative">
                 <img src={getImageUrl(coach.imageUrl)} alt={coach.fullName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                 <button className="absolute top-4 right-4 text-white hover:text-brand-500">♡</button>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-lg text-brand-500 mb-1 line-clamp-1">{coach.facts?.split(',')[0] || 'Calisthenics Coach'}</h3>
                <p className="text-gray-400 text-sm mb-3">📍 {coach.location}</p>
                
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-brand-500/30">
                    <img src={getImageUrl(coach.imageUrl)} alt={coach.fullName} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-sm font-medium truncate">{coach.fullName}</span>
                  <span className="ml-auto text-brand-500 text-sm font-bold">★ {coach.averageRating?.toFixed(1)}</span>
                </div>
                
                <div className="flex justify-end items-center pt-4 border-t border-street-200">
                    <button onClick={() => handleGetStarted(`/trainer/${coach.trainerProfileID}`)} className="text-brand-500 border border-brand-500 hover:bg-brand-500 hover:text-street-900 px-4 py-1 rounded text-sm transition-colors">
                      {t('bookNow')}
                    </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Explore Gyms & Parks */}
      <section className="py-16 container mx-auto px-6 border-t border-street-200">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-heading font-bold uppercase tracking-wide text-brand-500">{t('exploreGyms')}</h2>
            <button onClick={() => handleGetStarted('/booking')} className="text-brand-500 hover:text-brand-400 font-bold text-sm flex items-center gap-1">
                {t('viewAll')} →
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {gymsData.map(gym => (
            <div key={gym.id} className="group cursor-pointer">
              <div className="h-48 overflow-hidden rounded-2xl mb-3 relative">
                 <img src={gym.img} alt={gym.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <h3 className="font-bold text-lg">{gym.name}</h3>
              <div className="flex justify-between text-sm mt-1">
                 <span className="text-brand-500">{gym.type}</span>
                 <span className="text-gray-400">★ {gym.rating}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Our Store */}
      <section className="py-16 container mx-auto px-6 border-t border-street-200">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-heading font-bold uppercase tracking-wide text-brand-500">{t('ourStore')}</h2>
            <button onClick={() => navigate('/store')} className="text-brand-500 hover:text-brand-400 font-bold text-sm flex items-center gap-1">
                {t('viewAll')} →
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {storeData.map(item => (
            <div key={item.id} className="bg-street-900 border border-street-200 rounded-2xl p-4 text-center group hover:border-brand-500 transition-colors">
              <div className="h-40 overflow-hidden mb-4 rounded-xl">
                 <img src={item.img} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <h3 className="font-bold">{item.name}</h3>
              <p className="text-gray-400 mb-4 text-sm mt-1">{t('egp')} {item.price}</p>
              <button onClick={() => navigate('/store')} className="w-full text-brand-500 border border-street-200 group-hover:border-brand-500 px-4 py-2 rounded transition-colors text-sm">
                {t('addToCart')}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* What Our Users Say */}
      <section className="py-16 container mx-auto px-6 border-t border-street-200">
        <h2 className="text-2xl font-heading font-bold uppercase tracking-wide text-brand-500 mb-8">{t('testimonials')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { quote: '"Street Fit changed my fitness journey!"', name: 'Mostafa A.', rating: 5 },
            { quote: '"The trainers are amazing and the app is super easy to use."', name: 'Salma M.', rating: 5 },
            { quote: '"I found the perfect park and a great community."', name: 'Kareem T.', rating: 5 }
          ].map((item, idx) => (
            <div key={idx} className="bg-street-900 border border-street-200 p-6 rounded-2xl flex flex-col justify-between">
              <p className="text-gray-300 italic mb-6">"{item.quote}"</p>
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-street-200 rounded-full flex items-center justify-center font-bold text-sm text-black">
                    {item.name.charAt(0)}
                 </div>
                 <div>
                    <p className="font-bold text-sm">{item.name}</p>
                    <p className="text-brand-500 text-xs">{'★'.repeat(item.rating)}</p>
                 </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Choose Your Plan */}
      <section className="py-16 container mx-auto px-6 border-t border-street-200">
        <h2 className="text-2xl font-heading font-bold uppercase tracking-wide text-brand-500 mb-8 text-center">{t('choosePlan')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
           {/* Basic */}
           <div className="bg-street-900 border border-street-200 rounded-2xl p-8 flex flex-col">
              <h3 className="text-xl font-bold mb-2">{t('basic')}</h3>
              <p className="text-4xl font-heading font-bold mb-6">{t('egp')} 0 <span className="text-sm font-sans text-gray-400 font-normal">/{t('month')}</span></p>
              <ul className="space-y-4 mb-8 flex-1">
                 <li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-brand-500">✓</span> Book Sessions</li>
                 <li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-brand-500">✓</span> Access to Parks</li>
                 <li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-brand-500">✓</span> Basic Support</li>
              </ul>
              <button onClick={() => navigate('/auth')} className="w-full border border-street-200 hover:border-brand-500 text-gray-300 hover:text-brand-500 py-3 rounded-lg transition-colors font-bold">{t('getStarted')}</button>
           </div>
           
           {/* Premium */}
           <div className="bg-street-900 border-2 border-brand-500 rounded-2xl p-8 flex flex-col relative transform md:-translate-y-4 shadow-[0_0_30px_rgba(204,255,0,0.15)]">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-500 text-street-900 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">{t('mostPopular')}</div>
              <h3 className="text-xl font-bold mb-2 text-brand-500">{t('premium')}</h3>
              <p className="text-4xl font-heading font-bold mb-6 text-white">{t('egp')} 150 <span className="text-sm font-sans text-gray-400 font-normal">/{t('month')}</span></p>
              <ul className="space-y-4 mb-8 flex-1">
                 <li className="flex items-center gap-2 text-sm text-white"><span className="text-brand-500">✓</span> Unlimited Bookings</li>
                 <li className="flex items-center gap-2 text-sm text-white"><span className="text-brand-500">✓</span> Exclusive Discounts</li>
                 <li className="flex items-center gap-2 text-sm text-white"><span className="text-brand-500">✓</span> Priority Support</li>
                 <li className="flex items-center gap-2 text-sm text-white"><span className="text-brand-500">✓</span> Progress Tracking</li>
              </ul>
              <button onClick={() => navigate('/auth')} className="w-full bg-brand-500 hover:bg-brand-400 text-street-900 py-3 rounded-lg transition-colors font-bold">{t('getPremium')}</button>
           </div>

           {/* Trainer */}
           <div className="bg-street-900 border border-street-200 rounded-2xl p-8 flex flex-col">
              <h3 className="text-xl font-bold mb-2">{t('trainerPlan')}</h3>
              <p className="text-4xl font-heading font-bold mb-6">{t('egp')} 200 <span className="text-sm font-sans text-gray-400 font-normal">/{t('month')}</span></p>
              <ul className="space-y-4 mb-8 flex-1">
                 <li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-brand-500">✓</span> Manage Sessions</li>
                 <li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-brand-500">✓</span> Grow Your Clients</li>
                 <li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-brand-500">✓</span> Analytics Dashboard</li>
                 <li className="flex items-center gap-2 text-sm text-gray-300"><span className="text-brand-500">✓</span> Priority Listing</li>
              </ul>
              <button onClick={() => navigate('/auth')} className="w-full border border-street-200 hover:border-brand-500 text-gray-300 hover:text-brand-500 py-3 rounded-lg transition-colors font-bold">{t('joinTrainer')}</button>
           </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-street-200 relative overflow-hidden" style={{ backgroundImage: `url(${heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 bg-street-950/90 z-10"></div>
        <div className="container mx-auto px-6 relative z-20 flex flex-col md:flex-row items-center justify-between">
           <div className="mb-8 md:mb-0">
             <h2 className="text-3xl font-heading font-bold uppercase tracking-wide mb-4">{t('readyTitle')}</h2>
             <p className="text-gray-400 max-w-lg">{t('readyDesc')}</p>
           </div>
           <button onClick={() => navigate('/auth')} className="bg-brand-500 hover:bg-brand-400 text-street-900 font-bold py-3 px-8 rounded-lg transition-colors">
             {t('getStartedNow')}
           </button>
        </div>
      </section>
    </div>
  );
}
