'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import Image from 'next/image'

interface ImageViewerProps {
  isOpen: boolean
  src: string
  alt?: string
  onClose: () => void
}

export function ImageViewer({ isOpen, src, alt, onClose }: ImageViewerProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0" aria-describedby={undefined}>
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="flex items-center justify-between">
            <span>{alt || 'Image Viewer'}</span>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        <div className="relative w-full h-[70vh] overflow-hidden">
          <Image
            src={src}
            alt={alt || 'Zoomed image'}
            fill
            className="object-contain"
            onClick={onClose}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
