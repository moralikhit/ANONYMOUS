import { StorageManager } from './storage-manager'

class StorageEventManager {
  private static timeoutId: NodeJS.Timeout | null = null
  private static readonly DEBOUNCE_DELAY = 100 // ms
  private static cleanupInProgress = false

  static async dispatchDebouncedEvent(): Promise<void> {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId)
    }

    this.timeoutId = setTimeout(async () => {
      try {
        // Add extra delay to ensure localStorage is committed
        await new Promise(resolve => setTimeout(resolve, 50))
        
        // Ensure we get fresh data from storage
        const posts = await StorageManager.getItem('posts')
        if (posts) {
          window.dispatchEvent(new StorageEvent('storage', {
            key: 'posts',
            newValue: posts,
            oldValue: localStorage.getItem('posts'),
            storageArea: localStorage,
            url: window.location.href
          }))
        }
      } catch (error) {
        console.error('Failed to dispatch storage event:', error)
      } finally {
        // Clear timeout reference after execution
        this.timeoutId = null
      }
    }, this.DEBOUNCE_DELAY)
  }

  // Cleanup method with protection against concurrent calls
  static cleanup(): void {
    if (this.cleanupInProgress) return
    this.cleanupInProgress = true
    
    try {
      if (this.timeoutId) {
        clearTimeout(this.timeoutId)
        this.timeoutId = null
      }
    } finally {
      this.cleanupInProgress = false
    }
  }
}

export { StorageEventManager }
