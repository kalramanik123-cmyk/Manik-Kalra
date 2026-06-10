import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

export default function Category() {
  const { id } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'products'),
          where('category', '==', id),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const productsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];
        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching products:", error);
        // Fallback or empty state
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProducts();
    }
  }, [id]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold uppercase tracking-tighter mb-8 capitalize">{id} Collection</h1>
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 space-y-8">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 border-b border-brand-gray-light pb-2">Category</h3>
            <ul className="space-y-2 text-sm text-brand-gray">
              <li><label className="flex items-center"><input type="checkbox" className="mr-2" /> Shirts</label></li>
              <li><label className="flex items-center"><input type="checkbox" className="mr-2" /> Trousers</label></li>
              <li><label className="flex items-center"><input type="checkbox" className="mr-2" /> Jackets</label></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 border-b border-brand-gray-light pb-2">Size</h3>
            <ul className="space-y-2 text-sm text-brand-gray">
              <li><label className="flex items-center"><input type="checkbox" className="mr-2" /> S</label></li>
              <li><label className="flex items-center"><input type="checkbox" className="mr-2" /> M</label></li>
              <li><label className="flex items-center"><input type="checkbox" className="mr-2" /> L</label></li>
            </ul>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <span className="text-sm text-brand-gray">Showing 12 products</span>
            <select className="border border-brand-gray-light px-4 py-2 text-sm focus:outline-none focus:border-brand-black">
              <option>Sort by: Recommended</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Newest</option>
            </select>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full py-12 text-center text-brand-gray uppercase tracking-widest">Loading...</div>
            ) : products.length > 0 ? (
              products.map((product) => (
                <Link key={product.id} to={`/product/${product.id}`} className="group cursor-pointer">
                  <div className="aspect-[3/4] bg-brand-gray-light mb-4 overflow-hidden relative">
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="text-sm font-medium text-brand-black">{product.name}</h3>
                  <p className="text-sm text-brand-gray mt-1">₹{product.price.toLocaleString()}</p>
                </Link>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-brand-gray uppercase tracking-widest">No products found in this category.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
