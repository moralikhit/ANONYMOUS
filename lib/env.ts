/**
 * Environment variable management with validation
 * Provides type-safe access to environment variables
 */

export const env = {
  APP_ENV: process.env.NEXT_PUBLIC_APP_ENV || 'development',
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || 'CampusHub',
  AUTH_SECRET: process.env.AUTH_SECRET_KEY || 'fallback-dev-secret',
  ENABLE_ANIMATIONS: process.env.NEXT_PUBLIC_ENABLE_ANIMATIONS === 'true',
  ENABLE_BACKDROP_BLUR: process.env.NEXT_PUBLIC_ENABLE_BACKDROP_BLUR !== 'false',
} as const

export function isProduction(): boolean {
  return env.APP_ENV === 'production'
}

export function isDevelopment(): boolean {
  return env.APP_ENV === 'development'
}

/**
 * Validate required environment variables
 * Call this in app initialization
 */
export function validateEnv(): void {
  if (isProduction() && env.AUTH_SECRET === 'fallback-dev-secret') {
    throw new Error('AUTH_SECRET_KEY must be set in production environment')
  }
}
