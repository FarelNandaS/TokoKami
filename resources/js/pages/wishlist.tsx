import { useEffect, useMemo, useRef, useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import { Heart, Plus, Trash2, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useWishlist } from "@/hooks/use-whislist";
import { useCart } from "@/hooks/use-cart";
import { productDetail } from "@/routes";
import { productVariant } from "@/lib/datatable-colums/product-management";
import { formatPriceRange, formatRupiah } from "@/lib/utils";

interface Category {
    id: number;
    name: string;
    slug?: string;
}

interface WishlistProductItem {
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

interface WishlistPageProps {
    products?: WishlistProductItem[];
}

export default function WishlistPage({ products = [] }: WishlistPageProps) {
    const { wishlistIds, removeWishlist, clearWishlist } = useWishlist();

    const [searchQuery, setSearchQuery] = useState("");
    const [isSyncing, setIsSyncing] = useState(false);
    const lastFetchedKeyRef = useRef<string>("");

    const { addItem } = useCart();

    // Sinkronkan ID di localStorage dengan data produk terbaru dari backend
    useEffect(() => {
        const idsKey = wishlistIds.join(",");

        if (wishlistIds.length === 0) {
            lastFetchedKeyRef.current = "";
            return;
        }

        const serverIdsKey = products.map((p) => p.id).join(",");
        if (idsKey === serverIdsKey || idsKey === lastFetchedKeyRef.current) {
            return;
        }

        lastFetchedKeyRef.current = idsKey;
        setIsSyncing(true);

        router.get(
            "/wishlist",
            { ids: idsKey },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ["products"],
                onFinish: () => setIsSyncing(false),
            },
        );
    }, [wishlistIds, products]);

    // Filter item yang masih ada di wishlistIds + filter pencarian navbar
    const visibleProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return products.filter((item) => {
            if (!wishlistIds.includes(item.id)) return false;
            if (!q) return true;

            return (
                item.name.toLowerCase().includes(q) ||
                item.category?.some((c) => c.name.toLowerCase().includes(q))
            );
        });
    }, [products, wishlistIds, searchQuery]);

    const handleClearAll = () => {
        clearWishlist();
        lastFetchedKeyRef.current = "";
        router.get(
            "/wishlist",
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ["products"],
            },
        );
    };

    return (
        <>
            <Head title="Wishlist Saya - TokoKami" />

            <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Breadcrumb & Header */}
                <div className="space-y-2">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight sm:text-3xl">
                                Wishlist Saya
                                {wishlistIds.length > 0 && (
                                    <Badge
                                        variant="secondary"
                                        className="rounded-full text-xs font-bold"
                                    >
                                        {wishlistIds.length} Item
                                    </Badge>
                                )}
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Produk favoritmu tersimpan otomatis di browser
                                ini tanpa perlu login.
                            </p>
                        </div>

                        {wishlistIds.length > 0 && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleClearAll}
                                className="gap-1.5 self-start rounded-full border-destructive/30 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive sm:self-auto"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Hapus Semua
                            </Button>
                        )}
                    </div>
                </div>

                {/* Loading Skeleton saat sinkronisasi awal */}
                {isSyncing && visibleProducts.length === 0 ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {Array.from({
                            length: Math.min(wishlistIds.length, 4),
                        }).map((_, idx) => (
                            <div
                                key={idx}
                                className="animate-pulse overflow-hidden rounded-2xl border border-border bg-card"
                            >
                                <div className="aspect-square bg-muted" />
                                <div className="space-y-3 p-4">
                                    <div className="h-3 w-1/3 rounded bg-muted" />
                                    <div className="h-4 w-3/4 rounded bg-muted" />
                                    <div className="mt-2 h-8 w-full rounded-xl bg-muted" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : wishlistIds.length === 0 || visibleProducts.length === 0 ? (
                    /* Empty State */
                    <div className="flex flex-col items-center justify-center space-y-4 rounded-3xl border border-dashed border-border bg-card/50 px-4 py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
                            <Heart className="h-7 w-7" />
                        </div>
                        <div className="space-y-1">
                            <h2 className="text-lg font-bold">
                                {searchQuery
                                    ? "Produk Tidak Ditemukan di Wishlist"
                                    : "Wishlist Kamu Masih Kosong"}
                            </h2>
                            <p className="max-w-sm text-xs text-muted-foreground">
                                {searchQuery
                                    ? "Coba kata kunci lain atau hapus pencarian untuk melihat semua item tersimpan."
                                    : "Klik ikon hati pada produk yang kamu suka untuk menyimpannya di sini."}
                            </p>
                        </div>
                        {searchQuery ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setSearchQuery("")}
                                className="rounded-full"
                            >
                                Reset Pencarian
                            </Button>
                        ) : (
                            <Link href="/product/catalog">
                                <Button className="gap-1.5 rounded-full font-semibold">
                                    Jelajahi Produk
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        )}
                    </div>
                ) : (
                    /* Grid Wishlist */
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {visibleProducts.map((product) => {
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
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                    removeWishlist(product.id)
                                                }
                                                title="Hapus dari wishlist"
                                                className="absolute top-3 right-3 h-8 w-8 rounded-full bg-background/85 text-rose-500 backdrop-blur-sm transition-colors hover:bg-destructive hover:text-destructive-foreground"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                <span className="sr-only">
                                                    Hapus dari wishlist
                                                </span>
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
        </>
    );
}
