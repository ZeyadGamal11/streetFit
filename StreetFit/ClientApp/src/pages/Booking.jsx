import { useState, useEffect } from 'react';
import api, { getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import cairoImg from '../assets/cairo_scope.png';
import gizaImg from '../assets/giza_scope.png';
import outdoorImg from '../assets/outdoor_scope.png';

export default function Booking() {
  const [trainers, setTrainers] = useState([]);
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('coaches'); // 'coaches' or 'map'
  const [selectedScope, setSelectedScope] = useState(null); // 'Cairo', 'Giza', 'Outdoor'
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const locationState = useLocation();
  const { t, language } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterLocation, setFilterLocation] = useState('');

  const scopes = [
    { id: 'Cairo', name: t('cairoScope'), img: cairoImg, desc: t('cairoScopeDesc') },
    { id: 'Giza', name: t('gizaScope'), img: gizaImg, desc: t('gizaScopeDesc') },
    { id: 'Outdoor', name: t('outdoorScope'), img: outdoorImg, desc: t('outdoorScopeDesc') }
  ];

  useEffect(() => {
    if (locationState.state) {
      if (locationState.state.searchQuery) {
        setSearchQuery(locationState.state.searchQuery);
      }
      if (locationState.state.location) {
        setFilterLocation(locationState.state.location);
      }
      if (locationState.state.date) {
        const d = locationState.state.date;
        setSelectedDate(d.includes('T') ? d : `${d}T09:00`);
      }
    }
  }, [locationState.state]);

  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 10;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [trainersRes, gymsRes] = await Promise.all([
          api.get('/trainers'),
          api.get('/gyms')
        ]);
        setTrainers(trainersRes.data);
        setGyms(gymsRes.data);
        setError('');
      } catch (err) {
        console.error('Failed to load data', err);
        if (retryCount < maxRetries) {
          retryCount++;
          console.log(`Retrying data fetch (${retryCount}/${maxRetries})...`);
          setTimeout(fetchData, 2000 * retryCount);
        } else {
          addToast('Network error: Failed to connect to elite roster.', 'error');
          setError('Failed to load data. Please ensure the server is running.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [addToast]);

  const getFilteredGyms = () => {
    if (!selectedScope) return [];
    if (selectedScope === 'Outdoor') {
      return gyms.filter(g => (g.bio || '').toLowerCase().includes('outdoor'));
    }
    return gyms.filter(g => (g.location || '').toLowerCase().includes(selectedScope.toLowerCase()));
  };

  const getFilteredTrainers = () => {
    return trainers.filter(trainer => {
      if (filterLocation) {
        const trainerLoc = (trainer.location || '').toLowerCase();
        if (filterLocation === 'cairo' && !trainerLoc.includes('cairo')) return false;
        if (filterLocation === 'giza' && !trainerLoc.includes('giza')) return false;
      }
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = (trainer.fullName || '').toLowerCase().includes(query);
        const matchesBio = (trainer.bio || '').toLowerCase().includes(query);
        const matchesFacts = (trainer.facts || '').toLowerCase().includes(query);
        const matchesSkills = (trainer.skills || []).some(s => 
          (s.name || '').toLowerCase().includes(query) || 
          (s.description || '').toLowerCase().includes(query)
        );
        if (!matchesName && !matchesBio && !matchesFacts && !matchesSkills) return false;
      }
      return true;
    });
  };

  const handleBook = async (trainerId) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!selectedDate) {
      setError('Please select a date and time for your session.');
      return;
    }

    try {
      setError('');
      setSuccess('');
      const response = await api.post('/bookings/create', {
        trainerId,
        sessionDateTime: selectedDate
      });
      addToast(response.data.message || 'Booking confirmed! Coordination chat opened.', 'success');
      setSuccess(response.data.message || 'Booking confirmed! Coordination chat opened.');
    } catch (err) {
      console.error('Booking failed', err);
      const msg = err.response?.data?.message || 'Booking failed.';
      addToast(msg, 'error');
      setError(msg);
    }
  };

  return (
    <div className="space-y-8 py-8 font-sans">
      <div className="flex flex-col items-center text-center mb-12">
        <h1 className="text-5xl md:text-6xl font-heading font-bold uppercase tracking-wide mb-4">
            {language === 'ar' ? <>المركز <span className="text-brand-500">الرئيسي</span></> : <>The <span className="text-brand-500">Hub</span></>}
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl">{t('hubSubtitle')}</p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center gap-4 mb-8">
        <button 
          onClick={() => { setActiveTab('coaches'); setSelectedScope(null); }}
          className={`px-8 py-3 uppercase font-bold tracking-wider text-sm transition-all border skew-x-[-10deg] ${
            activeTab === 'coaches' 
              ? 'bg-brand-500 text-street-900 border-brand-500 shadow-[0_0_15px_rgba(204,255,0,0.4)]' 
              : 'bg-street-100 text-gray-400 border-street-200 hover:border-brand-500 hover:text-brand-500'
          }`}
        >
          <span className="skew-x-[10deg] inline-block">{t('proCoaches')}</span>
        </button>
        <button 
          onClick={() => setActiveTab('map')}
          className={`px-8 py-3 uppercase font-bold tracking-wider text-sm transition-all border skew-x-[-10deg] ${
            activeTab === 'map' 
              ? 'bg-brand-500 text-street-900 border-brand-500 shadow-[0_0_15px_rgba(204,255,0,0.4)]' 
              : 'bg-street-100 text-gray-400 border-street-200 hover:border-brand-500 hover:text-brand-500'
          }`}
        >
          <span className="skew-x-[10deg] inline-block">{t('parksGyms')}</span>
        </button>
      </div>

      {error && <div className="p-4 bg-red-500/10 text-red-500 rounded-none border border-red-500/50 text-center font-bold tracking-wider">{error}</div>}
      {success && <div className="p-4 bg-brand-500/10 text-brand-500 rounded-none border border-brand-500/50 text-center font-bold tracking-wider">{success}</div>}

      {activeTab === 'coaches' ? (
        <>
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {/* Filter Bar */}
            <div className="bg-street-100 p-6 border border-street-200 shadow-[0_0_20px_rgba(0,0,0,0.5)] flex flex-col justify-center">
              <label className="block text-sm font-bold uppercase tracking-wider text-brand-500 mb-3">{t('search')}</label>
              <div className="space-y-3">
                <input 
                  type="text" 
                  placeholder={t('coachFilterPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-street-900 border border-street-200 p-3 focus:border-brand-500 focus:outline-none text-white font-sans transition-colors text-sm"
                />
                <select 
                  value={filterLocation}
                  onChange={(e) => setFilterLocation(e.target.value)}
                  className="w-full bg-street-900 border border-street-200 p-3 focus:border-brand-500 focus:outline-none text-white font-sans transition-colors text-sm"
                >
                  <option value="">{t('allLocations')}</option>
                  <option value="cairo">{t('cairo')}</option>
                  <option value="giza">{t('giza')}</option>
                </select>
              </div>
            </div>

            {/* Date Time Picker */}
            <div className="bg-street-100 p-6 border border-street-200 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
              <label className="block text-sm font-bold uppercase tracking-wider text-brand-500 mb-3">{t('targetDateTime')}</label>
              <input 
                type="datetime-local" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-street-900 border border-street-200 p-3 focus:border-brand-500 focus:outline-none text-white font-sans transition-colors text-sm" 
              />
              <p className="text-[10px] text-gray-500 mt-3">{t('locationNotice')}</p>
            </div>
          </div>

          {loading ? (
            <div className="text-center text-brand-500 font-bold uppercase tracking-widest animate-pulse">{t('loadingRoster')}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {getFilteredTrainers().map((trainer) => (
                <div key={trainer.trainerProfileID} className="bg-street-100 p-8 border border-street-200 hover:border-brand-500 transition-colors group relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-brand-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 z-10"></div>
                  
                  <div className="flex items-center gap-6 mb-6">
                    <div className="w-20 h-20 bg-street-200 rounded-full border-2 border-brand-500 overflow-hidden shadow-[0_0_15px_rgba(204,255,0,0.3)] shrink-0">
                      {trainer.imageUrl ? (
                         <img src={getImageUrl(trainer.imageUrl)} alt="Trainer" className="w-full h-full object-cover group-hover:scale-110 transition-all duration-500" />
                      ) : (
                         <div className="w-full h-full flex items-center justify-center bg-street-950 text-brand-500 font-heading text-2xl">
                            {trainer.fullName?.charAt(0) || "T"}
                          </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-2xl uppercase tracking-wide leading-tight">{trainer.fullName || `Coach #${trainer.trainerProfileID}`}</h3>
                      <p className="text-brand-500 text-sm font-bold uppercase tracking-widest mt-1">
                        {trainer.isFreelance ? t('independent') : t('affiliatedPro')}
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-gray-400 text-sm mb-6 leading-relaxed min-h-[60px] line-clamp-3">
                    {trainer.bio || "Specialized in advanced bodyweight mechanics and statics."}
                  </p>
                  
                  <div className="flex justify-end items-center mb-6 py-4 border-y border-street-200">
                    <span className="text-brand-500 font-bold">★ {trainer.averageRating?.toFixed(1) || "5.0"}</span>
                  </div>
                  
                  <button 
                    onClick={() => navigate(`/trainer/${trainer.trainerProfileID}`)}
                    className="w-full bg-brand-500 hover:bg-brand-400 text-street-900 font-bold uppercase tracking-wider py-4 rounded-none skew-x-[-10deg] shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] transition-all flex justify-center items-center"
                  >
                    <span className="skew-x-[10deg]">{t('requestSession')}</span>
                  </button>
                </div>
              ))}
              {getFilteredTrainers().length === 0 && !loading && (
                <div className="col-span-full text-center text-gray-500 uppercase tracking-widest font-bold py-12">{t('noCoaches')}</div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="max-w-6xl mx-auto space-y-12">
          {!selectedScope ? (
            <>
              <div className="flex justify-between items-center border-b border-street-200 pb-4">
                 <h2 className="text-3xl font-heading font-bold uppercase tracking-tighter text-brand-500">{t('exploreScopes')}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {scopes.map(scope => (
                  <div 
                    key={scope.id} 
                    onClick={() => setSelectedScope(scope.id)}
                    className="group cursor-pointer bg-street-100 border border-street-200 hover:border-brand-500 transition-all overflow-hidden"
                  >
                    <div className="h-64 overflow-hidden relative">
                      <img src={scope.img} alt={scope.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-street-950 via-transparent to-transparent opacity-80"></div>
                      <div className="absolute bottom-6 left-6">
                         <h3 className="text-3xl font-heading font-bold uppercase text-white drop-shadow-md">{scope.name}</h3>
                      </div>
                    </div>
                    <div className="p-6">
                       <p className="text-gray-400 text-sm mb-6 leading-relaxed">{scope.desc}</p>
                       <button className="text-brand-500 font-bold uppercase tracking-widest text-xs flex items-center gap-2 group-hover:gap-4 transition-all">
                          {t('enterScope')} <span>→</span>
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between items-center border-b border-street-200 pb-4">
                 <div className="flex items-center gap-4">
                    <button onClick={() => setSelectedScope(null)} className="text-gray-500 hover:text-white transition-colors uppercase font-bold text-xs">{t('backToScopes')}</button>
                    <h2 className="text-3xl font-heading font-bold uppercase tracking-tighter text-brand-500">{selectedScope} {t('locationsTitle')}</h2>
                 </div>
                 <span className="text-gray-500 text-sm uppercase font-bold tracking-widest">{getFilteredGyms().length} {t('found')}</span>
              </div>

              {loading ? (
                <div className="text-center text-brand-500 font-bold uppercase tracking-widest animate-pulse">{t('scanningScope')} {selectedScope}...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {getFilteredGyms().map((gym) => {
                    const details = gym.bio || '';
                    const parts = details.split('|').map(p => p.trim());
                    const type = parts[0] || 'Outdoor';
                    
                    return (
                      <div key={gym.gymProfileID} className="group bg-street-100 border border-street-200 hover:border-brand-500 transition-all overflow-hidden">
                        <div className="h-56 relative overflow-hidden">
                          {gym.logoUrl ? (
                            <img src={getImageUrl(gym.logoUrl)} alt={gym.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                          ) : (
                            <div className="w-full h-full bg-street-200 flex items-center justify-center font-bold text-gray-500 uppercase tracking-widest">No Image</div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                             {gym.website && (
                                <a href={gym.website} target="_blank" rel="noreferrer" className="bg-brand-500 text-street-900 px-4 py-2 font-bold uppercase text-xs tracking-widest">{t('viewMap')}</a>
                             )}
                          </div>
                        </div>
                        
                        <div className="p-6">
                          <div className="flex justify-between items-start mb-2">
                             <h3 className="font-heading font-bold text-2xl uppercase text-white">{gym.name}</h3>
                             <span className="text-brand-500 font-bold">★ 4.8</span>
                          </div>
                          <p className="text-brand-500 text-xs font-bold uppercase tracking-widest mb-4">{type}</p>
                          <p className="text-gray-400 text-sm font-light mb-4 border-l-2 border-street-200 pl-4">{gym.location}</p>
                          {gym.sessionPrice > 0 && (
                            <p className="text-brand-500 font-bold text-sm mb-6">
                              Session: <span className="text-white">EGP {gym.sessionPrice}</span>
                            </p>
                          )}
                          <button 
                            onClick={() => navigate(`/gym/${gym.gymProfileID}`)}
                            className="w-full py-3 border border-street-200 text-gray-400 hover:text-brand-500 hover:border-brand-500 transition-all uppercase font-bold text-xs tracking-widest"
                          >
                            {t('details')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {getFilteredGyms().length === 0 && (
                     <div className="col-span-full text-center py-20 border border-dashed border-street-200">
                        <p className="text-gray-500 uppercase font-bold tracking-widest">{t('noSpots')}</p>
                     </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
