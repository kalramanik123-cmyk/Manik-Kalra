import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';

interface Product {
  id: string;
  name: string;
  price: number;
  salePrice?: number;
  onSale?: boolean;
  image: string;
  category: string;
}

export default function Home({ settings }: { settings?: any }) {
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [saleProducts, setSaleProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const hero = settings?.hero || {
    title: "Spring Collection '26",
    subtitle: "Discover the new season's essentials. Minimalist designs, premium fabrics, and timeless style for everyone.",
    imageUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1920&q=80",
    ctaText: "Shop Now"
  };

  const saleSection = settings?.saleSection || {
    enabled: false,
    title: "Season Sale",
    subtitle: "Up to 50% off on selected items"
  };

  const about = settings?.about || {
    title: "The Kasturi Promise",
    content: "At Kasturi Readymade Store, we believe that great style should be accessible to everyone. Our collections are curated with a focus on quality, comfort, and contemporary design. From everyday essentials to statement pieces, we bring you fashion that fits your life.",
    imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"
  };

  const categories = [
    { id: 'women', name: 'Women', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80' },
    { id: 'men', name: 'Men', image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=800&q=80' },
    { id: 'kids', name: 'Kids', image: 'https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&w=800&q=80' },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch New Arrivals
        const newArrivalsQuery = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(4));
        const newArrivalsSnapshot = await getDocs(newArrivalsQuery);
        const newArrivalsData = newArrivalsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Product[];
        setNewArrivals(newArrivalsData);

        // Fetch Sale Products if section is enabled
        if (saleSection.enabled) {
          const saleQuery = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
          const saleSnapshot = await getDocs(saleQuery);
          const allProducts = saleSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Product[];
          setSaleProducts(allProducts.filter(p => p.onSale).slice(0, 4));
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        // Fallback to mock data if Firestore is empty or fails
        const mockData = [
          { id: '1', name: 'Linen Blend Shirt', price: 1499, image: 'https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?auto=format&fit=crop&w=600&q=80', category: 'women' },
          { id: '2', name: 'Cotton Chino Trousers', price: 1999, image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80', category: 'men' },
          { id: '3', name: 'Rib-knit Dress', price: 2499, image: 'https://images.unsplash.com/photo-1515347619152-141158673719?auto=format&fit=crop&w=600&q=80', category: 'women' },
          { id: '4', name: 'Denim Jacket', price: 2999, image: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=600&q=80', category: 'men' },
        ];
        setNewArrivals(mockData);
        if (saleSection.enabled) {
          setSaleProducts(mockData.map(p => ({ ...p, onSale: true, salePrice: p.price * 0.7 })));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [saleSection.enabled]);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-[80vh] w-full bg-brand-beige flex items-center justify-center overflow-hidden">
        <img
          src={hero.imageUrl}
          alt="Hero Wallpaper"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold text-brand-white uppercase tracking-tighter mb-6 drop-shadow-lg">
            {hero.title}
          </h1>
          <p className="text-lg md:text-xl text-brand-white mb-8 font-medium drop-shadow-md">
            {hero.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/category/women"
              className="bg-brand-white text-brand-black px-8 py-4 text-sm font-bold uppercase tracking-wider hover:bg-brand-gray-light transition-colors"
            >
              {hero.ctaText}
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold uppercase tracking-tight text-center mb-12">Shop by Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((category) => (
            <Link key={category.id} to={`/category/${category.id}`} className="group relative block overflow-hidden aspect-[3/4]">
              <img
                src={category.image}
                alt={category.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300" />
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center bg-brand-white px-6 py-3">
                <span className="text-sm font-bold uppercase tracking-wider mr-2">{category.name}</span>
                <ArrowRight size={16} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New Arrivals Carousel (Simplified Grid for now) */}
      <section className="py-20 bg-brand-gray-light px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <h2 className="text-3xl font-bold uppercase tracking-tight">New Arrivals</h2>
            <Link to="/category/women" className="text-sm font-bold uppercase tracking-wider hover:underline flex items-center">
              View All <ArrowRight size={16} className="ml-1" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {newArrivals.map((product) => (
              <Link key={product.id} to={`/product/${product.id}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden mb-4 bg-brand-white">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="text-sm font-medium text-brand-black truncate">{product.name}</h3>
                <p className="text-sm text-brand-gray mt-1">₹{product.price.toLocaleString()}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Sale Section */}
      {saleSection.enabled && saleProducts.length > 0 && (
        <section className="py-20 bg-red-50 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12">
              <div>
                <h2 className="text-3xl font-bold uppercase tracking-tight text-red-600">{saleSection.title}</h2>
                <p className="text-red-500 mt-2">{saleSection.subtitle}</p>
              </div>
              <Link to="/category/women" className="text-sm font-bold uppercase tracking-wider text-red-600 hover:underline flex items-center mt-4 md:mt-0">
                Shop Sale <ArrowRight size={16} className="ml-1" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
              {saleProducts.map((product) => (
                <Link key={product.id} to={`/product/${product.id}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden mb-4 bg-brand-white">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 left-2 bg-red-600 text-brand-white text-[10px] font-bold uppercase tracking-wider px-2 py-1">
                      Sale
                    </div>
                  </div>
                  <h3 className="text-sm font-medium text-brand-black truncate">{product.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-sm font-bold text-red-600">₹{product.salePrice?.toLocaleString()}</p>
                    <p className="text-xs text-brand-gray line-through">₹{product.price.toLocaleString()}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Brand Story Teaser */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold uppercase tracking-tight mb-6">{about.title}</h2>
        <p className="text-lg text-brand-gray mb-8 leading-relaxed">
          {about.content}
        </p>
        <Link
          to="/about"
          className="inline-block border-b-2 border-brand-black pb-1 text-sm font-bold uppercase tracking-wider hover:text-brand-gray hover:border-brand-gray transition-colors"
        >
          Read Our Story
        </Link>
      </section>
    </div>
  );
}
