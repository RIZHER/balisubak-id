import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatIndonesianDate } from '@/lib/constants';
import {
    Map,
    MapPin,
    Image,
    Camera,
    MessageSquareWarning,
    ArrowRight,
    CheckCircle2,
} from 'lucide-react';
import { Button } from '@/Components/ui/button';

export default function Dashboard({ stats, recentVisitorPosts = [] }) {
    const cards = [
        {
            label: 'Kawasan Subak',
            value: stats.subakCount,
            icon: Map,
            href: route('admin.subak.index'),
            highlight: false,
        },
        {
            label: 'Titik edukasi',
            value: stats.educationPointCount,
            icon: MapPin,
            href: route('admin.titik-edukasi.index'),
            highlight: false,
        },
        {
            label: 'Dokumentasi resmi',
            value: stats.officialGalleryCount,
            icon: Image,
            href: route('admin.galeri-resmi.index'),
            highlight: false,
        },
        {
            label: 'Postingan pengunjung',
            value: stats.visitorPostCount,
            icon: Camera,
            href: route('admin.postingan-pengunjung.index'),
            highlight: false,
        },
        {
            label: 'Belum ditinjau',
            value: stats.unreviewedPostsCount,
            icon: MessageSquareWarning,
            href: route('admin.postingan-pengunjung.index', { status: 'unreviewed' }),
            highlight: true,
        },
    ];

    return (
        <AdminLayout breadcrumb="Dashboard">
            <Head title="Admin Dashboard" />

            <div className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                    Panel Pengelola / BaliSubak.id
                </p>
                <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                    Ringkasan kawasan dan kontribusi
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Pantau kawasan, dokumentasi, dan kiriman pengunjung yang perlu ditinjau.
                </p>
            </div>

            {/* 5 Kartu Statistik */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-8 sm:mb-10">
                {cards.map((card, idx) => {
                    const Icon = card.icon;
                    return (
                        <Link
                            key={card.label}
                            href={card.href}
                            className={`group rounded-2xl border p-4 sm:p-5 transition-all hover:shadow-md ${
                                idx === cards.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                            } ${
                                card.highlight
                                    ? 'bg-amber-50 border-amber-200 hover:border-amber-300'
                                    : 'bg-white border-stone-200 hover:border-emerald-200'
                            }`}
                        >
                            <Icon
                                className={`h-5 w-5 ${
                                    card.highlight ? 'text-amber-600' : 'text-emerald-700'
                                }`}
                                strokeWidth={1.75}
                            />
                            <p className="mt-4 font-serif text-3xl font-bold text-stone-900">
                                {card.value}
                            </p>
                            <p className="mt-1 text-xs font-medium text-stone-600">
                                {card.label}
                            </p>
                        </Link>
                    );
                })}
            </div>

            {/* Postingan Pengunjung Terbaru */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-lg font-bold text-stone-900">
                    Postingan pengunjung terbaru
                </h2>
                <Button asChild variant="outline" size="sm" className="rounded-lg border-stone-200">
                    <Link href={route('admin.postingan-pengunjung.index')}>
                        Lihat semua
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Link>
                </Button>
            </div>

            {/* Mobile Card List (< md) */}
            <div className="space-y-3 md:hidden">
                {recentVisitorPosts.length === 0 ? (
                    <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
                        Belum ada postingan pengunjung.
                    </div>
                ) : (
                    recentVisitorPosts.map((post) => (
                        <div
                            key={`mob-${post.id}`}
                            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs space-y-3"
                        >
                            <div className="flex items-start gap-3">
                                <img
                                    src={post.image_url}
                                    alt={post.title}
                                    className="h-14 w-16 rounded-xl object-cover border border-stone-200 shrink-0"
                                    loading="lazy"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-stone-900 line-clamp-1">
                                        {post.title}
                                    </p>
                                    <p className="text-xs text-stone-500 mt-0.5 truncate">
                                        {post.contributor_name}
                                        {post.contributor_origin ? ` · ${post.contributor_origin}` : ''}
                                    </p>
                                    <p className="text-xs text-stone-400 mt-0.5">
                                        {post.subak_area?.name || '-'} · {formatIndonesianDate(post.created_at)}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-stone-100">
                                {post.status === 'hidden' ? (
                                    <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 border border-rose-200">
                                        Disembunyikan
                                    </span>
                                ) : !post.is_reviewed ? (
                                    <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 border border-amber-200">
                                        Belum ditinjau
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
                                        Sudah ditinjau
                                    </span>
                                )}
                                <Link
                                    href={route('admin.postingan-pengunjung.index')}
                                    className="inline-flex h-9 items-center rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800"
                                >
                                    Tinjau
                                </Link>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Desktop Table (tidak diubah) */}
            <div className="hidden md:block rounded-2xl border border-stone-200 bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-stone-500">
                                <th className="py-3.5 px-5">Kiriman</th>
                                <th className="py-3.5 px-4">Kawasan</th>
                                <th className="py-3.5 px-4">Waktu</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 px-5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-sm">
                            {recentVisitorPosts.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-12 text-center text-stone-500">
                                        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
                                        Belum ada postingan pengunjung.
                                    </td>
                                </tr>
                            ) : (
                                recentVisitorPosts.map((post) => (
                                    <tr key={post.id} className="hover:bg-stone-50/70 transition-colors">
                                        <td className="py-3.5 px-5">
                                            <div className="flex items-center gap-3.5">
                                                <img
                                                    src={post.image_url}
                                                    alt={post.title}
                                                    className="h-11 w-14 rounded-lg object-cover border border-stone-200 shrink-0"
                                                    loading="lazy"
                                                />
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-stone-900 truncate max-w-xs">
                                                        {post.title}
                                                    </p>
                                                    <p className="text-xs text-stone-500 truncate">
                                                        {post.contributor_name}
                                                        {post.contributor_origin ? ` · ${post.contributor_origin}` : ''}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3.5 px-4 text-stone-700 whitespace-nowrap">
                                            {post.subak_area?.name || '-'}
                                        </td>
                                        <td className="py-3.5 px-4 text-stone-500 whitespace-nowrap">
                                            {formatIndonesianDate(post.created_at)}
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap">
                                            {post.status === 'hidden' ? (
                                                <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 border border-rose-200">
                                                    Disembunyikan
                                                </span>
                                            ) : !post.is_reviewed ? (
                                                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 border border-amber-200">
                                                    Belum ditinjau
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200">
                                                    Sudah ditinjau
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                            <Link
                                                href={route('admin.postingan-pengunjung.index')}
                                                className="inline-flex items-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors"
                                            >
                                                Tinjau
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="border-t border-stone-100 px-5 py-3 text-xs text-stone-500 flex items-center justify-between">
                    <span>{recentVisitorPosts.length} entri terbaru ditampilkan</span>
                    <span>{stats.unreviewedFeedbacksCount} umpan balik belum dibaca</span>
                </div>
            </div>
        </AdminLayout>
    );
}
