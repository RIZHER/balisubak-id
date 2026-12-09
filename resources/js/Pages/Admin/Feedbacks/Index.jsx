import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmDeleteDialog from '@/Components/Admin/ConfirmDeleteDialog';
import { Input } from '@/Components/ui/input';
import { formatIndonesianDate } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Check, Eye, EyeOff, Search, Star, Trash2 } from 'lucide-react';

export default function Index({ feedbacks = [], counts = {}, subakAreas = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [subakAreaId, setSubakAreaId] = useState(filters.subak_area_id || 'all');
    const [status, setStatus] = useState(filters.status || 'all');
    const [deleteTarget, setDeleteTarget] = useState(null);

    const applyFilter = (overrides = {}) => {
        router.get(
            route('admin.umpan-balik.index'),
            { search, subak_area_id: subakAreaId, status, ...overrides },
            { preserveState: true, replace: true },
        );
    };

    const handleMarkReviewed = (fb) => {
        router.patch(route('admin.umpan-balik.review', fb.id), {}, { preserveScroll: true });
    };

    const handleToggleVisibility = (fb) => {
        router.patch(
            route('admin.umpan-balik.toggle-visibility', fb.id),
            {},
            { preserveScroll: true },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        router.delete(route('admin.umpan-balik.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => setDeleteTarget(null),
        });
    };

    const tabs = [
        { key: 'all', label: 'Semua', count: counts.all },
        { key: 'unreviewed', label: 'Belum dibaca', count: counts.unreviewed },
        { key: 'visible', label: 'Ditampilkan', count: counts.visible },
        { key: 'hidden', label: 'Disembunyikan', count: counts.hidden },
    ];

    return (
        <AdminLayout breadcrumb="Umpan Balik">
            <Head title="Moderasi Umpan Balik" />

            <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                    Panel Pengelola / BaliSubak.id
                </p>
                <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                    Umpan Balik
                </h1>
                <p className="mt-1 text-sm text-stone-600">
                    Baca pesan dari buku tamu, lalu tentukan apakah pesan ditampilkan di halaman publik.
                </p>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 mb-4">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter();
                    }}
                    className="relative w-full sm:flex-1 sm:min-w-[220px] sm:max-w-xs"
                >
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama atau pesan..."
                        className="pl-9 h-10 rounded-lg bg-white"
                    />
                </form>

                <div className="grid grid-cols-2 sm:flex gap-2.5 sm:gap-3">
                    <select
                        value={subakAreaId}
                        onChange={(e) => {
                            setSubakAreaId(e.target.value);
                            applyFilter({ subak_area_id: e.target.value });
                        }}
                        className="h-10 w-full sm:w-auto rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-700"
                    >
                        <option value="all">Semua kawasan</option>
                        {subakAreas.map((area) => (
                            <option key={area.id} value={area.id}>
                                {area.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            applyFilter({ status: e.target.value });
                        }}
                        className="h-10 w-full sm:w-auto rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-700"
                    >
                        <option value="all">Semua status</option>
                        <option value="unreviewed">Belum dibaca</option>
                        <option value="visible">Ditampilkan</option>
                        <option value="hidden">Disembunyikan</option>
                    </select>
                </div>
            </div>

            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
                {tabs.map((tab) => {
                    const active = status === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => {
                                setStatus(tab.key);
                                applyFilter({ status: tab.key });
                            }}
                            className={cn(
                                'rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors',
                                active
                                    ? 'bg-emerald-700 text-white shadow-sm'
                                    : 'bg-emerald-50/80 text-emerald-900 hover:bg-emerald-100',
                            )}
                        >
                            {tab.label}
                            {tab.key === 'unreviewed' && tab.count > 0 ? ` · ${tab.count}` : ''}
                        </button>
                    );
                })}
            </div>

            {/* Mobile Card List (< md) */}
            <div className="space-y-3 md:hidden">
                {feedbacks.length === 0 ? (
                    <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                        Tidak ada umpan balik yang sesuai filter.
                    </div>
                ) : (
                    feedbacks.map((fb) => (
                        <div
                            key={`mob-${fb.id}`}
                            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs space-y-3"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
                                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                    {fb.rating}/5
                                </span>
                                {!fb.is_visible ? (
                                    <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 border border-rose-200">
                                        Disembunyikan
                                    </span>
                                ) : !fb.is_reviewed ? (
                                    <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                                        Belum dibaca
                                    </span>
                                ) : (
                                    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                                        Ditampilkan
                                    </span>
                                )}
                            </div>

                            <p className="text-sm font-medium text-stone-900 leading-relaxed">
                                {fb.message}
                            </p>

                            <div className="text-xs text-stone-500 space-y-0.5">
                                <p className="font-semibold text-stone-700">
                                    {fb.visitor_name}
                                    {fb.origin ? ` · ${fb.origin}` : ''}
                                </p>
                                <p>
                                    {fb.subak_area?.name || '-'}
                                    {fb.education_point?.name ? ` · ${fb.education_point.name}` : ''} ·{' '}
                                    {formatIndonesianDate(fb.created_at)}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-stone-100">
                                {!fb.is_reviewed && (
                                    <button
                                        type="button"
                                        onClick={() => handleMarkReviewed(fb)}
                                        className="flex-1 inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                    >
                                        <Check className="h-3.5 w-3.5" />
                                        Tandai dibaca
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => handleToggleVisibility(fb)}
                                    className="flex-1 inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-stone-100 px-3 text-xs font-semibold text-stone-700 hover:bg-stone-200"
                                >
                                    {fb.is_visible ? (
                                        <>
                                            <EyeOff className="h-3.5 w-3.5" />
                                            Sembunyikan
                                        </>
                                    ) : (
                                        <>
                                            <Eye className="h-3.5 w-3.5" />
                                            Tampilkan
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setDeleteTarget(fb)}
                                    className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Hapus
                                </button>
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
                                <th className="py-3.5 px-5">Pesan</th>
                                <th className="py-3.5 px-4">Kawasan</th>
                                <th className="py-3.5 px-4">Pengunjung</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 px-4">Rating</th>
                                <th className="py-3.5 px-5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-sm">
                            {feedbacks.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-12 text-center text-stone-500">
                                        Tidak ada umpan balik yang sesuai filter.
                                    </td>
                                </tr>
                            ) : (
                                feedbacks.map((fb) => (
                                    <tr key={fb.id} className="hover:bg-stone-50/70 transition-colors">
                                        <td className="py-3.5 px-5 max-w-xs">
                                            <p className="font-medium text-stone-900 leading-snug">
                                                {fb.message}
                                            </p>
                                        </td>
                                        <td className="py-3.5 px-4 text-stone-700">
                                            <p className="whitespace-nowrap">
                                                {fb.subak_area?.name || '-'}
                                            </p>
                                            {fb.education_point && (
                                                <p className="text-xs text-stone-500">
                                                    {fb.education_point.name}
                                                </p>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-4 text-stone-700 whitespace-nowrap">
                                            {fb.visitor_name}
                                            {fb.origin ? ` · ${fb.origin}` : ''}
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap">
                                            {!fb.is_visible ? (
                                                <span className="inline-flex rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                                                    Disembunyikan
                                                </span>
                                            ) : !fb.is_reviewed ? (
                                                <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                                                    Belum dibaca
                                                </span>
                                            ) : (
                                                <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                                                    Ditampilkan
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap">
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                                                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                                                {fb.rating}/5
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1.5">
                                                {!fb.is_reviewed && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleMarkReviewed(fb)}
                                                        className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                                                    >
                                                        Tandai dibaca
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleVisibility(fb)}
                                                    className="rounded-lg bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200 transition-colors"
                                                >
                                                    {fb.is_visible
                                                        ? 'Sembunyikan'
                                                        : 'Tampilkan kembali'}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(fb)}
                                                    className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                                                >
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-stone-100 bg-stone-50/40 px-5 py-3 text-xs text-stone-500">
                    {feedbacks.length} entri ditampilkan
                </div>
            </div>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus umpan balik?"
                description={`Pesan dari "${deleteTarget?.visitor_name}" akan dihapus permanen dari Buku Tamu.`}
                onConfirm={confirmDelete}
            />
        </AdminLayout>
    );
}
