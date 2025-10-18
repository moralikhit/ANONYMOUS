'use client'

import { useState, useEffect } from 'react'
import { StorageManager } from '@/utils/storage-manager'
import { Button } from '@/components/ui/button'
import { Database, HardDrive, AlertTriangle } from 'lucide-react'

export default function StorageInfoPanel() {
  const [storageInfo, setStorageInfo] = useState<{
    used: number
    available: number
    percentage: number
    storageType: string
  } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadStorageInfo()
  }, [])

  const loadStorageInfo = async () => {
    try {
      const info = await StorageManager.getStorageInfo()
      setStorageInfo(info)
    } catch (error) {
      console.error('Failed to load storage info:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleClearStorage = async () => {
    if (!confirm('Are you sure you want to clear all stored posts? This action cannot be undone.')) {
      return
    }

    try {
      StorageManager.clearAll()
      await loadStorageInfo()
      alert('Storage cleared successfully!')
    } catch (error) {
      console.error('Failed to clear storage:', error)
      alert('Failed to clear storage. Please try again.')
    }
  }

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 animate-spin" />
          <span className="text-sm text-muted-foreground">Loading storage info...</span>
        </div>
      </div>
    )
  }

  if (!storageInfo) {
    return (
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="flex items-center gap-2 text-destructive">
          <AlertTriangle className="w-4 h-4" />
          <span className="text-sm">Failed to load storage info</span>
        </div>
      </div>
    )
  }

  const isHighUsage = storageInfo.percentage > 70
  const isIndexedDB = storageInfo.storageType === 'IndexedDB'

  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isIndexedDB ? (
            <Database className="w-4 h-4 text-blue-600" />
          ) : (
            <HardDrive className="w-4 h-4 text-orange-600" />
          )}
          <span className="text-sm font-medium">
            Storage: {storageInfo.storageType}
          </span>
        </div>
        {isHighUsage && (
          <div className="flex items-center gap-1 text-orange-600">
            <AlertTriangle className="w-3 h-3" />
            <span className="text-xs">High Usage</span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Used: {formatBytes(storageInfo.used)}</span>
          <span>Available: {formatBytes(storageInfo.available)}</span>
        </div>
        
        <div className="w-full bg-muted rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              isHighUsage ? 'bg-orange-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.min(storageInfo.percentage, 100)}%` }}
          />
        </div>
        
        <div className="text-xs text-center text-muted-foreground">
          {storageInfo.percentage.toFixed(1)}% used
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={loadStorageInfo}
          className="flex-1"
        >
          Refresh
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleClearStorage}
          className="flex-1 text-destructive hover:bg-destructive/10"
        >
          Clear All
        </Button>
      </div>

      {!isIndexedDB && (
        <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
          💡 Using localStorage fallback. For better performance and larger storage capacity, 
          IndexedDB is recommended but not available in this browser.
        </div>
      )}
    </div>
  )
}
