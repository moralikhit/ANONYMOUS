'use client'

import { useEffect, useState, useCallback } from 'react'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { StatusSelector } from '@/components/shared/StatusSelector'
import { Bell, AlertCircle, Clock, TrendingUp, CheckCircle } from 'lucide-react'
import type { User, Post, IssueStatus } from '@/types'
import { StorageManager } from '@/utils/storage-manager'
import { StorageEventManager } from '@/utils/storage-event-manager'

interface NotificationsPageProps {
  user: User
}

interface Statistics {
  total: number
  posted: number
  working: number
  resolved: number
}

export default function NotificationsPage({ user }: NotificationsPageProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    posted: 0,
    working: 0,
    resolved: 0
  })

  // Calculate statistics from posts
  const calculateStatistics = (posts: Post[]): Statistics => {
    return {
      total: posts.length,
      posted: posts.filter(p => p.status === 'posted').length,
      working: posts.filter(p => p.status === 'working').length,
      resolved: posts.filter(p => p.status === 'resolved').length
    }
  }

  // Load posts from hybrid storage
  const loadPosts = useCallback(async () => {
    // SSR safety check
    if (typeof window === 'undefined') {
      setPosts([])
      setStatistics({ total: 0, posted: 0, working: 0, resolved: 0 })
      return
    }
    
    try {
      const stored = await StorageManager.getItem('posts')
      const posts = stored ? JSON.parse(stored) as Post[] : []
      setPosts(posts)
      setStatistics(calculateStatistics(posts))
    } catch (error) {
      console.error('Failed to load posts:', error)
      setPosts([])
      setStatistics({ total: 0, posted: 0, working: 0, resolved: 0 })
    }
  }, [])

  // Load posts on mount and listen for storage changes
  useEffect(() => {
    loadPosts()

    // Listen for storage events (real-time updates)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'posts') {
        loadPosts()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      StorageEventManager.cleanup()
    }
  }, [loadPosts])

  // Get posts grouped by status
  const getPostsByStatus = (status: IssueStatus) => {
    return posts.filter(post => post.status === status)
  }

  // Department users see all issues as notifications
  if (user.role === 'department') {
    return (
      <div className="w-full px-8 py-12">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Bell className="w-8 h-8 text-green-600" />
            <h1 className="text-3xl font-bold text-foreground">Issue Notifications</h1>
          </div>
          <p className="text-muted-foreground">
            All campus issues that need your attention
          </p>
        </div>

        {/* Statistics Panel */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-card border border-border/30 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Bell className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{statistics.total}</p>
                <p className="text-sm text-muted-foreground">Total Issues</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/30 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{statistics.posted}</p>
                <p className="text-sm text-muted-foreground">New Issues</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/30 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-600">{statistics.working}</p>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/30 rounded-lg p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{statistics.resolved}</p>
                <p className="text-sm text-muted-foreground">Resolved</p>
              </div>
            </div>
          </div>
        </div>

        {/* New Issues (Posted) - Most Important */}
        {getPostsByStatus('posted').length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              New Issues Requiring Attention ({getPostsByStatus('posted').length})
            </h2>
            <div className="space-y-4">
              {getPostsByStatus('posted').map(post => (
                <div key={post.id} className="bg-red-50 border border-red-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={post.avatar}
                        alt={post.author}
                        className="w-10 h-10 rounded-full border border-border/20"
                      />
                      <div>
                        <h4 className="font-semibold text-foreground">{post.author}</h4>
                        <p className="text-sm text-muted-foreground">{post.timestamp}</p>
                      </div>
                    </div>
                    <StatusSelector post={post} onStatusUpdate={loadPosts} />
                  </div>
                  
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {post.title}
                  </h3>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    {post.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Working Issues */}
        {getPostsByStatus('working').length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              Issues In Progress ({getPostsByStatus('working').length})
            </h2>
            <div className="space-y-4">
              {getPostsByStatus('working').map(post => (
                <div key={post.id} className="bg-orange-50 border border-orange-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={post.avatar}
                        alt={post.author}
                        className="w-10 h-10 rounded-full border border-border/20"
                      />
                      <div>
                        <h4 className="font-semibold text-foreground">{post.author}</h4>
                        <p className="text-sm text-muted-foreground">{post.timestamp}</p>
                      </div>
                    </div>
                    <StatusSelector post={post} onStatusUpdate={loadPosts} />
                  </div>
                  
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {post.title}
                  </h3>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    {post.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resolved Issues */}
        {getPostsByStatus('resolved').length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Recently Resolved ({getPostsByStatus('resolved').length})
            </h2>
            <div className="space-y-4">
              {getPostsByStatus('resolved').map(post => (
                <div key={post.id} className="bg-green-50 border border-green-200 rounded-lg p-6 opacity-75">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={post.avatar}
                        alt={post.author}
                        className="w-10 h-10 rounded-full border border-border/20"
                      />
                      <div>
                        <h4 className="font-semibold text-foreground">{post.author}</h4>
                        <p className="text-sm text-muted-foreground">{post.timestamp}</p>
                      </div>
                    </div>
                    <StatusBadge status={post.status} />
                  </div>
                  
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {post.title}
                  </h3>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    {post.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {posts.length === 0 && (
          <div className="text-center py-20">
            <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No issues to show</p>
            <p className="text-muted-foreground text-sm mt-2">Issues will appear here when students report them</p>
          </div>
        )}
      </div>
    )
  }

  // Students and HODs see empty notifications
  return (
    <div className="w-full px-8 py-12">
      <div className="text-center py-12">
        <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground text-lg">
          No notifications to show
        </p>
        <p className="text-muted-foreground text-sm mt-2">
          You&apos;ll receive notifications about issue updates here
        </p>
      </div>
    </div>
  )
}
