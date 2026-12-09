import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Images, Loader2, Upload, X } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import { GALLERY_CATEGORIES } from '@/lib/constants';
import { formatFileSize, prepareUploadFiles } from '@/lib/imageUploadHelper';

export default function VisitorPostModal({
    open,
    onOpenChange,
    fixedSubak = null,
    subakAreas = [],
    educationPoints = [],
    onPublished = null,
}) {
    const [uploads, setUploads] = useState([]);
    const [optimizing, setOptimizing] = useState(false);
    const [localFileError, setLocalFileError] = useState(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        subak_area_id: fixedSubak?.id || subakAreas[0]?.id || '',
        education_point_id: '',
        title: '',
        caption: '',
        category: '',
        contributor_name: '',
        contributor_origin: '',
        images: [],
    });

    useEffect(() => {
        if (fixedSubak?.id) {
            setData('subak_area_id', fixedSubak.id);
        }
    }, [fixedSubak?.id]);

    const availablePoints = useMemo(() => {
        if (fixedSubak?.education_points) {
            return fixedSubak.education_points;
        }
        return educationPoints.filter(
            (pt) => String(pt.subak_area_id) === String(data.subak_area_id),
        );
    }, [fixedSubak, educationPoints, data.subak_area_id]);

    const totalOptimizedBytes = useMemo(
        () => uploads.reduce((sum, item) => sum + (item.optimizedSize || 0), 0),
        [uploads],
    );

    const handleFilesChange = async (e) => {
        const picked = Array.from(e.target.files || []);
        e.target.value = '';
        if (picked.length === 0) return;

        const remaining = Math.max(0, 8 - uploads.length);
        if (remaining <= 0) return;

        setLocalFileError(null);
        setOptimizing(true);
        try {
            const { items, error } = await prepareUploadFiles(picked, remaining);
            if (error) {
                setLocalFileError(error);
            }
            if (items.length > 0) {
                const next = [...uploads, ...items];
                setUploads(next);
                setData(
                    'images',
                    next.map((item) => item.file),
                );
            }
        } finally {
            setOptimizing(false);
        }
    };

    const removeUpload = (index) => {
        const next = uploads.filter((_, idx) => idx !== index);
        setUploads(next);
        setLocalFileError(null);
        setData(
            'images',
            next.map((item) => item.file),
        );
    };

    const imageError =
        localFileError ||
        errors.images ||
        Object.entries(errors).find(([key]) => key.startsWith('images.'))?.[1];

    const handleClose = (nextOpen) => {
        if (!nextOpen && !processing && !optimizing) {
            clearErrors();
            setLocalFileError(null);
            onOpenChange(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (optimizing) return;

        post(route('public.visitor-posts.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setUploads([]);
                setLocalFileError(null);
                if (fixedSubak?.id) {
                    setData('subak_area_id', fixedSubak.id);
                }
                onOpenChange(false);
                onPublished?.();
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border-stone-200 bg-white p-6 sm:p-7">
                <DialogHeader>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-700">
                        Kontribusi Pengunjung
                    </p>
                    <DialogTitle className="font-serif text-2xl font-bold text-stone-900">
                        Sumbang Dokumentasi
                    </DialogTitle>
                    <DialogDescription className="text-sm text-stone-600">
                        Bagikan foto dan cerita dari kunjunganmu
                        {fixedSubak ? ` ke ${fixedSubak.name}` : ' di kawasan Subak Bali'}. Tidak perlu login — bisa unggah hingga 8 foto (maks. 10 MB per foto).
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="mt-3 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Kawasan Subak */}
                        <div className="space-y-1.5">
                            <Label htmlFor="vp_subak">
                                {fixedSubak ? 'Kawasan Subak · otomatis terisi' : 'Kawasan Subak'}
                            </Label>
                            {fixedSubak ? (
                                <div className="flex h-11 items-center rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 text-sm font-medium text-emerald-900">
                                    {fixedSubak.name}
                                </div>
                            ) : (
                                <select
                                    id="vp_subak"
                                    value={data.subak_area_id}
                                    onChange={(e) => {
                                        setData('subak_area_id', e.target.value);
                                        setData('education_point_id', '');
                                    }}
                                    className="flex h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900"
                                >
                                    <option value="">Pilih kawasan Subak</option>
                                    {subakAreas.map((area) => (
                                        <option key={area.id} value={area.id}>
                                            {area.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                            {errors.subak_area_id && (
                                <p className="text-xs text-rose-600">{errors.subak_area_id}</p>
                            )}
                        </div>

                        {/* Kategori */}
                        <div className="space-y-1.5">
                            <Label htmlFor="vp_category">Kategori</Label>
                            <select
                                id="vp_category"
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className="flex h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900"
                            >
                                <option value="">Pilih kategori</option>
                                {Object.entries(GALLERY_CATEGORIES).map(([key, meta]) => (
                                    <option key={key} value={key}>
                                        {meta.label}
                                    </option>
                                ))}
                            </select>
                            {errors.category && (
                                <p className="text-xs text-rose-600">{errors.category}</p>
                            )}
                        </div>

                        {/* Titik Edukasi */}
                        <div className="space-y-1.5">
                            <Label htmlFor="vp_point">Titik Edukasi (opsional)</Label>
                            <select
                                id="vp_point"
                                value={data.education_point_id}
                                onChange={(e) => setData('education_point_id', e.target.value)}
                                className="flex h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900"
                            >
                                <option value="">Pilih titik edukasi</option>
                                {availablePoints.map((pt) => (
                                    <option key={pt.id} value={pt.id}>
                                        {pt.name}
                                    </option>
                                ))}
                            </select>
                            {errors.education_point_id && (
                                <p className="text-xs text-rose-600">{errors.education_point_id}</p>
                            )}
                        </div>

                        {/* Nama Kontributor */}
                        <div className="space-y-1.5">
                            <Label htmlFor="vp_contributor">Nama Kontributor</Label>
                            <Input
                                id="vp_contributor"
                                value={data.contributor_name}
                                onChange={(e) => setData('contributor_name', e.target.value)}
                                placeholder="Nama yang akan ditampilkan"
                                className="h-11 rounded-lg"
                            />
                            {errors.contributor_name && (
                                <p className="text-xs text-rose-600">{errors.contributor_name}</p>
                            )}
                        </div>

                        {/* Judul Foto */}
                        <div className="space-y-1.5">
                            <Label htmlFor="vp_title">Judul Foto</Label>
                            <Input
                                id="vp_title"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="Contoh: Sore di pematang"
                                className="h-11 rounded-lg"
                            />
                            {errors.title && (
                                <p className="text-xs text-rose-600">{errors.title}</p>
                            )}
                        </div>

                        {/* Asal Daerah */}
                        <div className="space-y-1.5">
                            <Label htmlFor="vp_origin">Asal Daerah (opsional)</Label>
                            <Input
                                id="vp_origin"
                                value={data.contributor_origin}
                                onChange={(e) => setData('contributor_origin', e.target.value)}
                                placeholder="Contoh: Bandung"
                                className="h-11 rounded-lg"
                            />
                        </div>
                    </div>

                    {/* Caption */}
                    <div className="space-y-1.5">
                        <Label htmlFor="vp_caption">Cerita / Caption Singkat</Label>
                        <Textarea
                            id="vp_caption"
                            rows={3}
                            value={data.caption}
                            onChange={(e) => setData('caption', e.target.value)}
                            placeholder="Ceritakan momen yang kamu lihat di kawasan Subak..."
                            className="rounded-lg"
                        />
                        {errors.caption && (
                            <p className="text-xs text-rose-600">{errors.caption}</p>
                        )}
                    </div>

                    {/* Multi-Photo Upload */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <Label>Unggah Foto (maks. 10 MB per foto)</Label>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                <Images className="h-3.5 w-3.5" />
                                {uploads.length}/8 foto
                                {totalOptimizedBytes > 0 && (
                                    <span className="text-stone-500 font-normal">
                                        · {formatFileSize(totalOptimizedBytes)} WebP
                                    </span>
                                )}
                            </span>
                        </div>

                        {uploads.length > 0 && (
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                                {uploads.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="relative aspect-[4/3] overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
                                    >
                                        <img
                                            src={item.preview}
                                            alt={`Pilihan ${idx + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                        {idx === 0 && (
                                            <span className="absolute bottom-1 left-1 rounded bg-emerald-700/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                                Sampul
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeUpload(idx)}
                                            aria-label="Hapus foto"
                                            className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-stone-900/75 text-white hover:bg-rose-600 transition-colors"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {uploads.length < 8 && (
                            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-200 bg-stone-50/70 px-4 py-5 text-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors">
                                {optimizing ? (
                                    <>
                                        <Loader2 className="h-5 w-5 text-emerald-700 animate-spin mb-1.5" />
                                        <span className="text-sm font-semibold text-stone-800">
                                            Mengoptimalkan foto ke WebP 85%...
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <Upload className="h-5 w-5 text-emerald-700 mb-1.5" />
                                        <span className="text-sm font-semibold text-stone-800">
                                            {uploads.length > 0
                                                ? 'Tambah foto lainnya'
                                                : 'Pilih foto dari perangkat'}
                                        </span>
                                        <span className="mt-0.5 text-xs text-stone-500">
                                            JPG, PNG, atau WebP · Maks. 10 MB per foto (otomatis dikompres ke WebP 85%, hingga 8 foto)
                                        </span>
                                    </>
                                )}
                                <input
                                    type="file"
                                    multiple
                                    disabled={optimizing}
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={handleFilesChange}
                                />
                            </label>
                        )}
                        {imageError && <p className="text-xs text-rose-600">{imageError}</p>}
                    </div>

                    {/* Auto-publish notice */}
                    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-900">
                        <p className="font-semibold">Foto langsung terbit setelah dikirim.</p>
                        <p className="text-emerald-800/85 mt-0.5">
                            Pengelola dapat menyembunyikan kiriman yang melanggar etika kunjungan.
                        </p>
                    </div>

                    <Button
                        type="submit"
                        disabled={processing || optimizing}
                        className="w-full h-11 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold"
                    >
                        {processing ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Mengirim dokumentasi...
                            </>
                        ) : optimizing ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Menyiapkan foto...
                            </>
                        ) : (
                            'Kirim Dokumentasi'
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
