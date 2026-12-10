// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react'
import { createPortal } from 'react-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { themeHooks } from '@kinetick-labs/kh-client-test-runtime'
import { PULSE_ARTWORK } from '../src/client/home-pulse/artwork.ts'
import { PixelPulse } from '../src/client/home-pulse/PixelPulse.tsx'
import { attachPixelPulse } from '../src/client/home-pulse/renderer.ts'

vi.mock('../src/client/home-pulse/renderer.ts', () => ({ attachPixelPulse: vi.fn() }))

const attach = vi.mocked(attachPixelPulse)
const light = themeHooks()

function handle() {
  const pulse = { play: vi.fn(), redraw: vi.fn(), dispose: vi.fn() }
  attach.mockReturnValueOnce(pulse)
  return pulse
}

afterEach(() => {
  vi.restoreAllMocks()
  cleanup()
  document.body.replaceChildren()
  attach.mockReset()
})

describe('pixel pulse frame layer', () => {
  it('attaches the artwork to a canvas before its content and releases it on unmount', () => {
    const pulse = handle()
    const view = render(<PixelPulse {...light} hero><p>content</p></PixelPulse>)
    const canvas = view.container.querySelector('canvas')
    expect(canvas?.getAttribute('aria-hidden')).toBe('true')
    expect(canvas?.nextElementSibling?.textContent).toBe('content')
    expect(attach).toHaveBeenCalledExactlyOnceWith(canvas, PULSE_ARTWORK, expect.stringContaining('pulse-atlas'))
    view.rerender(<PixelPulse {...light} hero><p>updated</p></PixelPulse>)
    expect(attach).toHaveBeenCalledOnce()
    view.unmount()
    expect(pulse.dispose).toHaveBeenCalledOnce()
  })

  it('wraps its content without decoration outside the blank home', () => {
    const pulse = handle()
    const view = render(<PixelPulse {...light} hero><p>content</p></PixelPulse>)
    view.rerender(<PixelPulse {...light} hero={false}><p>content</p></PixelPulse>)
    expect(view.container.querySelector('canvas')).toBeNull()
    expect(view.getByText('content')).toBeTruthy()
    expect(pulse.dispose).toHaveBeenCalledOnce()
    fireEvent.click(view.getByText('content'))
    expect(pulse.play).not.toHaveBeenCalled()
  })

  it('plays only for primary clicks on blank space inside its own frame', () => {
    const pulse = handle()
    const overlay = document.createElement('div')
    document.body.append(overlay)
    const view = render(
      <PixelPulse {...light} hero>
        <section data-testid="blank">
          <button type="button">control</button>
          <div data-composer-card=""><span>card</span></div>
          {createPortal(<span>overlay</span>, overlay)}
        </section>
      </PixelPulse>,
    )
    fireEvent.click(view.getByText('control'))
    fireEvent.click(view.getByText('card'))
    fireEvent.click(view.getByText('overlay'))
    fireEvent.click(view.getByTestId('blank'), { button: 2 })
    expect(pulse.play).not.toHaveBeenCalled()
    fireEvent.click(view.getByTestId('blank'))
    expect(pulse.play).toHaveBeenCalledOnce()
  })

  it('does not play when the click ends a text selection made inside its frame', () => {
    const pulse = handle()
    const outside = document.createElement('p')
    outside.textContent = 'elsewhere'
    document.body.append(outside)
    const view = render(<PixelPulse {...light} hero><p data-testid="text">selectable headline</p></PixelPulse>)
    const text = view.getByTestId('text')
    const selection = window.getSelection()!
    selection.selectAllChildren(text)
    fireEvent.click(text)
    expect(pulse.play).not.toHaveBeenCalled()
    // A selection left elsewhere in the document does not block playback.
    selection.selectAllChildren(outside)
    fireEvent.click(text)
    expect(pulse.play).toHaveBeenCalledOnce()
    selection.removeAllRanges()
    fireEvent.click(text)
    expect(pulse.play).toHaveBeenCalledTimes(2)
  })

  it('plays when the document exposes no selection', () => {
    const pulse = handle()
    vi.spyOn(window, 'getSelection').mockReturnValue(null)
    const view = render(<PixelPulse {...light} hero><p data-testid="text">headline</p></PixelPulse>)
    fireEvent.click(view.getByTestId('text'))
    expect(pulse.play).toHaveBeenCalledOnce()
  })

  it('repaints the attached canvas only when the active theme changes', () => {
    const pulse = handle()
    const view = render(<PixelPulse {...light} hero={false}><p>content</p></PixelPulse>)
    view.rerender(<PixelPulse {...themeHooks({ colorScheme: 'dark' })} hero={false}><p>content</p></PixelPulse>)
    view.rerender(<PixelPulse {...themeHooks({ colorScheme: 'dark' })} hero><p>content</p></PixelPulse>)
    const mounted = pulse.redraw.mock.calls.length
    view.rerender(<PixelPulse {...themeHooks({ colorScheme: 'dark' })} hero><p>updated</p></PixelPulse>)
    expect(pulse.redraw).toHaveBeenCalledTimes(mounted)
    view.rerender(<PixelPulse {...light} hero><p>updated</p></PixelPulse>)
    expect(pulse.redraw).toHaveBeenCalledTimes(mounted + 1)
  })
})
