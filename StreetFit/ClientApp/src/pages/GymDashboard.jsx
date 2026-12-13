import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api, { getImageUrl } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function GymDashboard() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [gym, setGym] = useState(null);
  const [trainers, setTrainers] = useState([]);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [analyticsLoaded, setAnalyticsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGymData = async () => {
      // 1. Gym profile — silently ignore 404 (gym may not have profile yet)
      let gymData = null;
      try {
        const gymRes = await api.get('/gyms/profile');
        gymData = gymRes.data;
        setGym(gymData);
      } catch (err) {
        console.error('Error fetching gym profile:', err);
        // Do NOT show a toast or redirect — just continue with gym=null
      }

      // 2. Trainers — only if we have a gym profile ID
      if (gymData?.gymProfileID) {
        try {
          const trainersRes = await api.get(`/trainers/gym/${gymData.gymProfileID}`);
          setTrainers(trainersRes.data ?? []);
        } catch (err) {
          console.error('Error fetching trainers:', err);
        }
      }

      // 3. Analytics — independent of profile; silently ignore failures
      try {
        const analyticsRes = await api.get('/analytics/gym/me');
        setAnalyticsData(analyticsRes.data ?? []);
      } catch (err) {
        console.error('Error fetching gym analytics:', err);
      } finally {
        setAnalyticsLoaded(true);
      }

      setLoading(false);
    };

    fetchGymData();
  }, []);

  if (loading) return (
    <div className="text-center p-20 text-brand-500 font-bold uppercase tracking-widest animate-pulse">
      Loading Facility Data...
    </div>
  );

  return (
    <div className="bg-street-100 p-8 border border-street-200 min-h-[60vh] font-sans">
      <div className="flex justify-between items-end mb-8 border-b border-street-200 pb-4">
          <div>
            <h1 className="text-4xl font-heading font-bold uppercase tracking-wide">Facility <span className="text-brand-500">Dashboard</span></h1>
            <p className="text-gray-400 mt-2 font-bold uppercase tracking-wider text-sm">Welcome back, {user?.fullName || user?.email}</p>
          </div>
          <div className="text-right">
              <p className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-1">Facility Wallet</p>
              <p className="text-3xl font-heading font-bold text-white">EGP {gym?.walletBalance?.toFixed(2) || "0.00"}</p>
              <p className="text-xs text-gray-400 font-bold">*Net Profit after commission</p>
          </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Staff Roster */}
        <div className="p-8 bg-street-900 border border-street-200">
          <h3 className="font-heading font-bold text-xl uppercase tracking-wide text-brand-500 mb-6">Staff Roster</h3>
          
          {trainers.length > 0 ? (
            <div className="space-y-4 mb-6">
              {trainers.slice(0, 3).map(t => (
                <div key={t.trainerProfileID} className="flex items-center justify-between bg-street-100 p-4 border border-street-200">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full border border-brand-500 overflow-hidden">
                        <img src={getImageUrl(t.imageUrl)} alt="" className="w-full h-full object-cover" />
                      </div>
                      <span className="font-bold text-white text-sm">{t.fullName}</span>
                   </div>
                   <button 
                    onClick={() => navigate(`/gym/trainer-config/${t.trainerProfileID}`)}
                    className="text-brand-500 hover:text-white text-xs font-bold uppercase tracking-widest"
                   >
                     Config
                   </button>
                </div>
              ))}
              {trainers.length > 3 && <p className="text-xs text-gray-500 text-center font-bold">+{trainers.length - 3} more athletes</p>}
            </div>
          ) : (
            <p className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-6">0 active coaches linked to this facility.</p>
          )}

          <button className="w-full bg-brand-500 text-street-900 font-bold uppercase tracking-wider px-6 py-3 rounded-none skew-x-[-10deg] shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] hover:bg-brand-400 transition-all">
             <span className="skew-x-[10deg] block">Manage Full Staff</span>
          </button>
        </div>

        {/* Facility Info */}
        <div className="p-8 bg-street-900 border border-street-200">
          <h3 className="font-heading font-bold text-xl uppercase tracking-wide text-brand-500 mb-6">Facility Status</h3>
          <div className="flex items-center gap-3 mb-6 bg-brand-500/10 border border-brand-500/50 p-4">
             <span className="w-3 h-3 rounded-full bg-brand-500 shadow-[0_0_10px_rgba(204,255,0,0.8)]"></span>
             <span className="text-sm font-bold uppercase tracking-wider text-brand-500">Verified & Live</span>
          </div>
          <Link to="/gym/config" className="block bg-street-100 border border-street-200 hover:border-brand-500 p-4 transition-colors font-bold uppercase tracking-wider text-sm w-full text-left text-gray-300 hover:text-white flex justify-between">
             Edit Profile & Imagery <span>→</span>
          </Link>
        </div>
      </div>

      {/* Analytics Section — show when loaded, even if all zeros */}
      {analyticsLoaded && analyticsData.length > 0 && (
        <div className="mt-8 border-t border-street-200 pt-8">
           <h2 className="text-2xl font-heading font-bold uppercase tracking-wide mb-6">Facility Revenue Analytics</h2>
           <div className="bg-street-900 border border-street-200 p-6 rounded-2xl w-full">
              <h3 className="font-bold text-lg mb-4 text-brand-500">Trainers Revenue Over Time</h3>
              <div className="h-64 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="name" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#00FFCC" strokeWidth={3} dot={false} activeDot={{ r: 5 }} name="Trainers Revenue (EGP)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
           </div>
        </div>
      )}

      {/* Analytics placeholder if loaded but no data (all zeros) */}
      {analyticsLoaded && analyticsData.length === 0 && (
        <div className="mt-8 border-t border-street-200 pt-8">
          <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">No revenue analytics available yet.</p>
        </div>
      )}
    </div>
  );
}
