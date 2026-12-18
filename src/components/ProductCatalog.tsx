import { MessageCircle, Plus, Search, ShoppingBag } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatCurrency,
} from '../lib/whatsapp';
import type { Product, ProductCategory } from '../types/hotel';
import { ImageWithFallback } from './ImageWithFallback';

interface ProductCatalogProps {
  products: Product[];
  whatsappNumber: string;
  onAddToCart: (product: Product) => void;
}

const CATEGORIES: ('Todos' | ProductCategory)[] = [
  'Todos',
  'Suites y Estadías',
  'Experiencias Cusco',
];

export function ProductCatalog({
  products,
  whatsappNumber,
  onAddToCart,
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    'Todos' | ProductCategory
  >('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedId, setAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'Todos' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleAdd = (product: Product) => {
    onAddToCart(product);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section
      id="catalogo"
      className="py-16 md:py-24 bg-[#FAF8F4] border-b border-[#E5DEC9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#B81D24] mb-2">
              Catálogo Oficial
            </p>
            <h2
              className="font-display text-3xl md:text-4xl font-semibold text-[#0E3B22] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Habitaciones y referencias de Cusco
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#4A4F48] max-w-md leading-relaxed">
            Reserva nuestras habitaciones directamente por WhatsApp. Los circuitos
            turísticos se muestran solo como referencia informativa.
          </p>
        </div>

        {/* Interactive Filter Bar & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
          <div
            role="tablist"
            aria-label="Categorías del catálogo"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F2ECE0] rounded-lg border border-[#E5DEC9]"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0E3B22] text-[#FAF8F4] shadow-xs'
                      : 'text-[#3B4039] hover:text-[#0E3B22]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#6B7068] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar habitación o circuito..."
              aria-label="Buscar en el catálogo"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E5DEC9] rounded-lg text-[#181A17] placeholder:text-[#7A7F77] focus:outline-none focus:border-[#0E3B22]"
            />
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E5DEC9] rounded-xl p-12 text-center">
            <ShoppingBag className="w-8 h-8 text-[#C89D3C] mx-auto mb-3" />
            <p className="font-display text-xl text-[#0E3B22] mb-1">
              Sin coincidencias en esta categoría
            </p>
            <p className="text-sm text-[#4A4F48] mb-5">
              Prueba otra búsqueda o restablece el filtro para ver todo el catálogo.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Todos');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-[#0E3B22] text-[#FAF8F4] text-sm font-medium rounded-lg hover:bg-[#092716] transition-colors"
            >
              Ver todos los productos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredProducts.map((product) => {
              const isTourReference = product.category === 'Experiencias Cusco';
              const whatsappHref = buildWhatsAppUrl(
                whatsappNumber,
                buildSingleProductWhatsAppMessage(product)
              );
              const isJustAdded = addedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group bg-white border border-[#E5DEC9] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2ECE0]">
                    <ImageWithFallback
                      src={product.imageUrl}
                      alt={product.name}
                      fallbackTitle={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    {/* Unboxed typographic metadata (Zero-Pill discipline) */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B7068] mb-2">
                      <span className="font-medium text-[#0E3B22]">
                        {product.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isTourReference
                          ? 'Solo información'
                          : product.available
                          ? 'Disponible'
                          : 'Bajo reserva'}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-semibold text-[#181A17] mb-2 leading-snug">
                      {product.name}
                    </h3>

                    <p className="text-sm text-[#4A4F48] leading-relaxed mb-5 flex-1">
                      {product.description}
                    </p>

                    {isTourReference ? (
                      <div className="pt-4 border-t border-[#F2ECE0] flex items-center justify-between gap-3 text-xs">
                        <span className="text-[#6B7068]">
                          Circuito turístico informativo
                        </span>
                        <a
                          href="#tours"
                          className="font-semibold text-[#0E3B22] hover:text-[#B81D24] transition-colors whitespace-nowrap"
                        >
                          Ver guía de tours →
                        </a>
                      </div>
                    ) : (
                      <div className="pt-4 border-t border-[#F2ECE0]">
                        <div className="flex items-baseline justify-between gap-2 mb-4">
                          <span className="tabular-nums text-xl font-semibold text-[#0E3B22]">
                            {formatCurrency(product.price, product.currency)}
                          </span>
                          <span className="text-xs text-[#6B7068]">
                            {product.unitLabel}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            disabled={!product.available}
                            onClick={() => handleAdd(product)}
                            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap ${
                              !product.available
                                ? 'border-[#E5DEC9] text-[#9A9F97] bg-[#FAF8F4] cursor-not-allowed'
                                : isJustAdded
                                ? 'border-[#0E3B22] bg-[#0E3B22] text-[#FAF8F4]'
                                : 'border-[#0E3B22] text-[#0E3B22] hover:bg-[#F2ECE0]'
                            }`}
                          >
                            <Plus className="w-4 h-4 shrink-0" />
                            <span>{isJustAdded ? 'Agregado' : 'Al Pedido'}</span>
                          </button>

                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#168A4E] text-white text-xs sm:text-sm font-medium hover:bg-[#11713F] transition-colors whitespace-nowrap"
                          >
                            <MessageCircle className="w-4 h-4 shrink-0" />
                            <span>Pedir WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
