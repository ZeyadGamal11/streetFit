import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function GymConfig() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  
  const [formData, setFormData] = useState({
    bio: '',
    location: '',
    logoUrl: ''
  });

  useEffect(() => {
    if (!user || user.role !== 'Gym') {
      navigate('/dashboard');
      return;
    }

    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5005/api/gyms/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data) {
          setFormData({
            bio: response.data.bio || '',
            location: response.data.location || '',
            logoUrl: response.data.logoUrl || ''
          });
        }
      } catch (err) {
        console.error('Error fetching profile', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:5005/api/gyms/profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Gym profile updated successfully!');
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
          <h1 className="text-4xl font-heading font-bold uppercase tracking-wide">Facility <span className="text-brand-500">Config</span></h1>
          <p className="text-gray-400 mt-2 font-bold uppercase tracking-wider text-sm">Update your gym details and imagery</p>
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
        <div className="p-8 bg-street-900 border border-street-200">
          <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500 mb-6">Profile & Imagery</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">Location / Address</label>
              <input 
                type="text" 
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                className="w-full bg-street-950 border border-street-200 rounded-none px-4 py-3 focus:border-brand-500 focus:outline-none transition-colors text-white" 
                placeholder="123 Street Ave, City"
              />
            </div>
            <div>
              <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">Facility Description</label>
              <textarea 
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows="4"
                className="w-full bg-street-950 border border-street-200 rounded-none px-4 py-3 focus:border-brand-500 focus:outline-none transition-colors text-white"
                placeholder="Describe your equipment, vibe, and amenities..."
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">Logo URL</label>
              <input 
                type="text" 
                name="logoUrl"
                value={formData.logoUrl}
                onChange={handleChange}
                className="w-full bg-street-950 border border-street-200 rounded-none px-4 py-3 focus:border-brand-500 focus:outline-none transition-colors text-white" 
                placeholder="https://example.com/logo.jpg"
              />
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={saving}
          className="w-full bg-brand-500 text-street-900 font-bold uppercase tracking-wider py-4 rounded-none skew-x-[-5deg] shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] hover:bg-brand-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="skew-x-[5deg] block">{saving ? 'Saving...' : 'Save Configuration'}</span>
        </button>
      </form>
    </div>
  );
}
