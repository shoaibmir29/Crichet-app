import { fetchProducts } from '@/lib/data-service';
import ProductGrid from '@/components/product/ProductGrid';

export const revalidate = 60; // Revalidate every 60 seconds (ISR)

export default async function HomePage() {
  const products = await fetchProducts();
  const featuredProducts = products.filter(p => p.featured);

  return (
    <div>
      {/* Hero Section with Gradient Background */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-pink-50 to-purple-50">
        {/* Animated Background Shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className="container relative py-12 sm:py-16 md:py-24 px-4">
          <div className="text-center animate-fade-in-up">
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-display font-bold text-gray-900 mb-4 sm:mb-6 px-2">
              Welcome to{' '}
              <span className="bg-gradient-to-r from-primary-600 via-pink-600 to-purple-600 bg-clip-text text-transparent animate-gradient">
                Crochet By Rei
              </span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-700 max-w-3xl mx-auto mb-6 sm:mb-8 leading-relaxed px-4">
              Discover beautiful handmade crochet items crafted with{' '}
              <span className="text-primary-600 font-semibold">love</span> and{' '}
              <span className="text-pink-600 font-semibold">care</span>. Each piece is unique and made to bring{' '}
              <span className="text-purple-600 font-semibold">joy</span> to your life.
            </p>

            {/* Stats/Features */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto mt-8 sm:mt-12 px-4">
              <div className="bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow animate-fade-in-up animation-delay-200">
                <div className="text-3xl sm:text-4xl mb-2">🧶</div>
                <h3 className="font-bold text-gray-900 mb-1 text-sm sm:text-base">100% Handmade</h3>
                <p className="text-xs sm:text-sm text-gray-600">Crafted with premium yarn</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow animate-fade-in-up animation-delay-400">
                <div className="text-3xl sm:text-4xl mb-2">💝</div>
                <h3 className="font-bold text-gray-900 mb-1 text-sm sm:text-base">Made with Love</h3>
                <p className="text-xs sm:text-sm text-gray-600">Each stitch tells a story</p>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-shadow animate-fade-in-up animation-delay-600 sm:col-span-2 md:col-span-1">
                <div className="text-3xl sm:text-4xl mb-2">✨</div>
                <h3 className="font-bold text-gray-900 mb-1 text-sm sm:text-base">Unique Designs</h3>
                <p className="text-xs sm:text-sm text-gray-600">One-of-a-kind creations</p>
              </div>
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-16 md:h-24">
            <path d="M0,0 C300,100 900,100 1200,0 L1200,120 L0,120 Z" fill="white"></path>
          </svg>
        </div>
      </section>

      <div className="container py-8 sm:py-12 px-4">
        {/* All Products */}
        <section className="mb-12 sm:mb-20">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-6 sm:mb-8 animate-fade-in-up">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold bg-gradient-to-r from-primary-600 to-pink-600 bg-clip-text text-transparent mb-2">
                All Products
              </h2>
              <div className="h-1 w-20 sm:w-24 bg-gradient-to-r from-primary-600 to-pink-600 rounded-full"></div>
            </div>
            <div className="text-xs sm:text-sm text-gray-600 bg-gray-100 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full self-start sm:self-auto">
              {products.length} {products.length === 1 ? 'Product' : 'Products'}
            </div>
          </div>
          <div className="animate-fade-in-up animation-delay-200">
            <ProductGrid products={products} />
          </div>
        </section>

        {/* Featured Products */}
        {featuredProducts.length > 0 && (
          <section id="featured" className="mb-8 sm:mb-12">
            <div className="bg-gradient-to-br from-purple-50 via-pink-50 to-primary-50 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-6 sm:mb-8 animate-fade-in-up">
                <div>
                  <div className="inline-block bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold px-2.5 sm:px-3 py-1 rounded-full mb-2 sm:mb-3">
                    ⭐ FEATURED
                  </div>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                    Featured Products
                  </h2>
                  <div className="h-1 w-20 sm:w-24 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"></div>
                </div>
              </div>
              <div className="animate-fade-in-up animation-delay-200">
                <ProductGrid products={featuredProducts} />
              </div>
            </div>
          </section>
        )}

        {/* Empty State */}
        {products.length === 0 && (
          <div className="text-center py-20 animate-fade-in-up">
            <div className="text-8xl mb-6">🧶</div>
            <p className="text-gray-500 text-xl mb-4 font-semibold">
              No products available at the moment.
            </p>
            <p className="text-gray-400">
              Please check back soon for beautiful handmade crochet items!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
