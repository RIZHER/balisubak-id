import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmDeleteDialog from '@/Components/Admin/ConfirmDeleteDialog';
import { GALLERY_CATEGORIES, formatIndonesianDate } from '@/lib/constants';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Plus, Search, Pencil, Trash2, ShieldCheck } from 'lucide-react';

export default function Index({ galleries = [], subakAreas = [], filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [subakAreaId, setSubakAreaId] = useState(filters.subak_area_id || 'all');
    const [category, setCategory] = useState(filters.category || 'all');
    const [deleteTarget, setDeleteTarget] = useState(null);

    const applyFilter = (overrides = {}) => {
        router.get(
            route('admin.galeri-resmi.index'),
            { search, subak_area_id: subakAreaId, category, ...overrides },
            { preserveState: true, replace: true },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        router.delete(route('admin.galeri-resmi.destroy', deleteTarget.id), {
            onFinish: () => setDeleteTarget(null),
        });
    };

    return (
        <AdminLayout breadcrumb="Dokumentasi Resmi">
            <Head title="Kelola Dokumentasi Resmi" />

            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Panel Pengelola / BaliSubak.id
                    </p>
                    <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                        Dokumentasi Resmi
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Kelola arsip visual terkurasi dari pengelola dan pekaseh kawasan Subak.
                    </p>
                </div>

                <Button asChild className="h-11 w-full sm:w-auto rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-5">
                    <Link href={route('admin.galeri-resmi.create')}>
                        <Plus className="mr-1.5 h-4 w-4" />
                        Tambah Foto Resmi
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
                        placeholder="Cari judul atau fotografer..."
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
                        {Object.entries(GALLERY_CATEGORIES).map(([key, meta]) => (
                            <option key={key} value={key}>
                                {meta.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Mobile Card List (< md) */}
            <div className="space-y-3 md:hidden">
                {galleries.length === 0 ? (
                    <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                        Belum ada dokumentasi resmi.
                    </div>
                ) : (
                    galleries.map((item) => (
                        <div
                            key={`mob-${item.id}`}
                            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs space-y-3"
                        >
                            <div className="flex items-start gap-3">
                                <div className="relative shrink-0">
                                    <img
                                        src={item.image_url}
                                        alt={item.title}
                                        className="h-16 w-20 rounded-xl object-cover border border-stone-200"
                                    />
                                    {(item.all_image_urls?.length ?? 1) > 1 && (
                                        <span className="absolute bottom-1 right-1 rounded bg-stone-900/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                            {item.all_image_urls.length} foto
                                        </span>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                        <p className="font-semibold text-stone-900 line-clamp-1">
                                            {item.title}
                                        </p>
                                        <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                                    </div>
                                    <p className="text-xs text-stone-500 mt-0.5">
                                        {item.subak_area?.name || '-'}
                                        {item.education_point ? ` · ${item.education_point.name}` : ''}
                                    </p>
                                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                        <span className="inline-flex rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                                            {GALLERY_CATEGORIES[item.category]?.label || item.category}
                                        </span>
                                        <span className="text-[11px] text-stone-400">
                                            {formatIndonesianDate(item.captured_at || item.created_at)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-2.5 border-t border-stone-100">
                                <Link
                                    href={route('admin.galeri-resmi.edit', item.id)}
                                    className="flex-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                                >
                                    <Pencil className="h-3.5 w-3.5" />
                                    Edit
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setDeleteTarget(item)}
                                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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
                                <th className="py-3.5 px-5">Dokumentasi</th>
                                <th className="py-3.5 px-4">Kawasan</th>
                                <th className="py-3.5 px-4">Kategori</th>
                                <th className="py-3.5 px-4">Tanggal</th>
                                <th className="py-3.5 px-5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100 text-sm">
                            {galleries.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-12 text-center text-stone-500">
                                        Belum ada dokumentasi resmi.
                                    </td>
                                </tr>
                            ) : (
                                galleries.map((item) => (
                                    <tr key={item.id} className="hover:bg-stone-50/70 transition-colors">
                                        <td className="py-3.5 px-5">
                                            <div className="flex items-center gap-3.5">
                                                <div className="relative shrink-0">
                                                    <img
                                                        src={item.image_url}
                                                        alt={item.title}
                                                        className="h-12 w-16 rounded-xl object-cover border border-stone-200"
                                                    />
                                                    {(item.all_image_urls?.length ?? 1) > 1 && (
                                                        <span className="absolute bottom-1 right-1 rounded bg-stone-900/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                                            {item.all_image_urls.length} foto
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <p className="font-semibold text-stone-900 truncate max-w-xs">
                                                            {item.title}
                                                        </p>
                                                        <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                                                    </div>
                                                    <p className="text-xs text-stone-500">
                                                        {item.contributor_name}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3.5 px-4 text-stone-700 whitespace-nowrap">
                                            <p>{item.subak_area?.name || '-'}</p>
                                            {item.education_point && (
                                                <p className="text-xs text-stone-500">
                                                    {item.education_point.name}
                                                </p>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap">
                                            <span className="inline-flex rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                                                {GALLERY_CATEGORIES[item.category]?.label || item.category}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-4 text-stone-500 whitespace-nowrap">
                                            {formatIndonesianDate(item.captured_at || item.created_at)}
                                        </td>
                                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1.5">
                                                <Link
                                                    href={route('admin.galeri-resmi.edit', item.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                                                >
                                                    <Pencil className="h-3 w-3" />
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(item)}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                                >
                                                    <Trash2 className="h-3 w-3" />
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
            </div>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title="Hapus dokumentasi resmi?"
                description={`Foto "${deleteTarget?.title}" beserta berkas gambarnya akan dihapus permanen.`}
                onConfirm={confirmDelete}
            />
        </AdminLayout>
    );
}
