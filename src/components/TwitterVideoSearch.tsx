'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Search, Download, PlayCircle } from 'lucide-react';
import ReactPlayer from 'react-player';

type VideoItem = {
  id: string;
  author: string;
  content: string;
  views: string;
  likes: string;
  retweets: string;
  timestamp: string;
  thumbnail: string;
  videoUrl: string;
  duration: string;
  isNSFW?: boolean;
};

export default function TwitterVideoSearch() {
  const [query, setQuery] = useState('');
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !loading && hasMore) {
        setPage((p) => p + 1);
      }
    });
    if (sentinelRef.current) obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [loading, hasMore]);

  useEffect(() => {
    if (page === 1) return;
    fetchMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleSearch(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true);
    setPage(1);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, page: 1 }),
      });
      const data = await res.json();
      setVideos(data.videos || []);
      setHasMore((data.videos || []).length >= 20);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchMore() {
    setLoading(true);
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, page }),
      });
      const data = await res.json();
      if (!data.videos || data.videos.length === 0) {
        setHasMore(false);
      } else {
        setVideos((v) => [...v, ...data.videos]);
        setHasMore(data.videos.length >= 20);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function downloadVideo(url: string) {
    const a = document.createElement('a');
    a.href = url;
    a.download = 'video.mp4';
    a.click();
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Arama..."
          className="flex-1 p-2 rounded border"
        />
        <button className="px-4 py-2 bg-blue-600 text-white rounded flex items-center gap-2" type="submit">
          <Search size={16} /> Ara
        </button>
      </form>

      <div className="grid gap-4">
        {videos.map((v) => (
          <div key={v.id} className="bg-white dark:bg-gray-800 p-3 rounded shadow-sm flex gap-4">
            <div className="w-40 h-24 relative">
              <img src={v.thumbnail} alt="thumb" className="w-full h-full object-cover rounded" />
              <div className="absolute inset-0 flex items-center justify-center">
                <PlayCircle className="text-white/90" size={36} />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold">{v.author}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">{v.content}</div>
                </div>
                <div className="text-sm text-gray-500">{v.views} görüntü</div>
              </div>
              <div className="mt-2 flex gap-2 items-center">
                <button
                  onClick={() => downloadVideo(v.videoUrl)}
                  className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded flex items-center gap-1"
                >
                  <Download size={14} /> İndir
                </button>
                <a href={v.videoUrl} target="_blank" rel="noreferrer" className="px-2 py-1 bg-blue-600 text-white rounded">
                  Oynat
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div ref={sentinelRef} className="h-8" />

      {loading && <div className="text-center py-4">Yükleniyor...</div>}
      {!hasMore && <div className="text-center py-4 text-gray-500">Daha fazla yok</div>}
    </div>
  );
}
