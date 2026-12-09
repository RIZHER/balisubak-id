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
        Schema::create('visitor_feedbacks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subak_area_id')->constrained('subak_areas')->cascadeOnDelete();
            $table->foreignId('education_point_id')->nullable()->constrained('education_points')->nullOnDelete();
            $table->string('visitor_name', 150);
            $table->string('origin', 150)->nullable();
            $table->text('message');
            $table->unsignedTinyInteger('rating')->default(5);
            $table->boolean('is_visible')->default(true)->index();
            $table->boolean('is_reviewed')->default(false)->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('visitor_feedbacks');
    }
};
