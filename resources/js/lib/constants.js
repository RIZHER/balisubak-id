export const EDUCATION_CATEGORIES = {
    irigasi: {
        label: 'Irigasi',
        color: '#0284C7',
        bgClass: 'bg-sky-50 text-sky-700 border-sky-200',
        dotClass: 'bg-sky-600',
    },
    trekking: {
        label: 'Trekking',
        color: '#16A34A',
        bgClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dotClass: 'bg-green-600',
    },
    edukasi: {
        label: 'Edukasi',
        color: '#D97706',
        bgClass: 'bg-amber-50 text-amber-800 border-amber-200',
        dotClass: 'bg-amber-600',
    },
    spot_foto: {
        label: 'Spot Foto',
        color: '#9333EA',
        bgClass: 'bg-purple-50 text-purple-700 border-purple-200',
        dotClass: 'bg-purple-600',
    },
    budaya: {
        label: 'Budaya',
        color: '#DC2626',
        bgClass: 'bg-red-50 text-red-700 border-red-200',
        dotClass: 'bg-red-600',
    },
};

export const EDUCATION_POINT_CATEGORIES = EDUCATION_CATEGORIES;

export const GALLERY_CATEGORIES = {
    lanskap: { label: 'Lanskap' },
    irigasi: { label: 'Irigasi' },
    aktivitas_petani: { label: 'Aktivitas Petani' },
    ekosistem: { label: 'Ekosistem' },
};

export const BALI_REGENCIES = [
    'Tabanan',
    'Badung',
    'Gianyar',
    'Buleleng',
    'Bangli',
    'Karangasem',
    'Klungkung',
    'Jembrana',
    'Denpasar',
];

export function formatIndonesianDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;

    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins >= 0 && diffMins < 1) return 'Baru saja';
    if (diffMins >= 1 && diffMins < 60) return `${diffMins} menit lalu`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours >= 1 && diffHours < 24) return `${diffHours} jam lalu`;

    return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export const formatRelativeOrDate = formatIndonesianDate;

export function formatRating(avg) {
    if (avg === null || avg === undefined || Number.isNaN(Number(avg))) {
        return '5,0';
    }
    return Number(avg).toFixed(1).replace('.', ',');
}
