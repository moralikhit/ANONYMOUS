import { useState, useCallback } from 'react'

interface ImageZoomState {
  isOpen: boolean
  src: string
  alt?: string
}

export function useImageZoom() {
  const [state, setState] = useState<ImageZoomState>({
    isOpen: false,
    src: '',
    alt: '',
  })

  const openZoom = useCallback((src: string, alt?: string) => {
    setState({
      isOpen: true,
      src,
      alt: alt || '',
    })
  }, [])

  const closeZoom = useCallback(() => {
    setState({
      isOpen: false,
      src: '',
      alt: '',
    })
  }, [])

  return {
    ...state,
    openZoom,
    closeZoom,
  }
}
