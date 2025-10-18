'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { StorageManager } from '@/utils/storage-manager'
import { Trash2, AlertTriangle } from 'lucide-react'

export default function StorageCleanupButton() {
  const [isClearing, setIsClearing] = useState(false)
  const { toast } = useToast()

  const handleClearStorage = async () => {
    if (!confirm('Are you sure you want to clear all stored posts from all users? This action cannot be undone.')) {
      return
    }

    setIsClearing(true)
    try {
      const success = await StorageManager.clearAllPosts()
      
      if (success) {
        toast({
          title: 'All Posts Cleared',
          description: 'All posts from all users have been cleared successfully.',
          variant: 'translucent',
        })
        
        // Reload the page to refresh the data
        setTimeout(() => {
          window.location.reload()
        }, 1000)
      } else {
        throw new Error('Failed to clear posts')
      }
    } catch (error) {
      toast({
        title: 'Clear Failed',
        description: 'Failed to clear all posts. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsClearing(false)
    }
  }

  const getStorageInfo = () => {
    const info = StorageManager.getStorageInfo()
    return {
      percentage: Math.round(info.percentage),
      isHigh: info.percentage > 70
    }
  }

  const storageInfo = getStorageInfo()

  return (
    <div className="flex items-center gap-2">
      {storageInfo.isHigh && (
        <div className="flex items-center gap-1 text-orange-600 text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>Storage: {storageInfo.percentage}% full</span>
        </div>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={handleClearStorage}
        disabled={isClearing}
        className="text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="w-4 h-4 mr-2" />
        {isClearing ? 'Clearing...' : 'Clear Storage'}
      </Button>
    </div>
  )
}
