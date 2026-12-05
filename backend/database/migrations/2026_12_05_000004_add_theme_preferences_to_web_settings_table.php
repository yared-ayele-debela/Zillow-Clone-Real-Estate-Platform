<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('web_settings', function (Blueprint $table) {
            $table->string('theme_mode', 16)->default('system');
            $table->string('theme_radius', 16)->default('medium');
            $table->string('theme_font', 24)->default('inter');
        });
    }

    public function down(): void
    {
        Schema::table('web_settings', function (Blueprint $table) {
            $table->dropColumn(['theme_mode', 'theme_radius', 'theme_font']);
        });
    }
};
