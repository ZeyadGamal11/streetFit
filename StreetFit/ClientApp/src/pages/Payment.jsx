import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import api, { getImageUrl } from '../services/api';

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  
  // Details passed from TrainerProfile or Cart
  const { trainerId, trainerName, trainerImage, price, sessionDateTime, sessionName, sessionDuration, isStorePurchase, cartItems } = location.state || {};

  // Shipping Address for Store purchases
  const [shippingAddress, setShippingAddress] = useState('');

  // Location & Gym selection for Session bookings
  const [selectedLocation, setSelectedLocation] = useState('');
  const [gyms, setGyms] = useState([]);
  const [filteredGyms, setFilteredGyms] = useState([]);
  const [selectedGymId, setSelectedGymId] = useState('');
  const [selectedGym, setSelectedGym] = useState(null);

  // Fetch gyms for session bookings
  useEffect(() => {
    if (!isStorePurchase) {
      api.get('/gyms').then(res => {
        setGyms(res.data || []);
      }).catch(err => console.error('Failed to fetch gyms', err));
    }
  }, [isStorePurchase]);

  // Filter gyms by selected location
  useEffect(() => {
    if (!selectedLocation) {
      setFilteredGyms([]);
      setSelectedGymId('');
      setSelectedGym(null);
      return;
    }
    const filtered = gyms.filter(g => {
      const loc = (g.location || '').toLowerCase();
      if (selectedLocation === 'Cairo') {
        return !loc.includes('giza') && !loc.includes('october');
      } else {
        return loc.includes('giza') || loc.includes('october');
      }
    });
    setFilteredGyms(filtered);
    setSelectedGymId('');
    setSelectedGym(null);
  }, [selectedLocation, gyms]);

  // Update selectedGym when gym selection changes
  useEffect(() => {
    if (selectedGymId) {
      const gym = filteredGyms.find(g => g.gymProfileID === parseInt(selectedGymId));
      setSelectedGym(gym || null);
    } else {
      setSelectedGym(null);
    }
  }, [selectedGymId, filteredGyms]);

  const trainerPrice = parseFloat(price) || 0;
  const gymPrice = selectedGym ? parseFloat(selectedGym.sessionPrice) : 0;
  const totalPrice = isStorePurchase ? trainerPrice : (trainerPrice + gymPrice);

  if (!location.state) {
    return <Navigate to="/booking" />;
  }

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validation
    if (isStorePurchase && !shippingAddress.trim()) {
      setError('Please enter your shipping address.');
      setLoading(false);
      return;
    }
    if (!isStorePurchase && !selectedGymId) {
      setError('Please select a location and a gym for your session.');
      setLoading(false);
      return;
    }

    try {
      if (isStorePurchase) {
        for (const item of cartItems) {
          await api.post('/store/purchase', {
            productId: item.storeProductID,
            quantity: item.quantity,
            paymentMethod: 'Visa',
            shippingAddress: shippingAddress
          });
        }
        navigate('/confirmation', { 
          state: { 
            message: `Successfully paid EGP ${totalPrice} for your store order!`,
          } 
        });
      } else {
        await api.post('/bookings/create', {
          trainerId: parseInt(trainerId),
          sessionDateTime: new Date(sessionDateTime).toISOString(),
          paymentMethod: 'Visa',
          price: totalPrice
        });
        
        navigate('/confirmation', { 
          state: { 
            message: `Successfully paid for ${sessionName} with ${trainerName}!`,
            sessionName: sessionName,
            trainerName: trainerName 
          } 
        });
      }
    } catch (err) {
      console.error('Payment Error:', err.response?.data || err.message);
      const serverError = err.response?.data?.message || err.response?.data || err.message;
      setError(`Error: ${typeof serverError === 'string' ? serverError : 'Payment failed.'}`);
      setLoading(false);
    }
  };

  const formattedDate = sessionDateTime ? new Date(sessionDateTime).toLocaleString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  }) : '';

  return (
    <div className="bg-[#111111] min-h-screen text-white font-sans py-12">
      <div className="container mx-auto px-6 max-w-5xl">
        <h1 className="text-3xl font-heading font-bold uppercase tracking-wide mb-8">SECURE PAYMENT</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div className="bg-street-900 border border-street-200 rounded-2xl p-8 h-fit">
             <h2 className="text-xl font-bold mb-6 pb-4 border-b border-street-200">Order Summary</h2>
             
             {isStorePurchase ? (
                <>
                  <h3 className="font-bold text-lg mb-4">Store Order</h3>
                  <div className="space-y-4 mb-8">
                     {cartItems?.map(item => (
                       <div key={item.storeProductID} className="flex justify-between items-center border-b border-street-200/50 pb-4 last:border-0">
                         <div className="flex items-center gap-3">
                           {item.imageUrl && <img src={getImageUrl(item.imageUrl)} className="w-10 h-10 object-cover border border-street-200" />}
                           <span className="text-gray-400">{item.name} (x{item.quantity})</span>
                         </div>
                         <span className="font-bold">EGP {(item.sellingPrice * item.quantity).toFixed(2)}</span>
                       </div>
                     ))}
                  </div>
                </>
             ) : (
                <>
                  {/* Trainer Info */}
                  <div className="flex items-center gap-4 mb-6 pb-6 border-b border-street-200">
                     {trainerImage && <img src={getImageUrl(trainerImage)} alt={trainerName} className="w-14 h-14 rounded-full object-cover border-2 border-brand-500" />}
                     <div>
                        <p className="font-bold text-lg">{trainerName}</p>
                        <p className="text-brand-500 text-sm font-semibold">{sessionName}</p>
                     </div>
                  </div>

                  <div className="space-y-4 mb-6">
                     <div className="flex justify-between">
                        <span className="text-gray-400">Session Type</span>
                        <span className="font-bold">{sessionName}</span>
                     </div>
                     <div className="flex justify-between">
                        <span className="text-gray-400">Duration</span>
                        <span className="font-bold">{sessionDuration || 60} min</span>
                     </div>
                     <div className="flex justify-between">
                        <span className="text-gray-400">Date & Time</span>
                        <span className="font-bold text-right text-brand-500">{formattedDate}</span>
                     </div>
                  </div>

                  {/* Location & Gym Selection */}
                  <div className="mb-6 p-4 bg-[#111111] border border-street-200 rounded-lg space-y-4">
                     <h4 className="font-bold text-sm uppercase tracking-wider text-brand-500">Select Location & Gym</h4>
                     <div>
                       <label className="block text-xs font-bold text-gray-400 mb-1">Location</label>
                       <select
                         value={selectedLocation}
                         onChange={e => setSelectedLocation(e.target.value)}
                         className="w-full bg-street-950 border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors"
                       >
                         <option value="">-- Select Location --</option>
                         <option value="Cairo">Cairo</option>
                         <option value="Giza">Giza</option>
                       </select>
                     </div>
                     {selectedLocation && (
                       <div>
                         <label className="block text-xs font-bold text-gray-400 mb-1">Gym</label>
                         <select
                           value={selectedGymId}
                           onChange={e => setSelectedGymId(e.target.value)}
                           className="w-full bg-street-950 border border-street-200 rounded-lg p-3 text-white outline-none focus:border-brand-500 transition-colors"
                         >
                           <option value="">-- Select Gym --</option>
                           {filteredGyms.map(g => (
                             <option key={g.gymProfileID} value={g.gymProfileID}>
                               {g.name} — EGP {g.sessionPrice}
                             </option>
                           ))}
                         </select>
                       </div>
                     )}
                  </div>

                  {/* Price Breakdown */}
                  {selectedGym && (
                    <div className="mb-4 p-4 bg-brand-500/5 border border-brand-500/30 rounded-lg space-y-2">
                      <h4 className="font-bold text-sm uppercase tracking-wider text-brand-500 mb-2">Price Breakdown</h4>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Trainer Fee ({trainerName})</span>
                        <span className="font-bold">EGP {trainerPrice}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Gym Fee ({selectedGym.name})</span>
                        <span className="font-bold">EGP {gymPrice}</span>
                      </div>
                    </div>
                  )}
                </>
             )}
             
             <div className="pt-6 border-t border-street-200 flex justify-between items-center">
                <span className="text-lg">Total Amount</span>
                <span className="text-3xl font-heading font-bold text-brand-500">EGP {totalPrice}</span>
             </div>
          </div>

          {/* Payment Form */}
          <div className="bg-street-900 border border-street-200 rounded-2xl p-8 relative overflow-hidden">
             {/* Decorative Elements */}
             <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand-500/10 rounded-full blur-3xl"></div>
             
             <h2 className="text-xl font-bold mb-6">Payment Details</h2>
             
             {error && (
               <div className="mb-6 p-4 bg-red-500/10 border border-red-500 text-red-500 text-sm font-bold rounded-lg text-center">
                 {error}
               </div>
             )}
             
             <form onSubmit={handlePayment} className="space-y-6 relative z-10">
                {/* Shipping Address for Store Purchases */}
                {isStorePurchase && (
                  <div>
                    <label className="block text-sm font-bold text-gray-400 mb-2">📍 Shipping Address</label>
                    <textarea 
                      required 
                      value={shippingAddress}
                      onChange={e => setShippingAddress(e.target.value)}
                      placeholder="Enter your full shipping address (street, city, building, floor, apartment...)"
                      rows="3"
                      className="w-full bg-[#111111] border border-street-200 focus:border-brand-500 rounded-lg p-3 text-white outline-none transition-colors resize-none"
                    />
                  </div>
                )}

                <div>
                   <label className="block text-sm font-bold text-gray-400 mb-2">Cardholder Name</label>
                   <input type="text" required placeholder="John Doe" className="w-full bg-[#111111] border border-street-200 focus:border-brand-500 rounded-lg p-3 text-white outline-none transition-colors" />
                </div>
                
                <div>
                   <label className="block text-sm font-bold text-gray-400 mb-2">Card Number</label>
                   <div className="relative">
                      <input 
                        type="text" 
                        required 
                        value={cardNumber}
                        onChange={(e) => {
                          let val = e.target.value.replace(/\D/g, '');
                          val = val.replace(/(.{4})/g, '$1 ').trim();
                          setCardNumber(val.substring(0, 19));
                        }}
                        minLength="19"
                        maxLength="19" 
                        placeholder="0000 0000 0000 0000" 
                        className="w-full bg-[#111111] border border-street-200 focus:border-brand-500 rounded-lg p-3 pl-10 text-white outline-none transition-colors tracking-widest font-mono" 
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">💳</span>
                   </div>
                </div>
                
                <div className="flex gap-4">
                   <div className="flex-1">
                      <label className="block text-sm font-bold text-gray-400 mb-2">Expiry Date</label>
                      <input type="text" required placeholder="MM/YY" maxLength="5" className="w-full bg-[#111111] border border-street-200 focus:border-brand-500 rounded-lg p-3 text-white outline-none transition-colors" />
                   </div>
                   <div className="flex-1">
                      <label className="block text-sm font-bold text-gray-400 mb-2">CVV</label>
                      <input type="text" required pattern="[0-9]{3,4}" maxLength="4" placeholder="123" className="w-full bg-[#111111] border border-street-200 focus:border-brand-500 rounded-lg p-3 text-white outline-none transition-colors" />
                   </div>
                </div>

                <div className="pt-4">
                   <button 
                     type="submit" 
                     disabled={loading}
                     className="w-full bg-brand-500 hover:bg-brand-400 text-street-900 font-bold py-4 rounded-lg transition-all shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:shadow-[0_0_25px_rgba(204,255,0,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                     {loading ? 'Processing...' : `Pay EGP ${totalPrice} Now`}
                   </button>
                   <p className="text-center text-xs text-gray-500 mt-4 flex items-center justify-center gap-1">
                      🔒 Payments are securely processed and encrypted.
                   </p>
                </div>
             </form>
          </div>
        </div>
      </div>
    </div>
  );
}
