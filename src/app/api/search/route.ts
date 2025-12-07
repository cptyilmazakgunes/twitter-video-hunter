import { NextRequest, NextResponse } from 'next/server';
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { query, contentType, timeRange, includeNSFW, minViews, page = 1 } = body;

  let searchQuery = `${query} filter:videos -is:retweet`;
  if (contentType === 'viral') searchQuery += ' min_faves:1000';
  if (contentType === 'news') searchQuery += ' (haber OR breaking)';
  if (!includeNSFW) searchQuery += ' -filter:sensitive';

  // Zaman filtresi (örnek tarihler – gerçekte dinamik yap)
  const dates: Record<string, string> = { today: 'since:2025-12-07', week: 'since:2025-12-01' };
  if (timeRange !== 'all') searchQuery += ` ${dates[timeRange] || ''}`;

  try {
    const run = await client.actor('apidojo/tweet-scraper').call({
      searchQueries: [searchQuery],
      maxResults: 20 * page,
      includeSensitive: includeNSFW,
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    const videos = items
      .filter((item: any) => item.videoUrl)
      .map((item: any) => ({
        id: item.id,
        author: `@${item.user.username}`,
        content: item.fullText,
        views: new Intl.NumberFormat('tr-TR', { notation: 'compact' }).format(item.viewCount || 0),
        likes: new Intl.NumberFormat('tr-TR', { notation: 'compact' }).format(item.likeCount || 0),
        retweets: new Intl.NumberFormat('tr-TR', { notation: 'compact' }).format(item.retweetCount || 0),
        timestamp: new Date(item.createdAt).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
        thumbnail: item.videoThumbnail || `https://via.placeholder.com/320x180?text=Video`,
        videoUrl: item.videoUrl,
        duration: '0:30',
        isNSFW: item.isSensitive || false,
      }))
      .filter((v: any) => !minViews || parseFloat(String(v.views).replace(/[^\\d]/g, '')) >= parseInt(minViews));

    return NextResponse.json({ videos: videos.slice(0, 20) });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Arama hatası' }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { query, contentType, timeRange, includeNSFW, minViews, page = 1 } = body;

    let searchQuery = `${query} filter:videos -is:retweet`;
    if (contentType === 'viral') searchQuery += ' min_faves:1000';
    if (contentType === 'news') searchQuery += ' (haber OR breaking)';
    if (!includeNSFW) searchQuery += ' -filter:sensitive';

    // Zaman filtresi
    const dates: Record<string, string> = {
      today: 'since:2025-12-07',
      week: 'since:2025-12-01',
    };
    if (timeRange !== 'all' && dates[timeRange]) {
      searchQuery += ` ${dates[timeRange]}`;
    }

    const run = await client.actor('apidojo/tweet-scraper').call({
      searchQueries: [searchQuery],
      maxResults: 20 * page,
      includeSensitive: includeNSFW,
    });

    const { items } = await client.dataset(run.defaultDatasetId).listItems();
    const videos = items
      .filter((item: any) => item.videoUrl)
      .map((item: any) => ({
        id: item.id,
        author: `@${item.user?.username || 'Unknown'}`,
        content: item.fullText || '',
        views: new Intl.NumberFormat('tr-TR', { notation: 'compact' }).format(item.viewCount || 0),
        likes: new Intl.NumberFormat('tr-TR', { notation: 'compact' }).format(item.likeCount || 0),
        retweets: new Intl.NumberFormat('tr-TR', { notation: 'compact' }).format(
          item.retweetCount || 0
        ),
        timestamp: new Date(item.createdAt).toLocaleString('tr-TR', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
        thumbnail: item.videoThumbnail || `https://via.placeholder.com/320x180?text=Video`,
        videoUrl: item.videoUrl,
        duration: '0:30',
        isNSFW: item.isSensitive || false,
      }))
      .filter(
        (v: any) => !minViews || parseFloat(v.views.replace(/[^\d.]/g, '')) >= parseInt(minViews)
      )
      .slice(0, 20);

    return NextResponse.json({ videos });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ error: 'Arama hatası', videos: [] }, { status: 500 });
  }
}
