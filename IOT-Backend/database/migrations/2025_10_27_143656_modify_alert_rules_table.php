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
        Schema::table('alert_rules', function (Blueprint $table) {
            // Drop old columns
            $table->dropColumn('condition');
            $table->dropColumn('threshold');

            // Add new column for the legend label
            $table->string('legend_label')->after('device_sensor_id');

            // Add this to prevent spamming. We'll update it every time an alert is sent.
            $table->timestamp('last_notified_at')->nullable()->after('duration_minutes');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('alert_rules', function (Blueprint $table) {
            // Re-add old columns
            $table->string('condition')->nullable();
            $table->decimal('threshold', 8, 2)->nullable();

            // Drop new columns
            $table->dropColumn('legend_label');
            $table->dropColumn('last_notified_at');
        });
    }
};
