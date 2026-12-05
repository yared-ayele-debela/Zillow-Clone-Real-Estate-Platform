<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\AdminController;
use App\Jobs\SendDigest;
use App\Mail\PlatformNotificationMail;
use App\Models\EmailSetting;
use App\Models\Payment;
use App\Models\Property;
use App\Models\SavedSearch;
use App\Models\User;
use App\Services\NotificationService;
use App\Services\PropertySearchService;
use App\Services\SearchNotificationService;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Mockery;
use Tests\TestCase;

class EmailNotificationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::dropIfExists('payments');
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('email_settings');
        Schema::dropIfExists('favorites');
        Schema::dropIfExists('property_images');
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
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('email_settings', function (Blueprint $table) {
            $table->id();
            $table->string('mail_driver', 50)->default('smtp');
            $table->string('mail_host', 255)->default('localhost');
            $table->string('mail_port', 10)->default('2525');
            $table->string('mail_username', 255)->nullable();
            $table->string('mail_password', 255)->nullable();
            $table->string('mail_from_address', 255)->default('noreply@example.com');
            $table->string('mail_from_name', 120)->default('Zillow Clone');
            $table->timestamps();
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('type', 100);
            $table->string('title');
            $table->text('message');
            $table->json('data')->nullable();
            $table->unsignedBigInteger('property_id')->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });

        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->uuid('uuid')->nullable();
            $table->string('title');
            $table->decimal('price', 12, 2)->default(0);
            $table->boolean('is_approved')->default(true);
            $table->json('price_history')->nullable();
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('property_images', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('property_id');
            $table->string('image_path')->nullable();
            $table->boolean('is_primary')->default(false);
            $table->integer('order')->default(0);
            $table->timestamps();
        });

        Schema::create('favorites', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('property_id');
            $table->timestamps();
        });

        Schema::create('saved_searches', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('name');
            $table->json('filters');
            $table->boolean('email_notifications')->default(true);
            $table->timestamp('last_notified_at')->nullable();
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('property_id')->nullable();
            $table->string('type');
            $table->decimal('amount', 10, 2);
            $table->string('currency', 3)->default('USD');
            $table->string('status');
            $table->string('transaction_id')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamp('confirmation_email_sent_at')->nullable();
            $table->timestamps();
        });
    }

    public function test_notification_email_is_sent_and_stored_in_app(): void
    {
        Mail::fake();
        $user = User::factory()->create();
        EmailSetting::create([
            'mail_driver' => 'smtp',
            'mail_host' => 'smtp.example.com',
            'mail_port' => '587',
            'mail_username' => 'mailer',
            'mail_password' => 'secret',
            'mail_from_address' => 'noreply@example.com',
            'mail_from_name' => 'Platform',
        ]);

        app(NotificationService::class)->send(
            $user,
            'saved_search_new_listings',
            'New listings match your saved search',
            'Two new properties match your saved search.',
            ['details' => ['Saved search' => 'Homes in Rome']],
            null,
            true
        );

        Mail::assertSent(PlatformNotificationMail::class, function (PlatformNotificationMail $mail) use ($user) {
            return $mail->hasTo($user->email)
                && $mail->title === 'New listings match your saved search'
                && str_contains($mail->render(), 'Homes in Rome');
        });
        $this->assertSame('smtp.example.com', config('mail.mailers.notification_delivery.host'));
        $this->assertDatabaseHas('notifications', [
            'user_id' => $user->id,
            'type' => 'saved_search_new_listings',
        ]);
    }

    public function test_payment_confirmation_email_is_only_sent_once(): void
    {
        Mail::fake();
        $user = User::factory()->create();
        $payment = Payment::create([
            'user_id' => $user->id,
            'type' => 'subscription',
            'amount' => 25,
            'currency' => 'USD',
            'status' => 'completed',
        ]);

        $notifications = app(NotificationService::class);
        $notifications->sendPaymentConfirmation($payment);
        $notifications->sendPaymentConfirmation($payment);

        Mail::assertSent(PlatformNotificationMail::class, 1);
        $this->assertNotNull($payment->fresh()->confirmation_email_sent_at);
    }

    public function test_price_drop_email_is_sent_only_once_for_the_same_price_change(): void
    {
        Mail::fake();
        $user = User::factory()->create();
        $property = Property::create([
            'title' => 'Central apartment',
            'price' => 180000,
            'is_approved' => true,
            'price_history' => [
                ['price' => 200000],
                ['price' => 180000],
            ],
        ]);
        $property->favorites()->attach($user->id);

        $service = app(SearchNotificationService::class);
        $service->notifyPriceDrops();
        $service->notifyPriceDrops();

        Mail::assertSent(PlatformNotificationMail::class, 1);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $user->id,
            'property_id' => $property->id,
            'type' => 'price_drop',
        ]);
    }

    public function test_weekly_digest_only_emails_users_with_opted_in_saved_searches(): void
    {
        Mail::fake();
        $subscribedUser = User::factory()->create();
        SavedSearch::create([
            'user_id' => $subscribedUser->id,
            'name' => 'Homes in Rome',
            'filters' => [],
            'email_notifications' => true,
        ]);
        $unsubscribedUser = User::factory()->create();
        SavedSearch::create([
            'user_id' => $unsubscribedUser->id,
            'name' => 'Homes in Milan',
            'filters' => [],
            'email_notifications' => false,
        ]);
        Property::create([
            'title' => 'New home',
            'price' => 250000,
            'is_approved' => true,
        ]);

        $searchService = Mockery::mock(PropertySearchService::class);
        $searchService->shouldReceive('buildSearchQuery')
            ->once()
            ->andReturn(Property::query());

        app(SendDigest::class)->handle($searchService, app(NotificationService::class));

        Mail::assertSentTimes(PlatformNotificationMail::class, 1);
        Mail::assertSent(PlatformNotificationMail::class, function (PlatformNotificationMail $mail) use ($subscribedUser) {
            return $mail->hasTo($subscribedUser->email);
        });
        Mail::assertNotSent(PlatformNotificationMail::class, function (PlatformNotificationMail $mail) use ($unsubscribedUser) {
            return $mail->hasTo($unsubscribedUser->email);
        });
    }

    public function test_property_approval_notifies_the_listing_agent(): void
    {
        Mail::fake();
        $agent = User::factory()->create(['role' => 'agent']);
        $admin = User::factory()->create(['role' => 'admin']);
        $property = Property::create([
            'user_id' => $agent->id,
            'title' => 'Approved listing',
            'is_approved' => false,
        ]);
        $request = Request::create('/api/admin/properties/'.$property->id.'/approve', 'POST');
        $request->setUserResolver(fn () => $admin);

        $response = app(AdminController::class)->approveProperty($request, (string) $property->id);

        $this->assertSame(200, $response->getStatusCode());
        $this->assertTrue($property->fresh()->is_approved);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $agent->id,
            'property_id' => $property->id,
            'type' => 'property_approved',
            'title' => 'Property listing approved',
        ]);
        Mail::assertSent(PlatformNotificationMail::class, function (PlatformNotificationMail $mail) use ($agent) {
            return $mail->hasTo($agent->email)
                && $mail->title === 'Property listing approved';
        });
    }

    public function test_property_rejection_notifies_the_agent_with_the_reason(): void
    {
        Mail::fake();
        $agent = User::factory()->create(['role' => 'agent']);
        $admin = User::factory()->create(['role' => 'admin']);
        $property = Property::create([
            'user_id' => $agent->id,
            'title' => 'Rejected listing',
            'is_approved' => false,
        ]);
        $request = Request::create('/api/admin/properties/'.$property->id.'/reject', 'POST', [
            'reason' => 'Please provide clearer property photos.',
        ]);
        $request->setUserResolver(fn () => $admin);

        $response = app(AdminController::class)->rejectProperty($request, (string) $property->id);

        $this->assertSame(200, $response->getStatusCode());
        $this->assertDatabaseHas('notifications', [
            'user_id' => $agent->id,
            'property_id' => $property->id,
            'type' => 'property_rejected',
            'title' => 'Property listing rejected',
            'message' => 'Your property listing "Rejected listing" was rejected. Reason: Please provide clearer property photos.',
        ]);
        Mail::assertSent(PlatformNotificationMail::class, function (PlatformNotificationMail $mail) use ($agent) {
            return $mail->hasTo($agent->email)
                && $mail->title === 'Property listing rejected'
                && str_contains($mail->bodyText, 'Please provide clearer property photos.');
        });
    }

    public function test_property_approval_succeeds_when_notification_email_fails(): void
    {
        $agent = User::factory()->create(['role' => 'agent']);
        $admin = User::factory()->create(['role' => 'admin']);
        $property = Property::create([
            'user_id' => $agent->id,
            'title' => 'Email failure listing',
            'is_approved' => false,
        ]);
        $request = Request::create('/api/admin/properties/'.$property->id.'/approve', 'POST');
        $request->setUserResolver(fn () => $admin);
        $notificationService = Mockery::mock(NotificationService::class);
        $notificationService->shouldReceive('sendInApp')->once();
        $notificationService->shouldReceive('sendEmail')
            ->once()
            ->andThrow(new \RuntimeException('Mail transport unavailable'));

        $response = (new AdminController($notificationService))->approveProperty($request, (string) $property->id);

        $this->assertSame(200, $response->getStatusCode());
        $this->assertTrue($property->fresh()->is_approved);
    }
}
