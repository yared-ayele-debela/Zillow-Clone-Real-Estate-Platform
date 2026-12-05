<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\PropertyController;
use App\Models\Property;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class PropertyViewAnalyticsTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::dropIfExists('property_views');
        Schema::dropIfExists('reviews');
        Schema::dropIfExists('messages');
        Schema::dropIfExists('properties');
        Schema::dropIfExists('users');

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->string('remember_token')->nullable();
            $table->string('role')->default('buyer');
            $table->timestamps();
        });

        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->uuid('uuid')->nullable();
            $table->string('title');
            $table->decimal('price', 12, 2)->default(0);
            $table->integer('views')->default(0);
            $table->integer('saves')->default(0);
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('property_views', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('property_id');
            $table->timestamps();
        });

        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('property_id')->nullable();
            $table->string('type')->nullable();
            $table->timestamps();
        });

        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('property_id')->nullable();
            $table->unsignedBigInteger('rating')->nullable();
            $table->timestamps();
        });
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_property_stats_counts_view_events_in_the_last_30_days(): void
    {
        Carbon::setTestNow('2026-12-05 12:00:00');
        $owner = User::factory()->create();
        $property = Property::create([
            'user_id' => $owner->id,
            'title' => 'Analytics listing',
            'price' => 400000,
        ]);

        DB::table('properties')->where('id', $property->id)->update(['views' => 9]);
        foreach ([5, 30, 31] as $daysAgo) {
            DB::table('property_views')->insert([
                'property_id' => $property->id,
                'created_at' => now()->subDays($daysAgo),
                'updated_at' => now()->subDays($daysAgo),
            ]);
        }

        $property->incrementViews();

        $request = Request::create('/api/properties/'.$property->id.'/stats', 'GET');
        $request->setUserResolver(fn () => $owner);
        $response = app(PropertyController::class)->propertyStats($request, (string) $property->id);
        $stats = $response->getData(true);

        $this->assertSame(10, $stats['views']['total']);
        $this->assertSame(3, $stats['views']['last_30_days']);
        $this->assertDatabaseCount('property_views', 4);
    }
}
