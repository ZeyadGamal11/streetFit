import { useState, useEffect } from 'react';
import api, { getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Store() {
  const [filter, setFilter] = useState('All');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [message, setMessage] = useState('');
  const { user } = useAuth();
  const { addToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const categories = ['All', 'Equipment', 'Apparel', 'Accessories'];
  const categoryLabels = {
    'All': t('allCategories'),
    'Equipment': t('equipmentCat'),
    'Apparel': t('apparelCat'),
    'Accessories': t('accessoriesCat'),
  };

  useEffect(() => {
    let retryCount = 0;
    const maxRetries = 3;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await api.get('/store');
        setProducts(response.data);
      } catch (err) {
        console.error('Failed to fetch products', err);
        if (retryCount < 10) {
          retryCount++;
          setTimeout(fetchProducts, 2000 * retryCount);
        } else {
          addToast('Market currently unreachable. Please try again.', 'error');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [addToast]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.storeProductID === product.storeProductID);
      if (existing) {
        return prev.map(item => item.storeProductID === product.storeProductID ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setMessage(`${t('addedToCart')}`);
    setTimeout(() => setMessage(''), 3000);
  };

  const handleCheckout = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    if (cart.length === 0) return;

    navigate('/cart', { state: { cartItems: cart } });
  };

  const filteredProducts = filter === 'All' 
    ? products 
    : products.filter(p => p.category === filter);

  return (
    <div className="space-y-8 font-sans container mx-auto px-6 py-12 max-w-7xl overflow-x-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div>
          <h1 className="text-5xl md:text-6xl font-heading font-bold uppercase tracking-wide flex items-center gap-4">
              <span className="bg-brand-500 w-2 h-12 inline-block"></span>
              {t('market')}
          </h1>
          <p className="text-gray-400 mt-4 text-lg">{t('marketDesc')}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button onClick={handleCheckout} disabled={cart.length === 0} className="bg-brand-500 text-street-900 border border-brand-500 px-6 py-3 shadow-[0_0_15px_rgba(204,255,0,0.5)] flex items-center gap-3 hover:bg-brand-400 transition-colors uppercase font-bold tracking-wider text-sm disabled:opacity-50 disabled:cursor-not-allowed skew-x-[-10deg]">
            <span className="skew-x-[10deg] flex items-center gap-2">
              <span className="text-xl">🛒</span> {t('checkout')} ({cart.reduce((a, b) => a + b.quantity, 0)})
            </span>
          </button>
          {cart.length > 0 && <p className="text-brand-500 font-bold text-sm">{t('total')}: {t('egp')} {cart.reduce((acc, item) => acc + (item.sellingPrice * item.quantity), 0).toFixed(2)}</p>}
        </div>
      </div>

      {message && (
        <div className={`p-4 border font-bold uppercase tracking-wider text-sm text-center ${message.includes('success') || message.includes('سلة') ? 'bg-brand-500/10 border-brand-500 text-brand-500' : 'bg-street-100 border-street-200 text-white'}`}>
          {message}
        </div>
      )}

      {/* Filtering */}
      <div className="flex gap-4 mb-8 overflow-x-auto pb-4 hide-scrollbar">
        {categories.map(cat => (
          <button 
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-6 py-2 uppercase font-bold tracking-wider text-sm transition-all border skew-x-[-10deg] ${
              filter === cat 
                ? 'bg-brand-500 text-street-900 border-brand-500 shadow-[0_0_15px_rgba(204,255,0,0.4)]' 
                : 'bg-street-100 text-gray-400 border-street-200 hover:border-brand-500 hover:text-brand-500'
            }`}
          >
            <span className="skew-x-[10deg] inline-block">{categoryLabels[cat]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center p-20 text-brand-500 font-bold uppercase tracking-widest">{t('loadingMarket')}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <div key={product.storeProductID} className="bg-street-100 overflow-hidden relative group border border-street-200 hover:border-brand-500 transition-colors cursor-pointer">
              {product.stock === 0 ? (
                <div className="absolute top-0 right-0 bg-street-200 text-white text-xs font-bold uppercase px-3 py-1 z-10 font-heading">
                    {t('unavailable')}
                </div>
              ) : product.stock < 5 && (
                <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold uppercase px-3 py-1 z-10 font-heading">
                    {t('lowStock')}
                </div>
              )}
              <div onClick={() => navigate(`/store/product/${product.storeProductID}`)} className="h-64 bg-street-200 relative overflow-hidden flex items-center justify-center cursor-pointer">
                {product.imageUrl ? (
                  <img src={getImageUrl(product.imageUrl)} alt={product.name} className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ${product.stock === 0 ? 'grayscale' : ''}`} />
                ) : (
                  <>
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=600&auto=format&fit=crop')] bg-cover bg-center opacity-20 group-hover:scale-110 transition-transform duration-700 mix-blend-overlay"></div>
                    <span className="text-gray-500 font-heading text-4xl opacity-20">GEAR</span>
                  </>
                )}
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-3 gap-2 cursor-pointer" onClick={() => navigate(`/store/product/${product.storeProductID}`)}>
                  <h3 className="font-heading font-bold text-xl uppercase tracking-wide leading-tight hover:text-brand-500 transition-colors">{product.name}</h3>
                </div>
                <p className="text-gray-400 text-sm mb-4 font-light leading-relaxed line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between border-t border-street-200 pt-4 mb-4">
                   <span className="text-brand-500 font-bold text-2xl font-heading">{t('egp')} {product.sellingPrice.toFixed(2)}</span>
                   <span className="text-xs uppercase tracking-wider text-gray-500">{product.stock} {t('inStock')}</span>
                </div>
                <button 
                    onClick={() => addToCart(product)} 
                    disabled={product.stock === 0}
                    className="w-full bg-brand-500 text-street-900 font-bold uppercase tracking-wider px-4 py-3 rounded-none skew-x-[-10deg] shadow-[0_0_15px_rgba(204,255,0,0.3)] hover:bg-brand-400 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all"
                >
                    <span className="skew-x-[10deg] block">{product.stock === 0 ? t('outOfStock') : t('addToCart')}</span>
                </button>
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
             <div className="col-span-full text-center text-gray-500 uppercase tracking-widest font-bold py-12">{t('noProducts')}</div>
          )}
        </div>
      )}
    </div>
  );
}
