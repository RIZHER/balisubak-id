import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
    Hexagon,
    Loader2,
    LocateFixed,
    MapPin,
    Maximize2,
    Minimize2,
    Route,
    Search,
    Trash2,
    Undo2,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    MapContainer,
    Marker,
    Polygon,
    Polyline,
    Popup,
    TileLayer,
    Tooltip,
    useMap,
    useMapEvents,
} from 'react-leaflet';
import { EDUCATION_CATEGORIES } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function createCategoryPinIcon(color = '#15803D', size = 28) {
    return L.divIcon({
        className: 'balisubak-custom-marker',
        html: `
            <div style="
                width: ${size}px;
                height: ${size}px;
                border-radius: 9999px;
                background: ${color};
                border: 3px solid #ffffff;
                box-shadow: 0 4px 10px rgba(28, 25, 23, 0.28);
                display: flex;
                align-items: center;
                justify-content: center;
            ">
                <span style="
                    width: ${Math.round(size * 0.3)}px;
                    height: ${Math.round(size * 0.3)}px;
                    border-radius: 9999px;
                    background: #ffffff;
                    display: block;
                "></span>
            </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -(size / 2)],
    });
}

function createVertexIcon(color = '#166534', index = 0) {
    return L.divIcon({
        className: 'balisubak-vertex-marker',
        html: `
            <div style="
                width: 22px;
                height: 22px;
                border-radius: 9999px;
                background: ${color};
                color: #ffffff;
                border: 2px solid #ffffff;
                box-shadow: 0 2px 6px rgba(28, 25, 23, 0.35);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 10px;
                font-weight: 700;
                line-height: 1;
            ">${index + 1}</div>
        `,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
    });
}

function RecenterMap({ lat, lng, targetZoom = null, flyNonce = 0 }) {
    const map = useMap();
    useEffect(() => {
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        if (flyNonce > 0) {
            map.flyTo([lat, lng], targetZoom || Math.max(map.getZoom(), 15), {
                duration: 0.75,
            });
        } else {
            map.setView([lat, lng], map.getZoom());
        }
    }, [lat, lng, targetZoom, flyNonce, map]);
    return null;
}

function InvalidateMapSize({ trigger }) {
    const map = useMap();
    useEffect(() => {
        const timer = setTimeout(() => {
            map.invalidateSize();
        }, 120);
        return () => clearTimeout(timer);
    }, [trigger, map]);
    return null;
}

function MapClickHandler({ onMapClick }) {
    useMapEvents({
        click(e) {
            onMapClick(
                Number(e.latlng.lat.toFixed(7)),
                Number(e.latlng.lng.toFixed(7)),
            );
        },
    });
    return null;
}

function DraggablePickerMarker({ lat, lng, color, onPick }) {
    const markerRef = useRef(null);
    const icon = useMemo(() => createCategoryPinIcon(color, 30), [color]);

    const eventHandlers = useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current;
                if (marker) {
                    const pos = marker.getLatLng();
                    onPick?.(Number(pos.lat.toFixed(7)), Number(pos.lng.toFixed(7)));
                }
            },
        }),
        [onPick],
    );

    return (
        <Marker
            draggable={Boolean(onPick)}
            eventHandlers={eventHandlers}
            position={[lat, lng]}
            icon={icon}
            ref={markerRef}
        />
    );
}

function DraggableVertexMarker({ position, color, index, onDragEnd }) {
    const markerRef = useRef(null);
    const icon = useMemo(() => createVertexIcon(color, index), [color, index]);

    const eventHandlers = useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current;
                if (marker) {
                    const pos = marker.getLatLng();
                    onDragEnd(index, [
                        Number(pos.lat.toFixed(7)),
                        Number(pos.lng.toFixed(7)),
                    ]);
                }
            },
        }),
        [index, onDragEnd],
    );

    return (
        <Marker
            draggable
            eventHandlers={eventHandlers}
            position={position}
            icon={icon}
            ref={markerRef}
        />
    );
}

export default function MiniLocationMap({
    latitude = -8.3688,
    longitude = 115.1311,
    zoom = 15,
    heightClass = 'h-64',
    interactivePicker = false,
    onCoordinateChange = null,
    markerCategory = null,
    points = [],
    trekkingRoute = null,
    conservationZone = null,
    enableShapeDrawing = false,
    onTrekkingRouteChange = null,
    onConservationZoneChange = null,
}) {
    const lat = Number(latitude) || -8.3688;
    const lng = Number(longitude) || 115.1311;

    const [drawMode, setDrawMode] = useState('center'); // 'center' | 'trekking' | 'conservation'
    const [expanded, setExpanded] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [searchMessage, setSearchMessage] = useState(null);
    const [locatingGps, setLocatingGps] = useState(false);
    const [flyState, setFlyState] = useState({ nonce: 0, zoom: null });

    const safeTrekking = Array.isArray(trekkingRoute) ? trekkingRoute : [];
    const safeConservation = Array.isArray(conservationZone) ? conservationZone : [];

    const mainColor = markerCategory
        ? EDUCATION_CATEGORIES[markerCategory]?.color || '#15803D'
        : '#15803D';

    const handleMapClick = (clickedLat, clickedLng) => {
        if (enableShapeDrawing && drawMode === 'trekking') {
            onTrekkingRouteChange?.([...safeTrekking, [clickedLat, clickedLng]]);
            return;
        }
        if (enableShapeDrawing && drawMode === 'conservation') {
            onConservationZoneChange?.([...safeConservation, [clickedLat, clickedLng]]);
            return;
        }
        onCoordinateChange?.(clickedLat, clickedLng);
    };

    const handleTrekkingVertexDrag = (idx, nextCoord) => {
        const updated = safeTrekking.map((pt, i) => (i === idx ? nextCoord : pt));
        onTrekkingRouteChange?.(updated);
    };

    const handleConservationVertexDrag = (idx, nextCoord) => {
        const updated = safeConservation.map((pt, i) => (i === idx ? nextCoord : pt));
        onConservationZoneChange?.(updated);
    };

    const handleSearchPlace = async () => {
        const q = searchQuery.trim();
        if (q.length < 2) {
            setSearchMessage('Masukkan minimal 2 karakter (contoh: Jalan Jatiluwih, Mengwi, Tegalalang).');
            setSearchResults([]);
            return;
        }

        setSearching(true);
        setSearchMessage(null);
        try {
            const url = `${route('admin.geocode')}?q=${encodeURIComponent(q)}`;
            const res = await fetch(url, {
                headers: { Accept: 'application/json' },
            });
            const json = await res.json();

            if (!res.ok) {
                setSearchMessage(json?.message || 'Gagal mencari lokasi. Silakan coba lagi.');
                setSearchResults([]);
                return;
            }

            const items = Array.isArray(json?.results) ? json.results : [];
            setSearchResults(items);
            if (items.length === 0) {
                setSearchMessage('Lokasi tidak ditemukan. Coba nama jalan, desa, atau kecamatan lain di Bali.');
            }
        } catch {
            setSearchMessage('Tidak dapat terhubung ke layanan pencarian peta. Periksa koneksi internet.');
            setSearchResults([]);
        } finally {
            setSearching(false);
        }
    };

    const handleSelectSearchResult = (place) => {
        onCoordinateChange?.(place.latitude, place.longitude);
        setFlyState((prev) => ({ nonce: prev.nonce + 1, zoom: 16 }));
        setSearchResults([]);
        setSearchMessage(null);
        setSearchQuery(place.name || place.display_name);
        toast.success(`Peta dipindahkan ke ${place.name}`);
    };

    const handleUseGps = () => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
            toast.error('Browser atau perangkat kamu tidak mendukung fitur GPS.');
            return;
        }

        setLocatingGps(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const nextLat = Number(position.coords.latitude.toFixed(7));
                const nextLng = Number(position.coords.longitude.toFixed(7));
                const accuracy = Math.round(position.coords.accuracy || 0);

                if (enableShapeDrawing && drawMode === 'trekking') {
                    onTrekkingRouteChange?.([...safeTrekking, [nextLat, nextLng]]);
                    toast.success(
                        `Titik jalur #${safeTrekking.length + 1} ditambahkan dari GPS${accuracy > 0 ? ` (±${accuracy} m)` : ''}.`,
                    );
                } else if (enableShapeDrawing && drawMode === 'conservation') {
                    onConservationZoneChange?.([...safeConservation, [nextLat, nextLng]]);
                    toast.success(
                        `Sudut zona #${safeConservation.length + 1} ditambahkan dari GPS${accuracy > 0 ? ` (±${accuracy} m)` : ''}.`,
                    );
                } else {
                    onCoordinateChange?.(nextLat, nextLng);
                    toast.success(
                        accuracy > 0
                            ? `Lokasi GPS ditemukan (akurasi ±${accuracy} m).`
                            : 'Lokasi GPS perangkat berhasil diterapkan.',
                    );
                }

                setFlyState((prev) => ({ nonce: prev.nonce + 1, zoom: 17 }));
                setSearchResults([]);
                setSearchMessage(null);
                setLocatingGps(false);
            },
            (err) => {
                setLocatingGps(false);
                if (err.code === err.PERMISSION_DENIED) {
                    toast.error('Izin lokasi (GPS) ditolak. Aktifkan izin lokasi di browser kamu.');
                } else if (err.code === err.POSITION_UNAVAILABLE) {
                    toast.error('Sinyal lokasi GPS tidak tersedia saat ini.');
                } else if (err.code === err.TIMEOUT) {
                    toast.error('Waktu pencarian GPS habis. Coba lagi di area terbuka.');
                } else {
                    toast.error('Gagal mengambil lokasi GPS perangkat.');
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 12000,
                maximumAge: 0,
            },
        );
    };

    const gpsButtonLabel =
        enableShapeDrawing && drawMode === 'trekking'
            ? '+ Titik Jalur (GPS)'
            : enableShapeDrawing && drawMode === 'conservation'
                ? '+ Sudut Zona (GPS)'
                : 'Lokasi Saya (GPS)';

    const mapHintText =
        enableShapeDrawing && drawMode === 'trekking'
            ? 'Klik peta untuk menambah titik jalur · Geser angka untuk ubah posisi'
            : enableShapeDrawing && drawMode === 'conservation'
                ? 'Klik peta untuk membentuk sudut zona (min. 3 titik) · Geser angka untuk ubah'
                : 'Klik peta atau geser pin untuk menentukan titik';

    const effectiveHeight = expanded ? 'h-[440px] sm:h-[500px]' : heightClass;

    return (
        <div className="space-y-2.5">
            {interactivePicker && (
                <div className="space-y-2.5">
                    {/* Mode Gambar (Khusus Kawasan Subak: Titik Pusat / Jalur Trekking / Zona Konservasi) */}
                    {enableShapeDrawing && (
                        <div className="space-y-2">
                            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-stone-100 p-1">
                                <button
                                    type="button"
                                    onClick={() => setDrawMode('center')}
                                    className={cn(
                                        'flex flex-col sm:flex-row items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition-all min-h-[40px]',
                                        drawMode === 'center'
                                            ? 'bg-white text-emerald-800 shadow-xs'
                                            : 'text-stone-600 hover:text-stone-900',
                                    )}
                                >
                                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                                    <span className="truncate">Titik Pusat</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setDrawMode('trekking')}
                                    className={cn(
                                        'flex flex-col sm:flex-row items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition-all min-h-[40px]',
                                        drawMode === 'trekking'
                                            ? 'bg-white text-emerald-800 shadow-xs'
                                            : 'text-stone-600 hover:text-stone-900',
                                    )}
                                >
                                    <Route className="h-3.5 w-3.5 shrink-0" />
                                    <span className="truncate">
                                        Jalur{safeTrekking.length > 0 ? ` (${safeTrekking.length})` : ''}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setDrawMode('conservation')}
                                    className={cn(
                                        'flex flex-col sm:flex-row items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition-all min-h-[40px]',
                                        drawMode === 'conservation'
                                            ? 'bg-white text-emerald-800 shadow-xs'
                                            : 'text-stone-600 hover:text-stone-900',
                                    )}
                                >
                                    <Hexagon className="h-3.5 w-3.5 shrink-0" />
                                    <span className="truncate">
                                        Zona{safeConservation.length > 0 ? ` (${safeConservation.length})` : ''}
                                    </span>
                                </button>
                            </div>

                            {/* Kontrol Undo & Hapus saat mode Jalur / Zona aktif */}
                            {drawMode === 'trekking' && (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
                                    <span className="text-xs font-medium text-emerald-900">
                                        Jalur Trekking:{' '}
                                        <strong>{safeTrekking.length} titik</strong>
                                        {safeTrekking.length === 1 && ' (tambah min. 1 titik lagi)'}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            disabled={safeTrekking.length === 0}
                                            onClick={() =>
                                                onTrekkingRouteChange?.(safeTrekking.slice(0, -1))
                                            }
                                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                                        >
                                            <Undo2 className="h-3.5 w-3.5" />
                                            Undo
                                        </button>
                                        <button
                                            type="button"
                                            disabled={safeTrekking.length === 0}
                                            onClick={() => onTrekkingRouteChange?.([])}
                                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            )}

                            {drawMode === 'conservation' && (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2">
                                    <span className="text-xs font-medium text-amber-900">
                                        Zona Konservasi:{' '}
                                        <strong>{safeConservation.length} sudut</strong>
                                        {safeConservation.length > 0 &&
                                            safeConservation.length < 3 &&
                                            ` (butuh ${3 - safeConservation.length} sudut lagi)`}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            disabled={safeConservation.length === 0}
                                            onClick={() =>
                                                onConservationZoneChange?.(
                                                    safeConservation.slice(0, -1),
                                                )
                                            }
                                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                                        >
                                            <Undo2 className="h-3.5 w-3.5" />
                                            Undo
                                        </button>
                                        <button
                                            type="button"
                                            disabled={safeConservation.length === 0}
                                            onClick={() => onConservationZoneChange?.([])}
                                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Hapus
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Bar Pencarian Jalan/Lokasi + Tombol GPS */}
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleSearchPlace();
                                    }
                                }}
                                placeholder="Cari jalan, desa, atau subak..."
                                className="flex h-10 w-full rounded-lg border border-stone-200 bg-stone-50/70 pl-9 pr-16 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setSearchResults([]);
                                        setSearchMessage(null);
                                    }}
                                    aria-label="Hapus pencarian"
                                    className="absolute right-12 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                            <button
                                type="button"
                                disabled={searching}
                                onClick={handleSearchPlace}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 transition-colors"
                            >
                                {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Cari'}
                            </button>
                        </div>

                        <button
                            type="button"
                            disabled={locatingGps}
                            onClick={handleUseGps}
                            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60 transition-colors"
                        >
                            {locatingGps ? (
                                <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    Mencari GPS...
                                </>
                            ) : (
                                <>
                                    <LocateFixed className="h-3.5 w-3.5" />
                                    {gpsButtonLabel}
                                </>
                            )}
                        </button>
                    </div>

                    {/* Daftar Hasil Pencarian Jalan/Lokasi */}
                    {searchResults.length > 0 && (
                        <div className="max-h-48 overflow-y-auto rounded-xl border border-stone-200 bg-white shadow-md divide-y divide-stone-100">
                            {searchResults.map((place) => (
                                <button
                                    key={place.id}
                                    type="button"
                                    onClick={() => handleSelectSearchResult(place)}
                                    className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-emerald-50/60 transition-colors"
                                >
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-semibold text-stone-900 truncate">
                                            {place.name}
                                        </p>
                                        <p className="text-[11px] text-stone-500 line-clamp-2">
                                            {place.display_name}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    {searchMessage && (
                        <p className="text-xs text-amber-700">{searchMessage}</p>
                    )}
                </div>
            )}

            <div className={`relative w-full overflow-hidden rounded-xl border border-stone-200 transition-all ${effectiveHeight}`}>
                <MapContainer
                    center={[lat, lng]}
                    zoom={zoom}
                    scrollWheelZoom={interactivePicker}
                    className="h-full w-full z-0"
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <RecenterMap
                        lat={lat}
                        lng={lng}
                        targetZoom={flyState.zoom}
                        flyNonce={flyState.nonce}
                    />

                    <InvalidateMapSize trigger={expanded} />

                    {interactivePicker && (
                        <MapClickHandler onMapClick={handleMapClick} />
                    )}

                    {/* Zona Konservasi (Polygon) */}
                    {safeConservation.length >= 3 && (
                        <Polygon
                            positions={safeConservation}
                            pathOptions={{
                                color: '#D97706',
                                weight: 2,
                                dashArray: '4 6',
                                fillColor: '#16A34A',
                                fillOpacity: 0.18,
                            }}
                        >
                            <Tooltip sticky>Zona Konservasi Subak — Jaga kebersihan & patuhi etika</Tooltip>
                        </Polygon>
                    )}

                    {/* Garis bantu saat baru 2 sudut zona konservasi */}
                    {enableShapeDrawing && safeConservation.length === 2 && (
                        <Polyline
                            positions={safeConservation}
                            pathOptions={{
                                color: '#D97706',
                                weight: 2,
                                dashArray: '4 6',
                            }}
                        />
                    )}

                    {/* Jalur Trekking (Polyline) */}
                    {safeTrekking.length >= 2 && (
                        <Polyline
                            positions={safeTrekking}
                            pathOptions={{
                                color: '#166534',
                                weight: 3.5,
                                dashArray: '8 6',
                            }}
                        >
                            <Tooltip sticky>Jalur Trekking Resmi — Tetap di pematang yang ditandai</Tooltip>
                        </Polyline>
                    )}

                    {/* Draggable vertex handles saat mode menggambar Jalur atau Zona */}
                    {enableShapeDrawing &&
                        drawMode === 'trekking' &&
                        safeTrekking.map((coord, idx) => (
                            <DraggableVertexMarker
                                key={`trek-${idx}`}
                                index={idx}
                                position={coord}
                                color="#166534"
                                onDragEnd={handleTrekkingVertexDrag}
                            />
                        ))}

                    {enableShapeDrawing &&
                        drawMode === 'conservation' &&
                        safeConservation.map((coord, idx) => (
                            <DraggableVertexMarker
                                key={`zone-${idx}`}
                                index={idx}
                                position={coord}
                                color="#D97706"
                                onDragEnd={handleConservationVertexDrag}
                            />
                        ))}

                    {points.length > 0 ? (
                        points.map((pt) => {
                            const catMeta = EDUCATION_CATEGORIES[pt.category] || {
                                label: pt.category,
                                color: '#15803D',
                            };
                            return (
                                <Marker
                                    key={pt.id}
                                    position={[Number(pt.latitude), Number(pt.longitude)]}
                                    icon={createCategoryPinIcon(catMeta.color, 26)}
                                >
                                    <Popup>
                                        <div className="min-w-[160px] space-y-1">
                                            <span className="inline-block rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                                                {catMeta.label}
                                            </span>
                                            <p className="text-sm font-bold text-stone-900 m-0">{pt.name}</p>
                                            <p className="text-xs text-stone-600 line-clamp-2 m-0">
                                                {pt.description}
                                            </p>
                                        </div>
                                    </Popup>
                                </Marker>
                            );
                        })
                    ) : (
                        <DraggablePickerMarker
                            lat={lat}
                            lng={lng}
                            color={mainColor}
                            onPick={
                                interactivePicker && (!enableShapeDrawing || drawMode === 'center')
                                    ? onCoordinateChange
                                    : null
                            }
                        />
                    )}
                </MapContainer>

                {interactivePicker && (
                    <>
                        <div className="pointer-events-none absolute top-2.5 left-12 right-12 z-[400] flex justify-start">
                            <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-medium text-stone-700 shadow-sm border border-stone-200 line-clamp-1">
                                {mapHintText}
                            </span>
                        </div>
                        {enableShapeDrawing && (
                            <button
                                type="button"
                                onClick={() => setExpanded((prev) => !prev)}
                                title={expanded ? 'Perkecil peta' : 'Perbesar peta untuk menggambar'}
                                className="absolute bottom-2.5 right-2.5 z-[400] inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 shadow-sm hover:bg-white transition-colors"
                            >
                                {expanded ? (
                                    <>
                                        <Minimize2 className="h-3.5 w-3.5" />
                                        Perkecil
                                    </>
                                ) : (
                                    <>
                                        <Maximize2 className="h-3.5 w-3.5" />
                                        Perbesar Peta
                                    </>
                                )}
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
