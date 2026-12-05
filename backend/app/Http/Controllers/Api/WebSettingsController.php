<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WebSetting;
use Illuminate\Support\Facades\Storage;

class WebSettingsController extends Controller
{
    /**
     * Get public branding settings for frontend display.
     */
    public function publicSettings()
    {
        $web = WebSetting::get();

        return response()->json([
            'site_name' => $web->site_name,
            'site_description' => $web->site_description,
            'primary_color' => $web->primary_color,
            'theme_mode' => $web->theme_mode,
            'theme_radius' => $web->theme_radius,
            'theme_font' => $web->theme_font,
            'logo' => $web->logo ? url(Storage::url($web->logo)) : null,
            'favicon' => $web->favicon ? url(Storage::url($web->favicon)) : null,
        ]);
    }
}
