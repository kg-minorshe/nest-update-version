import { fileURLToPath } from 'node:url';

const nextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ['127.0.0.1', 'qsth6sgm-7855.use.devtunnels.ms'],
  experimental: {
    serverActions: {
      allowedOrigins: [
        'localhost:7855',
        '127.0.0.1:7855',
        'qsth6sgm-7855.use.devtunnels.ms',
      ],
    },
  },
  poweredByHeader: false,
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
};

export default nextConfig;
