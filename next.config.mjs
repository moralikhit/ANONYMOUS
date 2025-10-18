/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    // unoptimized: true,
  },
  devIndicators: false,

  // Performance optimizations
  experimental: {
    // Enable webpack cache for faster rebuilds
    webpackBuildWorker: true,
  },

  webpack: (config, { dev, isServer }) => {
    // Enable webpack cache
    config.cache = {
      type: 'filesystem',
      buildDependencies: {
        config: [__filename],
      },
    }

    // Optimize module resolution
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': __dirname,
    }

    // Development optimizations
    if (dev) {
      // Reduce bundle size in development
      config.optimization = {
        ...config.optimization,
        removeAvailableModules: false,
        removeEmptyChunks: false,
        splitChunks: false,
      }

      // Faster source maps
      config.devtool = 'eval-cheap-module-source-map'
    }

    // Memory optimization
    config.optimization = {
      ...config.optimization,
      concatenateModules: !dev,
    }

    return config
  },

  // Reduce memory usage
  onDemandEntries: {
    maxInactiveAge: 60 * 1000, // 1 minute
    pagesBufferLength: 2,
  },
}
