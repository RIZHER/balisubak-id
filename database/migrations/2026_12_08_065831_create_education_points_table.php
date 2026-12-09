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
        Schema::create('education_points', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subak_area_id')->constrained('subak_areas')->cascadeOnDelete();
            $table->string('name');
            $table->enum('category', ['irigasi', 'trekking', 'edukasi', 'spot_foto', 'budaya'])->index();
            $table->text('description');
            $table->text('visitor_ethics')->nullable();
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->string('thumbnail')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('education_points');
    }
};
