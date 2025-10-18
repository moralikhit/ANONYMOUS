/**
 * Storage Manager Utility
 * Handles hybrid storage (IndexedDB + localStorage) with automatic fallback
 */

import { HybridStorageManager } from './hybrid-storage-manager'
import type { Post } from '@/types'

export class StorageManager {
  private static hybridStorage = new HybridStorageManager()

  /**
   * Safely set item using hybrid storage
   */
  static async setItem(key: string, value: string): Promise<boolean> {
    try {
      if (key === 'posts') {
        const posts = JSON.parse(value)
        return await this.hybridStorage.savePosts(posts)
      } else {
        // For non-post data, use localStorage
        localStorage.setItem(key, value)
        return true
      }
    } catch (error) {
      console.error('Storage setItem failed:', error)
      return false
    }
  }

  /**
   * Get item using hybrid storage
   */
  static async getItem(key: string): Promise<string | null> {
    try {
      if (key === 'posts') {
        const posts = await this.hybridStorage.loadPosts()
        return JSON.stringify(posts)
      } else {
        return localStorage.getItem(key)
      }
    } catch (error) {
      console.error('Storage getItem failed:', error)
      return null
    }
  }

  /**
   * Add a new post using hybrid storage
   */
  static async addPost(post: Post): Promise<boolean> {
    try {
      return await this.hybridStorage.addPost(post)
    } catch (error) {
      console.error('Storage addPost failed:', error)
      return false
    }
  }

  /**
   * Delete a post using hybrid storage
   */
  static async deletePost(postId: number): Promise<boolean> {
    try {
      const result = await this.hybridStorage.deletePost(postId)
      
      if (result) {
        // Only sync to localStorage if using IndexedDB AND data is small enough
        if (this.hybridStorage.getCurrentStorageType() === 'IndexedDB') {
          try {
            const posts = await this.hybridStorage.loadPosts()
            const dataSize = JSON.stringify(posts).length
            
            // Only sync if data is under 4MB (safe localStorage limit)
            if (dataSize < 4 * 1024 * 1024) {
              localStorage.setItem('posts', JSON.stringify(posts))
              
              // Verify the data was actually written
              const verification = localStorage.getItem('posts')
              if (!verification || verification !== JSON.stringify(posts)) {
                console.warn('localStorage sync verification failed')
              }
              
              // Use a small delay to ensure localStorage is committed
              await new Promise(resolve => setTimeout(resolve, 10))
            } else {
              console.warn('Data too large for localStorage sync, skipping')
            }
          } catch (error) {
            if (error instanceof DOMException && error.name === 'QuotaExceededError') {
              console.warn('localStorage quota exceeded, skipping sync')
            } else {
              console.warn('Failed to sync to localStorage:', error)
            }
          }
        }
      }
      
      return result
    } catch (error) {
      console.error('Storage deletePost failed:', error)
      return false
    }
  }

  /**
   * Update a post using hybrid storage
   */
  static async updatePost(post: Post): Promise<boolean> {
    try {
      const result = await this.hybridStorage.updatePost(post)
      
      if (result) {
        // Only sync to localStorage if using IndexedDB AND data is small enough
        if (this.hybridStorage.getCurrentStorageType() === 'IndexedDB') {
          try {
            const posts = await this.hybridStorage.loadPosts()
            const dataSize = JSON.stringify(posts).length
            
            // Only sync if data is under 4MB
            if (dataSize < 4 * 1024 * 1024) {
              localStorage.setItem('posts', JSON.stringify(posts))
              
              // Verify the data was actually written
              const verification = localStorage.getItem('posts')
              if (!verification || verification !== JSON.stringify(posts)) {
                console.warn('localStorage sync verification failed')
              }
              
              // Use a small delay to ensure localStorage is committed
              await new Promise(resolve => setTimeout(resolve, 10))
            } else {
              console.warn('Data too large for localStorage sync, skipping')
            }
          } catch (error) {
            if (error instanceof DOMException && error.name === 'QuotaExceededError') {
              console.warn('localStorage quota exceeded, skipping sync')
            } else {
              console.warn('Failed to sync to localStorage:', error)
            }
          }
        }
      }
      
      return result
    } catch (error) {
      console.error('Storage updatePost failed:', error)
      return false
    }
  }

  /**
   * Get storage usage info
   */
  static async getStorageInfo(): Promise<{ used: number; available: number; percentage: number; storageType: string }> {
    try {
      return await this.hybridStorage.getStorageInfo()
    } catch (error) {
      console.error('Storage getStorageInfo failed:', error)
      return { used: 0, available: 0, percentage: 0, storageType: 'unknown' }
    }
  }

  /**
   * Clear all storage data
   */
  static clearAll(): void {
    localStorage.clear()
    // Note: IndexedDB data will be cleared on next app restart
    console.log('Storage cleared. IndexedDB data will be cleared on next restart.')
  }

  /**
   * Clear all posts from all users
   */
  static async clearAllPosts(): Promise<boolean> {
    try {
      // Clear localStorage
      localStorage.clear()
      
      // Clear IndexedDB posts if available
      await this.hybridStorage.clearAllPosts()
      
      console.log('All posts from all users have been cleared successfully.')
      return true
    } catch (error) {
      console.error('Failed to clear all posts:', error)
      return false
    }
  }

  /**
   * Get current storage type
   */
  static getCurrentStorageType(): string {
    return this.hybridStorage.getCurrentStorageType()
  }

  /**
   * Force fallback to localStorage (for testing)
   */
  static forceLocalStorageFallback(): void {
    this.hybridStorage.forceLocalStorageFallback()
  }
}
