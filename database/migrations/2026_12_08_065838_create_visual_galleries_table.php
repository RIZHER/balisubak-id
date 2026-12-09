<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('visual_galleries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subak_area_id')->constrained('subak_areas')->cascadeOnDelete();
            $table->foreignId('education_point_id')->nullable()->constrained('education_points')->nullOnDelete();
            $table->enum('source_type', ['official', 'visitor'])->index();
            $table->string('title');
            $table->text('caption');
            $table->enum('category', ['lanskap', 'irigasi', 'aktivitas_petani', 'ekosistem'])->index();
            $table->string('image_path');
            $table->string('contributor_name', 150);
            $table->string('contributor_origin', 150)->nullable();
            $table->date('captured_at')->nullable();
            $table->enum('status', ['published', 'hidden'])->default('published')->index();
            $table->boolean('is_reviewed')->default(false)->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('visual_galleries');
    }
};
