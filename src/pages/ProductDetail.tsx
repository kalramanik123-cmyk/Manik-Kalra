import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Heart, Share2, Star, Check } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useCart } from '../context/CartContext';

interface Product {
  id: string;
  name: string;
  price: number;
  salePrice?: number;
  onSale?: boolean;
  image: string;
  category: string;
  description?: string;
  sizes?: string[];
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
        } else {
          console.error("No such product!");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const sizes = product?.sizes || ['XS', 'S', 'M', 'L', 'XL'];

  const handleAddToCart = () => {
    if (!product) return;
    if (!selectedSize) {
      alert("Please select a size first");
      return;
    }
    addToCart(product, selectedSize);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (!selectedSize) {
      alert("Please select a size first");
      return;
    }
    addToCart(product, selectedSize);
    navigate('/checkout');
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-24 text-center text-brand-gray uppercase tracking-widest">Loading Product...</div>;
  }

  if (!product) {
    return <div className="max-w-7xl mx-auto px-4 py-24 text-center text-brand-gray uppercase tracking-widest">Product not found.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Breadcrumbs */}
      <nav className="flex text-xs text-brand-gray mb-8 uppercase tracking-wider">
        <a href="/" className="hover:text-brand-black">Home</a>
        <ChevronRight size={14} className="mx-2" />
        <a href={`/category/${product.category}`} className="hover:text-brand-black capitalize">{product.category}</a>
        <ChevronRight size={14} className="mx-2" />
        <span className="text-brand-black font-medium">{product.name}</span>
      </nav>

      <div className="flex flex-col md:flex-row gap-12">
        {/* Image Gallery */}
        <div className="w-full md:w-3/5">
          <div className="grid grid-cols-2 gap-4">
            <img src={product.image} alt="Product Front" className="w-full aspect-[3/4] object-cover" />
            <img src={product.image} alt="Product Back" className="w-full aspect-[3/4] object-cover opacity-80" />
            <img src={product.image} alt="Product Detail" className="w-full aspect-[3/4] object-cover opacity-60" />
            <img src={product.image} alt="Product Lifestyle" className="w-full aspect-[3/4] object-cover opacity-40" />
          </div>
        </div>

        {/* Product Info */}
        <div className="w-full md:w-2/5 sticky top-24 self-start">
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-3xl font-bold uppercase tracking-tighter">{product.name}</h1>
            <button className="text-brand-gray hover:text-brand-black"><Heart size={24} /></button>
          </div>
          <div className="flex items-baseline gap-3 mb-6">
            {product.onSale ? (
              <>
                <p className="text-2xl font-bold text-red-600">₹{product.salePrice?.toLocaleString()}</p>
                <p className="text-lg text-brand-gray line-through">₹{product.price.toLocaleString()}</p>
              </>
            ) : (
              <p className="text-2xl font-bold">₹{product.price.toLocaleString()}</p>
            )}
          </div>

          <div className="flex items-center mb-6">
            <div className="flex text-yellow-400 mr-2">
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} fill="currentColor" />
              <Star size={16} className="text-brand-gray-light" />
            </div>
            <span className="text-sm text-brand-gray underline cursor-pointer">42 Reviews</span>
          </div>

          <p className="text-sm text-brand-gray mb-8 leading-relaxed">
            {product.description || "A classic piece crafted from premium materials. Minimalist design and timeless style."}
          </p>

          {/* Size Selector */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-bold uppercase tracking-wider">Select Size</span>
              <button className="text-xs text-brand-gray underline hover:text-brand-black">Size Guide</button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`py-3 text-sm font-medium border transition-colors ${
                    selectedSize === size 
                      ? 'border-brand-black bg-brand-black text-brand-white' 
                      : 'border-brand-gray-light hover:border-brand-black text-brand-black'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-4 mb-12">
            <button 
              onClick={handleAddToCart}
              className={`w-full py-4 text-sm font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                addedToCart 
                  ? 'bg-green-600 text-brand-white' 
                  : 'bg-brand-black text-brand-white hover:bg-brand-charcoal'
              }`}
            >
              {addedToCart ? (
                <>
                  <Check size={18} /> Added to Cart
                </>
              ) : (
                'Add to Cart'
              )}
            </button>
            <button 
              onClick={handleBuyNow}
              className="w-full bg-brand-white text-brand-black border border-brand-black py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-gray-light transition-colors"
            >
              Buy It Now
            </button>
          </div>

          {/* Details Accordion (Simplified) */}
          <div className="border-t border-brand-gray-light pt-6">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Product Details</h3>
            <ul className="list-disc list-inside text-sm text-brand-gray space-y-2">
              <li>55% Linen, 45% Cotton</li>
              <li>Machine wash cold</li>
              <li>Imported</li>
              <li>Model is 5'10" wearing size S</li>
            </ul>
          </div>
        </div>
      </div>

      {/* You Might Also Like */}
      <div className="mt-24 border-t border-brand-gray-light pt-12">
        <h2 className="text-2xl font-bold uppercase tracking-tighter mb-8 text-center">You Might Also Like</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {[1, 2, 3, 4].map((item) => (
            <a key={item} href={`/product/${item}`} className="group block">
              <div className="relative aspect-[3/4] overflow-hidden mb-4 bg-brand-gray-light">
                <img
                  src={`https://images.unsplash.com/photo-1515347619152-141158673719?auto=format&fit=crop&w=600&q=80&sig=${item + 10}`}
                  alt="Related Product"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <h3 className="text-sm font-medium text-brand-black truncate">Essential Cotton Tee</h3>
              <p className="text-sm text-brand-gray mt-1">₹999</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
