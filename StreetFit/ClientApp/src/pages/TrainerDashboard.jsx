import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function TrainerDashboard() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [bookingsRes, analyticsRes] = await Promise.all([
          api.get('/bookings/trainer-bookings'),
          api.get('/analytics/trainer/me')
        ]);
        setBookings(bookingsRes.data);
        setAnalyticsData(analyticsRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data', err);
        addToast('Failed to load dashboard data', 'error');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Placeholder wallet data, would normally come from backend
  const totalEarnings = bookings.reduce((acc, b) => acc + b.price, 0);
  const netProfit = totalEarnings * 0.80;

  return (
    <div className="bg-street-100 p-8 border border-street-200 min-h-[60vh] font-sans">
      <div className="flex justify-between items-end mb-8 border-b border-street-200 pb-4">
          <div>
            <h1 className="text-4xl font-heading font-bold uppercase tracking-wide">Coach <span className="text-brand-500">Dashboard</span></h1>
            <p className="text-gray-400 mt-2 font-bold uppercase tracking-wider text-sm">Welcome back, {user?.email}</p>
          </div>
          <div className="text-right">
              <p className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-1">Financial Wallet</p>
              <p className="text-3xl font-heading font-bold text-white">${netProfit.toFixed(2)} <span className="text-brand-500 text-sm">Net Profit</span></p>
              <p className="text-xs text-gray-400 font-bold">*After 20% Platform Commission</p>
          </div>
      </div>
      
      {loading ? (
        <div className="text-center p-20 text-brand-500 font-bold uppercase tracking-widest">Loading Dashboard...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="col-span-2 space-y-8">
              <div className="p-8 bg-street-900 border border-street-200">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500">Command Center</h3>
                   <button className="text-xs font-bold uppercase tracking-wider text-white hover:text-brand-500 transition-colors">View All Sessions</button>
                </div>
                
                {bookings.length === 0 ? (
                  <p className="text-gray-500 text-sm font-bold uppercase tracking-widest text-center py-12 border border-dashed border-street-200">No active coordination requests.</p>
                ) : (
                  <div className="space-y-4">
                    {bookings.map(booking => (
                      <div key={booking.bookingId} className="bg-street-950 border border-street-200 p-4 flex justify-between items-center hover:border-brand-500 transition-colors">
                        <div>
                          <p className="font-bold text-lg text-white uppercase tracking-wide">{booking.otherPartyName}</p>
                          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">{new Date(booking.sessionDateTime).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-brand-500 font-bold text-xl block">${booking.price.toFixed(2)}</span>
                          <span className="bg-brand-500/10 text-brand-500 px-3 py-1 text-xs font-bold uppercase tracking-wider border border-brand-500/50 inline-block mt-1">
                            {booking.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="p-8 bg-street-900 border border-street-200">
                <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500 mb-6">Client Communications</h3>
                <p className="text-gray-500 text-sm font-bold uppercase tracking-widest text-center py-12 border border-dashed border-street-200">Secure Post-Subscription Chat will appear here.</p>
              </div>
          </div>
          
          <div className="space-y-8">
              <div className="p-8 bg-street-900 border border-street-200">
                <h3 className="font-heading font-bold text-xl uppercase tracking-wide text-white mb-6">Profile Config</h3>
                <div className="space-y-4">
                    <Link to="/trainer/config#bio" className="block bg-street-100 border border-street-200 hover:border-brand-500 p-4 transition-colors font-bold uppercase tracking-wider text-sm w-full text-left text-gray-300 hover:text-white flex justify-between">
                        Update Bio & Rates <span>→</span>
                    </Link>
                    <Link to="/trainer/config#availability" className="block bg-street-100 border border-street-200 hover:border-brand-500 p-4 transition-colors font-bold uppercase tracking-wider text-sm w-full text-left text-gray-300 hover:text-white flex justify-between">
                        Manage Availability <span>→</span>
                    </Link>
                    <Link to="/trainer/config#scope" className="block bg-street-100 border border-street-200 hover:border-brand-500 p-4 transition-colors font-bold uppercase tracking-wider text-sm w-full text-left text-gray-300 hover:text-white flex justify-between">
                        Scope & Locations <span>→</span>
                    </Link>
                </div>
              </div>
          </div>
        </div>
      )}

      {/* Analytics Section */}
      {!loading && (
        <div className="mt-8 border-t border-street-200 pt-8">
           <h2 className="text-2xl font-heading font-bold uppercase tracking-wide mb-6">Revenue Analytics</h2>
           <div className="bg-street-900 border border-street-200 p-6 rounded-2xl w-full">
              <h3 className="font-bold text-lg mb-4 text-brand-500">Session Revenue Over Time</h3>
              <div className="h-64 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="name" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" stroke="#CCFF00" strokeWidth={3} name="Revenue (EGP)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
