import React from 'react';
import { Heart, Trash2, ArrowRight } from 'lucide-react';
import { useFavourites } from '../context/FavouritesContext';
import { ProductCard } from '../components/shop/ProductCard';
import { Button } from '../components/ui/Button';

export function FavouritesPage() {
  const { favourites, clearFavourites } = useFavourites();

  return (
    <div className="bg-white min-h-[70vh] pb-16">
      {/* Soft Peach Header */}
      <section className="bg-[#FFF0EA] border-b border-[#f5d8cc] py-7">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#DC0000]">
              <Heart className="h-3.5 w-3.5 fill-[#DC0000]" />
              Saved Cuts
            </p>
            <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#1f2937] mt-1 leading-tight">
              Your Favourites
            </h1>
          </div>

          {favourites.length > 0 && (
            <button
              type="button"
              onClick={clearFavourites}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#f5cfc0] px-4 py-2 text-[12px] font-bold text-[#DC0000] hover:bg-[#DC0000] hover:text-white transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All ({favourites.length})
            </button>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10">
        {favourites.length === 0 ? (
          <div className="mx-auto max-w-md rounded-[24px] bg-[#FFF0EA]/60 border border-[#f5d8cc] p-10 text-center space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#DC0000] shadow-sm">
              <Heart className="h-8 w-8" />
            </div>
            <h2 className="text-[22px] font-extrabold text-[#1f2937]">Nothing Saved Yet</h2>
            <p className="text-[13.5px] text-gray-600">
              Tap the heart icon on any chicken cut to save it here for quick ordering next time.
            </p>
            <div className="pt-2">
              <Button to="/shop" size="md">
                Browse Products
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {favourites.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
