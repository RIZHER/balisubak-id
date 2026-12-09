import React, { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { toast } from 'sonner';
import {
    Camera,
    ChevronDown,
    ExternalLink,
    Image as ImageIcon,
    LayoutGrid,
    LogOut,
    Map as MapIcon,
    MapPin,
    Menu,
    MessageSquareText,
    X,
} from 'lucide-react';
import BrandLogo from '@/Components/BrandLogo';
import NotificationBell from '@/Components/Admin/NotificationBell';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export default function AdminLayout({ title, breadcrumb, children }) {
    const pageTitle = title || breadcrumb || 'Dashboard';
    const { auth, flash, adminNotifications } = usePage().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    const navItems = [
        {
            label: 'Dashboard',
            shortLabel: 'Beranda',
            href: route('admin.dashboard'),
            active: route().current('admin.dashboard'),
            icon: LayoutGrid,
            showInBottomBar: true,
        },
        {
            label: 'Kawasan Subak',
            shortLabel: 'Kawasan',
            href: route('admin.subak.index'),
            active: route().current('admin.subak.*'),
            icon: MapIcon,
            showInBottomBar: true,
        },
        {
            label: 'Titik Edukasi',
            shortLabel: 'Titik',
            href: route('admin.titik-edukasi.index'),
            active: route().current('admin.titik-edukasi.*'),
            icon: MapPin,
            showInBottomBar: true,
        },
        {
            label: 'Dokumentasi Resmi',
            shortLabel: 'Resmi',
            href: route('admin.galeri-resmi.index'),
            active: route().current('admin.galeri-resmi.*'),
            icon: ImageIcon,
            showInBottomBar: true,
        },
        {
            label: 'Postingan Pengunjung',
            shortLabel: 'Postingan',
            href: route('admin.postingan-pengunjung.index'),
            active: route().current('admin.postingan-pengunjung.*'),
            icon: Camera,
            badge: adminNotifications?.unreviewedPostsCount ?? 0,
            showInBottomBar: true,
        },
        {
            label: 'Umpan Balik',
            shortLabel: 'Pesan',
            href: route('admin.umpan-balik.index'),
            active: route().current('admin.umpan-balik.*'),
            icon: MessageSquareText,
            badge: adminNotifications?.unreviewedFeedbacksCount ?? 0,
            showInBottomBar: true,
        },
    ];

    const bottomBarItems = navItems.filter((item) => item.showInBottomBar);

    const handleLogout = () => {
        router.post(route('logout'));
    };

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-white border-r border-stone-200">
            <div className="flex items-center justify-between px-5 py-5">
                <Link href={route('admin.dashboard')}>
                    <BrandLogo />
                </Link>
                <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 lg:hidden"
                    aria-label="Tutup menu"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <div className="px-5 pb-2">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-stone-400">
                    Ruang Pengelola
                </p>
            </div>

            <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setSidebarOpen(false)}
                            className={cn(
                                'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                                item.active
                                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                                    : 'text-stone-600 hover:bg-stone-100/80 hover:text-stone-900',
                            )}
                        >
                            <span className="flex items-center gap-3">
                                <Icon
                                    className={cn(
                                        'h-4 w-4 shrink-0',
                                        item.active ? 'text-emerald-700' : 'text-stone-500',
                                    )}
                                    strokeWidth={1.75}
                                />
                                <span>{item.label}</span>
                            </span>
                            {item.badge > 0 && (
                                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-100 px-1.5 text-[11px] font-bold text-rose-700">
                                    {item.badge}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-stone-100">
                <div className="rounded-xl border border-stone-200/80 bg-stone-50 p-3.5">
                    <p className="text-xs font-semibold text-stone-800">BaliSubak.id · Pengelola</p>
                    <p className="mt-0.5 text-[11px] text-stone-500">
                        Tri Hita Karana · Pawongan & Palemahan
                    </p>
                    <Link
                        href={route('public.home')}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                        Lihat situs publik
                        <ExternalLink className="h-3 w-3" />
                    </Link>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-stone-50 text-stone-900 flex">
            {/* Desktop Sidebar (tidak diubah) */}
            <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 z-30">
                <SidebarContent />
            </aside>

            {/* Mobile Drawer Sidebar */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] z-50 shadow-2xl">
                        <SidebarContent />
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
                {/* Top Navbar */}
                <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-stone-200 bg-white/95 backdrop-blur px-3 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 lg:hidden"
                            aria-label="Buka menu navigasi"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="flex items-center gap-1.5 sm:gap-2 text-sm text-stone-500 min-w-0">
                            <span className="hidden sm:inline font-medium text-stone-500">Admin</span>
                            <span className="hidden sm:inline">/</span>
                            <span className="font-semibold text-stone-900 truncate">
                                {pageTitle}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <NotificationBell />

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="inline-flex h-10 items-center gap-1.5 sm:gap-2 rounded-xl border border-stone-200 bg-white px-2.5 sm:px-3.5 text-sm font-medium text-stone-800 shadow-sm hover:bg-stone-50 transition-colors"
                                >
                                    <span className="max-w-[78px] sm:max-w-[120px] truncate text-xs sm:text-sm">
                                        {auth?.user?.name || 'Pengelola'}
                                    </span>
                                    <ChevronDown className="h-4 w-4 text-stone-500 shrink-0" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 rounded-xl border-stone-200 bg-white">
                                <div className="px-3 py-2">
                                    <p className="text-xs font-semibold text-stone-900 truncate">
                                        {auth?.user?.name}
                                    </p>
                                    <p className="text-[11px] text-stone-500 truncate">
                                        {auth?.user?.email}
                                    </p>
                                </div>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href={route('public.home')} className="cursor-pointer">
                                        <ExternalLink className="mr-2 h-4 w-4" />
                                        Lihat Situs Publik
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={handleLogout}
                                    className="text-rose-600 focus:text-rose-700 cursor-pointer"
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Keluar
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Page Body (extra bottom padding di mobile agar tidak tertutup bottom nav) */}
                <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 lg:pb-8 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>

            {/* Mobile Bottom Navigation Bar (Khusus Mobile/Tablet < lg) */}
            <nav
                aria-label="Navigasi cepat pengelola"
                className="fixed bottom-0 inset-x-0 z-30 border-t border-stone-200 bg-white/95 backdrop-blur lg:hidden"
            >
                <div className="grid grid-cols-6 h-16 max-w-xl mx-auto px-0.5">
                    {bottomBarItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={cn(
                                    'relative flex flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-[10px] font-medium transition-colors',
                                    item.active
                                        ? 'text-emerald-700 font-semibold'
                                        : 'text-stone-500 hover:text-stone-800',
                                )}
                            >
                                <span className="relative">
                                    <Icon
                                        className={cn(
                                            'h-5 w-5',
                                            item.active ? 'text-emerald-700' : 'text-stone-500',
                                        )}
                                        strokeWidth={item.active ? 2.25 : 1.75}
                                    />
                                    {item.badge > 0 && (
                                        <span className="absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                                            {item.badge > 9 ? '9+' : item.badge}
                                        </span>
                                    )}
                                </span>
                                <span className="truncate max-w-[58px]">{item.shortLabel}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}
