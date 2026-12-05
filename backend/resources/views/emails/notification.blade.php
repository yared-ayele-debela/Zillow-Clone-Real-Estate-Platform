<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title }}</title>
</head>
<body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,sans-serif;color:#111827;">
    <main style="max-width:600px;margin:0 auto;padding:24px;background:#fff;border-radius:8px;">
        <h1 style="margin-top:0;font-size:22px;">{{ $title }}</h1>
        <p style="line-height:1.6;">{{ $bodyText }}</p>

        @if (!empty($data['details']))
            <dl style="line-height:1.6;">
                @foreach ($data['details'] as $label => $value)
                    <dt style="font-weight:bold;">{{ $label }}</dt>
                    <dd style="margin:0 0 12px;">{{ $value }}</dd>
                @endforeach
            </dl>
        @endif

        @if (!empty($data['properties']))
            <h2 style="font-size:18px;">Matching properties</h2>
            <ul style="padding-left:20px;line-height:1.6;">
                @foreach ($data['properties'] as $property)
                    <li>
                        @if (!empty($property['url']))
                            <a href="{{ $property['url'] }}">{{ $property['title'] }}</a>
                        @else
                            {{ $property['title'] }}
                        @endif
                        @if (!empty($property['price']))
                            — {{ $property['price'] }}
                        @endif
                    </li>
                @endforeach
            </ul>
        @endif

        @if (!empty($data['action_url']))
            <p><a href="{{ $data['action_url'] }}">View details</a></p>
        @endif
    </main>
</body>
</html>
