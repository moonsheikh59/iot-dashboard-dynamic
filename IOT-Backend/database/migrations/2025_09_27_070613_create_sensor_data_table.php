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
       Schema::create('sensor_data', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('device_sensor_id'); // FK to device_sensors.id
            $table->json('value'); // store sensor reading (JSON for flexibility)
            $table->timestamp('timestamp')->index(); // indexed for fast queries
            $table->timestamps();

            // Foreign key
            $table->foreign('device_sensor_id')->references('id')->on('device_sensors')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sensor_data');
    }
};
