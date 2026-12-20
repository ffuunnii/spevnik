<?php
/*
 * Link previews for songs and playlists. Chat apps (WhatsApp, Messenger, Telegram…) and search
 * engines read a page's meta tags without running JavaScript, so .htaccess sends their requests
 * for /songs/<id> and /playlist/<id> here. This serves the app's own index.html with the song's or
 * playlist's name, description and picture filled in; people who open the link get the app as usual.
 */

const API = 'https://spevnik-api.vercel.app/api';
const SITE = 'https://spevnik.sbb.sk';

function api_get(string $query)
{
    $context = stream_context_create(['http' => ['timeout' => 4, 'ignore_errors' => true, 'header' => "Accept: application/json\r\n"]]);
    $body = @file_get_contents(API . '/get?' . $query, false, $context);
    if ($body === false) return null;
    $data = json_decode($body, true);
    return is_array($data) && !isset($data['error']) ? $data : null;
}

function esc(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

/** Cuts text to about $max characters at a word boundary. */
function shorten(string $s, int $max): string
{
    $s = trim(preg_replace('/\s+/u', ' ', $s));
    if (mb_strlen($s, 'UTF-8') <= $max) return $s;
    $cut = mb_substr($s, 0, $max, 'UTF-8');
    $space = mb_strrpos($cut, ' ', 0, 'UTF-8');
    return rtrim($space > $max * 0.6 ? mb_substr($cut, 0, $space, 'UTF-8') : $cut, ' ,.;:') . '…';
}

$type = isset($_GET['type']) ? $_GET['type'] : '';
$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

$title = 'Spevník';
$description = 'Piesne s akordmi, nahrávky hlasov, noty a playlisty na sväté omše';
$path = '/';

if ($type === 'song' && $id > 0 && ($song = api_get('tablename=songs&id=' . $id))) {
    $path = '/songs/' . $id;
    $title = $song['name'] . ' – Spevník';
    $category = api_get('tablename=categories&id=' . (int) $song['category_id']);
    $lyrics = [];
    foreach ((array) $song['content'] as $line) {
        $text = trim(isset($line['text']) ? $line['text'] : '');
        if ($text !== '') $lyrics[] = trim($text, '/: ');
        if (count($lyrics) >= 3) break;
    }
    $parts = [];
    if ($category) $parts[] = $category['name'];
    $parts[] = 'pieseň s akordmi';
    $description = implode(' · ', $parts) . ($lyrics ? ' – ' . implode(' / ', $lyrics) : '');
} elseif ($type === 'playlist' && $id > 0 && ($playlist = api_get('tablename=playlists&id=' . $id))) {
    $path = '/playlist/' . $id;
    $title = $playlist['name'] . ' – Spevník';
    $date = substr($playlist['date'], 0, 16);
    $when = date_create($date);
    $count = count((array) $playlist['song_ids']);
    $word = $count === 1 ? 'pieseň' : ($count >= 2 && $count <= 4 ? 'piesne' : 'piesní');
    $parts = [];
    if ($when) $parts[] = date_format($when, 'j. n. Y, H:i');
    $parts[] = $count . ' ' . $word;
    $day = api_get('type=liturgy&date=' . rawurlencode($date));
    if ($day && !empty($day['dayName'])) $parts[] = $day['dayName'];
    $description = 'Playlist na svätú omšu · ' . implode(' · ', $parts);
}

$description = shorten($description, 200);
$url = SITE . $path;

$html = @file_get_contents(__DIR__ . '/index.html');
if ($html === false) {
    http_response_code(302);
    header('Location: ' . $url);
    exit;
}

// Swap the app's default title and preview tags for this page's.
$html = preg_replace('#<title>.*?</title>#s', '<title>' . esc($title) . '</title>', $html, 1);
$html = preg_replace('#<meta name="description"[^>]*>#', '<meta name="description" content="' . esc($description) . '" />', $html, 1);
$html = preg_replace('#\s*<meta (property="og:|name="twitter:)[^>]*>#', '', $html);
$tags = [
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Spevník" />',
    '<meta property="og:locale" content="sk_SK" />',
    '<meta property="og:title" content="' . esc(preg_replace('/ – Spevník$/u', '', $title)) . '" />',
    '<meta property="og:description" content="' . esc($description) . '" />',
    '<meta property="og:url" content="' . esc($url) . '" />',
    '<meta property="og:image" content="' . SITE . '/assets/og.png" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<link rel="canonical" href="' . esc($url) . '" />',
];
$html = str_replace('</head>', '    ' . implode("\n    ", $tags) . "\n  </head>", $html);

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=3600');
echo $html;
