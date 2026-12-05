import { useEffect, useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ShoppingBag, Star, Plus, Minus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Category } from '@/lib/datatable-colums/category-management';
import { useCart } from '@/hooks/use-cart';
import { checkout } from '@/routes';
import { formatRupiah } from '@/lib/utils';

interface ProductImage {
    id: number;
    url: string;
}

interface ProductVariantAttribute {
    name: string;
    options: string[];
}

interface ProductVariantItem {
    id: number;
    sku?: string | null;
    stock: number;
    attributes: { [key: string]: string };
    price: number;
    originalPrice: number;
    discountPercentage?: number;
    isOnSale?: boolean;
}

interface ProductProps {
    product: {
        id: number;
        name: string;
        description: string;
        price: number;
        originalPrice?: number | null;
        discountPercentage?: number;
        rating: number;
        reviewsCount: number;
        stock: number;
        category: Category[];
        tags: string[];
        images: ProductImage[];
        attributes: ProductVariantAttribute[];
        variants: ProductVariantItem[];
    };
}

export default function Product({ product }: ProductProps) {
    const [selectedImage, setSelectedImage] = useState(
        product.images[0]?.url || '/images/placeholder.jpg',
    );
    const [quantity, setQuantity] = useState(1);

    const { addItem } = useCart();

    // State untuk menyimpan opsi varian yang dipilih (inisialisasi dinamis dari data produk)
    const [selectedOptions, setSelectedOptions] = useState<{
        [key: string]: string;
    }>(() => {
        const initial: { [key: string]: string } = {};
        product.attributes.forEach((attr) => {
            if (attr.options.length > 0) {
                initial[attr.name] = attr.options[0];
            }
        });
        return initial;
    });

    const matchedVariant = useMemo(() => {
        if (!product.variants || product.variants.length === 0) return null;

        return (
            product.variants.find((variant) =>
                Object.entries(variant.attributes || {}).every(
                    ([attrName, attrVal]) =>
                        selectedOptions[attrName] === attrVal,
                ),
            ) ?? null
        );
    }, [product.variants, selectedOptions]);

    const activePrice = matchedVariant ? matchedVariant.price : product.price;

    const activeOriginalPrice = matchedVariant
        ? matchedVariant.originalPrice
        : product.originalPrice;

    const activeDiscountPercentage = matchedVariant
        ? matchedVariant.discountPercentage
        : product.discountPercentage;

    const activeStock = matchedVariant ? matchedVariant.stock : product.stock;

    useEffect(() => {
        if (activeStock > 0 && quantity > activeStock) {
            setQuantity(activeStock);
        } else if (activeStock === 0) {
            setQuantity(1);
        }
    }, [activeStock, quantity]);

    const handleQuantityChange = (type: 'increment' | 'decrement') => {
        if (type === 'increment') {
            if (quantity < activeStock) setQuantity((prev) => prev + 1);
        } else {
            if (quantity > 1) setQuantity((prev) => prev - 1);
        }
    };

    const isVariantSelectionRequired = product.attributes.length > 0;
    const canBuyNow =
        activeStock > 0 && (!isVariantSelectionRequired || Boolean(matchedVariant));

    const handleBuyNow = () => {
        if (!canBuyNow) return;

        const safeQty = Math.min(Math.max(1, quantity), activeStock);
        const payload = [
            {
                productId: product.id,
                variantId: matchedVariant?.id ?? null,
                quantity: safeQty,
            }
        ]

        router.get(checkout(), {
            items: JSON.stringify(payload),
        });
    }

    // DUMMY DATA UNTUK ULASAN (Belum dibuat di database)
    const dummyReviews = [
        {
            id: 1,
            user: 'Budi Santoso',
            rating: 5,
            comment:
                'Barang sangat bagus, pengiriman cepat dan packaging rapi!',
            date: '12 November 2026',
        },
        {
            id: 2,
            user: 'Siti Aminah',
            rating: 4,
            kualitas: 'Sangat baik',
            comment: 'Kualitas sesuai dengan harganya. Recommended seller!',
            date: '10 November 2026',
        },
    ];

    return (
        <>
            <Head title={`${product.name} - TokoKami`} />

            <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
                {/* ==================== MAIN PRODUCT SECTION ==================== */}
                <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
                        {/* Galeri Gambar */}
                        <div className="space-y-4 lg:col-span-6">
                            <div className="relative aspect-square overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                                <img
                                    src={selectedImage}
                                    alt={product.name}
                                    className="h-full w-full object-cover transition-all duration-300"
                                />
                                {activeDiscountPercentage ? (
                                    <Badge className="absolute top-4 left-4 rounded-full bg-destructive px-3 py-1 text-xs font-black text-destructive-foreground shadow">
                                        -{activeDiscountPercentage}% OFF
                                    </Badge>
                                ) : null}
                            </div>

                            <div className="flex items-center gap-3 overflow-x-auto pb-2">
                                {product.images.map((img) => (
                                    <button
                                        key={img.id}
                                        onClick={() =>
                                            setSelectedImage(img.url)
                                        }
                                        className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                                            selectedImage === img.url
                                                ? 'border-primary ring-2 ring-primary/20'
                                                : 'border-border opacity-70 hover:opacity-100'
                                        }`}
                                    >
                                        <img
                                            src={img.url}
                                            alt="Thumbnail"
                                            className="h-full w-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Informasi & Aksi Pembelian */}
                        <div className="space-y-6 lg:col-span-6">
                            <div>
                                <div className="mb-2 flex flex-wrap gap-1.5">
                                    {product.category?.map((cat) => (
                                        <span
                                            key={cat.slug}
                                            className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                                        >
                                            #{cat.name}
                                        </span>
                                    ))}
                                </div>

                                <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                                    {product.name}
                                </h1>

                                <div className="mt-3 flex items-center gap-3">
                                    <div className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-500">
                                        <Star className="h-3.5 w-3.5 fill-amber-500" />
                                        <span>{product.rating}</span>
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        ({product.reviewsCount} Ulasan)
                                    </span>
                                    <span className="text-muted-foreground">
                                        •
                                    </span>
                                    <span
                                        className={`text-sm font-medium ${activeStock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}
                                    >
                                        {activeStock > 0
                                            ? `Stok Tersedia (${activeStock})`
                                            : 'Stok Habis'}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-1 py-4">
                                <div className="text-3xl font-extrabold text-primary">
                                    {formatRupiah(activePrice)}
                                </div>
                                {activeOriginalPrice && (
                                    <div className="text-sm text-muted-foreground line-through">
                                        {formatRupiah(activeOriginalPrice)}
                                    </div>
                                )}
                            </div>

                            {/* Varian Atribut Dinamis */}
                            {product.attributes.length > 0 && (
                                <div className="space-y-4 pt-2">
                                    {product.attributes.map((attr, index) => (
                                        <div key={index} className="space-y-2">
                                            <label className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                                                Pilih {attr.name}:{' '}
                                                <span className="font-semibold text-foreground">
                                                    {selectedOptions[attr.name]}
                                                </span>
                                            </label>
                                            <div className="flex flex-wrap gap-2">
                                                {attr.options.map(
                                                    (opt, optIdx) => {
                                                        const isSelected =
                                                            selectedOptions[
                                                                attr.name
                                                            ] === opt;
                                                        return (
                                                            <button
                                                                key={optIdx}
                                                                onClick={() =>
                                                                    setSelectedOptions(
                                                                        (
                                                                            prev,
                                                                        ) => ({
                                                                            ...prev,
                                                                            [attr.name]:
                                                                                opt,
                                                                        }),
                                                                    )
                                                                }
                                                                className={`rounded-xl border px-4 py-2 text-xs font-bold transition-all ${
                                                                    isSelected
                                                                        ? 'border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                                                                        : 'border-border bg-background text-foreground hover:border-primary/50'
                                                                }`}
                                                            >
                                                                {opt}
                                                            </button>
                                                        );
                                                    },
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Kuantitas & Tombol Aksi */}
                            <div className="space-y-4 border-t border-border pt-4">
                                <div className="flex items-center gap-4">
                                    <span className="text-xs font-bold text-muted-foreground uppercase">
                                        Kuantitas:
                                    </span>
                                    <div className="flex items-center overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                handleQuantityChange(
                                                    'decrement',
                                                )
                                            }
                                            className="h-10 w-10 rounded-none hover:bg-accent"
                                        >
                                            <Minus className="h-4 w-4" />
                                        </Button>
                                        <span className="w-12 text-center text-sm font-bold">
                                            {quantity}
                                        </span>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                handleQuantityChange(
                                                    'increment',
                                                )
                                            }
                                            className="h-10 w-10 rounded-none hover:bg-accent"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                                    <Button
                                        onClick={() =>
                                            addItem(
                                                product.id,
                                                quantity,
                                                matchedVariant?.id ?? null,
                                                activeStock,
                                            )
                                        }
                                        size="lg"
                                        className="flex-1 gap-2 rounded-2xl bg-secondary py-6 font-bold text-secondary-foreground hover:bg-secondary/80 cursor-pointer"
                                    >
                                        <ShoppingBag className="h-5 w-5" />{' '}
                                        Masukkan Keranjang
                                    </Button>
                                    <Button
                                        type='button'
                                        disabled={!canBuyNow}
                                        onClick={handleBuyNow}
                                        size="lg"
                                        className="flex-1 gap-2 rounded-2xl py-6 font-bold shadow-lg shadow-primary/25 cursor-pointer"
                                    >
                                        {activeStock > 0 ? 'Beli Sekarang' : 'Stok Habis'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Deskripsi Produk */}
                    <div className="mt-16 space-y-4 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                        <h3 className="text-lg font-black tracking-tight">
                            Deskripsi Produk
                        </h3>
                        <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                            {product.description ||
                                'Tidak ada deskripsi untuk produk ini.'}
                        </p>
                    </div>

                    {/* Bagian Ulasan (Dummy) */}
                    <div className="mt-8 space-y-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                        <h3 className="text-lg font-black tracking-tight">
                            Ulasan Pembeli (Dummy)
                        </h3>
                        <div className="space-y-4">
                            {dummyReviews.map((rev) => (
                                <div
                                    key={rev.id}
                                    className="space-y-2 border-b border-border pb-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-bold">
                                            {rev.user}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            {rev.date}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {[...Array(rev.rating)].map((_, i) => (
                                            <Star
                                                key={i}
                                                className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                                            />
                                        ))}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {rev.comment}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
