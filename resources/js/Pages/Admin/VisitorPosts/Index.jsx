import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    Check,
    ChevronLeft,
    ChevronRight,
    Eye,
    EyeOff,
    Images,
    Maximize2,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import ConfirmDeleteDialog from '@/Components/Admin/ConfirmDeleteDialog';
import { Input } from '@/Components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { formatIndonesianDate, GALLERY_CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function Index({ posts, counts, subakAreas, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [previewPost, setPreviewPost] = useState(null);
    const [previewPhotoIndex, setPreviewPhotoIndex] = useState(0);
    const [previewFullscreen, setPreviewFullscreen] = useState(false);

    const openPreview = (post) => {
        setPreviewPost(post);
        setPreviewPhotoIndex(0);
        setPreviewFullscreen(false);
    };

    const applyFilters = (next) => {
        router.get(
            route('admin.postingan-pengunjung.index'),
            {
                search: next.search ?? search,
                subak_area_id: next.subak_area_id ?? filters.subak_area_id,
                status: next.status ?? filters.status,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleReview = (post) => {
        router.patch(route('admin.postingan-pengunjung.review', post.id), {}, { preserveScroll: true });
    };

    const handleToggleStatus = (post) => {
        router.patch(
            route('admin.postingan-pengunjung.toggle-status', post.id),
            {},
            { preserveScroll: true },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(route('admin.postingan-pengunjung.destroy', deleteTarget.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const statusTabs = [
        { key: 'all', label: 'Semua', count: counts.all },
        { key: 'unreviewed', label: 'Belum Ditinjau', count: counts.unreviewed },
        { key: 'reviewed', label: 'Sudah Ditinjau', count: counts.reviewed },
        { key: 'hidden', label: 'Disembunyikan', count: counts.hidden },
    ];

    const previewPhotos = previewPost?.all_image_urls?.length
        ? previewPost.all_image_urls
        : previewPost?.image_url
            ? [previewPost.image_url]
            : [];

    return (
        <AdminLayout title="Postingan Pengunjung">
            <Head title="Moderasi Postingan Pengunjung" />

            <div className="space-y-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-emerald-700">
                        Panel Pengelola / BaliSubak.id
                    </p>
                    <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                        Postingan Pengunjung
                    </h1>
                    <p className="mt-1 text-sm text-stone-600">
                        Kiriman langsung tampil di publik (auto-publish). Tinjau seluruh foto kiriman baru dan sembunyikan bila melanggar etika kunjungan.
                    </p>
                </div>

                {/* Search & Select Filters */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilters({ search });
                        }}
                        className="relative w-full sm:flex-1 sm:min-w-[220px] sm:max-w-xs"
                    >
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari judul atau kontributor..."
                            className="pl-9 h-10 rounded-lg bg-white border-stone-200"
                        />
                    </form>

                    <select
                        value={filters.subak_area_id}
                        onChange={(e) => applyFilters({ subak_area_id: e.target.value })}
                        className="h-10 w-full sm:w-auto rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-700"
                    >
                        <option value="all">Semua kawasan</option>
                        {subakAreas.map((area) => (
                            <option key={area.id} value={area.id}>
                                {area.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                    {statusTabs.map((tab) => {
                        const active = filters.status === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => applyFilters({ status: tab.key })}
                                className={cn(
                                    'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors',
                                    active
                                        ? 'bg-emerald-700 text-white shadow-sm'
                                        : 'bg-emerald-50/70 text-stone-700 hover:bg-emerald-100/70 border border-emerald-100',
                                )}
                            >
                                <span>{tab.label}</span>
                                {tab.count > 0 && tab.key !== 'all' && (
                                    <span
                                        className={cn(
                                            'rounded-full px-1.5 py-0.5 text-[10px]',
                                            active
                                                ? 'bg-white/20 text-white'
                                                : 'bg-white text-stone-700',
                                        )}
                                    >
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Mobile Card List (< md) */}
                <div className="space-y-3 md:hidden">
                    {posts.length === 0 ? (
                        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                            Tidak ada postingan pengunjung pada filter ini.
                        </div>
                    ) : (
                        posts.map((post) => {
                            const photoCount = post.all_image_urls?.length ?? 1;
                            return (
                                <div
                                    key={`mob-${post.id}`}
                                    className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs space-y-3"
                                >
                                    <div className="flex items-start gap-3">
                                        <button
                                            type="button"
                                            onClick={() => openPreview(post)}
                                            className="relative shrink-0 overflow-hidden rounded-xl border border-stone-200"
                                            title="Lihat pratinjau semua foto"
                                        >
                                            <img
                                                src={post.image_url}
                                                alt={post.title}
                                                className="h-16 w-16 object-cover"
                                            />
                                            {photoCount > 1 && (
                                                <span className="absolute bottom-0.5 right-0.5 rounded bg-stone-900/80 px-1 text-[10px] font-bold text-white">
                                                    +{photoCount - 1}
                                                </span>
                                            )}
                                        </button>

                                        <div className="min-w-0 flex-1">
                                            <button
                                                type="button"
                                                onClick={() => openPreview(post)}
                                                className="text-left font-semibold text-stone-900 hover:text-emerald-700 line-clamp-1"
                                            >
                                                {post.title}
                                            </button>
                                            <p className="text-xs text-stone-500 mt-0.5">
                                                {post.contributor_name}
                                                {post.contributor_origin ? ` · ${post.contributor_origin}` : ''}
                                            </p>
                                            <p className="text-xs text-stone-400 mt-0.5">
                                                {post.subak_area?.name || '-'} · {formatIndonesianDate(post.created_at)}
                                            </p>
                                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                                {post.status === 'hidden' ? (
                                                    <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 border border-rose-200">
                                                        Disembunyikan
                                                    </span>
                                                ) : !post.is_reviewed ? (
                                                    <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                                                        Belum ditinjau
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                                                        Aman · Ditinjau
                                                    </span>
                                                )}
                                                {photoCount > 1 && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                                                        <Images className="h-3 w-3" />
                                                        {photoCount} foto
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-stone-100">
                                        {!post.is_reviewed && post.status === 'published' && (
                                            <button
                                                type="button"
                                                onClick={() => handleReview(post)}
                                                className="flex-1 inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                            >
                                                <Check className="h-3.5 w-3.5" />
                                                Tandai aman
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => handleToggleStatus(post)}
                                            className="flex-1 inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-stone-100 px-3 text-xs font-semibold text-stone-700 hover:bg-stone-200"
                                        >
                                            {post.status === 'published' ? (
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
                                            onClick={() => setDeleteTarget(post)}
                                            className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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
                <div className="hidden md:block overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                                <tr>
                                    <th className="px-5 py-3.5">Kiriman</th>
                                    <th className="px-5 py-3.5">Kawasan</th>
                                    <th className="px-5 py-3.5">Waktu</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {posts.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-5 py-12 text-center text-stone-500">
                                            Tidak ada postingan pengunjung pada filter ini.
                                        </td>
                                    </tr>
                                ) : (
                                    posts.map((post) => {
                                        const photoCount = post.all_image_urls?.length ?? 1;
                                        return (
                                            <tr key={post.id} className="hover:bg-stone-50/70 transition-colors">
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-3.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => openPreview(post)}
                                                            className="relative shrink-0 overflow-hidden rounded-xl border border-stone-200 hover:opacity-90 transition-opacity"
                                                            title="Lihat pratinjau semua foto"
                                                        >
                                                            <img
                                                                src={post.image_url}
                                                                alt={post.title}
                                                                className="h-12 w-12 object-cover"
                                                            />
                                                            {photoCount > 1 && (
                                                                <span className="absolute bottom-0.5 right-0.5 rounded bg-stone-900/80 px-1 text-[9px] font-bold text-white">
                                                                    +{photoCount - 1}
                                                                </span>
                                                            )}
                                                        </button>
                                                        <div className="min-w-0">
                                                            <button
                                                                type="button"
                                                                onClick={() => openPreview(post)}
                                                                className="text-left font-semibold text-stone-900 hover:text-emerald-700 truncate block max-w-[230px]"
                                                            >
                                                                {post.title}
                                                            </button>
                                                            <p className="text-xs text-stone-500 flex items-center gap-1.5">
                                                                <span>
                                                                    {post.contributor_name}
                                                                    {post.contributor_origin
                                                                        ? ` · ${post.contributor_origin}`
                                                                        : ''}
                                                                </span>
                                                                {photoCount > 1 && (
                                                                    <span className="inline-flex items-center gap-0.5 text-emerald-700 font-medium">
                                                                        · <Images className="h-3 w-3" /> {photoCount} foto
                                                                    </span>
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 text-stone-700 whitespace-nowrap">
                                                    <p>{post.subak_area?.name || '-'}</p>
                                                    {post.education_point?.name && (
                                                        <p className="text-xs text-stone-400">
                                                            {post.education_point.name}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5 text-stone-500 whitespace-nowrap">
                                                    {formatIndonesianDate(post.created_at)}
                                                </td>
                                                <td className="px-5 py-3.5 whitespace-nowrap">
                                                    {post.status === 'hidden' ? (
                                                        <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
                                                            Disembunyikan
                                                        </span>
                                                    ) : !post.is_reviewed ? (
                                                        <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
                                                            Belum ditinjau
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                                            Aman · Ditinjau
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        {!post.is_reviewed && post.status === 'published' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleReview(post)}
                                                                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
                                                            >
                                                                <Check className="h-3.5 w-3.5" />
                                                                Tandai aman
                                                            </button>
                                                        )}

                                                        <button
                                                            type="button"
                                                            onClick={() => handleToggleStatus(post)}
                                                            className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200 transition-colors"
                                                        >
                                                            {post.status === 'published' ? (
                                                                <>
                                                                    <EyeOff className="h-3.5 w-3.5" />
                                                                    Sembunyikan
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Eye className="h-3.5 w-3.5" />
                                                                    Tampilkan kembali
                                                                </>
                                                            )}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleteTarget(post)}
                                                            className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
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
                    <div className="border-t border-stone-100 bg-stone-50/50 px-5 py-3 text-xs text-stone-500">
                        {posts.length} entri ditampilkan
                    </div>
                </div>
            </div>

            {/* Modal Pratinjau Multi-Foto */}
            <Dialog
                open={Boolean(previewPost)}
                onOpenChange={(open) => {
                    if (!open) {
                        setPreviewFullscreen(false);
                        setPreviewPost(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl border-stone-200 bg-white">
                    {previewPost && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="text-lg font-bold text-stone-900">
                                    {previewPost.title}
                                </DialogTitle>
                            </DialogHeader>
                            <div className="space-y-3">
                                <div
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => setPreviewFullscreen(true)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            setPreviewFullscreen(true);
                                        }
                                    }}
                                    className="group relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-stone-950 cursor-zoom-in"
                                >
                                    <img
                                        src={previewPhotos[previewPhotoIndex] || previewPost.image_url}
                                        alt={previewPost.title}
                                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                    />
                                    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-stone-900/75 px-2.5 py-1 text-xs font-semibold text-white">
                                        {previewPhotoIndex + 1} dari {previewPhotos.length} foto
                                    </span>
                                    <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-stone-900/75 px-2.5 py-1 text-xs font-semibold text-white">
                                        <Maximize2 className="h-3.5 w-3.5" />
                                        Lihat penuh
                                    </span>
                                </div>

                                {previewPhotos.length > 0 && (
                                    <div className="flex w-full items-center justify-center">
                                        <div className="inline-flex max-w-full items-center gap-2">
                                            <button
                                                type="button"
                                                disabled={previewPhotos.length <= 1}
                                                onClick={() =>
                                                    setPreviewPhotoIndex(
                                                        (i) => (i - 1 + previewPhotos.length) % previewPhotos.length,
                                                    )
                                                }
                                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 disabled:opacity-35"
                                            >
                                                <ChevronLeft className="h-4 w-4" />
                                            </button>

                                            <div className="flex min-w-0 items-center gap-2 overflow-x-auto py-0.5">
                                                {previewPhotos.map((url, idx) => (
                                                    <button
                                                        key={`${url}-${idx}`}
                                                        type="button"
                                                        onClick={() => setPreviewPhotoIndex(idx)}
                                                        className={cn(
                                                            'h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all',
                                                            idx === previewPhotoIndex
                                                                ? 'border-emerald-600 ring-2 ring-emerald-500/30'
                                                                : 'border-stone-200 opacity-70 hover:opacity-100',
                                                        )}
                                                    >
                                                        <img
                                                            src={url}
                                                            alt={`Pratinjau ${idx + 1}`}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </button>
                                                ))}
                                            </div>

                                            <button
                                                type="button"
                                                disabled={previewPhotos.length <= 1}
                                                onClick={() =>
                                                    setPreviewPhotoIndex((i) => (i + 1) % previewPhotos.length)
                                                }
                                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 disabled:opacity-35"
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <p className="text-sm text-stone-700 leading-relaxed">
                                    {previewPost.caption}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 pt-2 border-t border-stone-100">
                                    <span className="font-semibold text-stone-800">
                                        {previewPost.contributor_name}
                                    </span>
                                    {previewPost.contributor_origin && (
                                        <span>· {previewPost.contributor_origin}</span>
                                    )}
                                    <span>· {previewPost.subak_area?.name}</span>
                                    <span>
                                        ·{' '}
                                        {GALLERY_CATEGORIES[previewPost.category]?.label ||
                                            previewPost.category}
                                    </span>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(open) => !open && setDeleteTarget(null)}
                title={`Hapus postingan "${deleteTarget?.title}"?`}
                description="Postingan pengunjung beserta seluruh file fotonya akan dihapus secara permanen dari sistem."
                processing={deleting}
                onConfirm={confirmDelete}
            />

            {previewFullscreen && previewPost && (
                <div
                    className="fixed inset-0 z-[70] flex flex-col bg-black/95 backdrop-blur-sm"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setPreviewFullscreen(false);
                    }}
                >
                    <div className="flex shrink-0 items-center justify-between gap-4 px-4 py-3.5 sm:px-6 text-white">
                        <p className="text-sm font-semibold truncate">
                            {previewPost.title} ({previewPhotoIndex + 1}/{previewPhotos.length})
                        </p>
                        <button
                            type="button"
                            onClick={() => setPreviewFullscreen(false)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
                        >
                            <X className="h-4 w-4" />
                            Tutup
                        </button>
                    </div>
                    <div
                        className="relative flex flex-1 items-center justify-center px-4 pb-6"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) setPreviewFullscreen(false);
                        }}
                    >
                        <img
                            src={previewPhotos[previewPhotoIndex] || previewPost.image_url}
                            alt={previewPost.title}
                            className="max-h-[84dvh] max-w-full rounded-lg object-contain"
                        />
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
