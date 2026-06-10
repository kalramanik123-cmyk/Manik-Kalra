import { useState } from 'react';
import { Package, User, MapPin, LogOut } from 'lucide-react';

export default function Account() {
  const [activeTab, setActiveTab] = useState('orders');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  if (!isLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-24">
        <h1 className="text-3xl font-bold uppercase tracking-tighter mb-8 text-center">My Account</h1>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Email</label>
            <input type="email" className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Password</label>
            <input type="password" className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" />
          </div>
          <button 
            onClick={() => setIsLoggedIn(true)}
            className="w-full bg-brand-black text-brand-white py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors"
          >
            Sign In
          </button>
          <div className="text-center text-sm text-brand-gray">
            Don't have an account? <button className="text-brand-black underline hover:text-brand-gray">Create one</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold uppercase tracking-tighter mb-12">My Account</h1>
      
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sidebar */}
        <div className="w-full md:w-1/4">
          <nav className="space-y-2">
            <button 
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium uppercase tracking-wider transition-colors ${activeTab === 'orders' ? 'bg-brand-gray-light text-brand-black' : 'text-brand-gray hover:bg-brand-gray-light hover:text-brand-black'}`}
            >
              <Package size={18} className="mr-3" /> Orders
            </button>
            <button 
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium uppercase tracking-wider transition-colors ${activeTab === 'profile' ? 'bg-brand-gray-light text-brand-black' : 'text-brand-gray hover:bg-brand-gray-light hover:text-brand-black'}`}
            >
              <User size={18} className="mr-3" /> Profile
            </button>
            <button 
              onClick={() => setActiveTab('addresses')}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium uppercase tracking-wider transition-colors ${activeTab === 'addresses' ? 'bg-brand-gray-light text-brand-black' : 'text-brand-gray hover:bg-brand-gray-light hover:text-brand-black'}`}
            >
              <MapPin size={18} className="mr-3" /> Addresses
            </button>
            <button 
              onClick={() => setIsLoggedIn(false)}
              className="w-full flex items-center px-4 py-3 text-sm font-medium uppercase tracking-wider text-red-500 hover:bg-red-50 transition-colors mt-8"
            >
              <LogOut size={18} className="mr-3" /> Sign Out
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="w-full md:w-3/4">
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-2xl font-bold uppercase tracking-tight mb-6">Order History</h2>
              <div className="border border-brand-gray-light">
                {/* Order Item */}
                <div className="p-6 border-b border-brand-gray-light flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider mb-1">Order #KRS-1042</p>
                    <p className="text-sm text-brand-gray">Placed on March 28, 2026</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded uppercase tracking-wider">Delivered</span>
                    <p className="text-sm font-bold">₹2,498</p>
                  </div>
                  <button className="text-sm border border-brand-black px-4 py-2 uppercase tracking-wider hover:bg-brand-gray-light transition-colors">
                    View Details
                  </button>
                </div>
                {/* Order Item */}
                <div className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider mb-1">Order #KRS-1045</p>
                    <p className="text-sm text-brand-gray">Placed on March 30, 2026</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded uppercase tracking-wider">Processing</span>
                    <p className="text-sm font-bold">₹1,499</p>
                  </div>
                  <button className="text-sm border border-brand-black px-4 py-2 uppercase tracking-wider hover:bg-brand-gray-light transition-colors">
                    Track Order
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <div>
              <h2 className="text-2xl font-bold uppercase tracking-tight mb-6">Profile Details</h2>
              <form className="space-y-6 max-w-md">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">First Name</label>
                    <input type="text" defaultValue="John" className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Last Name</label>
                    <input type="text" defaultValue="Doe" className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Email</label>
                  <input type="email" defaultValue="john.doe@example.com" className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Phone</label>
                  <input type="tel" defaultValue="+91 98765 43210" className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black" />
                </div>
                <button className="bg-brand-black text-brand-white px-8 py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors">
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold uppercase tracking-tight">Saved Addresses</h2>
                <button className="text-sm font-bold uppercase tracking-wider underline hover:text-brand-gray">Add New</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-brand-black p-6 relative">
                  <span className="absolute top-0 right-0 bg-brand-black text-brand-white text-xs font-bold uppercase tracking-wider px-2 py-1">Default</span>
                  <h3 className="font-bold mb-2">John Doe</h3>
                  <p className="text-sm text-brand-gray leading-relaxed mb-4">
                    123 Main Street, Apt 4B<br />
                    New Delhi, DL 110001<br />
                    India
                  </p>
                  <div className="flex gap-4">
                    <button className="text-sm font-bold uppercase tracking-wider underline hover:text-brand-gray">Edit</button>
                    <button className="text-sm font-bold uppercase tracking-wider text-red-500 underline hover:text-red-700">Delete</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
