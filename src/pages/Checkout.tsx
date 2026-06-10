/// <reference types="vite/client" />
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, Loader2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, Timestamp, query, where, getDocs, limit, doc, updateDoc } from 'firebase/firestore';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchase?: number;
  expiryDate?: any;
  active: boolean;
  usageLimit?: number;
  usageCount: number;
}

export default function Checkout() {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const { cart, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [shippingInfo, setShippingInfo] = useState({
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    pinCode: '',
    phone: ''
  });

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const discountAmount = appliedCoupon ? (
    appliedCoupon.discountType === 'percentage' 
      ? (total * appliedCoupon.discountValue) / 100 
      : appliedCoupon.discountValue
  ) : 0;

  const finalTotal = total - discountAmount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsApplyingCoupon(true);
    setCouponError('');
    
    try {
      const q = query(
        collection(db, 'coupons'), 
        where('code', '==', couponCode.trim().toUpperCase()),
        where('active', '==', true),
        limit(1)
      );
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        setCouponError('Invalid or inactive coupon code');
        setAppliedCoupon(null);
        return;
      }

      const couponData = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as Coupon;

      // Validation
      if (couponData.minPurchase && total < couponData.minPurchase) {
        setCouponError(`Minimum purchase of ₹${couponData.minPurchase} required`);
        setAppliedCoupon(null);
        return;
      }

      if (couponData.expiryDate && couponData.expiryDate.toDate() < new Date()) {
        setCouponError('This coupon has expired');
        setAppliedCoupon(null);
        return;
      }

      if (couponData.usageLimit && couponData.usageCount >= couponData.usageLimit) {
        setCouponError('This coupon has reached its usage limit');
        setAppliedCoupon(null);
        return;
      }

      setAppliedCoupon(couponData);
      setCouponError('');
    } catch (error) {
      console.error("Coupon Error:", error);
      setCouponError('Error validating coupon');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handlePayment = async (paymentMethod: 'card' | 'upi' | 'cod') => {
    if (paymentMethod === 'cod') {
      await completeOrder('cod', 'pending');
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Create order on backend
      const response = await fetch('/api/payment/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: finalTotal,
          currency: 'INR',
          receipt: `receipt_${Date.now()}`
        })
      });

      const orderData = await response.json();

      if (!response.ok) throw new Error(orderData.error || 'Failed to create order');

      // 2. Open Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Kasturi Readymade Store",
        description: "Order Payment",
        order_id: orderData.id,
        handler: async (response: any) => {
          // 3. Verify payment on backend
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response)
          });

          const verifyData = await verifyRes.json();

          if (verifyData.status === 'success') {
            await completeOrder('razorpay', 'paid', response.razorpay_payment_id);
          } else {
            alert('Payment verification failed');
            setIsProcessing(false);
          }
        },
        prefill: {
          name: `${shippingInfo.firstName} ${shippingInfo.lastName}`,
          email: auth.currentUser?.email || '',
          contact: shippingInfo.phone
        },
        theme: {
          color: "#111111"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Payment Error:", error);
      alert("Payment failed to initialize. Please check if Razorpay keys are configured.");
      setIsProcessing(false);
    }
  };

  const completeOrder = async (method: string, status: string, paymentId?: string) => {
    try {
      const orderData = {
        userId: auth.currentUser?.uid || 'guest',
        items: cart,
        total: finalTotal,
        discountAmount,
        couponCode: appliedCoupon?.code || null,
        shippingInfo,
        paymentMethod: method,
        paymentId: paymentId || null,
        status,
        createdAt: Timestamp.now()
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      // Update coupon usage count if applicable
      if (appliedCoupon) {
        const couponRef = doc(db, 'coupons', appliedCoupon.id);
        await updateDoc(couponRef, {
          usageCount: (appliedCoupon.usageCount || 0) + 1
        });
      }

      clearCart();
      alert('Order Placed Successfully!');
      navigate('/account');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    } finally {
      setIsProcessing(false);
    }
  };

  if (cart.length === 0 && step !== 3) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold uppercase mb-4">Your cart is empty</h2>
        <Link to="/" className="bg-brand-black text-brand-white px-8 py-4 text-sm font-bold uppercase tracking-wider">
          Go Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold uppercase tracking-tighter mb-8 text-center">Checkout</h1>
      
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Checkout Steps */}
        <div className="w-full lg:w-2/3">
          {/* Step 1: Shipping */}
          <div className={`border border-brand-gray-light p-6 mb-6 ${step === 1 ? 'bg-brand-white' : 'bg-brand-gray-light opacity-50'}`}>
            <h2 className="text-lg font-bold uppercase tracking-wider mb-6 flex items-center justify-between">
              1. Shipping Address
              {step > 1 && <CheckCircle className="text-green-500" size={20} />}
            </h2>
            {step === 1 && (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
                <div className="grid grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="First Name" 
                    className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" 
                    required 
                    value={shippingInfo.firstName}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, firstName: e.target.value })}
                  />
                  <input 
                    type="text" 
                    placeholder="Last Name" 
                    className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" 
                    required 
                    value={shippingInfo.lastName}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, lastName: e.target.value })}
                  />
                </div>
                <input 
                  type="text" 
                  placeholder="Address" 
                  className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" 
                  required 
                  value={shippingInfo.address}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                />
                <input 
                  type="text" 
                  placeholder="Apartment, suite, etc. (optional)" 
                  className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" 
                  value={shippingInfo.apartment}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, apartment: e.target.value })}
                />
                <div className="grid grid-cols-3 gap-4">
                  <input 
                    type="text" 
                    placeholder="City" 
                    className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" 
                    required 
                    value={shippingInfo.city}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                  />
                  <select 
                    className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" 
                    required
                    value={shippingInfo.state}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value })}
                  >
                    <option value="">State</option>
                    <option value="UP">Uttar Pradesh</option>
                    <option value="DL">Delhi</option>
                    <option value="MH">Maharashtra</option>
                    <option value="GJ">Gujarat</option>
                  </select>
                  <input 
                    type="text" 
                    placeholder="PIN Code" 
                    className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" 
                    required 
                    value={shippingInfo.pinCode}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, pinCode: e.target.value })}
                  />
                </div>
                <input 
                  type="tel" 
                  placeholder="Phone Number" 
                  className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" 
                  required 
                  value={shippingInfo.phone}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                />
                <button
                  type="submit"
                  className="bg-brand-black text-brand-white px-8 py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors mt-6"
                >
                  Continue to Payment
                </button>
              </form>
            )}
          </div>

          {/* Step 2: Payment */}
          <div className={`border border-brand-gray-light p-6 ${step === 2 ? 'bg-brand-white' : 'bg-brand-gray-light opacity-50'}`}>
            <h2 className="text-lg font-bold uppercase tracking-wider mb-6">2. Payment Method</h2>
            {step === 2 && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <button
                    onClick={() => handlePayment('card')}
                    disabled={isProcessing}
                    className="border border-brand-gray p-6 flex items-center justify-between hover:border-brand-black transition-colors group disabled:opacity-50"
                  >
                    <div className="text-left">
                      <p className="text-sm font-bold uppercase tracking-wider">Pay with Razorpay</p>
                      <p className="text-xs text-brand-gray mt-1">Cards, UPI, Net Banking, Wallets</p>
                    </div>
                    {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />}
                  </button>

                  <button
                    onClick={() => handlePayment('cod')}
                    disabled={isProcessing}
                    className="border border-brand-gray p-6 flex items-center justify-between hover:border-brand-black transition-colors group disabled:opacity-50"
                  >
                    <div className="text-left">
                      <p className="text-sm font-bold uppercase tracking-wider">Cash on Delivery</p>
                      <p className="text-xs text-brand-gray mt-1">Pay when you receive your order</p>
                    </div>
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>

                <div className="flex justify-between items-center mt-8 pt-6 border-t border-brand-gray-light">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-sm text-brand-gray hover:text-brand-black underline"
                  >
                    Return to Shipping
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="w-full lg:w-1/3">
          <div className="bg-brand-gray-light p-6 sticky top-24">
            <h2 className="text-lg font-bold uppercase tracking-wider mb-6 border-b border-brand-gray pb-4">Order Summary</h2>
            
            <div className="max-h-[40vh] overflow-y-auto">
              {cart.map((item) => (
                <div key={`${item.id}-${item.size}`} className="flex items-center py-4 border-b border-brand-gray-light last:border-0">
                  <div className="w-16 h-20 bg-brand-white flex-shrink-0 relative">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    <span className="absolute -top-2 -right-2 bg-brand-gray text-brand-white text-xs w-5 h-5 flex items-center justify-center rounded-full">{item.quantity}</span>
                  </div>
                  <div className="ml-4 flex-1">
                    <h3 className="text-sm font-medium">{item.name}</h3>
                    <p className="text-xs text-brand-gray">{item.size}</p>
                  </div>
                  <p className="text-sm font-medium">₹{(item.salePrice || item.price).toLocaleString()}</p>
                </div>
              ))}
            </div>

            <div className="space-y-4 mt-6 text-sm">
              <div className="flex justify-between">
                <span className="text-brand-gray">Subtotal</span>
                <span className="font-medium">₹{total.toLocaleString()}</span>
              </div>
              
              {/* Coupon Section */}
              <div className="py-4 border-t border-b border-brand-gray-light">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Coupon Code" 
                    className="flex-1 border border-brand-gray px-3 py-2 text-xs focus:outline-none focus:border-brand-black uppercase"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    disabled={appliedCoupon !== null}
                  />
                  {appliedCoupon ? (
                    <button 
                      onClick={() => { setAppliedCoupon(null); setCouponCode(''); }}
                      className="text-xs text-red-500 font-bold uppercase"
                    >
                      Remove
                    </button>
                  ) : (
                    <button 
                      onClick={handleApplyCoupon}
                      disabled={isApplyingCoupon || !couponCode}
                      className="bg-brand-black text-brand-white px-4 py-2 text-xs font-bold uppercase tracking-wider disabled:opacity-50"
                    >
                      {isApplyingCoupon ? '...' : 'Apply'}
                    </button>
                  )}
                </div>
                {couponError && <p className="text-red-500 text-[10px] mt-1">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-green-600 text-[10px] mt-1 font-bold">
                    Coupon "{appliedCoupon.code}" applied! 
                    {appliedCoupon.discountType === 'percentage' ? ` (${appliedCoupon.discountValue}% off)` : ` (₹${appliedCoupon.discountValue} off)`}
                  </p>
                )}
              </div>

              {appliedCoupon && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span className="font-medium">-₹{discountAmount.toLocaleString()}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-brand-gray">Shipping</span>
                <span className="font-medium">Free</span>
              </div>
              <div className="flex justify-between border-t border-brand-gray pt-4 text-lg">
                <span className="font-bold uppercase tracking-wider">Total</span>
                <span className="font-bold">₹{finalTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
