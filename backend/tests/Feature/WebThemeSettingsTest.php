<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\WebSettingsController;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class WebThemeSettingsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::dropIfExists('web_settings');
        Schema::create('web_settings', function (Blueprint $table) {
            $table->id();
            $table->string('site_name', 120)->default('Zillow Clone');
            $table->text('site_description')->nullable();
            $table->string('primary_color', 7)->default('#4f46e5');
            $table->string('secondary_color', 7)->default('#9333ea');
            $table->string('page_background_color', 7)->default('#f9fafb');
            $table->string('theme_mode', 16)->default('system');
            $table->string('theme_radius', 16)->default('medium');
            $table->string('theme_font', 24)->default('inter');
            $table->boolean('maintenance_mode')->default(false);
            $table->boolean('allow_registration')->default(true);
            $table->boolean('require_email_verification')->default(true);
            $table->string('logo')->nullable();
            $table->string('favicon')->nullable();
            $table->timestamps();
        });
    }

    public function test_admin_can_save_theme_preferences_and_public_settings_expose_them(): void
    {
        $request = Request::create('/api/admin/settings/site', 'PUT', [
            'site_name' => 'Homes',
            'site_description' => 'Property listings',
            'primary_color' => '#C5190D',
            'theme_mode' => 'dark',
            'theme_radius' => 'round',
            'theme_font' => 'humanist',
            'secondary_color' => '#10B981',
            'page_background_color' => '#F3F4F6',
            'maintenance_mode' => false,
            'allow_registration' => true,
            'require_email_verification' => true,
        ]);

        $response = app(AdminController::class)->updateSiteSettings($request);
        $publicSettings = app(WebSettingsController::class)->publicSettings();

        $this->assertSame(200, $response->getStatusCode());
        $this->assertDatabaseHas('web_settings', [
            'primary_color' => '#c5190d',
            'theme_mode' => 'dark',
            'theme_radius' => 'round',
            'theme_font' => 'humanist',
            'secondary_color' => '#9333ea',
            'page_background_color' => '#f9fafb',
        ]);
        $publicData = $publicSettings->getData(true);
        $this->assertSame('#c5190d', $publicData['primary_color']);
        $this->assertSame('dark', $publicData['theme_mode']);
        $this->assertSame('round', $publicData['theme_radius']);
        $this->assertSame('humanist', $publicData['theme_font']);
        $this->assertArrayNotHasKey('secondary_color', $publicData);
        $this->assertArrayNotHasKey('page_background_color', $publicData);
    }

    public function test_invalid_brand_color_is_rejected(): void
    {
        $request = Request::create('/api/admin/settings/site', 'PUT', [
            'site_name' => 'Homes',
            'site_description' => 'Property listings',
            'primary_color' => 'not-a-color',
            'maintenance_mode' => false,
            'allow_registration' => true,
            'require_email_verification' => true,
        ]);

        $response = app(AdminController::class)->updateSiteSettings($request);

        $this->assertSame(422, $response->getStatusCode());
        $this->assertArrayHasKey('primary_color', $response->getData(true)['errors']);
        $this->assertDatabaseCount('web_settings', 0);
    }

    public function test_invalid_theme_preferences_are_rejected(): void
    {
        $request = Request::create('/api/admin/settings/site', 'PUT', [
            'site_name' => 'Homes',
            'site_description' => 'Property listings',
            'primary_color' => '#3da44e',
            'theme_mode' => 'automatic',
            'theme_radius' => 'huge',
            'theme_font' => 'comic-sans',
            'maintenance_mode' => false,
            'allow_registration' => true,
            'require_email_verification' => true,
        ]);

        $response = app(AdminController::class)->updateSiteSettings($request);

        $this->assertSame(422, $response->getStatusCode());
        $errors = $response->getData(true)['errors'];
        $this->assertArrayHasKey('theme_mode', $errors);
        $this->assertArrayHasKey('theme_radius', $errors);
        $this->assertArrayHasKey('theme_font', $errors);
        $this->assertDatabaseCount('web_settings', 0);
    }

    public function test_ico_favicon_upload_is_accepted(): void
    {
        Storage::fake('public');
        $request = Request::create('/api/admin/settings/site', 'POST', [
            'site_name' => 'Homes',
            'site_description' => 'Property listings',
            'primary_color' => '#4f46e5',
            'maintenance_mode' => false,
            'allow_registration' => true,
            'require_email_verification' => true,
        ], [], [
            'favicon' => UploadedFile::fake()->create('favicon.ico', 64, 'image/x-icon'),
        ]);

        $response = app(AdminController::class)->updateSiteSettings($request);

        $this->assertSame(200, $response->getStatusCode());
        $this->assertNotNull($response->getData(true)['site']['favicon']);
    }
}
