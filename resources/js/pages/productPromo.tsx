import React, { useMemo, useRef, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { Search, Heart, Plus, Tag, SlidersHorizontal, Zap } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
} from '@/components/ui/select';
import { SelectValue } from '@radix-ui/react-select';
import { productDetail } from '@/routes';
import { useWishlist } from '@/hooks/use-whislist';
import { useCart } from '@/hooks/use-cart';
import { productVariant } from '@/lib/datatable-colums/product-management';
import { formatPriceRange, formatRupiah } from '@/lib/utils';

interface Category {
    id: number;
    name: string;
    slug?: string;
}

interface PromoProductItem {
    id: number;
    name: string;
    description: string;
    price: number;
    minPrice?: number;
    maxPrice?: number;
    image: string;
    originalPrice?: number | null;
    originalMinPrice?: number | null;
    originalMaxPrice?: number | null;
    discountPercentage?: number | null;
    isOnSale?: boolean;
    stock?: number;
    hasVariants: boolean;
    variants?: productVariant[];
    category: Category[];
}

interface PromoPageProps {
    products: PromoProductItem[];
    categories?: Category[];
}

type PromoSortOption = 'discount' | 'latest' | 'price-asc' | 'price-desc';

export default function ProductsPromo({
    products,
    categories = [],
}: PromoPageProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [sortBy, setSortBy] = useState<PromoSortOption>('discount');

    const { isWishlisted, toggleWishlist } = useWishlist();
    const { addItem } = useCart();

    // Drag-to-scroll horizontal untuk bar kategori
    const categoryScrollRef = useRef<HTMLDivElement | null>(null);
    const isDraggingRef = useRef(false);
    const hasDraggedRef = useRef(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);
    const [isDraggingCategory, setIsDraggingCategory] = useState(false);

    const handleCategoryMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        const el = categoryScrollRef.current;
        if (!el) return;

        isDraggingRef.current = true;
        hasDraggedRef.current = false;
        startXRef.current = e.pageX - el.offsetLeft;
        scrollLeftRef.current = el.scrollLeft;
        setIsDraggingCategory(true);
    };

    const handleCategoryMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isDraggingRef.current || !categoryScrollRef.current) return;

        const x = e.pageX - categoryScrollRef.current.offsetLeft;
        const walk = x - startXRef.current;

        if (Math.abs(walk) > 4) {
            hasDraggedRef.current = true;
        }

        categoryScrollRef.current.scrollLeft = scrollLeftRef.current - walk;
    };

    const stopCategoryDragging = () => {
        isDraggingRef.current = false;
        setIsDraggingCategory(false);
        setTimeout(() => {
            hasDraggedRef.current = false;
        }, 0);
    };

    // Pastikan hanya item yang memang sedang promo/memiliki potongan harga yang tampil
    const promoItems = useMemo(() => {
        return products.filter(
            (item) =>
                Boolean(item.isOnSale) ||
                Boolean(item.originalPrice && item.originalPrice > item.price),
        );
    }, [products]);

    const categoryOptions = useMemo(() => {
        if (categories.length > 0) return categories;

        const map = new Map<number, Category>();
        promoItems.forEach((prod) => {
            prod.category?.forEach((cat) => {
                if (!map.has(cat.id)) {
                    map.set(cat.id, cat);
                }
            });
        });
        return Array.from(map.values());
    }, [categories, promoItems]);

    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        const result = promoItems.filter((item) => {
            const matchesSearch =
                !q ||
                item.name.toLowerCase().includes(q) ||
                (item.description &&
                    item.description.toLowerCase().includes(q)) ||
                item.category?.some((c) => c.name.toLowerCase().includes(q));

            const matchesCategory =
                selectedCategory === 'all' ||
                item.category?.some(
                    (c) =>
                        String(c.id) === selectedCategory ||
                        c.slug === selectedCategory,
                );

            return matchesSearch && matchesCategory;
        });

        return [...result].sort((a, b) => {
            switch (sortBy) {
                case 'price-asc':
                    return a.price - b.price;
                case 'price-desc':
                    return b.price - a.price;
                case 'latest':
                    return b.id - a.id;
                case 'discount':
                default:
                    return (
                        (b.discountPercentage ?? 0) -
                        (a.discountPercentage ?? 0)
                    );
            }
        });
    }, [promoItems, searchQuery, selectedCategory, sortBy]);

    const resetFilters = () => {
        setSearchQuery('');
        setSelectedCategory('all');
        setSortBy('discount');
    };

    return (
        <>
            <Head title="Promo & Diskon - TokoKami" />

            <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
                {/* ==================== MAIN PROMO CATALOG ==================== */}
                <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                    {/* Breadcrumb & Header */}
                    <div className="space-y-2">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                            <div className="space-y-1">
                                <div className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1 text-xs font-bold text-destructive">
                                    <Zap className="h-3.5 w-3.5 fill-destructive" />
                                    Penawaran Spesial Aktif
                                </div>
                                <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                                    Semua Produk Promo
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Menampilkan{' '}
                                    <span className="font-semibold text-foreground">
                                        {filteredProducts.length}
                                    </span>{' '}
                                    produk dengan potongan harga.
                                </p>
                            </div>

                            {/* Search Mobile */}
                            <div className="relative w-full md:hidden">
                                <Input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    placeholder="Cari produk promo..."
                                    className="h-10 w-full rounded-xl pr-4 pl-10"
                                />
                                <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            </div>
                        </div>
                    </div>

                    {/* Filter & Sort Bar */}
                    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center">
                        <div
                            ref={categoryScrollRef}
                            onMouseDown={handleCategoryMouseDown}
                            onMouseMove={handleCategoryMouseMove}
                            onMouseUp={stopCategoryDragging}
                            onMouseLeave={stopCategoryDragging}
                            className={`flex [scrollbar-width:none] items-center gap-2 overflow-x-auto pb-1 select-none [-ms-overflow-style:none] lg:pb-0 [&::-webkit-scrollbar]:hidden ${
                                isDraggingCategory
                                    ? 'cursor-grabbing'
                                    : 'cursor-grab'
                            }`}
                        >
                            <span className="mr-1 flex shrink-0 items-center gap-1 text-xs font-semibold text-muted-foreground">
                                <SlidersHorizontal className="h-3.5 w-3.5" />
                                Kategori:
                            </span>
                            <Button
                                type="button"
                                size="sm"
                                variant={
                                    selectedCategory === 'all'
                                        ? 'default'
                                        : 'outline'
                                }
                                className="h-8 shrink-0 rounded-full text-xs"
                                onClick={() => {
                                    if (hasDraggedRef.current) return;
                                    setSelectedCategory('all');
                                }}
                            >
                                Semua
                            </Button>
                            {categoryOptions.map((cat) => {
                                const val = cat.slug || String(cat.id);
                                const active = selectedCategory === val;
                                return (
                                    <Button
                                        key={cat.id}
                                        type="button"
                                        size="sm"
                                        variant={active ? 'default' : 'outline'}
                                        className="h-8 shrink-0 rounded-full text-xs"
                                        onClick={() => {
                                            if (hasDraggedRef.current) return;
                                            setSelectedCategory(val);
                                        }}
                                    >
                                        {cat.name}
                                    </Button>
                                );
                            })}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            <Select
                                value={sortBy}
                                onValueChange={(val) =>
                                    setSortBy(val as PromoSortOption)
                                }
                                aria-label="Urutkan promo"
                            >
                                <SelectTrigger className="h-8 rounded-full border border-input bg-background px-3 text-xs font-medium focus:ring-2 focus:ring-ring focus:outline-none">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="discount">
                                        Diskon Terbesar
                                    </SelectItem>
                                    <SelectItem value="latest">
                                        Terbaru
                                    </SelectItem>
                                    <SelectItem value="price-asc">
                                        Harga Terendah
                                    </SelectItem>
                                    <SelectItem value="price-desc">
                                        Harga Tertinggi
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Grid Produk Promo */}
                    {filteredProducts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center space-y-3 rounded-3xl border border-dashed border-border bg-card/50 px-4 py-16 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                                <Tag className="h-7 w-7" />
                            </div>
                            <h2 className="text-lg font-bold">
                                Belum Ada Promo yang Cocok
                            </h2>
                            <p className="max-w-sm text-xs text-muted-foreground">
                                Coba ubah kata kunci pencarian atau reset filter
                                kategori.
                            </p>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={resetFilters}
                                className="rounded-full"
                            >
                                Reset Filter
                            </Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {filteredProducts.map((product) => {
                                const isOutOfStock =
                                    typeof product.stock === 'number' &&
                                    product.stock <= 0;

                                return (
                                    <Link href={productDetail(product.id)}>
                                        <Card
                                            key={product.id}
                                            className="group flex flex-col gap-0 overflow-hidden rounded-2xl border-border bg-card p-0 shadow-sm transition-all duration-300 hover:shadow-md"
                                        >
                                            <div className="relative aspect-square overflow-hidden bg-muted">
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                                                        isOutOfStock
                                                            ? 'opacity-60'
                                                            : ''
                                                    }`}
                                                />

                                                <Badge className="absolute top-3 left-3 rounded-full bg-destructive px-2 py-0.5 text-[11px] font-bold text-destructive-foreground shadow-sm">
                                                    {product.discountPercentage
                                                        ? `-${product.discountPercentage}%`
                                                        : product.originalPrice
                                                          ? `Hemat ${formatRupiah(product.originalPrice - product.price)}`
                                                          : 'SALE'}
                                                </Badge>

                                                {isOutOfStock && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="absolute bottom-3 left-3 text-[10px] font-bold"
                                                    >
                                                        Stok Habis
                                                    </Badge>
                                                )}

                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        toggleWishlist(
                                                            product.id,
                                                        );
                                                    }}
                                                    className="absolute top-3 right-3 h-8 w-8 rounded-full bg-background/80 text-foreground backdrop-blur-sm hover:bg-background"
                                                >
                                                    <Heart
                                                        className={`h-4 w-4 transition-colors ${
                                                            isWishlisted(
                                                                product.id,
                                                            )
                                                                ? 'fill-rose-500 text-rose-500'
                                                                : 'text-foreground'
                                                        }`}
                                                    />
                                                </Button>
                                            </div>

                                            <CardContent className="flex flex-1 flex-col justify-between space-y-3 p-4">
                                                <div>
                                                    <div className="mb-1.5 flex flex-wrap gap-1">
                                                        {product.category?.map(
                                                            (cat) => (
                                                                <span
                                                                    key={cat.id}
                                                                    className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                                                                >
                                                                    #{cat.name}
                                                                </span>
                                                            ),
                                                        )}
                                                    </div>

                                                    <Link
                                                        href={`/product/${product.id}`}
                                                    >
                                                        <h3 className="line-clamp-2 text-sm font-semibold transition-colors group-hover:text-primary">
                                                            {product.name}
                                                        </h3>
                                                    </Link>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
                                                    <div>
                                                        <div className="text-base font-extrabold text-foreground">
                                                            {formatPriceRange(
                                                                product.minPrice,
                                                                product.maxPrice,
                                                                product.price,
                                                            )}
                                                        </div>
                                                        {product.isOnSale &&
                                                            product.originalMinPrice &&
                                                            product.originalMinPrice >
                                                                (product.minPrice ??
                                                                    product.price) && (
                                                                <div className="text-xs text-muted-foreground line-through">
                                                                    {formatPriceRange(
                                                                        product.originalMinPrice,
                                                                        product.originalMaxPrice ??
                                                                            product.originalMinPrice,
                                                                        product.originalPrice ??
                                                                            0,
                                                                    )}
                                                                </div>
                                                            )}
                                                    </div>

                                                    <Button
                                                        type="button"
                                                        size="icon"
                                                        disabled={isOutOfStock}
                                                        onClick={(e) => {
                                                            if (
                                                                !product.hasVariants
                                                            ) {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                addItem(
                                                                    product.id,
                                                                    1,
                                                                );
                                                            }
                                                        }}
                                                        className="h-9 w-9 shrink-0 cursor-pointer rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
                                                    >
                                                        <Plus className="h-5 w-5" />
                                                        <span className="sr-only">
                                                            Tambah ke keranjang
                                                        </span>
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}
