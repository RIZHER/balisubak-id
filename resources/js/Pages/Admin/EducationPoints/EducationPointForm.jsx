import React, { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import MiniLocationMap from '@/Components/Map/MiniLocationMap';
import { EDUCATION_CATEGORIES } from '@/lib/constants';
import { prepareUploadFiles } from '@/lib/imageUploadHelper';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import { Loader2, Upload } from 'lucide-react';

export default function EducationPointForm({
    educationPoint = null,
    subakAreas = [],
    mode = 'create',
}) {
    const isEdit = mode === 'edit' && Boolean(educationPoint);
    const defaultSubak = subakAreas[0] || null;

    const { data, setData, post, processing, errors } = useForm({
        _method: isEdit ? 'PUT' : undefined,
        subak_area_id: educationPoint?.subak_area_id || defaultSubak?.id || '',
        name: educationPoint?.name || '',
        category: educationPoint?.category || 'irigasi',
        description: educationPoint?.description || '',
        visitor_ethics: educationPoint?.visitor_ethics || '',
        latitude: educationPoint?.latitude ?? defaultSubak?.latitude ?? -8.3688,
        longitude: educationPoint?.longitude ?? defaultSubak?.longitude ?? 115.1311,
        thumbnail: null,
    });

    const [previewUrl, setPreviewUrl] = useState(educationPoint?.thumbnail_url || null);
    const [localFileError, setLocalFileError] = useState(null);

    const handleSubakChange = (subakId) => {
        const selected = subakAreas.find((s) => String(s.id) === String(subakId));
        setData((prev) => ({
            ...prev,
            subak_area_id: subakId,
            latitude: !isEdit && selected ? selected.latitude : prev.latitude,
            longitude: !isEdit && selected ? selected.longitude : prev.longitude,
        }));
    };

    const handleFileChange = async (e) => {
        const picked = Array.from(e.target.files || []);
        e.target.value = '';
        if (picked.length === 0) return;

        setLocalFileError(null);
        const { items, error } = await prepareUploadFiles(picked, 1);
        if (error) setLocalFileError(error);
        if (items[0]) {
            setData('thumbnail', items[0].file);
            setPreviewUrl(items[0].preview);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEdit) {
            post(route('admin.titik-edukasi.update', educationPoint.id), { forceFormData: true });
        } else {
            post(route('admin.titik-edukasi.store'), { forceFormData: true });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 space-y-5">
                    <h2 className="text-base font-bold text-stone-900">Detail titik edukasi</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="subak_area_id">Kawasan Subak</Label>
                            <select
                                id="subak_area_id"
                                value={data.subak_area_id}
                                onChange={(e) => handleSubakChange(e.target.value)}
                                className="flex h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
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
                            <Label htmlFor="category">Kategori pin peta</Label>
                            <select
                                id="category"
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                                className="flex h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700"
                            >
                                {Object.entries(EDUCATION_CATEGORIES).map(([key, meta]) => (
                                    <option key={key} value={key}>
                                        {meta.label}
                                    </option>
                                ))}
                            </select>
                            {errors.category && (
                                <p className="text-xs text-rose-600">{errors.category}</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="name">Nama titik edukasi</Label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Contoh: Temuku Aya / Jalur Trekking Terasering"
                            className="h-11 rounded-lg"
                        />
                        {errors.name && <p className="text-xs text-rose-600">{errors.name}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="description">Penjelasan edukatif</Label>
                        <Textarea
                            id="description"
                            rows={4}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Jelaskan fungsi ekologis, sistem irigasi, atau sejarah titik ini..."
                            className="rounded-lg"
                        />
                        {errors.description && (
                            <p className="text-xs text-rose-600">{errors.description}</p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="visitor_ethics">Catatan etika khusus (opsional)</Label>
                        <Textarea
                            id="visitor_ethics"
                            rows={3}
                            value={data.visitor_ethics}
                            onChange={(e) => setData('visitor_ethics', e.target.value)}
                            placeholder="Contoh: Jangan mengubah batu pembagi air atau menerbangkan drone di area sakral."
                            className="rounded-lg"
                        />
                        {errors.visitor_ethics && (
                            <p className="text-xs text-rose-600">{errors.visitor_ethics}</p>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-5 space-y-6">
                    <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
                        <div>
                            <h2 className="text-base font-bold text-stone-900">Koordinat titik</h2>
                            <p className="text-xs text-stone-500 mt-0.5">
                                Cari lokasi, gunakan GPS perangkat, klik peta, atau geser pin sesuai kategori.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="latitude">Latitude</Label>
                                <Input
                                    id="latitude"
                                    type="number"
                                    step="any"
                                    value={data.latitude}
                                    onChange={(e) => setData('latitude', e.target.value)}
                                    className="h-10 rounded-lg font-mono text-xs"
                                />
                                {errors.latitude && (
                                    <p className="text-xs text-rose-600">{errors.latitude}</p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="longitude">Longitude</Label>
                                <Input
                                    id="longitude"
                                    type="number"
                                    step="any"
                                    value={data.longitude}
                                    onChange={(e) => setData('longitude', e.target.value)}
                                    className="h-10 rounded-lg font-mono text-xs"
                                />
                                {errors.longitude && (
                                    <p className="text-xs text-rose-600">{errors.longitude}</p>
                                )}
                            </div>
                        </div>

                        <MiniLocationMap
                            latitude={Number(data.latitude)}
                            longitude={Number(data.longitude)}
                            interactivePicker
                            markerCategory={data.category}
                            heightClass="h-56"
                            onCoordinateChange={(lat, lng) =>
                                setData((prev) => ({ ...prev, latitude: lat, longitude: lng }))
                            }
                        />
                    </div>

                    <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
                        <h2 className="text-base font-bold text-stone-900">Thumbnail titik (opsional)</h2>

                        {previewUrl && (
                            <div className="overflow-hidden rounded-xl border border-stone-200 aspect-[16/10] bg-stone-100">
                                <img
                                    src={previewUrl}
                                    alt="Pratinjau thumbnail"
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        )}

                        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-200 bg-stone-50/70 px-4 py-5 text-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors">
                            <Upload className="h-5 w-5 text-emerald-700 mb-1.5" />
                            <span className="text-sm font-semibold text-stone-800">
                                {previewUrl ? 'Ganti thumbnail' : 'Unggah thumbnail'}
                            </span>
                            <span className="text-xs text-stone-500 mt-0.5">
                                JPG, PNG, atau WebP · Maks. 10 MB (otomatis WebP 85%)
                            </span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </label>
                        {(localFileError || errors.thumbnail) && (
                            <p className="text-xs text-rose-600">
                                {localFileError || errors.thumbnail}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
                <Button asChild type="button" variant="outline" className="h-11 w-full sm:w-auto rounded-lg px-5">
                    <Link href={route('admin.titik-edukasi.index')}>Batal</Link>
                </Button>
                <Button
                    type="submit"
                    disabled={processing}
                    className="h-11 w-full sm:w-auto rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-6"
                >
                    {processing ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Menyimpan...
                        </>
                    ) : isEdit ? (
                        'Simpan Perubahan'
                    ) : (
                        'Tambah Titik Edukasi'
                    )}
                </Button>
            </div>
        </form>
    );
}
