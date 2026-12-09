import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmDeleteDialog from '@/Components/Admin/ConfirmDeleteDialog';
import { EDUCATION_CATEGORIES } from '@/lib/constants';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Plus, Search, Pencil, Trash2, MapPin } from 'lucide-react';

export default function Index({ educationPoints = [], subakAreas = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [subakAreaId, setSubakAreaId] = useState(filters.subak_area_id || 'all');
    const [category, setCategory] = useState(filters.category || 'all');
    const [deleteTarget, setDeleteTarget] = useState(null);

    const applyFilter = (overrides = {}) => {
        router.get(
            route('admin.titik-edukasi.index'),
            {
                search,
                subak_area_id: subakAreaId,
                category,
                ...overrides,
            },
            { preserveState: true, replace: true },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        router.delete(route('admin.titik-edukasi.destroy', deleteTarget.id), {
            onFinish: () => setDeleteTarget(null),
        });
    };

    return (
        <AdminLayout breadcrumb="Titik Edukasi">
            <Head title="Kelola Titik Edukasi" />

            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Panel Pengelola / BaliSubak.id
                    </p>
                    <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                        Titik Edukasi (POI)
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Kelola pin irigasi, jalur trekking, titik edukasi, spot foto, dan area budaya di peta.
                    </p>
                </div>

                <Button asChild className="h-11 w-full sm:w-auto rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-5">
                    <Link href={route('admin.titik-edukasi.create')}>
                        <Plus className="mr-1.5 h-4 w-4" />
                        Tambah Titik Edukasi
                    </Link>
                </Button>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 mb-5">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        applyFilter();
                    }}
                    className="relative w-full sm:flex-1 sm:min-w-[220px] sm:max-w-sm"
                >
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nama titik edukasi..."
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
                        value={category}
                        onChange={(e) => {
                            setCategory(e.target.value);
                            applyFilter({ category: e.target.value });
                        }}
                        className="h-10 w-full sm:w-auto rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-700"
                    >
                        <option value="all">Semua kategori</option>
                        {Object.entries(EDUCATION_CATEGORIES).map(([key, meta]) => (
                            <option key={key} value={key}>
                                {meta.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Mobile Card List (< md) */}
            <div className="space-y-3 md:hidden">
                {educationPoints.length === 0 ? (
                    <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                        Tidak ada titik edukasi ditemukan.
                    </div>
                ) : (
                    educationPoints.map((point) => {
                        const catMeta = EDUCATION_CATEGORIES[point.category] || {
                            label: point.category,
                            bgClass: 'bg-stone-100 text-stone-700 border-stone-200',
                        };
                        return (
                            <div
                                key={`mob-${point.id}`}
                                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs space-y-3"
                            >
                                <div className="flex items-start gap-3">
                                    {point.thumbnail_url ? (
                                        <img
                                            src={point.thumbnail_url}
                                            alt={point.name}
                                            className="h-14 w-16 rounded-xl object-cover border border-stone-200 shrink-0"
                                        />
                                    ) : (
                                        <div className="h-14 w-16 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center shrink-0">
                                            <MapPin className="h-5 w-5 text-stone-400" />
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="font-semibold text-stone-900 leading-snug">
                                                {point.name}
                                            </p>
                                            <span
                                                className={`shrink-0 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${catMeta.bgClass}`}
                                            >
                                                {catMeta.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-stone-500 mt-0.5">
                                            {point.subak_area?.name || '-'}
                                        </p>
                                        <p className="font-mono text-[11px] text-stone-400 mt-0.5">
                                            {Number(point.latitude).toFixed(4)}, {Number(point.longitude).toFixed(4)}
                                        </p>
                                    </div>
                                </div>

                                <p className="text-xs text-stone-600 line-clamp-2">
                                    {point.description}
                                </p>

                                <div className="flex items-center gap-2 pt-2.5 border-t border-stone-100">
                                    <Link
                                        href={route('admin.titik-edukasi.edit', point.id)}
                                        className="flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                        Edit
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setDeleteTarget(point)}
                                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Desktop Table (tidak diubah) */}
            <div className="hidden md:block rounded-2xl border border-stone-200 bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-semibold text-stone-500">
                                <th className="py-3.5 px-5">Titik Edukasi</th>
                                <th className="py-3.5 px-4">Kawasan</th>
                                <th className="py-3.5 px-4">Kategori</th>
                                <th className="py-3.5 px-4">Koordinat</th>
                                <th className="py-3.5 px-5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-sm">
                            {educationPoints.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-12 text-center text-stone-500">
                                        Tidak ada titik edukasi ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                educationPoints.map((point) => {
                                    const catMeta = EDUCATION_CATEGORIES[point.category] || {
                                        label: point.category,
                                        bgClass: 'bg-stone-100 text-stone-700 border-stone-200',
                                    };
                                    return (
                                        <tr key={point.id} className="hover:bg-stone-50/70 transition-colors">
                                            <td className="py-3.5 px-5">
                                                <div className="flex items-center gap-3">
                                                    {point.thumbnail_url ? (
                                                        <img
                                                            src={point.thumbnail_url}
                                                            alt={point.name}
                                                            className="h-11 w-14 rounded-lg object-cover border border-stone-200 shrink-0"
                                                        />
                                                    ) : (
                                                        <div className="h-11 w-14 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center shrink-0">
                                                            <MapPin className="h-4 w-4 text-stone-400" />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-stone-900">{point.name}</p>
                                                        <p className="text-xs text-stone-500 line-clamp-1 max-w-xs">
                                                            {point.description}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3.5 px-4 text-stone-700 whitespace-nowrap">
                                                {point.subak_area?.name || '-'}
                                            </td>
                                            <td className="py-3.5 px-4 whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${catMeta.bgClass}`}
                                                >
                                                    {catMeta.label}
                                                </span>
                                            </td>
                                            <td className="py-3.5 px-4 font-mono text-xs text-stone-500 whitespace-nowrap">
                                                {Number(point.latitude).toFixed(4)}, {Number(point.longitude).toFixed(4)}
                                            </td>
                                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <Link
                                                        href={route('admin.titik-edukasi.edit', point.id)}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                                                    >
                                                        <Pencil className="h-3 w-3" />
                                                        Edit
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteTarget(point)}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus titik edukasi?"
                description={`Titik "${deleteTarget?.name}" akan dihapus permanen dari peta kawasan.`}
                onConfirm={confirmDelete}
            />
        </AdminLayout>
    );
}
