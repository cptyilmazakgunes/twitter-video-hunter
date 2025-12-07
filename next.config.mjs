import createNextPWA from 'next-pwa';

const withPWA = createNextPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
});

export default withPWA({
  async headers() {
    return [
      {
        source: '/api/search',
        headers: [{ key: 'Cache-Control', value: 's-maxage=300, stale-while-revalidate' }],
      },
    ];
  },
});
import createNextPWA from 'next-pwa';

const withPWA = createNextPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
});

export default withPWA({
  async headers() {
    return [
      {
        source: '/api/search',
        headers: [{ key: 'Cache-Control', value: 's-maxage=300, stale-while-revalidate' }],
      },
    ];
  },
});
