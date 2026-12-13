import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api, { getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import DateTimePicker from '../components/DateTimePicker';

export default function GymProfileView() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  
  const [gym, setGym] = useState(null);
  const [trainers, setTrainers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking State
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    const fetchGymData = async () => {
      try {
        const [gymRes, trainersRes, reviewsRes] = await Promise.all([
          api.get(`/gyms/${id}`),
          api.get(`/trainers/gym/${id}`),
          api.get(`/reviews/gym/${id}`).catch(() => ({ data: [] })) // Fallback if endpoint doesn't exist yet
        ]);
        
        setGym(gymRes.data);
        setTrainers(trainersRes.data);
        setReviews(reviewsRes.data || []);
      } catch (err) {
        console.error('Error fetching gym profile', err);
        addToast(t('failedLoad'), 'error');
      } finally {
        setLoading(false);
      }
    };
    
    fetchGymData();
  }, [id, addToast, t]);

  const handleBookSession = () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (!selectedTrainer) {
      setValidationError('Please select a coach first.');
      setTimeout(() => setValidationError(''), 3000);
      return;
    }

    if (!selectedDate) {
      setValidationError('Please select a date and time.');
      setTimeout(() => setValidationError(''), 3000);
      return;
    }

    navigate('/payment', {
      state: {
        trainerId: selectedTrainer.trainerProfileID,
        trainerName: selectedTrainer.fullName,
        trainerImage: selectedTrainer.imageUrl,
        price: gym.sessionPrice, // Public Session uses the Gym's base fee
        sessionDateTime: selectedDate,
        sessionName: 'Public Session',
        sessionDuration: 60
      }
    });
  };

  if (loading) {
    return <div className="text-center p-20 text-brand-500 font-bold uppercase tracking-widest animate-pulse">{t('loadingFacilityData')}</div>;
  }

  if (!gym) {
    return <div className="text-center p-20 text-white font-bold text-xl uppercase">{t('facilityNotFound')}</div>;
  }

  return (
    <div className="bg-[#111111] min-h-screen text-white font-sans py-12">
      {/* Hero Section */}
      <div className="relative w-full h-80 bg-street-900 overflow-hidden mb-12">
         {/* Background Blur */}
         {gym.logoUrl && (
            <div className="absolute inset-0 opacity-30">
               <img src={getImageUrl(gym.logoUrl)} className="w-full h-full object-cover blur-md" alt="" />
            </div>
         )}
         <div className="absolute inset-0 bg-gradient-to-t from-[#111111] to-transparent"></div>
         
         <div className="absolute bottom-0 left-0 w-full p-8 container mx-auto max-w-5xl flex items-end gap-6">
            <div className="w-32 h-32 rounded-xl overflow-hidden border-4 border-brand-500 shadow-[0_0_20px_rgba(204,255,0,0.4)] bg-street-900 shrink-0">
               {gym.logoUrl ? (
                 <img src={getImageUrl(gym.logoUrl)} alt={gym.name} className="w-full h-full object-cover" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-gray-500 font-bold">NO LOGO</div>
               )}
            </div>
            <div className="flex-1 mb-2">
               <h1 className="text-3xl md:text-5xl font-heading font-bold uppercase tracking-wide drop-shadow-md text-white mb-2">{gym.name}</h1>
               <div className="flex items-center gap-4 text-sm font-bold uppercase tracking-wider text-gray-300">
                  <span className="flex items-center gap-1">📍 {gym.location}</span>
                  {gym.website && (
                    <a href={gym.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-brand-500 hover:underline">🔗 {t('website')}</a>
                  )}
               </div>
            </div>
         </div>
      </div>

      <div className="container mx-auto px-6 max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8">
         {/* Left Column - Details */}
         <div className="md:col-span-2 space-y-8">
            {/* Bio */}
            <section className="bg-street-900 border border-street-200 rounded-2xl p-8 relative overflow-hidden group hover:border-brand-500 transition-colors">
               <h2 className="text-2xl font-heading font-bold uppercase tracking-wide text-brand-500 mb-4">{t('aboutFacility')}</h2>
               <p className="text-gray-300 leading-relaxed">{gym.bio || t('noDescription')}</p>
            </section>

            {/* Trainers */}
            <section>
               <h2 className="text-2xl font-heading font-bold uppercase tracking-wide text-white mb-6">{t('ourAthletesCoaches')}</h2>
               {trainers.length === 0 ? (
                 <p className="text-gray-400">{t('noCoachesAffiliated')}</p>
               ) : (
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {trainers.map(tData => (
                       <Link to={`/trainer/${tData.trainerProfileID}`} key={tData.trainerProfileID} className="bg-street-900 border border-street-200 rounded-xl p-4 flex items-center gap-4 hover:border-brand-500 transition-colors group">
                          <div className="w-16 h-16 rounded-full overflow-hidden border border-street-200 group-hover:border-brand-500 transition-colors shrink-0">
                            <img src={getImageUrl(tData.imageUrl)} alt={tData.fullName} className="w-full h-full object-cover" />
                          </div>
                          <div>
                             <h3 className="font-bold text-lg group-hover:text-brand-500 transition-colors">{tData.fullName}</h3>
                             <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('bookSessionArrow')}</p>
                          </div>
                       </Link>
                    ))}
                 </div>
               )}
            </section>
            
            {/* Reviews */}
            <section>
               <h2 className="text-2xl font-heading font-bold uppercase tracking-wide text-white mb-6">{t('facilityReviews')}</h2>
               {reviews.length === 0 ? (
                 <p className="text-gray-400 bg-street-900 border border-street-200 p-6 rounded-2xl">{t('noReviewsYet')}</p>
               ) : (
                 <div className="space-y-4">
                    {reviews.map(r => (
                       <div key={r.reviewID} className="bg-street-900 border border-street-200 rounded-xl p-6">
                          <div className="flex items-center gap-2 mb-3">
                             <div className="text-brand-500 flex font-bold tracking-widest">
                                {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                             </div>
                             <span className="text-xs font-bold uppercase text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-gray-300 italic">"{r.comment}"</p>
                       </div>
                    ))}
                 </div>
               )}
            </section>
         </div>

         {/* Right Column - Booking / Actions */}
         <div className="space-y-8 sticky top-24 self-start">
            <div className="bg-street-900 border border-brand-500 rounded-2xl p-6 shadow-[0_0_20px_rgba(204,255,0,0.1)]">
               <h3 className="text-xl font-heading font-bold uppercase tracking-wide text-white mb-4">{t('visitUs')}</h3>
               
               <div className="space-y-4 mb-6 text-sm text-gray-300 font-bold uppercase tracking-wider">
                  <div className="flex justify-between border-b border-street-200 pb-2">
                     <span>{t('status')}</span>
                     <span className="text-brand-500">{t('openNow')}</span>
                  </div>
                  <div className="flex justify-between border-b border-street-200 pb-2 gap-4">
                     <span>{t('locationLabel')}</span>
                     <span className="text-white text-right max-w-[150px] truncate">{gym.location}</span>
                  </div>
                  {gym.sessionPrice > 0 && (
                     <div className="flex justify-between border-b border-street-200 pb-2">
                        <span>Session Price</span>
                        <span className="text-brand-500 font-bold">EGP {gym.sessionPrice}</span>
                     </div>
                  )}
               </div>

               <a 
                 href={gym.website || `https://maps.google.com/?q=${encodeURIComponent(gym.location)}`}
                 target="_blank" rel="noreferrer"
                 className="w-full bg-brand-500 text-street-900 font-bold uppercase tracking-wider px-6 py-4 rounded-none skew-x-[-10deg] shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] hover:bg-brand-400 transition-all flex items-center justify-center gap-2"
               >
                  <span className="skew-x-[10deg] block">{t('getDirections')}</span>
               </a>
            </div>

            {/* Public Session Booking */}
            {gym.sessionPrice > 0 && trainers.length > 0 && (
               <div className="bg-street-900 border border-street-200 rounded-2xl p-6 shadow-[0_0_20px_rgba(204,255,0,0.05)]">
                  <h3 className="text-xl font-heading font-bold uppercase tracking-wide text-brand-500 mb-2">Book Public Session</h3>
                  <p className="text-sm text-gray-400 mb-6 font-bold uppercase tracking-widest">Price: EGP {gym.sessionPrice}</p>
                  
                  {validationError && <p className="text-red-500 text-sm mb-4 font-bold bg-red-500/10 border border-red-500/30 p-3 rounded-lg">{validationError}</p>}
                  
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">1. Select Coach</label>
                    <div className="max-h-48 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                      {trainers.map(tData => (
                         <div 
                           key={tData.trainerProfileID} 
                           onClick={() => setSelectedTrainer(tData)}
                           className={`p-2 border rounded-xl cursor-pointer flex items-center gap-3 transition-colors ${selectedTrainer?.trainerProfileID === tData.trainerProfileID ? 'border-brand-500 bg-brand-500/10' : 'border-street-200 hover:border-brand-500/50'}`}
                         >
                            <img src={getImageUrl(tData.imageUrl)} alt={tData.fullName} className="w-10 h-10 rounded-lg object-cover shrink-0 border border-street-200" />
                            <span className="font-bold text-sm truncate">{tData.fullName}</span>
                            {selectedTrainer?.trainerProfileID === tData.trainerProfileID && <span className="ml-auto text-brand-500 text-sm font-bold">✓</span>}
                         </div>
                      ))}
                    </div>
                  </div>

                  {selectedTrainer && (
                    <div className="mb-6 animate-fadeIn">
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">2. Select Date & Time</label>
                      <div className="bg-[#111111] p-3 rounded-xl border border-street-200">
                        <DateTimePicker value={selectedDate} onChange={setSelectedDate} />
                      </div>
                    </div>
                  )}

                  <button 
                    onClick={handleBookSession}
                    className="w-full bg-brand-500 text-street-900 font-bold uppercase tracking-wider px-6 py-4 rounded-none skew-x-[-5deg] shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] hover:bg-brand-400 transition-all disabled:opacity-50 mt-4"
                  >
                     <span className="skew-x-[5deg] block">Continue to Payment</span>
                  </button>
               </div>
            )}
         </div>
      </div>
    </div>
  );
}
