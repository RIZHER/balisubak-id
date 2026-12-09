import React, { useMemo, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import { Check, Code2, Copy, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import MiniLocationMap from '@/Components/Map/MiniLocationMap';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Textarea } from '@/Components/ui/textarea';
import { BALI_REGENCIES } from '@/lib/constants';
import { prepareUploadFiles } from '@/lib/imageUploadHelper';
import { cn } from '@/lib/utils';

function slugify(value) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
}

function parseCoordinateList(raw) {
    if (!raw || !raw.trim()) {
        return { coords: [], invalid: false };
    }
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return { coords: [], invalid: true };
        }
        const valid = parsed.every(
            (pt) =>
                Array.isArray(pt) &&
                pt.length === 2 &&
                Number.isFinite(Number(pt[0])) &&
                Number.isFinite(Number(pt[1])),
        );
        if (!valid) {
            return { coords: [], invalid: true };
        }
        return {
            coords: parsed.map((pt) => [Number(pt[0]), Number(pt[1])]),
            invalid: false,
        };
    } catch {
        return { coords: [], invalid: true };
    }
}

export default function SubakAreaForm({ subakArea = null, mode = 'create' }) {
    const isEdit = mode === 'edit' && subakArea;
    const [preview, setPreview] = useState(subakArea?.cover_image_url || null);
    const [showGeoJson, setShowGeoJson] = useState(false);
    const [localFileError, setLocalFileError] = useState(null);

    const { data, setData, post, processing, errors } = useForm({
        _method: isEdit ? 'PUT' : undefined,
        name: subakArea?.name || '',
        slug: subakArea?.slug || '',
        regency: subakArea?.regency || 'Tabanan',
        district: subakArea?.district || '',
        summary: subakArea?.summary || '',
        palemahan_info: subakArea?.palemahan_info || '',
        pawongan_info: subakArea?.pawongan_info || '',
        latitude: subakArea?.latitude ?? -8.3688,
        longitude: subakArea?.longitude ?? 115.1311,
        trekking_route: subakArea?.trekking_route ? JSON.stringify(subakArea.trekking_route) : '',
        conservation_zone: subakArea?.conservation_zone ? JSON.stringify(subakArea.conservation_zone) : '',
        cover_image: null,
        is_published: subakArea ? Boolean(subakArea.is_published) : true,
    });

    const handleNameChange = (value) => {
        setData('name', value);
        if (!isEdit) {
            setData('slug', slugify(value));
        }
    };

    const handleFileChange = async (e) => {
        const picked = Array.from(e.target.files || []);
        e.target.value = '';
        if (picked.length === 0) return;

        setLocalFileError(null);
        const { items, error } = await prepareUploadFiles(picked, 1);
        if (error) setLocalFileError(error);
        if (items[0]) {
            setData('cover_image', items[0].file);
            setPreview(items[0].preview);
        }
    };

    const parsedTrekking = useMemo(
        () => parseCoordinateList(data.trekking_route),
        [data.trekking_route],
    );
    const parsedConservation = useMemo(
        () => parseCoordinateList(data.conservation_zone),
        [data.conservation_zone],
    );

    const handleCopyJson = async (label, value) => {
        if (!value) return;
        try {
            await navigator.clipboard.writeText(value);
            toast.success(`JSON ${label} disalin ke clipboard.`);
        } catch {
            toast.error('Gagal menyalin JSON.');
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const target = isEdit
            ? route('admin.subak.update', subakArea.id)
            : route('admin.subak.store');

        post(target, {
            forceFormData: true,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Kolom Kiri: Informasi Utama */}
                <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5">
                    <h2 className="text-base font-bold text-stone-900">Informasi utama</h2>

                    <div className="space-y-1.5">
                        <Label htmlFor="name">Nama kawasan</Label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => handleNameChange(e.target.value)}
                            placeholder="Contoh: Subak Jatiluwih"
                            className="h-11 rounded-lg"
                        />
                        {errors.name && <p className="text-xs text-rose-600">{errors.name}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="slug">Slug URL</Label>
                        <Input
                            id="slug"
                            value={data.slug}
                            onChange={(e) => setData('slug', slugify(e.target.value))}
                            placeholder="jatiluwih"
                            className="h-11 rounded-lg font-mono text-sm"
                        />
                        {errors.slug && <p className="text-xs text-rose-600">{errors.slug}</p>}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="regency">Kabupaten</Label>
                            <select
                                id="regency"
                                value={data.regency}
                                onChange={(e) => setData('regency', e.target.value)}
                                className="flex h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                            >
                                {BALI_REGENCIES.map((reg) => (
                                    <option key={reg} value={reg}>
                                        {reg}
                                    </option>
                                ))}
                            </select>
                            {errors.regency && <p className="text-xs text-rose-600">{errors.regency}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="district">Kecamatan / Desa</Label>
                            <Input
                                id="district"
                                value={data.district}
                                onChange={(e) => setData('district', e.target.value)}
                                placeholder="Contoh: Penebel"
                                className="h-11 rounded-lg"
                            />
                            {errors.district && <p className="text-xs text-rose-600">{errors.district}</p>}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="summary">Ringkasan</Label>
                        <Textarea
                            id="summary"
                            rows={3}
                            value={data.summary}
                            onChange={(e) => setData('summary', e.target.value)}
                            placeholder="Ringkasan singkat mengenai keunikan kawasan Subak..."
                            className="rounded-lg"
                        />
                        {errors.summary && <p className="text-xs text-rose-600">{errors.summary}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="palemahan_info">Informasi Palemahan (Ekologi & Irigasi)</Label>
                        <Textarea
                            id="palemahan_info"
                            rows={3}
                            value={data.palemahan_info}
                            onChange={(e) => setData('palemahan_info', e.target.value)}
                            placeholder="Jelaskan sistem irigasi tradisional (temuku, telabah) dan ekosistem sawah..."
                            className="rounded-lg"
                        />
                        {errors.palemahan_info && (
                            <p className="text-xs text-rose-600">{errors.palemahan_info}</p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="pawongan_info">Informasi Pawongan (Komunitas & Etika)</Label>
                        <Textarea
                            id="pawongan_info"
                            rows={3}
                            value={data.pawongan_info}
                            onChange={(e) => setData('pawongan_info', e.target.value)}
                            placeholder="Jelaskan peran pekaseh, gotong royong petani, dan etika berkunjung..."
                            className="rounded-lg"
                        />
                        {errors.pawongan_info && (
                            <p className="text-xs text-rose-600">{errors.pawongan_info}</p>
                        )}
                    </div>
                </div>

                {/* Kolom Kanan: Koordinat & Foto Sampul */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
                        <div>
                            <h2 className="text-base font-bold text-stone-900">
                                Peta, Jalur Trekking & Zona Konservasi
                            </h2>
                            <p className="text-xs text-stone-500 mt-0.5">
                                Pilih mode di atas peta untuk mengatur titik pusat, menggambar jalur trekking, atau membentuk zona konservasi langsung dengan sentuhan/klik maupun GPS.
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
                                    className="h-10 rounded-lg font-mono text-sm"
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
                                    className="h-10 rounded-lg font-mono text-sm"
                                />
                                {errors.longitude && (
                                    <p className="text-xs text-rose-600">{errors.longitude}</p>
                                )}
                            </div>
                        </div>

                        <MiniLocationMap
                            latitude={Number(data.latitude)}
                            longitude={Number(data.longitude)}
                            zoom={15}
                            heightClass="h-72 sm:h-72"
                            interactivePicker
                            enableShapeDrawing
                            trekkingRoute={parsedTrekking.coords}
                            conservationZone={parsedConservation.coords}
                            onCoordinateChange={(lat, lng) =>
                                setData((prev) => ({ ...prev, latitude: lat, longitude: lng }))
                            }
                            onTrekkingRouteChange={(coords) =>
                                setData('trekking_route', coords.length > 0 ? JSON.stringify(coords) : '')
                            }
                            onConservationZoneChange={(coords) =>
                                setData(
                                    'conservation_zone',
                                    coords.length > 0 ? JSON.stringify(coords) : '',
                                )
                            }
                        />

                        {/* Mode Lanjutan: Edit / Salin JSON Koordinat (tersinkron 2 arah dengan peta) */}
                        <div className="pt-1">
                            <button
                                type="button"
                                onClick={() => setShowGeoJson(!showGeoJson)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                            >
                                <Code2 className="h-3.5 w-3.5" />
                                {showGeoJson
                                    ? 'Sembunyikan mode JSON'
                                    : 'Mode lanjutan: Edit / Salin JSON koordinat (opsional)'}
                            </button>

                            {showGeoJson && (
                                <div className="mt-3 space-y-3 rounded-xl bg-stone-50 p-3.5 border border-stone-200">
                                    <p className="text-[11px] text-stone-500">
                                        Perubahan pada peta otomatis memperbarui JSON di bawah, dan sebaliknya kamu juga bisa menempelkan/mengedit array koordinat JSON secara manual.
                                    </p>

                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <Label htmlFor="trekking_route" className="text-xs">
                                                Jalur Trekking JSON (`[[lat, lng], ...]`)
                                            </Label>
                                            {data.trekking_route && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleCopyJson('Jalur Trekking', data.trekking_route)
                                                    }
                                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800"
                                                >
                                                    <Copy className="h-3 w-3" />
                                                    Salin
                                                </button>
                                            )}
                                        </div>
                                        <Textarea
                                            id="trekking_route"
                                            rows={3}
                                            value={data.trekking_route}
                                            onChange={(e) => setData('trekking_route', e.target.value)}
                                            placeholder="[[-8.3698, 115.1286], [-8.3687, 115.1311]]"
                                            className="rounded-lg font-mono text-xs bg-white"
                                        />
                                        {parsedTrekking.invalid && (
                                            <p className="text-[11px] text-amber-700">
                                                Format JSON belum valid — pastikan berbentuk array koordinat [[lat, lng], ...].
                                            </p>
                                        )}
                                        {errors.trekking_route && (
                                            <p className="text-xs text-rose-600">{errors.trekking_route}</p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <Label htmlFor="conservation_zone" className="text-xs">
                                                Zona Konservasi JSON (`[[lat, lng], ...]`)
                                            </Label>
                                            {data.conservation_zone && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleCopyJson(
                                                            'Zona Konservasi',
                                                            data.conservation_zone,
                                                        )
                                                    }
                                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:text-emerald-800"
                                                >
                                                    <Copy className="h-3 w-3" />
                                                    Salin
                                                </button>
                                            )}
                                        </div>
                                        <Textarea
                                            id="conservation_zone"
                                            rows={3}
                                            value={data.conservation_zone}
                                            onChange={(e) => setData('conservation_zone', e.target.value)}
                                            placeholder="[[-8.3676, 115.1301], [-8.3671, 115.1318], [-8.3682, 115.1328]]"
                                            className="rounded-lg font-mono text-xs bg-white"
                                        />
                                        {parsedConservation.invalid && (
                                            <p className="text-[11px] text-amber-700">
                                                Format JSON belum valid — pastikan berbentuk array koordinat [[lat, lng], ...].
                                            </p>
                                        )}
                                        {errors.conservation_zone && (
                                            <p className="text-xs text-rose-600">{errors.conservation_zone}</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Foto Sampul & Status */}
                    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
                        <h2 className="text-base font-bold text-stone-900">Foto sampul kawasan</h2>

                        {preview && (
                            <img
                                src={preview}
                                alt="Pratinjau sampul"
                                className="h-44 w-full rounded-xl object-cover border border-stone-200"
                            />
                        )}

                        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-200 bg-stone-50/70 px-4 py-6 text-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50/30 transition-colors">
                            <Upload className="h-5 w-5 text-emerald-700 mb-1.5" />
                            <span className="text-sm font-semibold text-stone-800">
                                {preview ? 'Ganti foto sampul' : 'Pilih foto sampul'}
                            </span>
                            <span className="mt-0.5 text-xs text-stone-500">
                                JPG, PNG, atau WebP · Maks. 10 MB (otomatis WebP 85%)
                            </span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                        </label>
                        {(localFileError || errors.cover_image) && (
                            <p className="text-xs text-rose-600">
                                {localFileError || errors.cover_image}
                            </p>
                        )}

                        <button
                            type="button"
                            onClick={() => setData('is_published', !data.is_published)}
                            className={cn(
                                'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors border',
                                data.is_published
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-stone-100 text-stone-600 border-stone-200',
                            )}
                        >
                            <Check className="h-3.5 w-3.5" />
                            {data.is_published ? 'Publikasikan kawasan' : 'Simpan sebagai draf'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2">
                <Button asChild type="button" variant="outline" className="h-11 w-full sm:w-auto rounded-lg border-stone-200 bg-white">
                    <Link href={route('admin.subak.index')}>Batal</Link>
                </Button>
                <Button
                    type="submit"
                    disabled={processing}
                    className="h-11 w-full sm:w-auto rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-6 font-semibold"
                >
                    {processing ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Menyimpan...
                        </>
                    ) : isEdit ? (
                        'Simpan Perubahan'
                    ) : (
                        'Simpan Kawasan'
                    )}
                </Button>
            </div>
        </form>
    );
}
