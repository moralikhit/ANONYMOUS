'use client'

import type React from 'react'
// import { useEffect } from "react"

import { Button } from '@/components/ui/button'
import { useState, useRef } from 'react'
import {
  AlertCircle,
  TrendingUp,
  Upload,
  X,
  Image as ImageIcon,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { StorageManager } from '@/utils/storage-manager'

import type { User, Post } from '@/types'

interface PostPageProps {
  user: User
}

export default function PostPage({ user: _user }: PostPageProps) {
  const [formData, setFormData] = useState({
    images: [] as File[],
    roomNo: '',
    description: '',
  })

  // const [_submitted, _setSubmitted] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [imageLimitMessage, setImageLimitMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const descriptionLength = formData.description.length
  const descriptionValid = descriptionLength >= 20 && descriptionLength <= 1000
  const roomValid = formData.roomNo !== ''

  const isFormValid = roomValid && descriptionValid

  const handleImageUpload = (files: FileList | null) => {
    if (files) {
      const newImages = Array.from(files).filter(file =>
        file.type.startsWith('image/')
      )
      if (formData.images.length + newImages.length > 5) {
        setImageLimitMessage('You have reached the limit of images uploads')
        setTimeout(() => setImageLimitMessage(''), 3000)
      }
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...newImages].slice(0, 5), // Max 5 images
      }))
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    handleImageUpload(e.dataTransfer.files)
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items
    if (items) {
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile()
          if (file) {
            setFormData(prev => ({
              ...prev,
              images: [...prev.images, file].slice(0, 5),
            }))
          }
        }
      }
    }
  }

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  // Optimized base64 conversion with memory management
  const filesToBase64 = (files: File[]): Promise<string[]> => {
    return Promise.all(
      files.map(
        file =>
          new Promise<string>((resolve, reject) => {
            // Limit file size to prevent memory issues (5MB max)
            if (file.size > 5 * 1024 * 1024) {
              reject(new Error('File too large. Maximum size is 5MB.'))
              return
            }

            const reader = new FileReader()
            reader.onload = () => {
              const result = reader.result as string
              // Clear reader to free memory
              reader.abort()
              resolve(result)
            }
            reader.onerror = () => {
              reader.abort()
              reject(new Error('Failed to read file'))
            }
            reader.readAsDataURL(file)
          })
      )
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isFormValid) {
      setLoading(true)
      try {
        // Force minimum visible spinner time
        const minDelay = new Promise(resolve => setTimeout(resolve, 1000))
        // Convert images to base64 strings for storage
        const imageStrings = await filesToBase64(formData.images)
        const newPost: Post = {
          id: Date.now(),
          author: _user?.name || 'Anonymous',
          authorEmail: _user?.email || '',
          avatar: _user?.avatar || '/placeholder.svg',
          title: `Issue in room ${formData.roomNo}`,
          description: formData.description,
          images: imageStrings,
          timestamp: new Date().toLocaleString(),
          status: 'posted',
        }
        const success = await StorageManager.addPost(newPost)
        
        if (!success) {
          throw new Error('Failed to save post. Please try again or clear your browser data.')
        }
        await minDelay
        setLoading(false)
        // _setSubmitted(true);
        toast({
          title: 'Issue posted successfully!',
          description:
            'Your issue has been submitted and will be reviewed shortly.',
          variant: 'translucent',
        })
        setTimeout(() => {
          setFormData({ images: [], roomNo: '', description: '' })
          // _setSubmitted(false);
        }, 2000)
      } catch (error) {
        setLoading(false)
        toast({
          title: 'Error posting issue',
          description:
            error instanceof Error
              ? error.message
              : 'An error occurred while posting your issue.',
          variant: 'destructive',
        })
      }
    }
  }

  return (
    <div className="w-full px-8 py-12">
      {loading && (
        <div className="mb-8 p-6 bg-muted border border-border rounded-lg flex items-center gap-4">
          <span className="flex-shrink-0 w-5 h-5 rounded-full border-2 border-t-2 border-muted-foreground border-t-brand animate-spin"></span>
          <span className="text-lg text-muted-foreground">
            Posting your issue...
          </span>
        </div>
      )}
      {imageLimitMessage && (
        <div className="mb-4 p-4 bg-red-50 text-red-800 border border-red-200 rounded">
          {imageLimitMessage}
        </div>
      )}

      <div className="bg-background">
        <h2 className="text-3xl font-bold text-foreground mb-8">
          Report an Issue
        </h2>

        <form
          onSubmit={handleSubmit}
          className="space-y-8"
          onPaste={handlePaste}
        >
          {/* 1. Image Upload */}
          <div>
            <label className="block text-lg font-semibold text-foreground mb-4">
              Images (Optional)
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive
                  ? 'border-brand bg-brand/5'
                  : 'border-border hover:border-brand/50 hover:bg-brand/5'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={e => handleImageUpload(e.target.files)}
                className="hidden"
              />
              <div className="space-y-4">
                <div className="flex justify-center">
                  <Upload className="w-12 h-12 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-lg font-medium text-foreground">
                    Drop images here or click to upload
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Supports drag & drop, copy & paste, and file selection. Max
                    5 images.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Choose Files
                </Button>
              </div>
            </div>

            {/* Image Preview */}
            {formData.images.length > 0 && (
              <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                {formData.images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg border border-border"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 right-2 p-1 bg-destructive text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Room Number */}
          <div>
            <label className="block text-lg font-semibold text-foreground mb-4">
              Room Number *
            </label>
            <input
              type="text"
              placeholder="e.g., E-213, A-101, B-305..."
              value={formData.roomNo}
              onChange={e =>
                setFormData({ ...formData, roomNo: e.target.value })
              }
              className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand text-base"
              required
            />
          </div>

          {/* 3. Description */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-lg font-semibold text-foreground">
                Description *
              </label>
              <span
                className={`text-sm font-medium ${descriptionValid ? 'text-green-600' : 'text-muted-foreground'}`}
              >
                {descriptionLength}/1000
              </span>
            </div>
            <textarea
              placeholder="Provide detailed information about the issue..."
              value={formData.description}
              onChange={e =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={6}
              maxLength={1000}
              className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand resize-none text-base"
              required
            />
            {descriptionLength > 0 && !descriptionValid && (
              <div className="flex items-center gap-2 mt-2 text-sm text-destructive">
                <AlertCircle className="w-4 h-4" />
                Description must be between 20-1000 characters
              </div>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            disabled={!isFormValid}
            className="w-full bg-brand text-sidebar-foreground hover:bg-brand/90 font-semibold py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Issue Report
          </Button>
        </form>

        {/* Tips Section */}
        <div className="mt-12 p-6 bg-sidebar-accent/20 border border-brand rounded-lg">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-brand flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-base font-semibold text-foreground mb-3">
                Tips for better reports:
              </p>
              <ul className="text-sm text-foreground/70 space-y-2">
                <li>
                  • Include clear photos showing the issue from multiple angles
                </li>
                <li>• Use the correct room format (e.g., E-213, A-101)</li>
                <li>
                  • Describe what happened, when it started, and any safety
                  concerns
                </li>
                <li>
                  • Mention if the issue affects accessibility or daily
                  operations
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
