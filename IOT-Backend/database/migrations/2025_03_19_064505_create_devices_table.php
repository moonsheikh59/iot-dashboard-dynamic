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
        Schema::create('devices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // Foreign key referencing users table
            $table->string('device_name'); // Device name
            $table->string('device_type')->nullable(); ; // Device type
            $table->string('location')->nullable(); // Device location
            $table->string('mode_of_communication'); // Unique serial number
            $table->string('auth_key')->unique(); // Unique authentication key
            $table->string('mqtt_topics'); // MQTT topics
            $table->enum('status', ['active', 'inactive'])->default('inactive'); // Device status
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('devices', function (Blueprint $table) {
            $table->dropForeign(['user_id']); // Drop foreign key constraint
            $table->dropColumn(['user_id', 'device_name', 'auth_key', 'mqtt_topics', 'status']); // Drop columns
        });
    }

};
