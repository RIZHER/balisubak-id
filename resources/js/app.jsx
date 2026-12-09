import '../css/app.css';
import 'leaflet/dist/leaflet.css';
import './bootstrap';

import React from 'react';
import { createInertiaApp, router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { Toaster } from '@/Components/ui/sonner';
import ErrorAlertModal, { showErrorPopup } from '@/Components/ErrorAlertModal';

const appName = import.meta.env.VITE_APP_NAME || 'BaliSubak.id';

let isDebugMode = false;

function getFriendlyStatusError(status) {
    switch (status) {
        case 413:
            return {
                title: 'Ukuran unggahan terlalu besar',
                message:
                    'Total ukuran foto yang kamu pilih melebihi batas unggahan server. Coba kurangi jumlah foto atau unggah secara bertahap.',
                showReload: false,
            };
        case 419:
            return {
                title: 'Sesi halaman berakhir',
                message:
                    'Halaman sudah terlalu lama terbuka. Muat ulang halaman lalu kirim ulang formulir kamu.',
                showReload: true,
            };
        case 429:
            return {
                title: 'Terlalu banyak percobaan',
                message:
                    'Kamu mengirim terlalu banyak permintaan dalam waktu singkat. Mohon tunggu 1 menit lalu coba lagi.',
                showReload: false,
            };
        case 403:
            return {
                title: 'Akses ditolak',
                message: 'Kamu tidak memiliki izin untuk melakukan tindakan ini.',
                showReload: false,
            };
        default:
            return {
                title: 'Terjadi kendala sementara',
                message:
                    'Server sedang mengalami kendala saat memproses permintaanmu. Silakan coba lagi atau muat ulang halaman.',
                showReload: true,
            };
    }
}

// Tangkap respons non-Inertia & error jaringan saat mode production (APP_DEBUG=false)
router.on('invalid', (event) => {
    if (isDebugMode) {
        return;
    }

    event.preventDefault();
    const status = event.detail?.response?.status;
    showErrorPopup(getFriendlyStatusError(status));
});

router.on('exception', (event) => {
    if (isDebugMode) {
        return;
    }

    event.preventDefault();
    showErrorPopup({
        title: 'Koneksi terganggu',
        message:
            'Tidak dapat terhubung ke server BaliSubak.id. Periksa koneksi internetmu lalu coba lagi.',
        showReload: true,
    });
});

class AppErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    render() {
        if (!this.state.hasError) {
            return this.props.children;
        }

        return (
            <div className="min-h-screen flex items-center justify-center bg-stone-50 p-6">
                <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 text-center shadow-sm">
                    <h1 className="font-serif text-2xl font-bold text-stone-900">
                        Tampilan mengalami kendala
                    </h1>
                    <p className="mt-2 text-sm text-stone-600">
                        {isDebugMode && this.state.error?.message
                            ? this.state.error.message
                            : 'Terjadi kesalahan saat menampilkan halaman. Silakan muat ulang browser kamu.'}
                    </p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-emerald-700 px-5 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                        Muat Ulang Halaman
                    </button>
                </div>
            </div>
        );
    }
}

createInertiaApp({
    title: (title) => (title ? `${title} — ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        isDebugMode = Boolean(props?.initialPage?.props?.appDebug);

        router.on('navigate', (event) => {
            if (typeof event.detail?.page?.props?.appDebug === 'boolean') {
                isDebugMode = event.detail.page.props.appDebug;
            }
        });

        const root = createRoot(el);

        root.render(
            <AppErrorBoundary>
                <App {...props} />
                <Toaster position="top-right" richColors closeButton />
                <ErrorAlertModal />
            </AppErrorBoundary>,
        );
    },
    progress: {
        color: '#15803D',
    },
});
