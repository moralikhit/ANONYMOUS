'use client'

import { useState } from 'react'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { IssueStatus, Post } from '@/types'
import { useToast } from '@/hooks/use-toast'
import { StorageManager } from '@/utils/storage-manager'
import { StorageEventManager } from '@/utils/storage-event-manager'

interface StatusSelectorProps {
  post: Post
  onStatusUpdate?: () => void
}

export function StatusSelector({ post, onStatusUpdate }: StatusSelectorProps) {
  const [isUpdating, setIsUpdating] = useState(false)
  const { toast } = useToast()

  const updatePostStatus = async (newStatus: IssueStatus) => {
    setIsUpdating(true)
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300))
      
      // Update the specific post
      const updatedPost = { ...post, status: newStatus }
      const success = await StorageManager.updatePost(updatedPost)
      
      if (!success) {
        throw new Error('Failed to update post status')
      }
      
      // Use debounced event manager for cross-tab sync
      await StorageEventManager.dispatchDebouncedEvent()
      
      toast({
        title: 'Status Updated',
        description: `Issue status changed to ${newStatus}`,
      })
      
      // Trigger parent refresh
      onStatusUpdate?.()
    } catch {
      toast({
        title: 'Update Failed',
        description: 'Failed to update issue status. Please try again.',
        variant: 'destructive'
      })
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">Status:</span>
      <Select
        value={post.status}
        onValueChange={(value: IssueStatus) => updatePostStatus(value)}
        disabled={isUpdating}
      >
        <SelectTrigger className="w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="posted">Posted</SelectItem>
          <SelectItem value="working">Working</SelectItem>
          <SelectItem value="resolved">Resolved</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
