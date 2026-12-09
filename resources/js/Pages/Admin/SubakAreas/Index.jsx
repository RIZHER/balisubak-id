import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ExternalLink, MapPin, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmDeleteDialog from '@/Components/Admin/ConfirmDeleteDialog';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';

export default function Index({ subakAreas, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.subak.index'), { search }, { preserveState: true, replace: true });
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(route('admin.subak.destroy', deleteTarget.id), {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout title="Kawasan Subak">
            <Head title="Kelola Kawasan Subak" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                            Panel Pengelola / BaliSubak.id
                        </p>
                        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                            Kawasan Subak
                        </h1>
                        <p className="mt-1 text-sm text-stone-600">
                            Kelola profil kawasan ekowisata Subak, narasi Tri Hita Karana, dan koordinat peta.
                        </p>
                    </div>
                    <Button
                        asChild
                        className="h-11 sm:h-10 w-full sm:w-auto rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold"
                    >
                        <Link href={route('admin.subak.create')}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            Tambah Kawasan
                        </Link>
                    </Button>
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 min-w-[240px] max-w-sm">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama kawasan, kabupaten, kecamatan..."
                            className="pl-9 h-10 rounded-lg bg-white border-stone-200"
                        />
                    </div>
                    <Button type="submit" variant="outline" className="h-10 rounded-lg border-stone-200 bg-white">
                        Cari
                    </Button>
                    {filters?.search && (
                        <Button
                            type="button"
                            variant="ghost"
                            className="h-10 rounded-lg text-stone-600"
                            onClick={() => {
                                setSearch('');
                                router.get(route('admin.subak.index'));
                            }}
                        >
                            Reset
                        </Button>
                    )}
                </form>

                {/* Mobile Card List (< md) */}
                <div className="space-y-3 md:hidden">
                    {subakAreas.length === 0 ? (
                        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                            Belum ada kawasan Subak ditemukan.
                        </div>
                    ) : (
                        subakAreas.map((area) => (
                            <div
                                key={`mob-${area.id}`}
                                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs space-y-3"
                            >
                                <div className="flex items-start gap-3">
                                    {area.cover_image_url ? (
                                        <img
                                            src={area.cover_image_url}
                                            alt={area.name}
                                            className="h-16 w-20 shrink-0 rounded-xl object-cover border border-stone-200"
                                        />
                                    ) : (
                                        <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
                                            <MapPin className="h-5 w-5" />
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="font-semibold text-stone-900 leading-snug">
                                                {area.name}
                                            </p>
                                            {area.is_published ? (
                                                <span className="shrink-0 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                                                    Publik
                                                </span>
                                            ) : (
                                                <span className="shrink-0 inline-flex rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600 border border-stone-200">
                                                    Draf
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-stone-500 mt-0.5">
                                            {area.district}, Kab. {area.regency}
                                        </p>
                                        <p className="text-xs text-stone-500 mt-1">
                                            <span className="font-semibold text-stone-800">
                                                {area.education_points_count}
                                            </span>{' '}
                                            titik ·{' '}
                                            <span className="font-semibold text-stone-800">
                                                {area.visual_galleries_count}
                                            </span>{' '}
                                            foto
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2.5 border-t border-stone-100">
                                    {area.is_published && (
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                            className="h-9 rounded-lg border-stone-200 px-3 text-stone-700"
                                        >
                                            <Link href={route('public.subak.show', area.slug)} target="_blank">
                                                <ExternalLink className="h-3.5 w-3.5" />
                                            </Link>
                                        </Button>
                                    )}
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="outline"
                                        className="flex-1 h-9 rounded-lg border-stone-200 bg-white text-stone-700"
                                    >
                                        <Link href={route('admin.subak.edit', area.id)}>
                                            <Pencil className="mr-1.5 h-3.5 w-3.5" />
                                            Edit
                                        </Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => setDeleteTarget(area)}
                                        className="h-9 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 px-3.5"
                                    >
                                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                                        Hapus
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Desktop Table (tidak diubah) */}
                <div className="hidden md:block overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                                <tr>
                                    <th className="px-5 py-3.5">Kawasan</th>
                                    <th className="px-5 py-3.5">Wilayah</th>
                                    <th className="px-5 py-3.5">Titik / Galeri</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {subakAreas.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-5 py-12 text-center text-stone-500">
                                            Belum ada kawasan Subak ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    subakAreas.map((area) => (
                                        <tr key={area.id} className="hover:bg-stone-50/70 transition-colors">
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3.5">
                                                    {area.cover_image_url ? (
                                                        <img
                                                            src={area.cover_image_url}
                                                            alt={area.name}
                                                            className="h-12 w-16 shrink-0 rounded-xl object-cover border border-stone-200"
                                                        />
                                                    ) : (
                                                        <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                            <MapPin className="h-5 w-5" />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-stone-900">
                                                            {area.name}
                                                        </p>
                                                        <p className="text-xs text-stone-500">
                                                            /subak/{area.slug}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-stone-700 whitespace-nowrap">
                                                <p className="font-medium">{area.district}</p>
                                                <p className="text-xs text-stone-500">Kab. {area.regency}</p>
                                            </td>
                                            <td className="px-5 py-3.5 text-xs text-stone-600 whitespace-nowrap">
                                                <span className="font-semibold text-stone-900">
                                                    {area.education_points_count}
                                                </span>{' '}
                                                titik ·{' '}
                                                <span className="font-semibold text-stone-900">
                                                    {area.visual_galleries_count}
                                                </span>{' '}
                                                foto
                                            </td>
                                            <td className="px-5 py-3.5 whitespace-nowrap">
                                                {area.is_published ? (
                                                    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                                        Dipublikasikan
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-600 border border-stone-200">
                                                        Draf
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5">
                                                    {area.is_published && (
                                                        <Button
                                                            asChild
                                                            size="sm"
                                                            variant="ghost"
                                                            className="h-8 rounded-lg text-stone-600 hover:text-emerald-700"
                                                            title="Lihat halaman publik"
                                                        >
                                                            <Link href={route('public.subak.show', area.slug)} target="_blank">
                                                                <ExternalLink className="h-3.5 w-3.5" />
                                                            </Link>
                                                        </Button>
                                                    )}
                                                    <Button
                                                        asChild
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-8 rounded-lg border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                                                    >
                                                        <Link href={route('admin.subak.edit', area.id)}>
                                                            <Pencil className="mr-1 h-3.5 w-3.5" />
                                                            Edit
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => setDeleteTarget(area)}
                                                        className="h-8 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                                                    >
                                                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                                                        Hapus
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title={`Hapus kawasan "${deleteTarget?.name}"?`}
                description="Semua titik edukasi, dokumentasi galeri, dan umpan balik yang terkait dengan kawasan Subak ini juga akan ikut terhapus."
                processing={deleting}
                onConfirm={confirmDelete}
            />
        </AdminLayout>
    );
}
