'use client'

import { useEffect, useState, useRef, useCallback, lazy, Suspense } from 'react'
import { StatusSelector } from '@/components/shared/StatusSelector'
import { Users, AlertCircle, TrendingUp, CheckCircle, Clock, FileText } from 'lucide-react'
import type { User, Post, IssueStatus } from '@/types'
import { StorageManager } from '@/utils/storage-manager'
import { StorageEventManager } from '@/utils/storage-event-manager'

// Dynamic imports for better code splitting
const Dialog = lazy(() =>
  import('@/components/ui/dialog').then(mod => ({ default: mod.Dialog }))
)
const DialogContent = lazy(() =>
  import('@/components/ui/dialog').then(mod => ({ default: mod.DialogContent }))
)
const DialogTitle = lazy(() =>
  import('@/components/ui/dialog').then(mod => ({ default: mod.DialogTitle }))
)

interface DepartmentDashboardProps {
  user: User
}

interface Statistics {
  total: number
  posted: number
  working: number
  resolved: number
}

export default function DepartmentDashboard({ user }: DepartmentDashboardProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [statistics, setStatistics] = useState<Statistics>({
    total: 0,
    posted: 0,
    working: 0,
    resolved: 0
  })
  const [dialogImg, setDialogImg] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [imgOffset, setImgOffset] = useState({ x: 0, y: 0 })
  const imgRef = useRef<HTMLImageElement>(null)
  const lastPos = useRef<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // Reset zoom & pan when image/dialog closes/opens
  useEffect(() => {
    setZoom(1)
    setImgOffset({ x: 0, y: 0 })
    setIsDragging(false)
  }, [dialogImg])

  // Calculate statistics from posts
  const calculateStatistics = (posts: Post[]): Statistics => {
    return {
      total: posts.length,
      posted: posts.filter(p => p.status === 'posted').length,
      working: posts.filter(p => p.status === 'working').length,
      resolved: posts.filter(p => p.status === 'resolved').length
    }
  }

  // Load posts from localStorage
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

  // Mouse wheel for zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    setZoom(z => {
      const next = Math.max(1, Math.min(z + (e.deltaY < 0 ? 0.15 : -0.15), 4))
      return next
    })
    e.preventDefault()
  }, [])

  // Drag to pan
  const handleImgPointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (zoom === 1) return
    setIsDragging(true)
    imgRef.current?.setPointerCapture(e.pointerId)
    lastPos.current = { x: e.clientX, y: e.clientY }
  }

  const handleImgPointerUp = () => {
    lastPos.current = null
    setIsDragging(false)
  }

  // Get posts grouped by status
  const getPostsByStatus = (status: IssueStatus) => {
    return posts.filter(post => post.status === status)
  }

  return (
    <div className="w-full px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Users className="w-8 h-8 text-green-600" />
          <h1 className="text-3xl font-bold text-foreground">Department Dashboard</h1>
        </div>
        <p className="text-muted-foreground">
          Manage campus issues and update their status for {user.department} department
        </p>
        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm text-green-800">
            <strong>Department variant:</strong> You can update issue status and monitor all campus issues.
          </p>
        </div>
      </div>

      {/* Statistics Panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-card border border-border/30 rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600" />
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
              <p className="text-sm text-muted-foreground">Posted</p>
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
              <p className="text-sm text-muted-foreground">Working</p>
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

      {/* Posts by Status */}
      {posts.length === 0 ? (
        <div className="text-center py-20">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">No issues to manage</p>
          <p className="text-muted-foreground text-sm mt-2">Issues will appear here when students report them</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Posted Issues */}
          {getPostsByStatus('posted').length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                Posted Issues ({getPostsByStatus('posted').length})
              </h2>
              <div className="space-y-6">
                {getPostsByStatus('posted').map(post => (
                  <div key={post.id} className="bg-card border border-border/30 rounded-lg p-8 warm-shadow">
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

                    {post.images && post.images.length > 0 && (
                      <div className="flex gap-4 mb-6 overflow-x-auto pb-2">
                        {post.images.slice(0, 5).map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`post image ${idx + 1}`}
                            className="w-24 h-24 object-cover rounded-lg border border-border/20 flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => setDialogImg(img)}
                          />
                        ))}
                      </div>
                    )}
                    
                    <h3 className="text-xl font-semibold text-foreground mb-4">
                      {post.title}
                    </h3>
                    <p className="text-base text-muted-foreground mb-4 leading-relaxed">
                      {post.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Working Issues */}
          {getPostsByStatus('working').length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-600" />
                Working Issues ({getPostsByStatus('working').length})
              </h2>
              <div className="space-y-6">
                {getPostsByStatus('working').map(post => (
                  <div key={post.id} className="bg-card border border-border/30 rounded-lg p-8 warm-shadow">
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

                    {post.images && post.images.length > 0 && (
                      <div className="flex gap-4 mb-6 overflow-x-auto pb-2">
                        {post.images.slice(0, 5).map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`post image ${idx + 1}`}
                            className="w-24 h-24 object-cover rounded-lg border border-border/20 flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => setDialogImg(img)}
                          />
                        ))}
                      </div>
                    )}
                    
                    <h3 className="text-xl font-semibold text-foreground mb-4">
                      {post.title}
                    </h3>
                    <p className="text-base text-muted-foreground mb-4 leading-relaxed">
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
                Resolved Issues ({getPostsByStatus('resolved').length})
              </h2>
              <div className="space-y-6">
                {getPostsByStatus('resolved').map(post => (
                  <div key={post.id} className="bg-card border border-border/30 rounded-lg p-8 warm-shadow opacity-75">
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

                    {post.images && post.images.length > 0 && (
                      <div className="flex gap-4 mb-6 overflow-x-auto pb-2">
                        {post.images.slice(0, 5).map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`post image ${idx + 1}`}
                            className="w-24 h-24 object-cover rounded-lg border border-border/20 flex-shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => setDialogImg(img)}
                          />
                        ))}
                      </div>
                    )}
                    
                    <h3 className="text-xl font-semibold text-foreground mb-4">
                      {post.title}
                    </h3>
                    <p className="text-base text-muted-foreground mb-4 leading-relaxed">
                      {post.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Image viewer dialog */}
      <Suspense
        fallback={
          <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
            <div className="text-white">Loading...</div>
          </div>
        }
      >
        <Dialog
          open={!!dialogImg}
          onOpenChange={open => !open && setDialogImg(null)}
        >
          <DialogContent showCloseButton={false} className="border-0 outline-none shadow-none p-0 bg-transparent" aria-describedby={undefined}>
            <DialogTitle className="sr-only">
              Full Image Preview
            </DialogTitle>
            {dialogImg && (
              <img
                src={dialogImg}
                alt="full preview"
                ref={imgRef}
                className={`max-h-[60vh] max-w-full object-contain mx-auto block rounded shadow select-none ${zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'}`}
                style={{
                  transform: `scale(${zoom}) translate(${imgOffset.x / zoom}px,${imgOffset.y / zoom}px)`,
                }}
                onWheel={handleWheel}
                onPointerDown={handleImgPointerDown}
                onPointerMove={e => {
                  if (!isDragging || zoom === 1) return
                  const last = lastPos.current
                  if (!last) return
                  setImgOffset(off => ({
                    x: off.x + (e.clientX - last.x),
                    y: off.y + (e.clientY - last.y),
                  }))
                  lastPos.current = { x: e.clientX, y: e.clientY }
                }}
                onPointerUp={handleImgPointerUp}
                draggable={false}
              />
            )}
          </DialogContent>
        </Dialog>
      </Suspense>
    </div>
  )
}
