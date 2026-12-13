import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { getImageUrl } from '../services/api';

export default function Cart() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartItems } = location.state || {};

  if (!cartItems || cartItems.length === 0) {
    return <Navigate to="/store" />;
  }

  const total = cartItems.reduce((acc, item) => acc + (item.sellingPrice * item.quantity), 0);

  const handleProceedToPayment = () => {
    navigate('/payment', {
      state: {
        isStorePurchase: true,
        cartItems: cartItems,
        price: total
      }
    });
  };

  return (
    <div className="bg-[#111111] min-h-screen text-white font-sans py-12">
      <div className="container mx-auto px-6 max-w-5xl">
        <h1 className="text-4xl md:text-5xl font-heading font-bold uppercase tracking-wide mb-8 flex items-center gap-4">
            <span className="bg-brand-500 w-2 h-10 inline-block"></span>
            Your Cart
        </h1>
        
        <div className="bg-street-900 border border-street-200 rounded-2xl p-8 mb-8">
            <div className="space-y-6">
                {cartItems.map(item => (
                    <div key={item.storeProductID} className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-street-200 last:border-0 last:pb-0">
                        {item.imageUrl ? (
                            <img src={getImageUrl(item.imageUrl)} alt={item.name} className="w-24 h-24 object-cover border border-street-200" />
                        ) : (
                            <div className="w-24 h-24 bg-street-200 flex items-center justify-center border border-street-200">
                                <span className="text-gray-500 font-bold text-xs uppercase">No Image</span>
                            </div>
                        )}
                        
                        <div className="flex-1 text-center sm:text-left">
                            <h3 className="text-xl font-bold uppercase tracking-wider">{item.name}</h3>
                            <p className="text-gray-400 text-sm">{item.category}</p>
                        </div>

                        <div className="text-center sm:text-right">
                            <p className="text-gray-400 text-sm uppercase tracking-wider mb-1">Quantity: {item.quantity}</p>
                            <p className="text-2xl font-bold text-brand-500 font-heading">EGP {(item.sellingPrice * item.quantity).toFixed(2)}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center bg-street-900 border border-brand-500 p-8 rounded-2xl">
            <div className="mb-6 md:mb-0 text-center md:text-left">
                <p className="text-gray-400 uppercase tracking-widest text-sm mb-2">Total Amount</p>
                <p className="text-4xl font-bold text-brand-500 font-heading">EGP {total.toFixed(2)}</p>
            </div>
            
            <button 
                onClick={handleProceedToPayment}
                className="bg-brand-500 text-street-900 font-bold uppercase tracking-wider px-8 py-4 rounded-none skew-x-[-10deg] shadow-[0_0_15px_rgba(204,255,0,0.5)] hover:bg-brand-400 transition-all text-lg"
            >
                <span className="skew-x-[10deg] block">Proceed to Payment</span>
            </button>
        </div>
      </div>
    </div>
  );
}
