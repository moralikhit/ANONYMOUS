'use client'

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
// import { Badge } from "@/components/ui/badge"
import { useEffect, useState, useRef, useCallback, lazy, Suspense } from 'react'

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

// Post interface is now imported from types

import type { User, Post } from '@/types'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { StorageManager } from '@/utils/storage-manager'
import { StorageEventManager } from '@/utils/storage-event-manager'

interface AccountPageProps {
  user: User
}

export default function AccountPage({ user }: AccountPageProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [dialogImg, setDialogImg] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)
  const [imgOffset, setImgOffset] = useState({ x: 0, y: 0 })
  const imgRef = useRef<HTMLImageElement>(null)
  const lastPos = useRef<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const { toast } = useToast()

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
      const allPosts = stored ? JSON.parse(stored) as Post[] : []
      setPosts(allPosts.filter(p => p.authorEmail === user?.email))
    } catch (error) {
      console.error('Failed to load posts:', error)
      setPosts([])
    }
  }, [user])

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

  // Delete post function
  const deletePost = async (postId: number) => {
    if (!confirm('Are you sure you want to delete this post?')) return

    try {
      const success = await StorageManager.deletePost(postId)
      if (success) {
        // Update local state with filtered posts
        const updatedPosts = posts.filter(post => post.id !== postId)
        setPosts(updatedPosts)
        
        // Dispatch event for cross-tab sync (other tabs need to know about deletion)
        await StorageEventManager.dispatchDebouncedEvent()
      } else {
        throw new Error('Failed to delete post')
      }

      toast({
        title: 'Post Deleted',
        description: 'Your post has been successfully deleted.',
      })
    } catch {
      toast({
        title: 'Delete Failed',
        description: 'Failed to delete the post. Please try again.',
        variant: 'destructive'
      })
    }
  }

  const handleWheel = useCallback((e: React.WheelEvent) => {
    setZoom(z => {
      const next = Math.max(1, Math.min(z + (e.deltaY < 0 ? 0.15 : -0.15), 4))
      return next
    })
    e.preventDefault()
  }, [])
  const handleImgPointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (zoom === 1) return
    setIsDragging(true)
    imgRef.current?.setPointerCapture(e.pointerId)
    lastPos.current = { x: e.clientX, y: e.clientY }
  }
  // const _handleImgPointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
  //   if (!isDragging || zoom === 1) return;
  //   setImgOffset(off => ({
  //     x: off.x + (e.clientX - lastPos.current!.x),
  //     y: off.y + (e.clientY - lastPos.current!.y),
  //   }))
  //   lastPos.current = { x: e.clientX, y: e.clientY }
  // }
  const handleImgPointerUp = () => {
    lastPos.current = null
    setIsDragging(false)
  }

  return (
    <div className="w-full px-8 py-12">
      {/* Profile Header */}
        <div className="bg-card border border-border/30 rounded-lg p-8 mb-8">
        <div className="flex items-start gap-8 flex-col md:flex-row">
          <Avatar className="w-28 h-28 border-4 border-brand">
            <AvatarImage
              src={user.avatar || '/placeholder.svg'}
              alt={user.name}
            />
            <AvatarFallback>
              {user.name
                .split(' ')
                .map((n: string) => n[0])
                .join('')}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="flex items-center gap-4 mb-4">
              <h1 className="text-heading-xl text-foreground">{user.name}</h1>
            </div>
            <div className="flex gap-3 flex-wrap"></div>
          </div>
        </div>
      </div>
      {/* User Posts */}
      {posts.length > 0 && (
        <div className="bg-card border border-border/30 rounded-lg p-8">
          <h2 className="text-xl font-bold text-foreground mb-6">Your Posts</h2>
          <div className="space-y-6">
            {posts.map(post => (
              <div
                key={post.id}
                className="border-b border-border pb-6 last:border-0"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-1 text-foreground">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {post.timestamp}
                    </p>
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
                  <div className="flex gap-2 mb-4 overflow-x-auto">
                    {post.images.slice(0, 5).map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt={`post image ${idx + 1}`}
                        className="w-20 h-20 object-cover rounded border border-border/20 flex-shrink-0 cursor-pointer"
                        onClick={() => setDialogImg(img)}
                      />
                    ))}
                  </div>
                )}
                
                <p className="text-sm text-muted-foreground leading-relaxed">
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
        </div>
      )}
    </div>
  )
}
