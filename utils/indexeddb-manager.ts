/**
 * IndexedDB Manager
 * Handles IndexedDB operations for posts storage
 */

import type { Post } from '@/types'

export class IndexedDBManager {
  private dbName = 'CampusHubDB'
  private version = 1
  private db: IDBDatabase | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version)
      
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        
        // Create posts store
        if (!db.objectStoreNames.contains('posts')) {
          const postsStore = db.createObjectStore('posts', { keyPath: 'id' })
          postsStore.createIndex('timestamp', 'timestamp', { unique: false })
          postsStore.createIndex('status', 'status', { unique: false })
          postsStore.createIndex('authorEmail', 'authorEmail', { unique: false })
        }
      }
    })
  }

  async savePosts(posts: Post[]): Promise<boolean> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['posts'], 'readwrite')
      const store = transaction.objectStore('posts')
      
      // Clear existing posts
      const clearRequest = store.clear()
      clearRequest.onsuccess = () => {
        // Add new posts
        let completed = 0
        let hasError = false
        
        if (posts.length === 0) {
          resolve(true)
          return
        }
        
        posts.forEach(post => {
          const request = store.add(post)
          request.onsuccess = () => {
            completed++
            if (completed === posts.length && !hasError) {
              resolve(true)
            }
          }
          request.onerror = () => {
            hasError = true
            reject(request.error)
          }
        })
      }
      clearRequest.onerror = () => reject(clearRequest.error)
    })
  }

  async loadPosts(): Promise<Post[]> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['posts'], 'readonly')
      const store = transaction.objectStore('posts')
      const request = store.getAll()
      
      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })
  }

  async addPost(post: Post): Promise<boolean> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['posts'], 'readwrite')
      const store = transaction.objectStore('posts')
      const request = store.add(post)
      
      request.onsuccess = () => resolve(true)
      request.onerror = () => reject(request.error)
    })
  }

  async deletePost(postId: number): Promise<boolean> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['posts'], 'readwrite')
      const store = transaction.objectStore('posts')
      const request = store.delete(postId)
      
      request.onsuccess = () => resolve(true)
      request.onerror = () => reject(request.error)
    })
  }

  async updatePost(post: Post): Promise<boolean> {
    if (!this.db) await this.init()
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['posts'], 'readwrite')
      const store = transaction.objectStore('posts')
      const request = store.put(post)
      
      request.onsuccess = () => resolve(true)
      request.onerror = () => reject(request.error)
    })
  }

  // Migration from localStorage
  async migrateFromLocalStorage(): Promise<void> {
    try {
      const existingPosts = JSON.parse(localStorage.getItem('posts') || '[]')
      if (existingPosts.length > 0) {
        await this.savePosts(existingPosts)
        console.log(`Migrated ${existingPosts.length} posts to IndexedDB`)
      }
    } catch (error) {
      console.error('Migration failed:', error)
    }
  }

  // Get storage usage info
  async getStorageInfo(): Promise<{ used: number; available: number; percentage: number }> {
    try {
      const posts = await this.loadPosts()
      const dataSize = JSON.stringify(posts).length
      
      // IndexedDB typically has much larger limits (hundreds of MB)
      const maxSize = 100 * 1024 * 1024 // 100MB estimate
      const percentage = (dataSize / maxSize) * 100
      
      return {
        used: dataSize,
        available: maxSize - dataSize,
        percentage: Math.min(percentage, 100)
      }
    } catch (error) {
      console.error('Failed to get storage info:', error)
      return { used: 0, available: 0, percentage: 0 }
    }
  }

  /**
   * Clear all posts from IndexedDB
   */
  async clearAllPosts(): Promise<boolean> {
    try {
      await this.init()
      
      const transaction = this.db.transaction(['posts'], 'readwrite')
      const store = transaction.objectStore('posts')
      
      // Clear all posts
      await new Promise<void>((resolve, reject) => {
        const request = store.clear()
        request.onsuccess = () => resolve()
        request.onerror = () => reject(request.error)
      })
      
      console.log('IndexedDB: All posts cleared successfully')
      return true
    } catch (error) {
      console.error('IndexedDB: Failed to clear all posts:', error)
      return false
    }
  }
}
