import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy, Timestamp, getDoc, setDoc } from 'firebase/firestore';
import { Plus, Trash2, Edit2, Package, ShoppingCart, LogOut, LayoutDashboard, Search, Settings, Image as ImageIcon, Type, Phone, MapPin, Instagram, Facebook, Twitter, MessageCircle, Ticket } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  salePrice?: number;
  onSale?: boolean;
  category: string;
  image: string;
  description?: string;
  sizes?: string[];
  createdAt: any;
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

interface Order {
  id: string;
  userId: string;
  items: any[];
  total: number;
  status: string;
  createdAt: any;
}

export default function Admin() {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders' | 'settings' | 'coupons'>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [siteSettings, setSiteSettings] = useState<any>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    category: 'women',
    image: '',
    description: '',
    sizes: 'S,M,L,XL',
    onSale: false,
    salePrice: ''
  });
  const [isAddingCoupon, setIsAddingCoupon] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: '',
    minPurchase: '',
    expiryDate: '',
    active: true,
    usageLimit: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        // In a real app, you'd check the user's role in Firestore
        // For this demo, we'll assume the user is an admin if their email matches the one provided
        if (user.email === "kalramanik123@gmail.com") {
          setIsAdmin(true);
          fetchProducts();
          fetchOrders();
          fetchSettings();
          fetchCoupons();
        } else {
          setIsAdmin(false);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const fetchProducts = async () => {
    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const productsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      setProducts(productsData);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  };

  const fetchOrders = async () => {
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const ordersData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Order[];
      setOrders(ordersData);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }
  };

  const fetchSettings = async () => {
    try {
      const docRef = doc(db, 'settings', 'global');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSiteSettings(docSnap.data());
      } else {
        // Initial default settings
        const defaultSettings = {
          hero: {
            title: "Spring Collection '26",
            subtitle: "Discover the new season's essentials. Minimalist designs, premium fabrics, and timeless style for everyone.",
            imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1920&q=80",
            ctaText: "Shop Now"
          },
          announcement: {
            text: "Free Delivery on orders over ₹2000!",
            enabled: true
          },
          about: {
            title: "Our Story",
            content: "Kasturi Readymade Store was founded with a simple mission: to provide high-quality, stylish, and affordable clothing for the modern family. We believe that fashion should be accessible to everyone, and we take pride in our curated collection of premium fabrics and timeless designs.",
            imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"
          },
          contact: {
            address: "123 Fashion Street, Textile Market, Surat, Gujarat 395003",
            phone: "+91 98765 43210",
            email: "info@kasturistore.com",
            hours: "Mon - Sat: 10:00 AM - 9:00 PM"
          },
          shopPhotos: [
            "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=80"
          ],
          theme: {
            primaryColor: "#111111",
            fontFamily: "Inter"
          },
          socialLinks: {
            instagram: "",
            facebook: "",
            twitter: "",
            whatsapp: ""
          },
          saleSection: {
            enabled: false,
            title: "Season Sale",
            subtitle: "Up to 50% off on selected items"
          }
        };
        setSiteSettings(defaultSettings);
        await setDoc(docRef, defaultSettings);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'settings/global');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'settings', 'global'), siteSettings);
      alert("Settings saved successfully!");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/global');
    }
  };

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const fetchCoupons = async () => {
    try {
      const q = query(collection(db, 'coupons'), orderBy('code', 'asc'));
      const querySnapshot = await getDocs(q);
      const couponsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Coupon[];
      setCoupons(couponsData);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'coupons');
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const couponData = {
        ...newCoupon,
        discountValue: parseFloat(newCoupon.discountValue),
        minPurchase: newCoupon.minPurchase ? parseFloat(newCoupon.minPurchase) : null,
        expiryDate: newCoupon.expiryDate ? Timestamp.fromDate(new Date(newCoupon.expiryDate)) : null,
        usageLimit: newCoupon.usageLimit ? parseInt(newCoupon.usageLimit) : null,
        usageCount: 0
      };
      await addDoc(collection(db, 'coupons'), couponData);
      setIsAddingCoupon(false);
      setNewCoupon({ code: '', discountType: 'percentage', discountValue: '', minPurchase: '', expiryDate: '', active: true, usageLimit: '' });
      fetchCoupons();
      alert('Coupon added successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'coupons');
    }
  };

  const handleEditCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoupon) return;
    try {
      const couponData = {
        ...newCoupon,
        discountValue: parseFloat(newCoupon.discountValue),
        minPurchase: newCoupon.minPurchase ? parseFloat(newCoupon.minPurchase) : null,
        expiryDate: newCoupon.expiryDate ? Timestamp.fromDate(new Date(newCoupon.expiryDate)) : null,
        usageLimit: newCoupon.usageLimit ? parseInt(newCoupon.usageLimit) : null,
      };
      await updateDoc(doc(db, 'coupons', editingCoupon.id), couponData);
      setEditingCoupon(null);
      setIsAddingCoupon(false);
      setNewCoupon({ code: '', discountType: 'percentage', discountValue: '', minPurchase: '', expiryDate: '', active: true, usageLimit: '' });
      fetchCoupons();
      alert('Coupon updated successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `coupons/${editingCoupon.id}`);
    }
  };

  const startEditingCoupon = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setNewCoupon({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      minPurchase: coupon.minPurchase?.toString() || '',
      expiryDate: coupon.expiryDate ? new Date(coupon.expiryDate.seconds * 1000).toISOString().split('T')[0] : '',
      active: coupon.active,
      usageLimit: coupon.usageLimit?.toString() || ''
    });
    setIsAddingCoupon(true);
  };

  const handleDeleteCoupon = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this coupon?")) {
      try {
        await deleteDoc(doc(db, 'coupons', id));
        fetchCoupons();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `coupons/${id}`);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const productData = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        salePrice: newProduct.onSale ? parseFloat(newProduct.salePrice) : null,
        sizes: newProduct.sizes.split(',').map(s => s.trim()),
        createdAt: Timestamp.now()
      };
      await addDoc(collection(db, 'products'), productData);
      setIsAddingProduct(false);
      setNewProduct({ name: '', price: '', category: 'women', image: '', description: '', sizes: 'S,M,L,XL', onSale: false, salePrice: '' });
      fetchProducts();
      alert('Product added successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'products');
    }
  };

  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      const productData = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        salePrice: newProduct.onSale ? parseFloat(newProduct.salePrice) : null,
        sizes: newProduct.sizes.split(',').map(s => s.trim()),
      };
      await updateDoc(doc(db, 'products', editingProduct.id), productData);
      setEditingProduct(null);
      setNewProduct({ name: '', price: '', category: 'women', image: '', description: '', sizes: 'S,M,L,XL', onSale: false, salePrice: '' });
      fetchProducts();
      alert('Product updated successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${editingProduct.id}`);
    }
  };

  const startEditing = (product: Product) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      price: product.price.toString(),
      category: product.category,
      image: product.image,
      description: product.description || '',
      sizes: (product.sizes || []).join(','),
      onSale: product.onSale || false,
      salePrice: product.salePrice?.toString() || ''
    });
    setIsAddingProduct(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteDoc(doc(db, 'products', id));
        fetchProducts();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-black"></div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-bold uppercase tracking-tighter mb-8">Admin Access</h1>
        <p className="text-brand-gray mb-8">This area is restricted to store administrators only.</p>
        {!user ? (
          <button
            onClick={handleLogin}
            className="w-full bg-brand-black text-brand-white py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors"
          >
            Sign In with Google
          </button>
        ) : (
          <div className="space-y-4">
            <p className="text-red-500">You do not have admin privileges.</p>
            <button
              onClick={handleLogout}
              className="text-sm text-brand-black underline hover:text-brand-gray"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-brand-gray-light">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-brand-black text-brand-white">
        <div className="p-6">
          <h2 className="text-xl font-bold uppercase tracking-tighter">Kasturi Admin</h2>
        </div>
        <nav className="mt-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center px-6 py-4 text-sm font-medium uppercase tracking-wider transition-colors ${activeTab === 'dashboard' ? 'bg-brand-charcoal' : 'hover:bg-brand-charcoal'}`}
          >
            <LayoutDashboard size={18} className="mr-3" /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center px-6 py-4 text-sm font-medium uppercase tracking-wider transition-colors ${activeTab === 'products' ? 'bg-brand-charcoal' : 'hover:bg-brand-charcoal'}`}
          >
            <ShoppingCart size={18} className="mr-3" /> Products
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center px-6 py-4 text-sm font-medium uppercase tracking-wider transition-colors ${activeTab === 'orders' ? 'bg-brand-charcoal' : 'hover:bg-brand-charcoal'}`}
          >
            <Package size={18} className="mr-3" /> Orders
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center px-6 py-4 text-sm font-medium uppercase tracking-wider transition-colors ${activeTab === 'settings' ? 'bg-brand-charcoal' : 'hover:bg-brand-charcoal'}`}
          >
            <Settings size={18} className="mr-3" /> Site Settings
          </button>
          <button
            onClick={() => setActiveTab('coupons')}
            className={`w-full flex items-center px-6 py-4 text-sm font-medium uppercase tracking-wider transition-colors ${activeTab === 'coupons' ? 'bg-brand-charcoal' : 'hover:bg-brand-charcoal'}`}
          >
            <Ticket size={18} className="mr-3" /> Coupons
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-6 py-4 text-sm font-medium uppercase tracking-wider text-red-400 hover:bg-brand-charcoal mt-12"
          >
            <LogOut size={18} className="mr-3" /> Logout
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'dashboard' && (
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-tighter mb-8">Dashboard Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-brand-white p-6 shadow-sm border border-brand-gray-light">
                <p className="text-sm text-brand-gray uppercase tracking-wider mb-2">Total Products</p>
                <p className="text-4xl font-bold">{products.length}</p>
              </div>
              <div className="bg-brand-white p-6 shadow-sm border border-brand-gray-light">
                <p className="text-sm text-brand-gray uppercase tracking-wider mb-2">Total Orders</p>
                <p className="text-4xl font-bold">{orders.length}</p>
              </div>
              <div className="bg-brand-white p-6 shadow-sm border border-brand-gray-light">
                <p className="text-sm text-brand-gray uppercase tracking-wider mb-2">Total Revenue</p>
                <p className="text-4xl font-bold">₹{orders.reduce((acc, order) => acc + order.total, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold uppercase tracking-tighter">Manage Products</h1>
              <button
                onClick={() => setIsAddingProduct(true)}
                className="bg-brand-black text-brand-white px-6 py-3 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors flex items-center"
              >
                <Plus size={18} className="mr-2" /> Add Product
              </button>
            </div>

            {isAddingProduct && (
              <div className="bg-brand-white p-8 shadow-sm border border-brand-gray-light mb-8">
                <h2 className="text-xl font-bold uppercase tracking-tight mb-6">{editingProduct ? 'Edit Product Details' : 'New Product Details'}</h2>
                <form onSubmit={editingProduct ? handleEditProduct : handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Product Name</label>
                    <input
                      type="text"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Price (INR)</label>
                    <input
                      type="number"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Category</label>
                    <select
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    >
                      <option value="women">Women</option>
                      <option value="men">Men</option>
                      <option value="kids">Kids</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Image URL</label>
                    <input
                      type="url"
                      value={newProduct.image}
                      onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="onSale"
                        checked={newProduct.onSale}
                        onChange={(e) => setNewProduct({ ...newProduct, onSale: e.target.checked })}
                        className="h-4 w-4 text-brand-black border-brand-gray rounded focus:ring-brand-black"
                      />
                      <label htmlFor="onSale" className="ml-2 text-sm font-medium uppercase tracking-wider">On Sale</label>
                    </div>
                    {newProduct.onSale && (
                      <div className="flex-1">
                        <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Sale Price (INR)</label>
                        <input
                          type="number"
                          value={newProduct.salePrice}
                          onChange={(e) => setNewProduct({ ...newProduct, salePrice: e.target.value })}
                          className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                          required={newProduct.onSale}
                        />
                      </div>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Description</label>
                    <textarea
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black h-32"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Sizes (Comma separated)</label>
                    <input
                      type="text"
                      value={newProduct.sizes}
                      onChange={(e) => setNewProduct({ ...newProduct, sizes: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div className="md:col-span-2 flex gap-4">
                    <button
                      type="submit"
                      className="bg-brand-black text-brand-white px-8 py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors"
                    >
                      {editingProduct ? 'Update Product' : 'Save Product'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsAddingProduct(false); setEditingProduct(null); setNewProduct({ name: '', price: '', category: 'women', image: '', description: '', sizes: 'S,M,L,XL', onSale: false, salePrice: '' }); }}
                      className="bg-brand-white text-brand-black border border-brand-black px-8 py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-gray-light transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-brand-white shadow-sm border border-brand-gray-light overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-brand-gray-light border-b border-brand-gray-light">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Product</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Category</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Price</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-light">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-brand-gray-light transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <img src={product.image} alt={product.name} className="h-12 w-12 object-cover mr-4" />
                          <span className="text-sm font-medium">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm uppercase tracking-wider">{product.category}</td>
                      <td className="px-6 py-4 text-sm font-medium">
                        {product.onSale ? (
                          <div className="flex flex-col">
                            <span className="text-red-600">₹{product.salePrice?.toLocaleString()}</span>
                            <span className="text-xs text-brand-gray line-through">₹{product.price.toLocaleString()}</span>
                          </div>
                        ) : (
                          `₹${product.price.toLocaleString()}`
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-4">
                          <button 
                            onClick={() => startEditing(product)}
                            className="text-brand-gray hover:text-brand-black"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="text-red-400 hover:text-red-600"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-tighter mb-8">Customer Orders</h1>
            <div className="bg-brand-white shadow-sm border border-brand-gray-light overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-brand-gray-light border-b border-brand-gray-light">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Order ID</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Total</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-light">
                  {orders.map((order) => (
                    <tr key={order.id} className="hover:bg-brand-gray-light transition-colors">
                      <td className="px-6 py-4 text-sm font-medium">#{order.id.slice(-6).toUpperCase()}</td>
                      <td className="px-6 py-4 text-sm">{order.userId}</td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                          'bg-brand-gray-light text-brand-gray'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">₹{order.total.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-brand-gray">
                        {order.createdAt?.toDate().toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'settings' && siteSettings && (
          <div className="max-w-4xl">
            <h1 className="text-3xl font-bold uppercase tracking-tighter mb-8">Site Customization</h1>
            
            <form onSubmit={handleSaveSettings} className="space-y-12">
              {/* Hero Section */}
              <section className="bg-brand-white p-8 shadow-sm border border-brand-gray-light">
                <div className="flex items-center mb-6">
                  <ImageIcon className="mr-2 text-brand-gray" size={20} />
                  <h2 className="text-xl font-bold uppercase tracking-tight">Hero Banner & Wallpaper</h2>
                </div>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Hero Title</label>
                    <input
                      type="text"
                      value={siteSettings.hero.title}
                      onChange={(e) => setSiteSettings({ ...siteSettings, hero: { ...siteSettings.hero, title: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Hero Subtitle</label>
                    <textarea
                      value={siteSettings.hero.subtitle}
                      onChange={(e) => setSiteSettings({ ...siteSettings, hero: { ...siteSettings.hero, subtitle: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black h-24"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Hero Image URL (Wallpaper)</label>
                    <input
                      type="url"
                      value={siteSettings.hero.imageUrl}
                      onChange={(e) => setSiteSettings({ ...siteSettings, hero: { ...siteSettings.hero, imageUrl: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Button Text</label>
                    <input
                      type="text"
                      value={siteSettings.hero.ctaText}
                      onChange={(e) => setSiteSettings({ ...siteSettings, hero: { ...siteSettings.hero, ctaText: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                </div>
              </section>

              {/* Announcement Bar */}
              <section className="bg-brand-white p-8 shadow-sm border border-brand-gray-light">
                <div className="flex items-center mb-6">
                  <Type className="mr-2 text-brand-gray" size={20} />
                  <h2 className="text-xl font-bold uppercase tracking-tight">Announcement Bar</h2>
                </div>
                <div className="flex items-center mb-6">
                  <input
                    type="checkbox"
                    id="announcement-enabled"
                    checked={siteSettings.announcement.enabled}
                    onChange={(e) => setSiteSettings({ ...siteSettings, announcement: { ...siteSettings.announcement, enabled: e.target.checked } })}
                    className="h-4 w-4 text-brand-black border-brand-gray rounded focus:ring-brand-black"
                  />
                  <label htmlFor="announcement-enabled" className="ml-2 text-sm font-medium uppercase tracking-wider">Enable Announcement Bar</label>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Announcement Text</label>
                  <input
                    type="text"
                    value={siteSettings.announcement.text}
                    onChange={(e) => setSiteSettings({ ...siteSettings, announcement: { ...siteSettings.announcement, text: e.target.value } })}
                    className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                  />
                </div>
              </section>

              {/* About Section */}
              <section className="bg-brand-white p-8 shadow-sm border border-brand-gray-light">
                <div className="flex items-center mb-6">
                  <ImageIcon className="mr-2 text-brand-gray" size={20} />
                  <h2 className="text-xl font-bold uppercase tracking-tight">About Our Shop</h2>
                </div>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Section Title</label>
                    <input
                      type="text"
                      value={siteSettings.about.title}
                      onChange={(e) => setSiteSettings({ ...siteSettings, about: { ...siteSettings.about, title: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Our Story Content</label>
                    <textarea
                      value={siteSettings.about.content}
                      onChange={(e) => setSiteSettings({ ...siteSettings, about: { ...siteSettings.about, content: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black h-48"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Shop Photo URL</label>
                    <input
                      type="url"
                      value={siteSettings.about.imageUrl}
                      onChange={(e) => setSiteSettings({ ...siteSettings, about: { ...siteSettings.about, imageUrl: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                </div>
              </section>

              {/* Contact Info */}
              <section className="bg-brand-white p-8 shadow-sm border border-brand-gray-light">
                <div className="flex items-center mb-6">
                  <Phone className="mr-2 text-brand-gray" size={20} />
                  <h2 className="text-xl font-bold uppercase tracking-tight">Contact & Store Info</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Store Address</label>
                    <input
                      type="text"
                      value={siteSettings.contact.address}
                      onChange={(e) => setSiteSettings({ ...siteSettings, contact: { ...siteSettings.contact, address: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Phone Number</label>
                    <input
                      type="text"
                      value={siteSettings.contact.phone}
                      onChange={(e) => setSiteSettings({ ...siteSettings, contact: { ...siteSettings.contact, phone: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      value={siteSettings.contact.email}
                      onChange={(e) => setSiteSettings({ ...siteSettings, contact: { ...siteSettings.contact, email: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Store Hours</label>
                    <input
                      type="text"
                      value={siteSettings.contact.hours}
                      onChange={(e) => setSiteSettings({ ...siteSettings, contact: { ...siteSettings.contact, hours: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                </div>
              </section>

              {/* Theme & Fonts */}
              <section className="bg-brand-white p-8 shadow-sm border border-brand-gray-light">
                <div className="flex items-center mb-6">
                  <Type className="mr-2 text-brand-gray" size={20} />
                  <h2 className="text-xl font-bold uppercase tracking-tight">Theme & Fonts</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Primary Color (Hex)</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={siteSettings.theme.primaryColor}
                        onChange={(e) => setSiteSettings({ ...siteSettings, theme: { ...siteSettings.theme, primaryColor: e.target.value } })}
                        className="h-11 w-11 border border-brand-gray p-1 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={siteSettings.theme.primaryColor}
                        onChange={(e) => setSiteSettings({ ...siteSettings, theme: { ...siteSettings.theme, primaryColor: e.target.value } })}
                        className="flex-1 border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Font Family</label>
                    <select
                      value={siteSettings.theme.fontFamily}
                      onChange={(e) => setSiteSettings({ ...siteSettings, theme: { ...siteSettings.theme, fontFamily: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    >
                      <option value="Inter">Inter (Modern)</option>
                      <option value="Playfair Display">Playfair Display (Elegant)</option>
                      <option value="Space Grotesk">Space Grotesk (Tech)</option>
                      <option value="Outfit">Outfit (Clean)</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Social Links */}
              <section className="bg-brand-white p-8 shadow-sm border border-brand-gray-light">
                <div className="flex items-center mb-6">
                  <Instagram className="mr-2 text-brand-gray" size={20} />
                  <h2 className="text-xl font-bold uppercase tracking-tight">Social Media Links</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider flex items-center">
                      <Instagram size={14} className="mr-2" /> Instagram URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://instagram.com/yourprofile"
                      value={siteSettings.socialLinks?.instagram || ''}
                      onChange={(e) => setSiteSettings({ 
                        ...siteSettings, 
                        socialLinks: { ...(siteSettings.socialLinks || {}), instagram: e.target.value } 
                      })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider flex items-center">
                      <Facebook size={14} className="mr-2" /> Facebook URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://facebook.com/yourpage"
                      value={siteSettings.socialLinks?.facebook || ''}
                      onChange={(e) => setSiteSettings({ 
                        ...siteSettings, 
                        socialLinks: { ...(siteSettings.socialLinks || {}), facebook: e.target.value } 
                      })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider flex items-center">
                      <Twitter size={14} className="mr-2" /> Twitter URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://twitter.com/yourprofile"
                      value={siteSettings.socialLinks?.twitter || ''}
                      onChange={(e) => setSiteSettings({ 
                        ...siteSettings, 
                        socialLinks: { ...(siteSettings.socialLinks || {}), twitter: e.target.value } 
                      })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider flex items-center">
                      <MessageCircle size={14} className="mr-2" /> WhatsApp Number
                    </label>
                    <input
                      type="text"
                      placeholder="+91 82735 09998"
                      value={siteSettings.socialLinks?.whatsapp || ''}
                      onChange={(e) => setSiteSettings({ 
                        ...siteSettings, 
                        socialLinks: { ...(siteSettings.socialLinks || {}), whatsapp: e.target.value } 
                      })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                </div>
              </section>

              {/* Sale Section */}
              <section className="bg-brand-white p-8 shadow-sm border border-brand-gray-light">
                <div className="flex items-center mb-6">
                  <Package className="mr-2 text-brand-gray" size={20} />
                  <h2 className="text-xl font-bold uppercase tracking-tight">Sale Section</h2>
                </div>
                <div className="flex items-center mb-6">
                  <input
                    type="checkbox"
                    id="sale-enabled"
                    checked={siteSettings.saleSection?.enabled || false}
                    onChange={(e) => setSiteSettings({ ...siteSettings, saleSection: { ...(siteSettings.saleSection || {}), enabled: e.target.checked } })}
                    className="h-4 w-4 text-brand-black border-brand-gray rounded focus:ring-brand-black"
                  />
                  <label htmlFor="sale-enabled" className="ml-2 text-sm font-medium uppercase tracking-wider">Enable Sale Section on Home</label>
                </div>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Sale Title</label>
                    <input
                      type="text"
                      value={siteSettings.saleSection?.title || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, saleSection: { ...(siteSettings.saleSection || {}), title: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Sale Subtitle</label>
                    <input
                      type="text"
                      value={siteSettings.saleSection?.subtitle || ''}
                      onChange={(e) => setSiteSettings({ ...siteSettings, saleSection: { ...(siteSettings.saleSection || {}), subtitle: e.target.value } })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                </div>
              </section>

              <div className="sticky bottom-8 flex justify-end">
                <button
                  type="submit"
                  className="bg-brand-black text-brand-white px-12 py-5 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors shadow-xl"
                >
                  Save All Changes
                </button>
              </div>
            </form>
          </div>
        )}
        {activeTab === 'coupons' && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold uppercase tracking-tighter">Manage Coupons</h1>
              <button
                onClick={() => { setIsAddingCoupon(true); setEditingCoupon(null); setNewCoupon({ code: '', discountType: 'percentage', discountValue: '', minPurchase: '', expiryDate: '', active: true, usageLimit: '' }); }}
                className="bg-brand-black text-brand-white px-6 py-3 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors flex items-center"
              >
                <Plus size={18} className="mr-2" /> Create Coupon
              </button>
            </div>

            {isAddingCoupon && (
              <div className="bg-brand-white p-8 shadow-sm border border-brand-gray-light mb-8">
                <h2 className="text-xl font-bold uppercase tracking-tight mb-6">{editingCoupon ? 'Edit Coupon' : 'New Coupon Details'}</h2>
                <form onSubmit={editingCoupon ? handleEditCoupon : handleAddCoupon} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Coupon Code</label>
                    <input
                      type="text"
                      value={newCoupon.code}
                      onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                      required
                      placeholder="E.G. BONUS10"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Discount Type</label>
                    <select
                      value={newCoupon.discountType}
                      onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value as 'percentage' | 'fixed' })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Discount Value</label>
                    <input
                      type="number"
                      value={newCoupon.discountValue}
                      onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Min Purchase (Optional)</label>
                    <input
                      type="number"
                      value={newCoupon.minPurchase}
                      onChange={(e) => setNewCoupon({ ...newCoupon, minPurchase: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Expiry Date (Optional)</label>
                    <input
                      type="date"
                      value={newCoupon.expiryDate}
                      onChange={(e) => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 uppercase tracking-wider">Usage Limit (Optional)</label>
                    <input
                      type="number"
                      value={newCoupon.usageLimit}
                      onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })}
                      className="w-full border border-brand-gray px-4 py-3 text-sm focus:outline-none focus:border-brand-black"
                    />
                  </div>
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="coupon-active"
                      checked={newCoupon.active}
                      onChange={(e) => setNewCoupon({ ...newCoupon, active: e.target.checked })}
                      className="h-4 w-4 text-brand-black border-brand-gray rounded focus:ring-brand-black"
                    />
                    <label htmlFor="coupon-active" className="ml-2 text-sm font-medium uppercase tracking-wider">Active</label>
                  </div>
                  <div className="md:col-span-2 flex gap-4 mt-4">
                    <button
                      type="submit"
                      className="bg-brand-black text-brand-white px-8 py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors"
                    >
                      {editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsAddingCoupon(false); setEditingCoupon(null); }}
                      className="bg-brand-white text-brand-black border border-brand-black px-8 py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-gray-light transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-brand-white shadow-sm border border-brand-gray-light overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-brand-gray-light border-b border-brand-gray-light">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Code</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Discount</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Usage</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-gray-light">
                  {coupons.map((coupon) => (
                    <tr key={coupon.id} className="hover:bg-brand-gray-light transition-colors">
                      <td className="px-6 py-4 text-sm font-bold">{coupon.code}</td>
                      <td className="px-6 py-4 text-sm">
                        {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {coupon.usageCount} / {coupon.usageLimit || '∞'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded ${coupon.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {coupon.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-4">
                          <button onClick={() => startEditingCoupon(coupon)} className="text-brand-gray hover:text-brand-black">
                            <Edit2 size={18} />
                          </button>
                          <button onClick={() => handleDeleteCoupon(coupon.id)} className="text-red-400 hover:text-red-600">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
