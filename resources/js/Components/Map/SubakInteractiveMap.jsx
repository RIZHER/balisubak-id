import React, { useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, Star } from 'lucide-react';
import {
    MapContainer,
    Marker,
    Polygon,
    Polyline,
    Popup,
    TileLayer,
    Tooltip,
    useMap,
} from 'react-leaflet';
import { createCategoryPinIcon } from '@/Components/Map/MiniLocationMap';
import { EDUCATION_CATEGORIES, formatRating } from '@/lib/constants';

function FlyToTarget({ target }) {
    const map = useMap();
    useEffect(() => {
        if (target && Number.isFinite(target.lat) && Number.isFinite(target.lng)) {
            map.flyTo([target.lat, target.lng], target.zoom || 15, {
                duration: 0.9,
            });
        }
    }, [target, map]);
    return null;
}

export default function SubakInteractiveMap({
    subakAreas = [],
    points = [],
    focusTarget = null,
    showTrekking = true,
    showConservation = true,
}) {
    const defaultCenter = subakAreas[0]
        ? [Number(subakAreas[0].latitude), Number(subakAreas[0].longitude)]
        : [-8.45, 115.15];

    return (
        <div className="relative h-[480px] lg:h-[620px] w-full overflow-hidden rounded-2xl border border-stone-200 shadow-sm">
            <MapContainer
                center={defaultCenter}
                zoom={11}
                scrollWheelZoom={true}
                className="h-full w-full z-0"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <FlyToTarget target={focusTarget} />

                {/* Conservation Zones & Trekking Routes per Subak Area */}
                {subakAreas.map((area) => (
                    <React.Fragment key={`layers-${area.id}`}>
                        {showConservation &&
                            Array.isArray(area.conservation_zone) &&
                            area.conservation_zone.length >= 3 && (
                                <Polygon
                                    positions={area.conservation_zone}
                                    pathOptions={{
                                        color: '#15803D',
                                        weight: 2,
                                        dashArray: '4 6',
                                        fillColor: '#16A34A',
                                        fillOpacity: 0.14,
                                    }}
                                >
                                    <Tooltip sticky>
                                        Zona Konservasi {area.name} — Jaga kebersihan & patuhi etika
                                    </Tooltip>
                                </Polygon>
                            )}

                        {showTrekking &&
                            Array.isArray(area.trekking_route) &&
                            area.trekking_route.length >= 2 && (
                                <Polyline
                                    positions={area.trekking_route}
                                    pathOptions={{
                                        color: '#166534',
                                        weight: 3.5,
                                        dashArray: '8 6',
                                    }}
                                >
                                    <Tooltip sticky>
                                        Jalur Trekking Resmi {area.name} — Tetap di pematang yang ditandai
                                    </Tooltip>
                                </Polyline>
                            )}
                    </React.Fragment>
                ))}

                {/* Education Point Markers */}
                {points.map((pt) => {
                    const meta = EDUCATION_CATEGORIES[pt.category] || {
                        label: pt.category,
                        color: '#15803D',
                        bgClass: 'bg-stone-100 text-stone-700',
                    };
                    const reviewCount = pt.visible_feedbacks_count ?? 0;

                    return (
                        <Marker
                            key={pt.id}
                            position={[Number(pt.latitude), Number(pt.longitude)]}
                            icon={createCategoryPinIcon(meta.color, 30)}
                        >
                            <Popup maxWidth={270} className="balisubak-popup">
                                <div className="w-[235px] overflow-hidden">
                                    {pt.thumbnail_url && (
                                        <img
                                            src={pt.thumbnail_url}
                                            alt={pt.name}
                                            className="h-28 w-full rounded-xl object-cover mb-2.5"
                                        />
                                    )}
                                    <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                                        <span
                                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.bgClass}`}
                                        >
                                            {meta.label}
                                        </span>
                                        {reviewCount > 0 && (
                                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                                                <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                                                {formatRating(pt.visible_feedbacks_avg_rating)} · {reviewCount} ulasan
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-sm font-bold text-stone-900 leading-snug m-0">
                                        {pt.name}
                                    </h3>
                                    <p className="mt-1 text-xs text-stone-600 line-clamp-2 m-0">
                                        {pt.description}
                                    </p>
                                    {pt.subak_area?.slug && (
                                        <Link
                                            href={route('public.subak.show', pt.subak_area.slug)}
                                            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold !text-white hover:bg-emerald-800 transition-colors"
                                        >
                                            Detail kawasan
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                    )}
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
}
