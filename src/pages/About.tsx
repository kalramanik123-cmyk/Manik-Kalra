export default function About({ settings }: { settings?: any }) {
  const about = settings?.about || {
    title: "About Kasturi",
    content: "Founded in the heart of Amroha, Kasturi Readymade Store began with a simple mission: to provide high-quality, fashionable clothing that empowers individuals to express their unique style. We believe that fashion is more than just clothing; it's a form of self-expression. That's why we meticulously curate our collections, focusing on contemporary designs, premium fabrics, and impeccable craftsmanship.",
    imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80"
  };

  const shopPhotos = settings?.shopPhotos || [
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=800&q=80"
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
      <h1 className="text-5xl font-bold uppercase tracking-tighter mb-12">{about.title}</h1>
      <div className="aspect-video bg-brand-gray-light mb-16 overflow-hidden">
        <img 
          src={about.imageUrl} 
          alt="Kasturi Storefront" 
          className="w-full h-full object-cover"
        />
      </div>
      <div className="space-y-8 text-lg text-brand-gray leading-relaxed max-w-2xl mx-auto text-left">
        <p>
          {about.content}
        </p>
        <p>
          Our commitment extends beyond just the clothes we sell. We strive to create an inclusive and welcoming 
          environment for all our customers, both online and in our physical store. We are dedicated to providing 
          exceptional customer service and ensuring that your shopping experience with us is nothing short of delightful.
        </p>
      </div>

      {/* Shop Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-16">
        {shopPhotos.map((photo: string, index: number) => (
          <div key={index} className="aspect-square overflow-hidden">
            <img 
              src={photo} 
              alt={`Shop interior ${index + 1}`} 
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
