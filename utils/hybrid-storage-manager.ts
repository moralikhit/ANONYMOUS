/**
 * Hybrid Storage Manager
 * Combines IndexedDB and localStorage with automatic fallback
 */

import type { Post } from '@/types'
import { IndexedDBManager } from './indexeddb-manager'

export class HybridStorageManager {
  private indexedDB = new IndexedDBManager()
  private useIndexedDB = false
  private initialized = false

  async init(): Promise<void> {
    if (this.initialized) return

    try {
      // Check if IndexedDB is available and working
      await this.indexedDB.init()
      this.useIndexedDB = true
      
      // Migrate existing data from localStorage
      await this.indexedDB.migrateFromLocalStorage()
      
      console.log('HybridStorage: Using IndexedDB for storage')
    } catch (error) {
      console.warn('HybridStorage: IndexedDB not available, falling back to localStorage:', error)
      this.useIndexedDB = false
    }
    
    this.initialized = true
  }

  async savePosts(posts: Post[]): Promise<boolean> {
    await this.init()

    if (this.useIndexedDB) {
      try {
        const result = await this.indexedDB.savePosts(posts)
        console.log(`HybridStorage: Saved ${posts.length} posts to IndexedDB`)
        return result
      } catch (error) {
        console.warn('HybridStorage: IndexedDB save failed, falling back to localStorage:', error)
        this.useIndexedDB = false
      }
    }
    
    // Fallback to localStorage with quota management
    try {
      const data = JSON.stringify(posts)
      const dataSize = new Blob([data]).size
      
      // Check if data is too large for localStorage
      if (dataSize > 4 * 1024 * 1024) { // 4MB limit
        throw new Error('Data too large for localStorage. Please remove some images or clear old posts.')
      }
      
      localStorage.setItem('posts', data)
      console.log(`HybridStorage: Saved ${posts.length} posts to localStorage`)
      return true
    } catch (error) {
      console.error('HybridStorage: Both IndexedDB and localStorage failed:', error)
      return false
    }
  }

  async loadPosts(): Promise<Post[]> {
    await this.init()

    if (this.useIndexedDB) {
      try {
        const posts = await this.indexedDB.loadPosts()
        console.log(`HybridStorage: Loaded ${posts.length} posts from IndexedDB`)
        return posts
      } catch (error) {
        console.warn('HybridStorage: IndexedDB load failed, falling back to localStorage:', error)
        this.useIndexedDB = false
      }
    }
    
    // Fallback to localStorage
    try {
      const posts = JSON.parse(localStorage.getItem('posts') || '[]')
      console.log(`HybridStorage: Loaded ${posts.length} posts from localStorage`)
      return posts
    } catch (error) {
      console.error('HybridStorage: Failed to load posts:', error)
      return []
    }
  }

  async addPost(post: Post): Promise<boolean> {
    await this.init()

    if (this.useIndexedDB) {
      try {
        const result = await this.indexedDB.addPost(post)
        console.log(`HybridStorage: Added post ${post.id} to IndexedDB`)
        return result
      } catch (error) {
        console.warn('HybridStorage: IndexedDB add failed, falling back to localStorage:', error)
        this.useIndexedDB = false
      }
    }
    
    // Fallback to localStorage
    try {
      const existingPosts = JSON.parse(localStorage.getItem('posts') || '[]')
      const newPosts = [post, ...existingPosts]
      return await this.savePosts(newPosts)
    } catch (error) {
      console.error('HybridStorage: Failed to add post:', error)
      return false
    }
  }

  async deletePost(postId: number): Promise<boolean> {
    await this.init()

    if (this.useIndexedDB) {
      try {
        const result = await this.indexedDB.deletePost(postId)
        console.log(`HybridStorage: Deleted post ${postId} from IndexedDB`)
        return result
      } catch (error) {
        console.warn('HybridStorage: IndexedDB delete failed, falling back to localStorage:', error)
        this.useIndexedDB = false
      }
    }
    
    // Fallback to localStorage
    try {
      const existingPosts = JSON.parse(localStorage.getItem('posts') || '[]')
      const filteredPosts = existingPosts.filter((post: Post) => post.id !== postId)
      return await this.savePosts(filteredPosts)
    } catch (error) {
      console.error('HybridStorage: Failed to delete post:', error)
      return false
    }
  }

  async updatePost(post: Post): Promise<boolean> {
    await this.init()

    if (this.useIndexedDB) {
      try {
        const result = await this.indexedDB.updatePost(post)
        console.log(`HybridStorage: Updated post ${post.id} in IndexedDB`)
        return result
      } catch (error) {
        console.warn('HybridStorage: IndexedDB update failed, falling back to localStorage:', error)
        this.useIndexedDB = false
      }
    }
    
    // Fallback to localStorage
    try {
      const existingPosts = JSON.parse(localStorage.getItem('posts') || '[]')
      const updatedPosts = existingPosts.map((p: Post) => p.id === post.id ? post : p)
      return await this.savePosts(updatedPosts)
    } catch (error) {
      console.error('HybridStorage: Failed to update post:', error)
      return false
    }
  }

  async getStorageInfo(): Promise<{ used: number; available: number; percentage: number; storageType: string }> {
    await this.init()

    if (this.useIndexedDB) {
      try {
        const info = await this.indexedDB.getStorageInfo()
        return { ...info, storageType: 'IndexedDB' }
      } catch (error) {
        console.warn('HybridStorage: Failed to get IndexedDB storage info:', error)
      }
    }
    
    // Fallback to localStorage info
    try {
      const posts = JSON.parse(localStorage.getItem('posts') || '[]')
      const used = JSON.stringify(posts).length
      const maxSize = 5 * 1024 * 1024 // 5MB estimate for localStorage
      const percentage = (used / maxSize) * 100
      
      return {
        used,
        available: maxSize - used,
        percentage: Math.min(percentage, 100),
        storageType: 'localStorage'
      }
    } catch (error) {
      console.error('HybridStorage: Failed to get storage info:', error)
      return { used: 0, available: 0, percentage: 0, storageType: 'unknown' }
    }
  }

  // Force fallback to localStorage (for testing or if IndexedDB has issues)
  forceLocalStorageFallback(): void {
    console.log('HybridStorage: Forcing localStorage fallback')
    this.useIndexedDB = false
  }

  // Get current storage type
  getCurrentStorageType(): string {
    return this.useIndexedDB ? 'IndexedDB' : 'localStorage'
  }

  /**
   * Clear all posts from storage
   */
  async clearAllPosts(): Promise<boolean> {
    try {
      await this.init()
      
      if (this.useIndexedDB) {
        // Clear IndexedDB posts
        await this.indexedDB.clearAllPosts()
        console.log('HybridStorage: Cleared all posts from IndexedDB')
      }
      
      // Clear localStorage posts
      localStorage.removeItem('posts')
      console.log('HybridStorage: Cleared all posts from localStorage')
      
      return true
    } catch (error) {
      console.error('HybridStorage: Failed to clear all posts:', error)
      return false
    }
  }
}
