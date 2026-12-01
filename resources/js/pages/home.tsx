import { useState, useEffect } from "react";
import { Head, Link } from "@inertiajs/react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

// Import Icons dari Lucide React
import {
    Heart,
    ChevronRight,
    ChevronLeft,
    Plus,
    PackageX,
    Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Banner } from "@/lib/datatable-colums/banner-slider";
import { productCatalog, productDetail, promo } from "@/routes";
import { useWishlist } from "@/hooks/use-whislist";
import { useCart } from "@/hooks/use-cart";
import { productVariant } from "@/lib/datatable-colums/product-management";
import { formatPriceRange, formatRupiah } from "@/lib/utils";

// ==================== INTERFACES (Untuk Props CMS) ====================
interface Category {
    id: number;
    name: string;
    slug: string;
}

interface ProductItem {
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

interface HomeProps {
    banners?: Banner[];
    products?: ProductItem[];
    promoProducts?: ProductItem[];
}

export default function StorefrontHome({
    banners,
    products,
    promoProducts,
}: HomeProps) {
    const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
        Autoplay({ delay: 5000, stopOnInteraction: false }),
    ]);
    const [selectedIndex, setSelectedIndex] = useState(0);

    const { isWishlisted, toggleWishlist } = useWishlist();
    const { addItem } = useCart();

    useEffect(() => {
        if (!emblaApi) return;
        emblaApi.on("select", () => {
            setSelectedIndex(emblaApi.selectedScrollSnap());
        });
    }, [emblaApi]);

    return (
        <>
            <Head title="TokoKami - Belanja Online Mudah & Terpercaya" />

            <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
                {/* ==================== HERO BANNER SLIDER / PLACEHOLDER ==================== */}
                <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 md:py-8 lg:px-8">
                    <div className="relative overflow-hidden rounded-3xl bg-zinc-950 text-white shadow-xl">
                        {!banners || banners.length === 0 ? (
                            /* PLACEHOLDER KETIKA BANNER KOSONG */
                            <div className="relative z-10 max-w-2xl space-y-4 p-8 md:p-14 lg:p-16">
                                <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/20 px-3.5 py-1 text-xs font-semibold text-primary backdrop-blur-sm">
                                    <Sparkles className="h-3.5 w-3.5" /> Selamat
                                    Datang
                                </div>
                                <h1 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
                                    Jelajahi Produk Terbaik di TokoKami
                                </h1>
                                <p className="text-sm font-normal text-zinc-300 sm:text-base">
                                    Platform belanja online terpercaya dengan
                                    pilihan produk berkualitas tinggi untuk
                                    memenuhi kebutuhan Anda.
                                </p>
                                <div className="pt-2">
                                    <Link href="#products-section">
                                        <Button
                                            size="lg"
                                            className="rounded-full bg-primary px-8 font-bold text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90"
                                        >
                                            Lihat Produk{" "}
                                            <ChevronRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            /* SLIDER NORMAL KETIKA BANNER ADA */
                            <>
                                <div className="overflow-hidden" ref={emblaRef}>
                                    <div className="flex">
                                        {banners.map((banner) => (
                                            <div
                                                key={banner.id}
                                                className="relative min-w-0 flex-[0_0_100%]"
                                            >
                                                {/* 1. Berikan tinggi tetap (h-...) dan flexbox untuk merapikan posisi teks */}
                                                <div className="relative z-10 flex h-[320px] max-w-2xl flex-col justify-center space-y-4 p-6 sm:h-[400px] sm:p-10 md:p-14 lg:h-[450px] lg:p-16">
                                                    {/* Title (Hanya dirender jika ada isinya) */}
                                                    {banner.title && (
                                                        <h1 className="text-2xl leading-tight font-extrabold tracking-tight drop-shadow-md sm:text-4xl lg:text-5xl">
                                                            {banner.title}
                                                        </h1>
                                                    )}

                                                    {/* Subtitle (Hanya dirender jika ada isinya) */}
                                                    {banner.subtitle && (
                                                        <p className="line-clamp-2 text-xs font-normal text-zinc-200 drop-shadow sm:text-sm md:text-base">
                                                            {banner.subtitle}
                                                        </p>
                                                    )}

                                                    {/* Button (Hanya dirender jika btn_text & link_url terisi) */}
                                                    {banner.link_url && (
                                                        <div className="pt-2">
                                                            <Link
                                                                href={
                                                                    banner.link_url
                                                                }
                                                            >
                                                                <Button
                                                                    size="lg"
                                                                    className="rounded-full bg-primary px-8 font-bold text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90"
                                                                >
                                                                    {banner.btn_text ??
                                                                        "Cek Sekarang"}{" "}
                                                                    <ChevronRight className="ml-2 h-4 w-4" />
                                                                </Button>
                                                            </Link>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* 2. Gambar background dibuat absolute agar selalu menutup kontainer dengan rapi */}
                                                <div className="absolute inset-0 z-0">
                                                    <img
                                                        src={`/storage/${banner.image_path}`}
                                                        alt={
                                                            banner.title ||
                                                            "Banner TokoKami"
                                                        }
                                                        className="h-full w-full object-cover opacity-50 mix-blend-overlay"
                                                    />
                                                    {/* Gradient overlay agar teks tetap terbaca meskipun gambar terang */}
                                                    <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/70 to-transparent" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="absolute right-6 bottom-6 z-20 flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-9 w-9 rounded-full border-white/20 bg-background/20 text-white backdrop-blur-md hover:bg-background/40"
                                        onClick={() => emblaApi?.scrollPrev()}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-9 w-9 rounded-full border-white/20 bg-background/20 text-white backdrop-blur-md hover:bg-background/40"
                                        onClick={() => emblaApi?.scrollNext()}
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>

                                <div className="absolute bottom-6 left-8 z-20 flex items-center gap-2">
                                    {banners.map((_, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() =>
                                                emblaApi?.scrollTo(idx)
                                            }
                                            className={`h-2 rounded-full transition-all duration-300 ${
                                                selectedIndex === idx
                                                    ? "w-8 bg-primary"
                                                    : "w-2 bg-white/40"
                                            }`}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </section>

                {/* ==================== PROMO / SALE SECTION ==================== */}
                {promoProducts && promoProducts.length > 0 && (
                    <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight">
                                    Produk Lagi Promo
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Penawaran spesial & potongan harga yang
                                    sedang berlangsung.
                                </p>
                            </div>
                            <Link
                                href={promo()}
                                className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline sm:flex"
                            >
                                Lihat Semua <ChevronRight className="h-4 w-4" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {promoProducts.map((product) => {
                                const isOutOfStock =
                                    typeof product.stock === "number" &&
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
                                                            ? "opacity-60"
                                                            : ""
                                                    }`}
                                                />

                                                <Badge className="absolute top-3 left-3 rounded-full bg-destructive px-2 py-0.5 text-[11px] font-bold text-destructive-foreground shadow-sm">
                                                    {product.discountPercentage
                                                        ? `-${product.discountPercentage}%`
                                                        : product.originalPrice
                                                          ? `Hemat ${formatRupiah(product.originalPrice - product.price)}`
                                                          : "SALE"}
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
                                                                ? "fill-rose-500 text-rose-500"
                                                                : "text-foreground"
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

                                                    <h3 className="line-clamp-2 text-sm font-semibold transition-colors group-hover:text-primary">
                                                        {product.name}
                                                    </h3>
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
                    </section>
                )}

                {/* ==================== FEATURED PRODUCTS / PLACEHOLDER ==================== */}
                <section
                    id="products-section"
                    className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8"
                >
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight">
                                Katalog Produk
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Temukan berbagai produk pilihan dengan tag dan
                                kategori relevan.
                            </p>
                        </div>
                        <Link
                            href={productCatalog()}
                            className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline sm:flex"
                        >
                            Lihat Semua <ChevronRight className="h-4 w-4" />
                        </Link>
                    </div>

                    {!products || products.length === 0 ? (
                        /* PLACEHOLDER KETIKA PRODUK KOSONG */
                        <div className="my-4 flex flex-col items-center justify-center space-y-3 rounded-3xl border border-dashed border-border bg-card/50 px-4 py-16 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
                                <PackageX className="h-7 w-7" />
                            </div>
                            <h3 className="text-lg font-bold">
                                Belum Ada Produk Tersedia
                            </h3>
                            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
                                Produk terbaru sedang disiapkan oleh admin toko.
                                Silakan periksa kembali beberapa saat lagi.
                            </p>
                        </div>
                    ) : (
                        /* GRID PRODUK NORMAL KETIKA DATA ADA */
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {products.map((product) => {
                                const hasSale =
                                    Boolean(product.isOnSale) ||
                                    Boolean(
                                        product.originalPrice &&
                                        product.originalPrice > product.price,
                                    );
                                const isOutOfStock =
                                    typeof product.stock === "number" &&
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
                                                            ? "opacity-60"
                                                            : ""
                                                    }`}
                                                />

                                                {hasSale && (
                                                    <Badge className="absolute top-3 left-3 rounded-full bg-destructive px-2 py-0.5 text-[11px] font-bold text-destructive-foreground shadow-sm">
                                                        {product.discountPercentage
                                                            ? `-${product.discountPercentage}%`
                                                            : product.originalPrice
                                                              ? `Hemat ${formatRupiah(product.originalPrice - product.price)}`
                                                              : "SALE"}
                                                    </Badge>
                                                )}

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
                                                                ? "fill-rose-500 text-rose-500"
                                                                : "text-foreground"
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

                                                    <h3 className="line-clamp-2 text-sm font-semibold transition-colors group-hover:text-primary">
                                                        {product.name}
                                                    </h3>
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
                </section>
            </div>
        </>
    );
}
