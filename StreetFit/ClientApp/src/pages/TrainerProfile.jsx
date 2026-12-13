import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import DateTimePicker from '../components/DateTimePicker';

export default function TrainerProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [trainer, setTrainer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [validationError, setValidationError] = useState('');
  const [skills, setSkills] = useState([]);
  const [trainerStats, setTrainerStats] = useState({ experience: 0, sessionsCount: 0 });

  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 3;

    const fetchTrainer = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/trainers`);
        const found = res.data.find(t => t.trainerProfileID.toString() === id);
        if (found) {
          setTrainer(found);
          // Read actual skills from backend response
          if (found.skills && found.skills.length > 0) {
            setSkills(found.skills);
          } else {
            setSkills([{ name: 'Private Session', price: found.pricePerSession, duration: 60 }]);
          }
          try {
            const avail = JSON.parse(found.availabilitySlots || '{}');
            setTrainerStats({ experience: avail.experience || 0, sessionsCount: avail.sessionsCount || 0 });
          } catch {
            setTrainerStats({ experience: 0, sessionsCount: 0 });
          }
        } else {
          addToast(t('trainerNotFound'), 'error');
        }
        setLoading(false);
      } catch (err) {
        console.error(err);
        if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(fetchTrainer, 1000 * retryCount);
        } else {
          addToast(t('failedLoad'), 'error');
          setLoading(false);
        }
      }
    };
    fetchTrainer();
  }, [id, addToast]);

  const handleSelectSkill = (skill) => {
    setSelectedSkill(skill);
    setValidationError('');
    // Scroll to date picker
    setTimeout(() => {
      document.getElementById('date-picker')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleBookSession = () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (!selectedSkill) {
      setValidationError(t('selectSkillFirst'));
      setTimeout(() => setValidationError(''), 3000);
      return;
    }

    if (!selectedDate) {
      setValidationError(t('selectDateTime'));
      setTimeout(() => setValidationError(''), 3000);
      return;
    }

    navigate('/payment', {
      state: {
        trainerId: trainer.trainerProfileID,
        trainerName: trainer.fullName,
        trainerImage: trainer.imageUrl,
        price: selectedSkill.price,
        sessionDateTime: selectedDate,
        sessionName: selectedSkill.name,
        sessionDuration: selectedSkill.duration
      }
    });
  };

  // Derive specialization tags from skill names
  const specializations = skills.map(s => s.name);

  if (loading || !trainer) {
    return <div className="min-h-screen bg-[#111111] text-brand-500 flex items-center justify-center font-bold">{t('loading')}</div>;
  }

  return (
    <div className="bg-[#111111] min-h-screen text-white font-sans py-12">
      <div className="container mx-auto px-6 max-w-4xl">
        
        {/* Header Profile Section */}
        <div className="bg-street-900 border border-street-200 rounded-2xl p-8 mb-8 relative">
           <button onClick={() => navigate(-1)} className="absolute top-8 right-8 text-gray-400 hover:text-brand-500 transition-colors">
              <span className="text-2xl">×</span>
           </button>
           
           <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-brand-500 shrink-0">
                 <img src={getImageUrl(trainer.imageUrl)} alt={trainer.fullName} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                 <h1 className="text-3xl font-heading font-bold mb-1">{trainer.fullName}</h1>
                 <p className="text-brand-500 font-bold text-sm mb-1">{specializations[0] || t('fitnessCoach')}</p>
                 <p className="text-gray-400 text-sm mb-6 flex items-center gap-1">📍 {trainer.location}</p>
                 
                 <div className="flex gap-8 border-t border-street-200 pt-6">
                    <div className="text-center">
                       <p className="text-2xl font-bold text-white">{trainerStats.experience || '0'}</p>
                       <p className="text-xs text-gray-400 uppercase tracking-wider">{t('yearsExperience')}</p>
                    </div>
                    <div className="text-center">
                       <p className="text-2xl font-bold text-white">{trainerStats.sessionsCount || '0'}</p>
                       <p className="text-xs text-gray-400 uppercase tracking-wider">{t('sessions')}</p>
                    </div>
                    <div className="text-center">
                       <p className="text-2xl font-bold text-white">{trainer.averageRating?.toFixed(1)}</p>
                       <p className="text-xs text-gray-400 uppercase tracking-wider">{t('rating')}</p>
                    </div>
                 </div>
              </div>
           </div>
           
           <div className="mt-8 flex gap-4">
              <button onClick={() => document.getElementById('skills-section').scrollIntoView({ behavior: 'smooth' })} className="flex-1 bg-brand-500 hover:bg-brand-400 text-street-900 font-bold py-3 rounded-lg transition-colors">
                 {t('bookSession')}
              </button>
              <button className="w-12 h-12 flex items-center justify-center border border-street-200 hover:border-brand-500 rounded-lg text-gray-400 hover:text-brand-500 transition-colors">
                 ♡
              </button>
           </div>
        </div>

        {/* About & Specializations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
           <div className="col-span-2 space-y-8">
              <div className="bg-street-900 border border-street-200 rounded-2xl p-8">
                 <h2 className="text-xl font-bold mb-4">{t('aboutMe')}</h2>
                 <p className="text-gray-400 text-sm leading-relaxed">{trainer.bio}</p>
              </div>

              {trainer.facts && (
                 <div className="bg-street-900 border border-street-200 rounded-2xl p-8 border-l-brand-500 border-l-4">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                       <span className="text-brand-500">🏆</span> {t('achievements')}
                    </h2>
                    <p className="text-gray-400 text-sm leading-relaxed italic">"{trainer.facts}"</p>
                 </div>
              )}
           </div>
           
           <div className="bg-street-900 border border-street-200 rounded-2xl p-8">
              <h2 className="text-xl font-bold mb-4">{t('specializations')}</h2>
              <div className="flex flex-wrap gap-2">
                 {specializations.map((spec, idx) => (
                    <span key={idx} className="bg-brand-500/10 border border-brand-500/30 text-xs px-3 py-1.5 rounded-full text-brand-500 font-semibold">
                       {spec}
                    </span>
                 ))}
              </div>
           </div>
        </div>

        {/* Step 1: Select a Skill */}
        <div id="skills-section" className="bg-street-900 border border-street-200 rounded-2xl p-8 mb-8">
           <h2 className="text-xl font-bold mb-2">{t('availableSessions')}</h2>
           <p className="text-gray-400 text-sm mb-6">{t('chooseSessionType')}</p>
           
           {validationError && <p className="text-red-500 text-sm mb-4 font-bold bg-red-500/10 border border-red-500/30 p-3 rounded-lg">{validationError}</p>}

           <div className="space-y-3">
              {skills.map((skill, idx) => (
                 <div 
                    key={idx} 
                    onClick={() => handleSelectSkill(skill)}
                    className={`bg-[#111111] border rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 cursor-pointer transition-all ${
                       selectedSkill?.name === skill.name 
                         ? 'border-brand-500 shadow-[0_0_15px_rgba(204,255,0,0.15)]' 
                         : 'border-street-200 hover:border-brand-500/50'
                    }`}
                 >
                    <div className="flex items-center gap-4 flex-1">
                       {skill.imageUrl ? (
                         <img src={getImageUrl(skill.imageUrl)} alt={skill.name} className="w-16 h-16 rounded-lg object-cover border border-street-200" />
                       ) : (
                         <div className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                            selectedSkill?.name === skill.name 
                              ? 'bg-brand-500 text-street-900' 
                              : 'bg-street-100 text-brand-500'
                         }`}>
                            {selectedSkill?.name === skill.name ? '✓' : idx + 1}
                         </div>
                       )}
                       <div>
                          <h3 className="font-bold text-white">{skill.name}</h3>
                          <p className="text-sm text-gray-400">{skill.duration} {t('minSession')}</p>
                          {skill.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{skill.description}</p>}
                       </div>
                    </div>
                    
                    <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                       <span className="font-bold text-lg">{t('egp')} {skill.price} <span className="text-xs text-gray-400 font-normal">{t('perSession')}</span></span>
                       {selectedSkill?.name === skill.name && (
                          <span className="text-brand-500 text-xs font-bold uppercase tracking-wider">{t('selected')}</span>
                       )}
                    </div>
                 </div>
              ))}
           </div>
        </div>

        {/* Step 2: Select Date (only visible after skill selected) */}
        {selectedSkill && (
          <div id="date-picker" className="bg-street-900 border border-street-200 rounded-2xl p-8 mb-8 animate-fadeIn">
             <h2 className="text-xl font-bold mb-2">{t('selectDate')}</h2>
             <p className="text-gray-400 text-sm mb-6">{t('pickDateDesc')} <span className="text-brand-500 font-bold">{selectedSkill.name}</span></p>
             
             <div className="p-6 border border-street-200 rounded-xl bg-[#111111]">
                <DateTimePicker value={selectedDate} onChange={setSelectedDate} />
             </div>

             {/* Booking Summary & Continue */}
             {selectedDate && (
               <div className="mt-6 p-6 bg-[#111111] border border-brand-500/30 rounded-xl">
                  <h3 className="font-bold text-brand-500 uppercase tracking-wider text-sm mb-4">{t('bookingSummary')}</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                     <div>
                        <p className="text-gray-400">{t('coach')}</p>
                        <p className="font-bold">{trainer.fullName}</p>
                     </div>
                     <div>
                        <p className="text-gray-400">{t('sessionName')}</p>
                        <p className="font-bold">{selectedSkill.name}</p>
                     </div>
                     <div>
                        <p className="text-gray-400">{t('duration')}</p>
                        <p className="font-bold">{selectedSkill.duration} {t('minSession')}</p>
                     </div>
                     <div>
                        <p className="text-gray-400">{t('dateTime')}</p>
                        <p className="font-bold">{new Date(selectedDate).toLocaleString()}</p>
                     </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-street-200 pt-4">
                     <div>
                        <p className="text-gray-400 text-xs uppercase tracking-wider">{t('totalPrice')}</p>
                        <p className="text-2xl font-bold text-brand-500">{t('egp')} {selectedSkill.price}</p>
                     </div>
                     <button 
                        onClick={handleBookSession}
                        className="bg-brand-500 hover:bg-brand-400 text-street-900 font-bold px-8 py-3 rounded-lg transition-all shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)]"
                     >
                        {t('continuePayment')} →
                     </button>
                  </div>
               </div>
             )}
          </div>
        )}

      </div>
    </div>
  );
}
