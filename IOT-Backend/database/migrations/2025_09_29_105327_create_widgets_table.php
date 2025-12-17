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
      Schema::create('widgets', function (Blueprint $table) {
        $table->id();
        $table->foreignId('dashboard_id')->constrained()->onDelete('cascade');
        $table->foreignId('device_sensor_id')->constrained()->onDelete('cascade');

        $table->string('widget_type'); // "gauge", "value", or "chart"
        $table->integer('layout_w');  // The width in grid units (e.g., 4)
        $table->integer('layout_h');  // The height in grid units (e.g., 4)

        // Using a JSON column is perfect for storing flexible config
        // like title, colorRanges, etc.
        $table->json('config');

        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('widgets');
    }
};
