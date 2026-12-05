<?php

namespace App\Jobs;

use App\Models\Property;
use App\Models\User;
use App\Services\NotificationService;
use App\Services\PropertySearchService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Throwable;

class SendDigest implements ShouldQueue
{
    use Queueable;

    public function handle(
        PropertySearchService $searchService,
        NotificationService $notificationService
    ): void {
        $periodEnd = now();
        $periodStart = $periodEnd->copy()->subWeek();
        $sentCount = 0;

        User::query()
            ->where('is_active', true)
            ->whereHas('savedSearches', function ($query) {
                $query->where('email_notifications', true);
            })
            ->with(['savedSearches' => function ($query) {
                $query->where('email_notifications', true);
            }])
            ->chunkById(100, function ($users) use (
                $searchService,
                $notificationService,
                $periodStart,
                $periodEnd,
                &$sentCount
            ) {
                foreach ($users as $user) {
                    $properties = collect();

                    foreach ($user->savedSearches as $savedSearch) {
                        $filters = $savedSearch->filters ?? [];
                        $filters['created_after'] = $periodStart->toDateTimeString();

                        $matches = $searchService->buildSearchQuery($filters)
                            ->whereBetween('properties.created_at', [$periodStart, $periodEnd])
                            ->orderByDesc('properties.created_at')
                            ->limit(10)
                            ->get();

                        $properties = $properties->concat($matches);
                    }

                    $properties = $properties
                        ->unique('id')
                        ->sortByDesc('created_at')
                        ->take(10)
                        ->values();

                    if ($properties->isEmpty()) {
                        continue;
                    }

                    $data = [
                        'details' => [
                            'Period' => $periodStart->toDateString().' to '.$periodEnd->toDateString(),
                            'Saved searches' => $user->savedSearches->pluck('name')->implode(', '),
                            'Matching listings' => $properties->count(),
                        ],
                        'properties' => $properties->map(fn (Property $property) => [
                            'title' => $property->title,
                            'price' => $property->formatted_price,
                            'url' => rtrim(config('app.frontend_url'), '/').'/properties/'.($property->uuid ?: $property->id),
                        ])->all(),
                        'action_url' => rtrim(config('app.frontend_url'), '/').'/properties',
                    ];

                    try {
                        $notificationService->sendEmail(
                            $user,
                            'Your weekly listing digest',
                            'Here are new approved properties matching your saved searches from '
                                .$periodStart->toDateString().' through '.$periodEnd->toDateString().'.',
                            $data
                        );
                        $sentCount++;
                    } catch (Throwable $exception) {
                        Log::error('Failed to send weekly property digest', [
                            'user_id' => $user->id,
                            'error' => $exception->getMessage(),
                        ]);
                    }
                }
            });

        Log::info('Weekly property digest completed', [
            'period_start' => $periodStart->toDateTimeString(),
            'period_end' => $periodEnd->toDateTimeString(),
            'emails_sent' => $sentCount,
        ]);
    }
}
