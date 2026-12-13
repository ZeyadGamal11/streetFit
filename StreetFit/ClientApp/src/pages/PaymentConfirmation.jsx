import { useLocation, useNavigate, Link } from 'react-router-dom';

export default function PaymentConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { message, sessionName, trainerName } = location.state || {};

  if (!location.state) {
    return (
      <div className="bg-[#111111] min-h-screen flex items-center justify-center text-white p-6">
        <div className="bg-street-900 border border-street-200 p-8 rounded-2xl text-center max-w-md w-full">
          <h2 className="text-2xl font-bold mb-4">No Payment Details Found</h2>
          <button 
            onClick={() => navigate('/dashboard')}
            className="w-full bg-brand-500 hover:bg-brand-400 text-street-900 font-bold py-3 rounded-lg transition-all"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#111111] min-h-screen flex items-center justify-center text-white p-6">
      <div className="bg-street-900 border border-street-200 p-10 rounded-2xl text-center max-w-lg w-full relative overflow-hidden shadow-2xl">
        {/* Glow Effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-500/10 rounded-full blur-[80px]"></div>
        
        <div className="relative z-10">
          <div className="w-20 h-20 bg-brand-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(204,255,0,0.4)]">
            <svg className="w-10 h-10 text-street-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h1 className="text-3xl font-heading font-bold uppercase tracking-wide mb-2">Payment Successful!</h1>
          
          <p className="text-gray-300 text-lg mb-8">
            {message || `You have successfully completed the payment for ${sessionName || 'your subscription'}!`}
          </p>

          <div className="bg-[#111111] rounded-lg p-4 mb-8 border border-street-200 text-left">
            <h3 className="text-brand-500 font-bold mb-2 uppercase text-sm">Receipt Details</h3>
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>Status</span>
              <span className="text-white font-bold">Paid</span>
            </div>
            <div className="flex justify-between text-sm text-gray-400 mb-1">
              <span>Date</span>
              <span className="text-white font-bold">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-400">
              <span>Transaction ID</span>
              <span className="text-white font-bold">TXN-{Math.floor(Math.random() * 1000000)}</span>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/dashboard')}
            className="w-full bg-brand-500 hover:bg-brand-400 text-street-900 font-bold py-4 rounded-lg transition-all shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:shadow-[0_0_25px_rgba(204,255,0,0.4)]"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
