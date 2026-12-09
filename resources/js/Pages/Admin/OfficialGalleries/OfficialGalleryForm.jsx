import React, { useMemo, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Images, Loader2, Upload, X } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import { GALLERY_CATEGORIES } from '@/lib/constants';
import { formatFileSize, prepareUploadFiles } from '@/lib/imageUploadHelper';

export default function OfficialGalleryForm({
    gallery = null,
    subakAreas = [],
    educationPoints = [],
    mode = 'create',
}) {
    const isEdit = mode === 'edit' && gallery;

    const [existingImages, setExistingImages] = useState(gallery?.images || []);
    const [newUploads, setNewUploads] = useState([]);
    const [optimizing, setOptimizing] = useState(false);
    const [localFileError, setLocalFileError] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        _method: isEdit ? 'PUT' : undefined,
        subak_area_id: gallery?.subak_area_id || subakAreas[0]?.id || '',
        education_point_id: gallery?.education_point_id || '',
        title: gallery?.title || '',
        caption: gallery?.caption || '',
        category: gallery?.category || 'lanskap',
        contributor_name: gallery?.contributor_name || 'Tim Pengelola Subak',
        contributor_origin: gallery?.contributor_origin || 'Bali',
        captured_at: gallery?.captured_at || new Date().toISOString().slice(0, 10),
        images: [],
        removed_image_ids: [],
    });

    const filteredPoints = useMemo(() => {
        return educationPoints.filter(
            (pt) => String(pt.subak_area_id) === String(data.subak_area_id),
        );
    }, [educationPoints, data.subak_area_id]);

    const totalPhotoCount = existingImages.length + newUploads.length;
    const newUploadsBytes = useMemo(
        () => newUploads.reduce((sum, item) => sum + (item.optimizedSize || 0), 0),
        [newUploads],
    );

    const handleFilesChange = async (e) => {
        const picked = Array.from(e.target.files || []);
        e.target.value = '';
        if (picked.length === 0) return;

        const remainingSlots = Math.max(0, 10 - totalPhotoCount);
        if (remainingSlots <= 0) return;

        setLocalFileError(null);
        setOptimizing(true);
        try {
            const { items, error } = await prepareUploadFiles(picked, remainingSlots);
            if (error) {
                setLocalFileError(error);
            }
            if (items.length > 0) {
                const updatedUploads = [...newUploads, ...items];
                setNewUploads(updatedUploads);
                setData(
                    'images',
                    updatedUploads.map((item) => item.file),
                );
            }
        } finally {
            setOptimizing(false);
        }
    };

    const removeExistingImage = (imgId) => {
        setExistingImages((prev) => prev.filter((item) => item.id !== imgId));
        setData('removed_image_ids', [...data.removed_image_ids, imgId]);
    };

    const removeNewUpload = (idx) => {
        const updated = newUploads.filter((_, i) => i !== idx);
        setNewUploads(updated);
        setLocalFileError(null);
        setData(
            'images',
            updated.map((item) => item.file),
        );
    };

    const imageError =
        localFileError ||
        errors.images ||
        Object.entries(errors).find(([key]) => key.startsWith('images.'))?.[1];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (optimizing) return;

        const target = isEdit
            ? route('admin.galeri-resmi.update', gallery.id)
            : route('admin.galeri-resmi.store');

        post(target, { forceFormData: true });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
                    <h2 className="text-base font-bold text-stone-900">Detail dokumentasi</h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="subak_area_id">Kawasan Subak</Label>
                            <select
                                id="subak_area_id"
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
                            {errors.subak_area_id && (
                                <p className="text-xs text-rose-600">{errors.subak_area_id}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="education_point_id">Titik edukasi (opsional)</Label>
                            <select
                                id="education_point_id"
                                value={data.education_point_id}
                                onChange={(e) => setData('education_point_id', e.target.value)}
                                className="flex h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900"
                            >
                                <option value="">Seluruh kawasan</option>
                                {filteredPoints.map((pt) => (
                                    <option key={pt.id} value={pt.id}>
                                        {pt.name}
                                    </option>
                                ))}
                            </select>
                            {errors.education_point_id && (
                                <p className="text-xs text-rose-600">{errors.education_point_id}</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="title">Judul dokumentasi</Label>
                        <Input
                            id="title"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            placeholder="Contoh: Air yang Dibagi Bersama di Temuku"
                            className="h-11 rounded-lg"
                        />
                        {errors.title && <p className="text-xs text-rose-600">{errors.title}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="caption">Narasi edukatif / caption</Label>
                        <Textarea
                            id="caption"
                            rows={4}
                            value={data.caption}
                            onChange={(e) => setData('caption', e.target.value)}
                            placeholder="Ceritakan konteks foto, fungsi irigasi, atau aktivitas petani..."
                            className="rounded-lg"
                        />
                        {errors.caption && <p className="text-xs text-rose-600">{errors.caption}</p>}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="category">Kategori visual</Label>
                            <select
                                id="category"
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className="flex h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900"
                            >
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

                        <div className="space-y-1.5">
                            <Label htmlFor="captured_at">Tanggal pengambilan</Label>
                            <Input
                                id="captured_at"
                                type="date"
                                value={data.captured_at}
                                onChange={(e) => setData('captured_at', e.target.value)}
                                className="h-11 rounded-lg"
                            />
                            {errors.captured_at && (
                                <p className="text-xs text-rose-600">{errors.captured_at}</p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="contributor_name">Fotografer / Pengelola</Label>
                            <Input
                                id="contributor_name"
                                value={data.contributor_name}
                                onChange={(e) => setData('contributor_name', e.target.value)}
                                className="h-11 rounded-lg"
                            />
                            {errors.contributor_name && (
                                <p className="text-xs text-rose-600">{errors.contributor_name}</p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="contributor_origin">Asal / Instansi (opsional)</Label>
                            <Input
                                id="contributor_origin"
                                value={data.contributor_origin}
                                onChange={(e) => setData('contributor_origin', e.target.value)}
                                placeholder="Contoh: Pokdarwis Jatiluwih"
                                className="h-11 rounded-lg"
                            />
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan: Multi-Photo Upload */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base font-bold text-stone-900">
                                    Foto dokumentasi
                                </h2>
                                <p className="text-xs text-stone-500 mt-0.5">
                                    Hingga 10 foto · Maks. 10 MB per foto (otomatis WebP 85%).
                                </p>
                            </div>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200 shrink-0">
                                <Images className="h-3.5 w-3.5" />
                                {totalPhotoCount}/10
                            </span>
                        </div>

                        {newUploadsBytes > 0 && (
                            <p className="text-xs text-stone-500">
                                Ukuran unggahan baru setelah optimasi WebP:{' '}
                                <span className="font-semibold text-emerald-700">
                                    {formatFileSize(newUploadsBytes)}
                                </span>
                            </p>
                        )}

                        {/* Thumbnail Grid */}
                        {(existingImages.length > 0 || newUploads.length > 0) && (
                            <div className="grid grid-cols-3 gap-2.5">
                                {existingImages.map((img, idx) => (
                                    <div
                                        key={`existing-${img.id}`}
                                        className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-stone-200 bg-stone-100"
                                    >
                                        <img
                                            src={img.image_url}
                                            alt={`Foto ${idx + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                        {idx === 0 && (
                                            <span className="absolute bottom-1.5 left-1.5 rounded bg-emerald-700/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                                Sampul
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeExistingImage(img.id)}
                                            aria-label="Hapus foto"
                                            className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-stone-900/75 text-white hover:bg-rose-600 transition-colors"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}

                                {newUploads.map((item, idx) => (
                                    <div
                                        key={`new-${idx}`}
                                        className="group relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-emerald-300 bg-stone-100"
                                    >
                                        <img
                                            src={item.preview}
                                            alt={`Unggahan baru ${idx + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                        {existingImages.length === 0 && idx === 0 && (
                                            <span className="absolute bottom-1.5 left-1.5 rounded bg-emerald-700/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                                Sampul
                                            </span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeNewUpload(idx)}
                                            aria-label="Batalkan foto"
                                            className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-stone-900/75 text-white hover:bg-rose-600 transition-colors"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {totalPhotoCount < 10 && (
                            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-200 bg-stone-50/70 px-4 py-7 text-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors">
                                {optimizing ? (
                                    <>
                                        <Loader2 className="h-6 w-6 text-emerald-700 animate-spin mb-2" />
                                        <span className="text-sm font-semibold text-stone-800">
                                            Mengoptimalkan foto ke WebP 85%...
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <Upload className="h-6 w-6 text-emerald-700 mb-2" />
                                        <span className="text-sm font-semibold text-stone-800">
                                            {totalPhotoCount > 0
                                                ? 'Tambah foto lainnya'
                                                : 'Pilih satu atau beberapa foto'}
                                        </span>
                                        <span className="mt-1 text-xs text-stone-500">
                                            JPG, PNG, atau WebP · Maks. 10 MB per foto (otomatis dikompres ke WebP 85%)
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
                </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
                <Button asChild type="button" variant="outline" className="h-11 w-full sm:w-auto rounded-lg border-stone-200 bg-white">
                    <Link href={route('admin.galeri-resmi.index')}>Batal</Link>
                </Button>
                <Button
                    type="submit"
                    disabled={processing || optimizing}
                    className="h-11 w-full sm:w-auto rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-6 font-semibold"
                >
                    {processing ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Menyimpan...
                        </>
                    ) : optimizing ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Menyiapkan foto...
                        </>
                    ) : isEdit ? (
                        'Simpan Perubahan'
                    ) : (
                        'Simpan Foto Resmi'
                    )}
                </Button>
            </div>
        </form>
    );
}
