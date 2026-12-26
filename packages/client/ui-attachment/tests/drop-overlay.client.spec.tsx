// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { createDocumentPortal } from '@kinetick-labs/kh-client-ui-renderer/src/client/document-portal.tsx'
import { DropOverlay } from '../src/DropOverlay.tsx'

afterEach(cleanup)

/** The renderer's portal into this test document, as a mounted Slot receives it. */
const Portal = createDocumentPortal(document)

describe('DropOverlay', () => {
  it('portals the invitation with its title and limits desc to the body', () => {
    const view = render(
      <DropOverlay Portal={Portal} disabled={false} labels={{ title: 'Drop images here to add', desc: 'Max 20 images, 5MB each' }} />,
    )
    const overlay = view.getByRole('status')
    expect(view.container.contains(overlay)).toBe(false)
    expect(document.body.contains(overlay)).toBe(true)
    expect(overlay.textContent).toContain('Drop images here to add')
    expect(overlay.textContent).toContain('Max 20 images, 5MB each')
  })

  it('omits the desc line when none is resolved', () => {
    const view = render(<DropOverlay Portal={Portal} disabled={false} labels={{ title: 'Drop images here to add' }} />)
    expect(view.getByRole('status').textContent).toBe('Drop images here to add')
  })

  it('drops the desc and switches the illustration while disabled', () => {
    const enabled = render(
      <DropOverlay Portal={Portal} disabled={false} labels={{ title: 'Drop files', desc: 'Limits' }} />,
    )
    const enabledSvg = enabled.getByRole('status').querySelector('svg')!.innerHTML
    enabled.unmount()
    const disabled = render(
      <DropOverlay Portal={Portal} disabled labels={{ title: 'Currently unable to add image', desc: 'Restriction' }} />,
    )
    const overlay = disabled.getByRole('status')
    expect(overlay.textContent).toBe('Currently unable to add image')
    expect(overlay.querySelector('svg')!.innerHTML).not.toBe(enabledSvg)
  })
})
