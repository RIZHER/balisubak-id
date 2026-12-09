import React, { useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';

const EVENT_NAME = 'balisubak:error-popup';

export function showErrorPopup({ title, message, showReload = false }) {
    window.dispatchEvent(
        new CustomEvent(EVENT_NAME, {
            detail: { title, message, showReload },
        }),
    );
}

export default function ErrorAlertModal() {
    const [payload, setPayload] = useState(null);

    useEffect(() => {
        const handler = (event) => {
            setPayload(event.detail);
        };
        window.addEventListener(EVENT_NAME, handler);
        return () => window.removeEventListener(EVENT_NAME, handler);
    }, []);

    return (
        <Dialog open={Boolean(payload)} onOpenChange={(open) => !open && setPayload(null)}>
            <DialogContent className="sm:max-w-md rounded-2xl border-stone-200 bg-white">
                <DialogHeader>
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
                        <AlertCircle className="h-5 w-5" />
                    </div>
                    <DialogTitle className="text-lg font-bold text-stone-900">
                        {payload?.title || 'Terjadi kendala'}
                    </DialogTitle>
                    <DialogDescription className="text-sm leading-relaxed text-stone-600">
                        {payload?.message ||
                            'Permintaan kamu belum bisa diproses saat ini. Silakan coba lagi beberapa saat.'}
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="mt-4 gap-2 sm:gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => setPayload(null)}
                        className="rounded-lg border-stone-200"
                    >
                        Tutup
                    </Button>
                    {payload?.showReload && (
                        <Button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white"
                        >
                            <RefreshCw className="mr-1.5 h-4 w-4" />
                            Muat Ulang
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
