import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { getImageUrl } from '../services/api';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get('/store');
        // The API currently returns all products, so we find it by ID
        const found = response.data.find(p => p.storeProductID === parseInt(id));
        if (found) {
            setProduct(found);
        } else {
            navigate('/store');
        }
      } catch (err) {
        console.error('Error fetching product:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleBuyNow = () => {
    if (!product || product.stock === 0) return;
    
    // Navigate directly to cart with this item
    const itemToBuy = { ...product, quantity };
    navigate('/cart', { state: { cartItems: [itemToBuy] } });
  };

  if (loading) {
    return <div className="text-center py-20 text-brand-500 font-bold uppercase tracking-widest min-h-screen">Loading Product...</div>;
  }

  if (!product) return null;

  return (
    <div className="bg-[#111111] min-h-screen text-white font-sans py-12">
      <div className="container mx-auto px-6 max-w-6xl">
        <button onClick={() => navigate('/store')} className="text-gray-400 hover:text-brand-500 font-bold uppercase tracking-widest text-sm mb-8 flex items-center gap-2 transition-colors">
            ← Back to Store
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-street-900 border border-street-200 rounded-2xl overflow-hidden">
            <div className="h-96 md:h-auto bg-street-200 relative flex items-center justify-center p-8">
                {product.imageUrl ? (
                    <img src={getImageUrl(product.imageUrl)} alt={product.name} className={`w-full h-full object-contain drop-shadow-2xl ${product.stock === 0 ? 'grayscale' : ''}`} />
                ) : (
                    <span className="text-gray-500 font-heading text-6xl opacity-20">NO IMAGE</span>
                )}
                {product.stock === 0 && (
                    <div className="absolute top-4 right-4 bg-street-200 text-white text-sm font-bold uppercase px-4 py-2 z-10 font-heading">
                        Sold Out
                    </div>
                )}
            </div>

            <div className="p-8 md:p-12 flex flex-col justify-center">
                <span className="text-brand-500 font-bold uppercase tracking-widest text-sm mb-2 block">{product.category}</span>
                <h1 className="text-4xl md:text-5xl font-heading font-bold uppercase tracking-wide mb-4 leading-tight">{product.name}</h1>
                
                <p className="text-gray-400 text-lg mb-8 font-light leading-relaxed">
                    {product.description || "No description available for this premium gear."}
                </p>

                <div className="flex items-end gap-4 mb-8">
                    <span className="text-5xl font-heading font-bold text-brand-500">EGP {product.sellingPrice.toFixed(2)}</span>
                </div>

                <div className="space-y-6 mb-8 border-t border-street-200 pt-8">
                    <div>
                        <span className="block text-gray-400 font-bold uppercase tracking-widest text-sm mb-2">Availability</span>
                        <span className={`font-bold ${product.stock > 0 ? 'text-white' : 'text-red-500'}`}>
                            {product.stock > 0 ? `${product.stock} Units in Stock` : 'Currently Unavailable'}
                        </span>
                    </div>

                    {product.stock > 0 && (
                        <div>
                            <span className="block text-gray-400 font-bold uppercase tracking-widest text-sm mb-2">Quantity</span>
                            <div className="flex items-center gap-4">
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-12 h-12 flex items-center justify-center bg-street-100 border border-street-200 text-xl font-bold hover:border-brand-500 hover:text-brand-500 transition-colors">-</button>
                                <span className="text-xl font-bold w-8 text-center">{quantity}</span>
                                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="w-12 h-12 flex items-center justify-center bg-street-100 border border-street-200 text-xl font-bold hover:border-brand-500 hover:text-brand-500 transition-colors">+</button>
                            </div>
                        </div>
                    )}
                </div>

                <button 
                    onClick={handleBuyNow} 
                    disabled={product.stock === 0}
                    className="w-full bg-brand-500 text-street-900 font-bold uppercase tracking-wider px-8 py-5 rounded-none skew-x-[-10deg] shadow-[0_0_15px_rgba(204,255,0,0.5)] hover:bg-brand-400 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all text-lg"
                >
                    <span className="skew-x-[10deg] block">{product.stock === 0 ? 'Out of Stock' : 'Buy Now'}</span>
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}
