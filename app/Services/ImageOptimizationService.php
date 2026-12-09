<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Drivers\Imagick\Driver as ImagickDriver;
use Intervention\Image\Encoders\WebpEncoder;
use Intervention\Image\ImageManager;

class ImageOptimizationService
{
    public const DEFAULT_QUALITY = 85;
    public const DEFAULT_MAX_DIMENSION = 2048;

    private ImageManager $manager;

    public function __construct()
    {
        $driverClass = extension_loaded('imagick') ? ImagickDriver::class : GdDriver::class;
        $this->manager = ImageManager::usingDriver($driverClass);
    }

    /**
     * Optimalkan foto unggahan: perbaiki orientasi EXIF, batasi dimensi maksimal,
     * lalu konversi & simpan sebagai WebP kualitas 85% pada disk public.
     */
    public function storeAsWebp(
        UploadedFile $file,
        string $directory,
        int $quality = self::DEFAULT_QUALITY,
        int $maxDimension = self::DEFAULT_MAX_DIMENSION,
    ): string {
        $directory = trim($directory, '/');
        $filename = Str::ulid()->toBase32().'.webp';
        $relativePath = "{$directory}/{$filename}";

        $encoded = $this->manager
            ->decodePath($file->getRealPath())
            ->orient()
            ->scaleDown(width: $maxDimension, height: $maxDimension)
            ->encode(new WebpEncoder(quality: $quality, strip: true));

        Storage::disk('public')->put($relativePath, (string) $encoded);

        return $relativePath;
    }

    public function deleteLocal(?string $path): void
    {
        if (
            $path
            && ! str_starts_with($path, 'http://')
            && ! str_starts_with($path, 'https://')
            && ! str_starts_with($path, '/')
        ) {
            Storage::disk('public')->delete($path);
        }
    }
}
