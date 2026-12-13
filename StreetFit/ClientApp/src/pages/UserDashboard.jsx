import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function UserDashboard() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Rating Modal State
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [ratingMessage, setRatingMessage] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [bookingsRes, ordersRes, analyticsRes] = await Promise.all([
          api.get('/bookings/my-bookings'),
          api.get('/store/my-orders'),
          api.get(`/analytics/user/${user.id}`)
        ]);
        
        setBookings(bookingsRes.data);
        setOrders(ordersRes.data);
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

  const openRatingModal = (booking) => {
    setSelectedBooking(booking);
    setRating(5);
    setComment('');
    setRatingMessage('');
    setShowRatingModal(true);
  };

  const submitRating = async (e) => {
    e.preventDefault();
    try {
      // In a real app we'd extract the TargetId correctly, here we use string parsing hack
      const targetIdStr = selectedBooking.otherPartyName.replace('Coach #', '');
      const targetId = parseInt(targetIdStr) || 1;

      await api.post('/reviews', {
        targetId: targetId,
        targetType: 'Trainer',
        rating: rating,
        comment: comment
      });
      
      addToast('Review submitted successfully!', 'success');
      setRatingMessage('Review submitted successfully!');
      setTimeout(() => setShowRatingModal(false), 2000);
    } catch (err) {
      console.error(err);
      addToast('Failed to submit review.', 'error');
      setRatingMessage('Failed to submit review.');
    }
  };

  return (
    <div className="bg-street-100 p-8 border border-street-200 min-h-[60vh] font-sans relative">
      <div className="flex justify-between items-end mb-8 border-b border-street-200 pb-4">
          <div>
            <h1 className="text-4xl font-heading font-bold uppercase tracking-wide">Athlete <span className="text-brand-500">Dashboard</span></h1>
            <p className="text-gray-400 mt-2 font-bold uppercase tracking-wider text-sm">Welcome back, {user?.email}</p>
          </div>
          <div className="text-right">
              <p className="text-xs uppercase tracking-widest text-brand-500 font-bold mb-1">Status</p>
              <p className="text-2xl font-heading font-bold text-white">ACTIVE PRO</p>
          </div>
      </div>
      
      {loading ? (
        <div className="text-center p-20 text-brand-500 font-bold uppercase tracking-widest">Loading Dashboard...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="col-span-2 space-y-8">
              <div className="p-8 bg-street-900 border border-street-200">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500">Upcoming Sessions</h3>
                   <Link to="/booking" className="text-xs font-bold uppercase tracking-wider text-white hover:text-brand-500 transition-colors">Book New Session →</Link>
                </div>
                
                {bookings.length === 0 ? (
                  <div className="border border-street-200 p-6 flex flex-col items-center justify-center min-h-[200px]">
                      <p className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-4">Your calendar is currently clear.</p>
                      <Link to="/booking" className="bg-brand-500 text-street-900 font-bold uppercase tracking-wider px-6 py-3 rounded-none skew-x-[-10deg] shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] hover:bg-brand-400 transition-all">
                         <span className="skew-x-[10deg] block">Find a Coach</span>
                      </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map(booking => (
                      <div key={booking.bookingId} className="bg-street-950 border border-street-200 p-4 flex justify-between items-center hover:border-brand-500 transition-colors">
                        <div>
                          <p className="font-bold text-lg text-white uppercase tracking-wide">{booking.otherPartyName}</p>
                          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">{new Date(booking.sessionDateTime).toLocaleString()}</p>
                        </div>
                        <div className="text-right flex flex-col items-end gap-2">
                          <span className="bg-brand-500/10 text-brand-500 px-3 py-1 text-xs font-bold uppercase tracking-wider border border-brand-500/50">
                            {booking.status}
                          </span>
                          {/* If status is Paid, assume we can rate them (for testing purposes) */}
                          {booking.status === 'Paid' && (
                            <button 
                              onClick={() => openRatingModal(booking)}
                              className="text-xs text-street-900 bg-brand-500 font-bold uppercase tracking-wider px-2 py-1 skew-x-[-10deg] hover:bg-brand-400"
                            >
                              <span className="skew-x-[10deg] block">Rate Coach</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="p-8 bg-street-900 border border-street-200">
                <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-brand-500 mb-6">Communication Hub</h3>
                <p className="text-gray-500 text-sm font-bold uppercase tracking-widest text-center py-12 border border-dashed border-street-200">Secure Post-Subscription Chat will appear here.</p>
              </div>
          </div>
          
          <div className="space-y-8">
              <div className="p-8 bg-street-900 border border-street-200">
                <h3 className="font-heading font-bold text-xl uppercase tracking-wide text-white mb-6">Order History</h3>
                {orders.length === 0 ? (
                  <p className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-6 border-b border-street-200 pb-4">No recent equipment orders found.</p>
                ) : (
                  <div className="space-y-4 mb-6 border-b border-street-200 pb-4">
                    {orders.map(order => (
                      <div key={order.orderID} className="bg-street-950 p-3 border border-street-200">
                        <p className="font-bold text-brand-500 uppercase text-sm mb-1">{order.productName} <span className="text-gray-400 font-normal">and more</span></p>
                        <div className="flex justify-between items-center text-xs text-gray-400 font-bold uppercase tracking-wider">
                          <span>{new Date(order.orderDate).toLocaleDateString()}</span>
                          <span className="text-white">${order.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <Link to="/store" className="bg-street-100 border border-street-200 hover:border-brand-500 p-4 transition-colors font-bold uppercase tracking-wider text-sm w-full text-center text-gray-300 hover:text-white flex justify-center items-center gap-2">
                   <span>Shop Pro Gear</span> 🛒
                </Link>
              </div>
              
              <div className="p-8 bg-street-900 border border-street-200">
                <h3 className="font-heading font-bold text-xl uppercase tracking-wide text-white mb-6">Profile</h3>
                <button className="bg-street-100 border border-street-200 hover:border-brand-500 p-4 transition-colors font-bold uppercase tracking-wider text-sm w-full text-left text-gray-300 hover:text-white flex justify-between">
                    Edit Details <span>→</span>
                </button>
              </div>
          </div>
        </div>
      )}

      {/* Analytics Section */}
      {!loading && (
        <div className="mt-8 border-t border-street-200 pt-8">
           <h2 className="text-2xl font-heading font-bold uppercase tracking-wide mb-6">Your Activity Overview</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-street-900 border border-street-200 p-6 rounded-2xl">
                 <h3 className="font-bold text-lg mb-4 text-brand-500">Sessions Over Time</h3>
                 <div className="h-64 w-full text-xs">
                   <ResponsiveContainer width="100%" height="100%">
                     <LineChart data={analyticsData}>
                       <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                       <XAxis dataKey="name" stroke="#888" />
                       <YAxis stroke="#888" />
                       <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                       <Legend />
                       <Line type="monotone" dataKey="sessions" stroke="#CCFF00" strokeWidth={3} name="Sessions" />
                     </LineChart>
                   </ResponsiveContainer>
                 </div>
              </div>

              <div className="bg-street-900 border border-street-200 p-6 rounded-2xl">
                 <h3 className="font-bold text-lg mb-4 text-brand-500">Products Purchased</h3>
                 <div className="h-64 w-full text-xs">
                   <ResponsiveContainer width="100%" height="100%">
                     <LineChart data={analyticsData}>
                       <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                       <XAxis dataKey="name" stroke="#888" />
                       <YAxis stroke="#888" />
                       <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} />
                       <Legend />
                       <Line type="monotone" dataKey="products" stroke="#00FFCC" strokeWidth={3} name="Products" />
                     </LineChart>
                   </ResponsiveContainer>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-street-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-street-900 border border-brand-500 p-8 max-w-md w-full shadow-[0_0_30px_rgba(204,255,0,0.2)]">
            <h3 className="text-2xl font-heading font-bold uppercase tracking-wide text-white mb-2">Rate Your Session</h3>
            <p className="text-gray-400 text-sm mb-6 uppercase tracking-wider">Coach: <span className="text-brand-500">{selectedBooking?.otherPartyName}</span></p>
            
            {ratingMessage && (
              <div className="mb-4 p-3 bg-brand-500/10 border border-brand-500 text-brand-500 text-center text-sm font-bold uppercase tracking-wider">
                {ratingMessage}
              </div>
            )}

            <form onSubmit={submitRating} className="space-y-6">
              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">Rating (1-5)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(num => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setRating(num)}
                      className={`w-10 h-10 flex items-center justify-center border font-bold ${rating >= num ? 'bg-brand-500 text-street-900 border-brand-500' : 'bg-street-100 text-gray-400 border-street-200'}`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold uppercase tracking-widest text-gray-400 mb-2">Comments (Optional)</label>
                <textarea 
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full bg-street-950 border border-street-200 px-4 py-3 text-white focus:border-brand-500 focus:outline-none"
                  rows="3"
                  placeholder="How was the session?"
                ></textarea>
              </div>

              <div className="flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setShowRatingModal(false)}
                  className="flex-1 bg-street-100 text-gray-400 font-bold uppercase tracking-wider py-3 hover:text-white transition-colors border border-street-200 hover:border-white"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex-1 bg-brand-500 text-street-900 font-bold uppercase tracking-wider py-3 shadow-[0_0_10px_rgba(204,255,0,0.3)] hover:shadow-[0_0_20px_rgba(204,255,0,0.6)] hover:bg-brand-400 transition-all skew-x-[-5deg]"
                >
                  <span className="skew-x-[5deg] block">Submit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
