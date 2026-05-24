import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import PrintTrigger from '@/app/events/[id]/ticket/PrintTrigger'

describe('PrintTrigger', () => {
  let printSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    vi.useFakeTimers()
    printSpy = vi.spyOn(window, 'print').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.useRealTimers()
    printSpy.mockRestore()
  })

  it('calls window.print() after 600ms when mounted', () => {
    render(<PrintTrigger />)
    expect(printSpy).not.toHaveBeenCalled()
    vi.advanceTimersByTime(600)
    expect(printSpy).toHaveBeenCalledTimes(1)
  })

  it('does not call window.print() before 600ms', () => {
    render(<PrintTrigger />)
    vi.advanceTimersByTime(599)
    expect(printSpy).not.toHaveBeenCalled()
  })

  it('renders nothing when showBar is not set', () => {
    const { container } = render(<PrintTrigger />)
    expect(container.firstChild).toBeNull()
  })

  it('renders the instruction bar when showBar=true', () => {
    render(<PrintTrigger showBar />)
    expect(screen.getByText('Your booking confirmation — save as PDF or print')).toBeInTheDocument()
  })

  it('bar contains a Save / Print button', () => {
    render(<PrintTrigger showBar />)
    expect(screen.getByRole('button', { name: /save.*print|print/i })).toBeInTheDocument()
  })

  it('Save / Print button triggers window.print() when clicked', () => {
    render(<PrintTrigger showBar />)
    vi.runAllTimers() // clear the auto-print
    printSpy.mockClear()
    fireEvent.click(screen.getByRole('button', { name: /save.*print|print/i }))
    expect(printSpy).toHaveBeenCalledTimes(1)
  })

  it('cleans up the timer on unmount (no print after unmount)', () => {
    const { unmount } = render(<PrintTrigger />)
    unmount()
    vi.advanceTimersByTime(600)
    expect(printSpy).not.toHaveBeenCalled()
  })
})
