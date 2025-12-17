<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
   public function up(): void
    {
        Schema::table('alert_rules', function (Blueprint $table) {
            // This column will store the timestamp of when the alert
            // state was first detected. This is required for
            // checking the 'duration_minutes'.
            $table->timestamp('triggered_since')->nullable()->after('last_notified_at');
        });
    }

    public function down(): void
    {
        Schema::table('alert_rules', function (Blueprint $table) {
            $table->dropColumn('triggered_since');
        });
    }
};
