import React from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/Components/ui/dialog';

export default function ConfirmDeleteDialog({
    open,
    onOpenChange,
    title = 'Hapus data ini?',
    description = 'Tindakan ini tidak dapat dibatalkan. Data beserta berkas gambar terkait akan dihapus permanen.',
    confirmLabel = 'Ya, Hapus Permanen',
    processing = false,
    onConfirm,
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md rounded-2xl border-stone-200 bg-white">
                <DialogHeader>
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
                        <AlertTriangle className="h-5 w-5" />
                    </div>
                    <DialogTitle className="text-lg font-bold text-stone-900">
                        {title}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-stone-600 leading-relaxed">
                        {description}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-4 gap-2 sm:gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={processing}
                        onClick={() => onOpenChange(false)}
                        className="rounded-lg border-stone-200"
                    >
                        Batal
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={processing}
                        onClick={onConfirm}
                        className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
                    >
                        {processing ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Menghapus...
                            </>
                        ) : (
                            confirmLabel
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
