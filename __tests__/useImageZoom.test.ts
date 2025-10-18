import { renderHook, act } from '@testing-library/react'
import { useImageZoom } from '@/hooks/use-image-zoom'

describe('useImageZoom', () => {
  it('should initialize with closed state', () => {
    const { result } = renderHook(() => useImageZoom())

    expect(result.current.isOpen).toBe(false)
    expect(result.current.src).toBe('')
    expect(result.current.alt).toBe('')
  })

  it('should open zoom with provided src and alt', () => {
    const { result } = renderHook(() => useImageZoom())

    act(() => {
      result.current.openZoom('test-image.jpg', 'Test Image')
    })

    expect(result.current.isOpen).toBe(true)
    expect(result.current.src).toBe('test-image.jpg')
    expect(result.current.alt).toBe('Test Image')
  })

  it('should open zoom with src only', () => {
    const { result } = renderHook(() => useImageZoom())

    act(() => {
      result.current.openZoom('test-image.jpg')
    })

    expect(result.current.isOpen).toBe(true)
    expect(result.current.src).toBe('test-image.jpg')
    expect(result.current.alt).toBe('')
  })

  it('should close zoom', () => {
    const { result } = renderHook(() => useImageZoom())

    // First open the zoom
    act(() => {
      result.current.openZoom('test-image.jpg', 'Test Image')
    })

    expect(result.current.isOpen).toBe(true)

    // Then close it
    act(() => {
      result.current.closeZoom()
    })

    expect(result.current.isOpen).toBe(false)
    expect(result.current.src).toBe('')
    expect(result.current.alt).toBe('')
  })
})
