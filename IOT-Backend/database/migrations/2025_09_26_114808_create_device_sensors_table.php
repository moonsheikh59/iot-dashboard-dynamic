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
       Schema::create('device_sensors', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('device_id'); // foreign key to device table
            $table->string('name'); // e.g., temperature, humidity
            $table->string('unit')->nullable(); // e.g., °C, %, µg/m³
            $table->enum('data_type', ['float', 'integer', 'boolean', 'string']);
            $table->float('min_value')->nullable(); // optional validation/scaling
            $table->float('max_value')->nullable(); // optional validation/scaling
            $table->timestamps();

            // Foreign key constraint (assuming you have a nodes table)
            $table->foreign('device_id')->references('id')->on('devices')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('device_sensors');
    }
};
