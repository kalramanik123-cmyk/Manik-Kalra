import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, total, updateQuantity, removeFromCart } = useCart();

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="flex justify-center mb-6">
          <ShoppingBag size={64} className="text-brand-gray-light" />
        </div>
        <h2 className="text-2xl font-bold uppercase tracking-tighter mb-4">Your cart is empty</h2>
        <p className="text-brand-gray mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link
          to="/"
          className="inline-block bg-brand-black text-brand-white px-8 py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold uppercase tracking-tighter mb-8">Shopping Cart</h1>
      
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Cart Items */}
        <div className="w-full lg:w-2/3">
          <div className="border-t border-brand-gray-light">
            {cart.map((item) => (
              <div key={`${item.id}-${item.size}`} className="flex py-6 border-b border-brand-gray-light">
                <div className="w-24 h-32 bg-brand-gray-light flex-shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="ml-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between mb-1">
                      <h3 className="text-sm font-bold uppercase tracking-wider">{item.name}</h3>
                      <button 
                        onClick={() => removeFromCart(item.id, item.size)}
                        className="text-brand-gray hover:text-brand-black"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <p className="text-sm text-brand-gray mb-1">Size: {item.size}</p>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="flex items-center border border-brand-gray-light">
                      <button 
                        onClick={() => updateQuantity(item.id, item.size, -1)}
                        className="px-3 py-1 text-brand-gray hover:text-brand-black"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.size, 1)}
                        className="px-3 py-1 text-brand-gray hover:text-brand-black"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="text-sm font-medium">₹{((item.salePrice || item.price) * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-1/3">
          <div className="bg-brand-gray-light p-6">
            <h2 className="text-lg font-bold uppercase tracking-wider mb-6">Order Summary</h2>
            <div className="space-y-4 mb-6 text-sm">
              <div className="flex justify-between">
                <span className="text-brand-gray">Subtotal</span>
                <span className="font-medium">₹{total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-brand-gray">Shipping</span>
                <span className="font-medium">Calculated at checkout</span>
              </div>
              <div className="flex justify-between border-t border-brand-gray pt-4">
                <span className="font-bold uppercase tracking-wider">Total</span>
                <span className="font-bold">₹{total.toLocaleString()}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="block w-full bg-brand-black text-brand-white text-center py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
