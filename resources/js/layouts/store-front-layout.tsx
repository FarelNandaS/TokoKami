import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Search, ShoppingBag, Heart } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useWishlist } from '@/hooks/use-whislist';
import { cart, wishlish } from '@/routes';
import { useCart } from '@/hooks/use-cart';

interface StorefrontLayoutProps {
    children: React.ReactNode;
    searchValue?: string;
    onSearchChange?: (value: string) => void;
    searchPlaceholder?: string;
}

export default function StorefrontLayout({
    children,
    searchValue,
    onSearchChange,
    searchPlaceholder = 'Cari produk favoritmu di TokoKami...',
}: StorefrontLayoutProps) {
    const [internalSearch, setInternalSearch] = useState('');

    const { wishlistCount } = useWishlist();
    const { totalQuantity } = useCart();

    const currentSearch =
        searchValue !== undefined ? searchValue : internalSearch;

    const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        if (onSearchChange) {
            onSearchChange(val);
        } else {
            setInternalSearch(val);
        }
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!onSearchChange) {
            router.get(
                '/product/catalog',
                currentSearch ? { search: currentSearch } : {},
            );
        }
    };

    return (
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
            {/* ==================== HEADER / NAVBAR ==================== */}
            <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center justify-between gap-4">
                        <Link
                            href="/"
                            className="flex shrink-0 items-center gap-2"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-xl font-black text-primary-foreground shadow-sm">
                                TK
                            </div>
                            <span className="text-xl font-bold tracking-tight text-foreground">
                                Toko<span className="text-primary">Kami</span>
                            </span>
                        </Link>

                        <form
                            onSubmit={handleSearchSubmit}
                            className="relative hidden max-w-md flex-1 md:flex"
                        >
                            <Input
                                type="text"
                                value={currentSearch}
                                onChange={handleSearchInput}
                                placeholder={searchPlaceholder}
                                className="h-10 w-full rounded-full border-input pr-4 pl-10 focus-visible:ring-primary"
                            />
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        </form>

                        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                            <Link href={wishlish()}>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="relative cursor-pointer rounded-full hover:bg-accent"
                                >
                                    <Heart className="h-5 w-5" />
                                    {wishlistCount > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-background bg-primary text-[10px] font-bold text-primary-foreground">
                                            {wishlistCount}
                                        </span>
                                    )}
                                    <span className="sr-only">Wishlist</span>
                                </Button>
                            </Link>

                            <Link href={cart()}>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="relative cursor-pointer rounded-full hover:bg-accent"
                                >
                                    <ShoppingBag className="h-5 w-5" />
                                    {totalQuantity > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-background bg-primary text-[10px] font-bold text-primary-foreground">
                                            {totalQuantity}
                                        </span>
                                    )}
                                    <span className="sr-only">Keranjang</span>
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* ==================== PAGE CONTENT ==================== */}
            {children}

            {/* ==================== FOOTER ==================== */}
            <footer className="mt-auto border-t border-border bg-background pt-12 pb-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 gap-8 border-b border-border pb-8 md:grid-cols-4">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-lg font-black text-primary-foreground">
                                    TK
                                </div>
                                <span className="text-lg font-bold tracking-tight">
                                    TokoKami
                                </span>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                                Platform e-commerce terpercaya dengan sistem
                                guest checkout instan. Pesanan &amp; link
                                tracking otomatis dikirim langsung ke email
                                Anda.
                            </p>
                        </div>

                        <div>
                            <h5 className="mb-3 text-sm font-bold">Belanja</h5>
                            <ul className="space-y-2 text-xs text-muted-foreground">
                                <li>
                                    <Link
                                        href="/product/catalog"
                                        className="hover:text-primary"
                                    >
                                        Semua Produk
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/promo"
                                        className="hover:text-primary"
                                    >
                                        Promo Hari Ini
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h5 className="mb-3 text-sm font-bold">Bantuan</h5>
                            <ul className="space-y-2 text-xs text-muted-foreground">
                                <li>
                                    <Link
                                        href="/faq"
                                        className="hover:text-primary"
                                    >
                                        Pusat Bantuan &amp; Cek Resi
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/terms"
                                        className="hover:text-primary"
                                    >
                                        Syarat &amp; Ketentuan
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h5 className="mb-3 text-sm font-bold">
                                Hubungi Kami
                            </h5>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                                Email: support@tokokami.com
                                <br />
                                WhatsApp: +62 812-3456-7890
                                <br />
                                Surabaya, Indonesia
                            </p>
                        </div>
                    </div>

                    <div className="pt-8 text-center text-xs text-muted-foreground">
                        © {new Date().getFullYear()} TokoKami. All rights
                        reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
