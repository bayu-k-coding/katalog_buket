import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check, Gift } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const formatRupiah = (number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(number);
};

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.status_tersedia) return;

    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const isUnavailable = !product.status_tersedia;

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-borderMuted/40 hover:border-primary/50 shadow-soft hover:shadow-elevated transition-all duration-300 flex flex-col h-full">
      {/* Product Image Frame */}
      <Link to={`/katalog/${product.id_produk}`} className="relative block aspect-[4/3] overflow-hidden bg-[#EFEEEB]">
        {product.foto ? (
          <img
            src={product.foto}
            alt={product.nama_produk}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const fallback = e.currentTarget.nextElementSibling;
              if (fallback) fallback.style.display = 'flex';
            }}
          />
        ) : null}
        <div
          style={{ display: product.foto ? 'none' : 'flex' }}
          className="w-full h-full flex-col items-center justify-center text-textMuted bg-[#EDE9E4] group-hover:bg-[#E5E0D9] transition-colors"
        >
          <div className="w-12 h-12 rounded-2xl bg-white/80 border border-borderMuted/40 flex items-center justify-center text-primary mb-1.5 shadow-sm group-hover:scale-110 transition-transform">
            <Gift className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-bold tracking-widest uppercase text-textMuted">
            {product.nama_kategori}
          </span>
        </div>

        {/* Category Pill Tag */}
        <span className="absolute top-2 left-2 sm:top-3 sm:left-3 max-w-[56%] truncate bg-[#FBF9F6]/90 backdrop-blur-sm text-textMuted text-[10px] sm:text-[11px] font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full border border-borderMuted/30 shadow-sm">
          {product.nama_kategori}
        </span>

        {/* Availability Status Badge */}
        {isUnavailable ? (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-red-600 text-white text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-sm">
            Habis
          </span>
        ) : (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-secondary/90 backdrop-blur-sm text-white text-[10px] sm:text-[11px] font-medium px-2 py-0.5 rounded-full shadow-sm">
            Tersedia
          </span>
        )}
      </Link>

      {/* Product Body */}
      <div className="p-3 sm:p-5 flex flex-col flex-1">
        {/* Sold count */}
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-textMuted mb-1.5 sm:mb-2">
          <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary shrink-0" />
          <span>Terjual {product.sold_count ?? 0}</span>
        </div>

        {/* Product Title */}
        <Link
          to={`/katalog/${product.id_produk}`}
          className="font-playfair font-semibold text-sm sm:text-lg text-[#1B1C1A] group-hover:text-primary transition-colors line-clamp-2 leading-snug mb-2.5 sm:mb-3 flex-1"
        >
          {product.nama_produk}
        </Link>

        {/* Price & CTA Action */}
        <div className="pt-2.5 sm:pt-3 border-t border-gray-100 flex items-center justify-between gap-2 mt-auto">
          <div className="min-w-0">
            <span className="text-[9px] sm:text-[10px] text-textMuted uppercase tracking-wider block font-medium">Harga</span>
            <span className="font-sans font-bold text-sm sm:text-lg text-primary block truncate">
              {formatRupiah(product.harga)}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isUnavailable}
            className={`shrink-0 flex items-center justify-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold transition-all shadow-sm cursor-pointer ${
              isUnavailable
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : added
                ? 'bg-secondary text-white'
                : 'bg-primary text-white hover:bg-primary-hover active:scale-95'
            }`}
            title={isUnavailable ? 'Produk tidak tersedia' : 'Tambah ke Keranjang'}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" />
                <span className="hidden sm:inline">Ditambah</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">+ Keranjang</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
