import React, { useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import BrandLogo from '@/Components/BrandLogo';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';

export default function PublicLayout({ children }) {
    const { flash } = usePage().props;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const navLinks = [
        { label: 'Beranda', href: route('public.home'), active: route().current('public.home') },
        { label: 'Peta', href: route('public.map'), active: route().current('public.map') },
        { label: 'Galeri', href: route('public.gallery'), active: route().current('public.gallery') },
        {
            label: 'Etika Kunjungan',
            href: route('public.ethics'),
            active: route().current('public.ethics'),
        },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
            {/* Sticky Public Navbar */}
            <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-[72px] items-center justify-between gap-4">
                        <Link href={route('public.home')} className="shrink-0">
                            <BrandLogo />
                        </Link>

                        {/* Desktop Nav */}
                        <nav className="hidden md:flex items-center gap-7">
                            {navLinks.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={cn(
                                        'text-sm font-medium transition-colors',
                                        item.active
                                            ? 'text-emerald-700 font-semibold'
                                            : 'text-stone-600 hover:text-stone-900',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>

                        <Button
                            asChild
                            className="h-10 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-4 shadow-sm"
                        >
                            <Link href={route('public.map')}>
                                Jelajahi Peta
                                <ArrowUpRight className="ml-1.5 h-4 w-4" />
                            </Link>
                        </Button>
                    </div>

                    {/* Mobile Nav Bar (Sesuai Figma Mobile) */}
                    <nav className="flex md:hidden items-center justify-between gap-1 border-t border-stone-100 py-2 overflow-x-auto">
                        {navLinks.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={cn(
                                    'shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                                    item.active
                                        ? 'bg-emerald-50 text-emerald-800 font-semibold'
                                        : 'text-stone-600 hover:text-stone-900',
                                )}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1">{children}</main>

            {/* Forest Green Footer (Sesuai Figma) */}
            <footer className="bg-[#143B27] text-stone-200 mt-auto">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <Link href={route('public.home')} className="inline-block">
                                <BrandLogo inverted />
                            </Link>
                            <p className="mt-3 text-sm text-emerald-100/85">
                                Menjelajah Harmoni Alam & Budaya Subak Bali
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-sm text-emerald-100/80">
                            <Link href={route('public.map')} className="hover:text-white transition-colors">
                                Peta
                            </Link>
                            <span className="text-emerald-500/60">/</span>
                            <Link href={route('public.gallery')} className="hover:text-white transition-colors">
                                Galeri
                            </Link>
                            <span className="text-emerald-500/60">/</span>
                            <Link href={route('public.ethics')} className="hover:text-white transition-colors">
                                Etika Kunjungan
                            </Link>
                        </div>
                    </div>

                    <div className="mt-8 border-t border-white/10 pt-6 text-xs text-emerald-100/60">
                        &copy; {new Date().getFullYear()} BaliSubak.id · Sistem Informasi Pemetaan & Dokumentasi Visual Kawasan Ekowisata Subak (Tri Hita Karana: Pawongan & Palemahan).
                    </div>
                </div>
            </footer>
        </div>
    );
}
