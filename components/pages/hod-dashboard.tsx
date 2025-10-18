'use client'

import { useEffect, useState, useRef, useCallback, lazy, Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { Trash2, AlertCircle, Shield } from 'lucide-react'
import { StatusBadge } from '@/components/shared/StatusBadge'
import type { User, Post } from '@/types'
import { useToast } from '@/hooks/use-toast'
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

interface HODDashboardProps {
  user: User
}

export default function HODDashboard({ user: _user }: HODDashboardProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [dialogImg, setDialogImg] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [imgOffset, setImgOffset] = useState({ x: 0, y: 0 })
  const imgRef = useRef<HTMLImageElement>(null)
  const lastPos = useRef<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const { toast } = useToast()

  // Reset zoom & pan when image/dialog closes/opens
  useEffect(() => {
    setZoom(1)
    setImgOffset({ x: 0, y: 0 })
    setIsDragging(false)
  }, [dialogImg])

  // Load posts from hybrid storage
  const loadPosts = useCallback(async () => {
    // SSR safety check
    if (typeof window === 'undefined') {
      setPosts([])
      return
    }
    
    try {
      const stored = await StorageManager.getItem('posts')
      const posts = stored ? JSON.parse(stored) as Post[] : []
      setPosts(posts)
    } catch (error) {
      console.error('Failed to load posts:', error)
      setPosts([])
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

  // Delete post function (HOD can delete ANY post)
  const deletePost = async (postId: number) => {
    if (!confirm('Are you sure you want to delete this post? As HOD, you can delete any post.')) return

    try {
      const success = await StorageManager.deletePost(postId)
      if (success) {
        // Update local state immediately for better UX
        const updatedPosts = posts.filter(post => post.id !== postId)
        setPosts(updatedPosts)
        
        // Use debounced event manager for cross-tab sync
        await StorageEventManager.dispatchDebouncedEvent()
      } else {
        throw new Error('Failed to delete post')
      }

      toast({
        title: 'Post Deleted',
        description: 'The post has been successfully deleted.',
      })
    } catch {
      toast({
        title: 'Delete Failed',
        description: 'Failed to delete the post. Please try again.',
        variant: 'destructive'
      })
    }
  }

  return (
    <div className="w-full px-8 py-12">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-8 h-8 text-orange-600" />
          <h1 className="text-3xl font-bold text-foreground">HOD Dashboard</h1>
        </div>
        <p className="text-muted-foreground">
          Monitor campus issues and manage posts with administrative privileges
        </p>
        <div className="mt-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-sm text-orange-800">
            <strong>HOD variant:</strong> You can delete any post and have full administrative access.
          </p>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">No posts to show</p>
          <p className="text-muted-foreground text-sm mt-2">Issues will appear here when students report them</p>
        </div>
      ) : (
        <div className="space-y-8">
          {posts.map(post => (
            <div
              key={post.id}
              className="bg-card border border-border/30 rounded-lg p-8 warm-shadow"
            >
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
                <div className="flex items-center gap-3">
                  <StatusBadge status={post.status} />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deletePost(post.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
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
          ))}
        </div>
      )}
    </div>
  )
}
