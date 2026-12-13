import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';

export default function TrainerConfig() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { trainerId } = useParams(); // For gym owners managing staff
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  
  const [formData, setFormData] = useState({
    bio: '',
    location: '',
    experience: '',
    sessionsCount: '',
    schedule: '',
    gymId: ''
  });

  // Session Prices
  const [sessionPrices, setSessionPrices] = useState({ private: '' });
  const [skillIds, setSkillIds] = useState({ private: null });

  useEffect(() => {
    if (!user || (user.role !== 'Trainer' && user.role !== 'Gym')) {
      navigate('/dashboard');
      return;
    }

    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const url = trainerId 
          ? `http://localhost:5005/api/trainers/profile?trainerId=${trainerId}`
          : 'http://localhost:5005/api/trainers/profile';

        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data) {
          let schedule = '', experience = '', sessionsCount = '';
          try {
            const avail = JSON.parse(response.data.availabilitySlots || '{}');
            schedule = avail.schedule || '';
            experience = avail.experience || '';
            sessionsCount = avail.sessionsCount || '';
          } catch {
            schedule = response.data.availabilitySlots || '';
          }

          setFormData({
            bio: response.data.bio || '',
            location: response.data.location || '',
            experience,
            sessionsCount,
            schedule,
            gymId: response.data.gymId || ''
          });
          
          try {
            const skillsRes = await axios.get('http://localhost:5005/api/trainers/skills', {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (skillsRes.data && Array.isArray(skillsRes.data)) {
              const priv = skillsRes.data.find(s => s.name === 'Private Session');
              setSessionPrices({
                private: priv ? priv.price.toString() : ''
              });
              setSkillIds({
                private: priv ? priv.id : null
              });
            }
          } catch (err) {
            console.error('Failed to fetch skills', err);
          }
        }
      } catch (err) {
        console.error('Error fetching profile', err);
        setMessage('Could not load profile. Ensure you have permission.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user, navigate, trainerId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    setSessionPrices(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const privPrice = parseFloat(sessionPrices.private);
    if (isNaN(privPrice)) {
      setMessage('Please set a price for the Private session.');
      return;
    }
    if (!formData.location.trim()) {
      setMessage('Please enter your location (Governorate, Country).');
      return;
    }
    setSaving(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const privPrice = parseFloat(sessionPrices.private);

      const availabilityData = JSON.stringify({
        schedule: formData.schedule,
        experience: parseInt(formData.experience) || 0,
        sessionsCount: parseInt(formData.sessionsCount) || 0
      });

      const url = trainerId 
        ? `http://localhost:5005/api/trainers/profile?trainerId=${trainerId}`
        : 'http://localhost:5005/api/trainers/profile';

      await axios.put(url, {
        bio: formData.bio,
        location: formData.location,
        pricePerSession: privPrice,
        availabilitySlots: availabilityData,
        gymId: formData.gymId ? parseInt(formData.gymId) : null
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Save Private Session Skill
      if (skillIds.private) {
        await axios.put(`http://localhost:5005/api/trainers/skills/${skillIds.private}`, { name: 'Private Session', duration: 60, price: privPrice }, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        const res = await axios.post('http://localhost:5005/api/trainers/skills', { name: 'Private Session', duration: 60, price: privPrice }, { headers: { Authorization: `Bearer ${token}` } });
        setSkillIds(prev => ({ ...prev, private: res.data.skillId }));
      }

      setMessage('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      setMessage('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center p-20 text-brand-500 font-bold uppercase tracking-widest">Loading...</div>;
  }

  return (
    <div className="bg-street-100 p-8 border border-street-200 min-h-[60vh] font-sans max-w-4xl mx-auto my-8">
      <div className="mb-8 border-b border-street-200 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-heading font-bold uppercase tracking-wide">
            {trainerId ? 'Staff' : 'Coach'} <span className="text-brand-500">Config</span>
          </h1>
          <p className="text-gray-400 mt-2 font-bold uppercase tracking-wider text-sm">
            {trainerId ? 'Manage athlete profile and session pricing' : 'Update your profile, skills, experience & location'}
          </p>
        </div>
        <button onClick={() => navigate('/dashboard')} className="text-brand-500 hover:text-white font-bold uppercase tracking-wider text-sm transition-colors">
          ← Back to Dashboard
        </button>
      </div>

      {message && (
        <div className={`mb-6 p-4 border font-bold uppercase tracking-wider text-sm text-center ${message.includes('success') ? 'bg-brand-500/10 border-brand-500 text-brand-500' : 'bg-red-500/10 border-red-500 text-red-500'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Bio Section */}
        <div className="p-8 bg-street-900 border border-street-200">
          <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500 mb-6">Biography</h3>
          <textarea 
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            rows="4"
            className="w-full bg-street-950 border border-street-200 rounded-none px-4 py-3 focus:border-brand-500 focus:outline-none transition-colors text-white"
            placeholder="Tell clients about your experience and style..."
          ></textarea>
        </div>

        {/* Profile Stats: Location, Experience, Sessions */}
        <div className="p-8 bg-street-900 border border-street-200">
          <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500 mb-6">Profile Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">📍 Location (Governorate, Country)</label>
              <input 
                type="text" 
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full bg-street-950 border border-street-200 rounded-none px-4 py-3 focus:border-brand-500 focus:outline-none transition-colors text-white"
                placeholder="e.g. Aswan, Egypt"
              />
            </div>

            <div>
              <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">🏆 Years of Experience</label>
              <input 
                type="number" 
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                className="w-full bg-street-950 border border-street-200 rounded-none px-4 py-3 focus:border-brand-500 focus:outline-none transition-colors text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">💪 Total Sessions Completed</label>
              <input 
                type="number" 
                name="sessionsCount"
                value={formData.sessionsCount}
                onChange={handleChange}
                className="w-full bg-street-950 border border-street-200 rounded-none px-4 py-3 focus:border-brand-500 focus:outline-none transition-colors text-white"
              />
            </div>
          </div>
        </div>

        {/* Session Pricing */}
        <div className="p-8 bg-street-900 border border-street-200">
          <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500 mb-6">Session Pricing</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">Private Session Price (EGP)</label>
              <input 
                type="number" 
                name="private"
                value={sessionPrices.private}
                onChange={handlePriceChange}
                className="w-full bg-street-950 border border-street-200 px-4 py-3 text-white focus:border-brand-500 focus:outline-none"
                placeholder="e.g. 1200"
                required
              />
            </div>
          </div>
        </div>

        {/* Availability Schedule */}
        <div className="p-8 bg-street-900 border border-street-200">
          <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500 mb-6">Availability Schedule</h3>
          <input 
            type="text" 
            name="schedule"
            value={formData.schedule}
            onChange={handleChange}
            className="w-full bg-street-950 border border-street-200 rounded-none px-4 py-3 focus:border-brand-500 focus:outline-none transition-colors text-white"
            placeholder="e.g., Mon-Fri 9AM-5PM"
          />
        </div>

        {/* Scope */}
        <div className="p-8 bg-street-900 border border-street-200">
          <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500 mb-6">Scope & Affiliation</h3>
          <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">Affiliated Gym ID</label>
          <input 
            type="number" 
            name="gymId"
            readOnly={!!trainerId}
            value={formData.gymId}
            onChange={handleChange}
            className={`w-full bg-street-950 border border-street-200 rounded-none px-4 py-3 focus:border-brand-500 focus:outline-none transition-colors text-white ${trainerId ? 'opacity-50' : ''}`}
          />
        </div>

        <button 
          type="submit" 
          disabled={saving}
          className="w-full bg-brand-500 text-street-900 font-bold uppercase tracking-wider py-4 rounded-none skew-x-[-5deg] shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] hover:bg-brand-400 transition-all disabled:opacity-50"
        >
          <span className="skew-x-[5deg] block">{saving ? 'Saving...' : 'Save Configuration'}</span>
        </button>
      </form>
    </div>
  );
}
