export const MAX_PHOTO_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB per foto

export function formatFileSize(bytes) {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024) {
        return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(url);
            resolve(img);
        };
        img.onerror = (err) => {
            URL.revokeObjectURL(url);
            reject(err);
        };
        img.src = url;
    });
}

function canvasToBlob(canvas, mimeType, quality) {
    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    });
}

/**
 * Optimalkan satu foto ke WebP kualitas 85% (maks. 2048px) di browser sebelum dikirim,
 * agar unggahan banyak foto hingga 10 MB per foto tetap ringan & lolos batas PHP post_max_size.
 */
async function optimizeSinglePhoto(file, { maxDimension = 2048, quality = 0.85 } = {}) {
    if (!file || !file.type?.startsWith('image/')) {
        return file;
    }

    try {
        const img = await loadImage(file);
        const origW = img.naturalWidth || img.width;
        const origH = img.naturalHeight || img.height;

        if (!origW || !origH) return file;

        let targetW = origW;
        let targetH = origH;

        if (origW > maxDimension || origH > maxDimension) {
            const ratio = Math.min(maxDimension / origW, maxDimension / origH);
            targetW = Math.round(origW * ratio);
            targetH = Math.round(origH * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;

        const ctx = canvas.getContext('2d');
        if (!ctx) return file;

        ctx.drawImage(img, 0, 0, targetW, targetH);

        // Prioritaskan WebP 85%, fallback ke JPEG 85% bila browser tidak mendukung encode WebP
        let blob = await canvasToBlob(canvas, 'image/webp', quality);
        let mime = 'image/webp';
        let ext = '.webp';

        if (!blob || blob.type !== 'image/webp') {
            ctx.fillStyle = '#ffffff';
            ctx.globalCompositeOperation = 'destination-over';
            ctx.fillRect(0, 0, targetW, targetH);
            blob = await canvasToBlob(canvas, 'image/jpeg', quality);
            mime = 'image/jpeg';
            ext = '.jpg';
        }

        if (!blob) return file;

        // Jika hasil kompresi masih > 1.5 MB (foto sangat kompleks), turunkan dimensi sedikit agar aman dari limit upload_max_filesize=2M
        if (blob.size > 1.5 * 1024 * 1024 && Math.max(targetW, targetH) > 1440) {
            const ratio2 = 1440 / Math.max(targetW, targetH);
            canvas.width = Math.round(targetW * ratio2);
            canvas.height = Math.round(targetH * ratio2);
            const ctx2 = canvas.getContext('2d');
            if (ctx2) {
                ctx2.drawImage(img, 0, 0, canvas.width, canvas.height);
                const smaller = await canvasToBlob(canvas, mime, 0.82);
                if (smaller && smaller.size < blob.size) {
                    blob = smaller;
                }
            }
        }

        const baseName = file.name.replace(/\.[^.]+$/, '');
        return new File([blob], `${baseName}${ext}`, {
            type: mime,
            lastModified: Date.now(),
        });
    } catch {
        return file;
    }
}

/**
 * Validasi 10 MB PER FOTO (bukan total), lalu optimalkan tiap foto ke WebP 85%.
 */
export async function prepareUploadFiles(rawFiles, maxSlots = 8) {
    const picked = Array.from(rawFiles || []);
    const accepted = [];
    const rejectedMessages = [];

    for (const file of picked) {
        if (accepted.length >= maxSlots) {
            break;
        }

        if (!file.type?.startsWith('image/')) {
            rejectedMessages.push(`"${file.name}" bukan file gambar valid.`);
            continue;
        }

        if (file.size > MAX_PHOTO_SIZE_BYTES) {
            rejectedMessages.push(
                `"${file.name}" (${formatFileSize(file.size)}) melebihi batas 10 MB per foto.`,
            );
            continue;
        }

        const optimized = await optimizeSinglePhoto(file);
        accepted.push({
            file: optimized,
            preview: URL.createObjectURL(optimized),
            originalSize: file.size,
            optimizedSize: optimized.size,
        });
    }

    return {
        items: accepted,
        error: rejectedMessages.length > 0 ? rejectedMessages.join(' ') : null,
    };
}
