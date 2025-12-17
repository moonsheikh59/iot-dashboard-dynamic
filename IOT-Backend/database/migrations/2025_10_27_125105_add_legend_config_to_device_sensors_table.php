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
        Schema::table('device_sensors', function (Blueprint $table) {
            // Add the new JSON column.
            // We make it nullable so existing sensors don't cause errors.
            // You can place it 'after' any column you like, e.g., 'after_id' or 'after_max_value'
            $table->json('legend_config')->nullable()->after('max_value');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('device_sensors', function (Blueprint $table) {
            // This allows you to roll back the migration
            $table->dropColumn('legend_config');
        });
    }
};
