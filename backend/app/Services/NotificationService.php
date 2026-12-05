<?php

namespace App\Services;

use App\Events\NotificationCreated;
use App\Mail\PlatformNotificationMail;
use App\Models\EmailSetting;
use App\Models\Notification;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Throwable;

class NotificationService
{
    /**
     * Create notification and optionally deliver email.
     */
    public function send(
        User $user,
        string $type,
        string $title,
        string $message,
        ?array $data = null,
        ?int $propertyId = null,
        bool $sendEmail = false
    ): Notification {
        if ($sendEmail) {
            $this->sendEmail($user, $title, $message, $data);
        }

        return $this->sendInApp($user, $type, $title, $message, $data, $propertyId);
    }

    /**
     * Deliver a notification email using the configured mail transport.
     */
    public function sendEmail(User $user, string $title, string $message, ?array $data = null): void
    {
        if (! $user->email) {
            throw new \InvalidArgumentException('Cannot send an email notification to a user without an email address.');
        }

        $mailer = $this->configureMailer();

        Mail::mailer($mailer)
            ->to($user->email, $user->name)
            ->send(new PlatformNotificationMail($title, $message, $data ?? []));
    }

    /**
     * Send a payment confirmation once, regardless of whether the API or Stripe
     * webhook confirms the payment first.
     */
    public function sendPaymentConfirmation(Payment $payment): void
    {
        $claimed = Payment::query()
            ->whereKey($payment->getKey())
            ->whereNull('confirmation_email_sent_at')
            ->update([
                'confirmation_email_sent_at' => now(),
                'updated_at' => now(),
            ]);

        if (! $claimed) {
            return;
        }

        $payment->loadMissing(['user', 'property']);
        $details = [
            'Payment' => '#'.$payment->id,
            'Type' => str_replace('_', ' ', ucfirst($payment->type)),
            'Amount' => strtoupper($payment->currency).' '.number_format((float) $payment->amount, 2),
            'Status' => ucfirst($payment->status),
        ];

        if ($payment->transaction_id) {
            $details['Transaction'] = $payment->transaction_id;
        }

        if ($payment->property) {
            $details['Property'] = $payment->property->title;
        }

        $data = [
            'details' => $details,
            'action_url' => rtrim(config('app.frontend_url'), '/').'/payments/history',
        ];

        try {
            $this->sendEmail(
                $payment->user,
                'Payment confirmed',
                'Your payment has been successfully confirmed.',
                $data
            );
        } catch (Throwable $exception) {
            Payment::query()
                ->whereKey($payment->getKey())
                ->whereNotNull('confirmation_email_sent_at')
                ->update([
                    'confirmation_email_sent_at' => null,
                    'updated_at' => now(),
                ]);

            throw $exception;
        }
    }

    /**
     * Apply the admin-configured SMTP settings to a dedicated runtime mailer.
     */
    protected function configureMailer(): string
    {
        $settings = EmailSetting::query()->first();
        if (! $settings) {
            return config('mail.default');
        }

        $transport = match ($settings->mail_driver) {
            'smtp', 'mailgun' => 'smtp',
            'ses' => 'ses',
            'postmark' => 'postmark',
            default => throw new \InvalidArgumentException(
                'Unsupported configured mail driver: '.$settings->mail_driver
            ),
        };

        $mailerConfig = config('mail.mailers.'.$transport);
        if ($transport === 'smtp') {
            $mailerConfig = array_merge($mailerConfig, [
                'url' => null,
                'host' => $settings->mail_host,
                'port' => (int) $settings->mail_port,
                'username' => $settings->mail_username,
                'password' => $settings->mail_password,
            ]);
        }

        config([
            'mail.mailers.notification_delivery' => $mailerConfig,
            'mail.from.address' => $settings->mail_from_address,
            'mail.from.name' => $settings->mail_from_name,
        ]);
        Mail::purge('notification_delivery');

        return 'notification_delivery';
    }

    /**
     * Store in-app notification.
     */
    public function sendInApp(
        User $user,
        string $type,
        string $title,
        string $message,
        ?array $data = null,
        ?int $propertyId = null
    ): Notification {
        $notification = Notification::create([
            'user_id' => $user->id,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'data' => $data,
            'property_id' => $propertyId,
            'is_read' => false,
            'read_at' => null,
        ]);

        event(new NotificationCreated($notification));

        return $notification;
    }

    /**
     * Mark one notification as read.
     */
    public function markAsRead(Notification $notification): Notification
    {
        if (!$notification->is_read) {
            $notification->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
        }

        return $notification->fresh();
    }
}
