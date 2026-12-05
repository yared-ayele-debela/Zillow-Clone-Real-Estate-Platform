<?php

namespace App\Services;

use App\Models\SavedSearch;
use App\Models\Property;
use App\Models\Notification;
use App\Services\PropertySearchService;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Log;

class SearchNotificationService
{
    public function __construct(
        protected PropertySearchService $searchService,
        protected NotificationService $notificationService
    ) {
    }

    /**
     * Check all saved searches for new matches.
     * In-app notification is always sent; email only when saved_search.email_notifications is true.
     */
    public function checkAllSavedSearches(): void
    {
        $savedSearches = SavedSearch::whereHas('user', function ($query) {
                $query->where('is_active', true);
            })
            ->get();

        foreach ($savedSearches as $savedSearch) {
            $this->checkNewMatches($savedSearch);
        }
    }

    /**
     * Check for new properties matching a saved search.
     */
    public function checkNewMatches(SavedSearch $savedSearch): array
    {
        $filters = $savedSearch->filters;

        // Add filter to only get properties created after last notification
        if ($savedSearch->last_notified_at) {
            $filters['created_after'] = $savedSearch->last_notified_at->toDateTimeString();
        } else {
            // If never notified, only get properties created after saved search was created
            $filters['created_after'] = $savedSearch->created_at->toDateTimeString();
        }

        // Build query with filters
        $query = $this->searchService->buildSearchQuery($filters);

        // Filter by created_at if specified
        if (isset($filters['created_after'])) {
            $query->where('created_at', '>', $filters['created_after']);
        }

        $newProperties = $query->limit(10)->get();

        if ($newProperties->count() > 0) {
            if ($this->sendNotification($savedSearch, $newProperties)) {
                $savedSearch->update(['last_notified_at' => now()]);
            }
        }

        return $newProperties->toArray();
    }

    /**
     * Send in-app (and optionally email) notification for new matches.
     */
    protected function sendNotification(SavedSearch $savedSearch, $properties): bool
    {
        $user = $savedSearch->user;
        $count = $properties->count();
        $first = $properties->first();

        $title = 'New listings match your saved search';
        $message = $count === 1
            ? '1 new property matches "'.$savedSearch->name.'".'
            : $count.' new properties match "'.$savedSearch->name.'".';

        $data = [
            'saved_search_id' => $savedSearch->id,
            'saved_search_name' => $savedSearch->name,
            'property_ids' => $properties->pluck('id')->values()->all(),
            'count' => $count,
            'details' => [
                'Saved search' => $savedSearch->name,
                'New matches' => $count,
            ],
            'properties' => $properties->map(fn (Property $property) => [
                'title' => $property->title,
                'price' => $property->formatted_price,
                'url' => rtrim(config('app.frontend_url'), '/').'/properties/'.($property->uuid ?: $property->id),
            ])->all(),
        ];

        try {
            $this->notificationService->send(
                $user,
                'saved_search_new_listings',
                $title,
                $message,
                $data,
                $first?->id,
                $savedSearch->email_notifications
            );

            return true;
        } catch (\Exception $e) {
            Log::error('Failed to send search notification', [
                'saved_search_id' => $savedSearch->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    /**
     * Notify users about price drops on favorited properties.
     */
    public function notifyPriceDrops(): void
    {
        // Get properties with recent price changes
        $properties = Property::whereNotNull('price_history')
            ->where('is_approved', true)
            ->get();

        foreach ($properties as $property) {
            $priceHistory = $property->price_history ?? [];

            if (count($priceHistory) < 2) {
                continue; // Need at least 2 entries to detect price drop
            }

            $latest = end($priceHistory);
            $previous = $priceHistory[count($priceHistory) - 2];

            // Check if price dropped
            if ($latest['price'] < $previous['price']) {
                $this->notifyFavoritedUsers($property, $latest['price'], $previous['price']);
            }
        }
    }

    /**
     * Notify users who favorited a property about price drop.
     */
    protected function notifyFavoritedUsers(Property $property, float $newPrice, float $oldPrice): void
    {
        $users = $property->favorites;

        foreach ($users as $user) {
            try {
                $alreadyNotified = Notification::query()
                    ->where('user_id', $user->id)
                    ->where('property_id', $property->id)
                    ->where('type', 'price_drop')
                    ->get(['data'])
                    ->contains(fn (Notification $notification) => (float) ($notification->data['old_price'] ?? 0) === $oldPrice
                        && (float) ($notification->data['new_price'] ?? 0) === $newPrice);

                if ($alreadyNotified) {
                    continue;
                }

                $this->notificationService->send(
                    $user,
                    'price_drop',
                    'Price drop on a saved property',
                    sprintf(
                        '%s has dropped in price from %s to %s.',
                        $property->title,
                        '$'.number_format($oldPrice, 2),
                        '$'.number_format($newPrice, 2)
                    ),
                    [
                        'old_price' => $oldPrice,
                        'new_price' => $newPrice,
                        'details' => [
                            'Property' => $property->title,
                            'Previous price' => '$'.number_format($oldPrice, 2),
                            'New price' => '$'.number_format($newPrice, 2),
                        ],
                        'action_url' => rtrim(config('app.frontend_url'), '/').'/properties/'.($property->uuid ?: $property->id),
                    ],
                    $property->id,
                    true
                );
            } catch (\Exception $e) {
                Log::error('Failed to send price drop notification', [
                    'property_id' => $property->id,
                    'user_id' => $user->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }
    }
}
