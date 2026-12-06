/** Plugin-owned styles embedded in the anonymous script, with the same lifetime as its element. */
export const pairingStyles = `
kh-device-pairing {
  display: block;
  min-width: 0;
}

.kh-device-pairing-pairing {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  font-size: 13px;
  line-height: 1.5;
}

.kh-device-pairing-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kh-device-pairing-panel[hidden] {
  display: none;
}

.kh-device-pairing-title {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
}

.kh-device-pairing-hint,
.kh-device-pairing-message,
.kh-device-pairing-countdown {
  margin: 0;
  color: var(--dsw-alias-label-secondary, color-mix(in srgb, currentColor 72%, transparent));
}

.kh-device-pairing-countdown {
  flex: none;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.kh-device-pairing-message {
  min-width: 0;
  overflow-wrap: anywhere;
}

.kh-device-pairing-message[role='alert'],
.kh-device-pairing-panel[data-state='denied'] .kh-device-pairing-message,
.kh-device-pairing-panel[data-state='expired'] .kh-device-pairing-message {
  grid-column: 1 / -1;
  padding: 12px;
  border: 0.5px solid color-mix(in srgb, var(--kh-pairing-banner-color) 40%, transparent);
  border-radius: var(--dsw-radius-lg, 12px);
  color: var(--dsw-alias-label-primary, light-dark(#222, #eee));
  line-height: 20px;
}

.kh-device-pairing-message[role='alert'] {
  --kh-pairing-banner-color: var(--dsw-alias-state-error-primary, light-dark(#ec1313, #f25a5a));
  background: color-mix(in srgb, var(--kh-pairing-banner-color) 10%, transparent);
}

.kh-device-pairing-panel[data-state='denied'] .kh-device-pairing-message,
.kh-device-pairing-panel[data-state='expired'] .kh-device-pairing-message {
  --kh-pairing-banner-color: var(--dsw-alias-state-warn-primary, light-dark(#bd720b, #e7a53c));
  background: var(--dsw-alias-state-warn-tertiary, color-mix(in srgb, var(--kh-pairing-banner-color) 10%, transparent));
}

.kh-device-pairing-code {
  padding: 8px 0;
  text-align: center;
  font-family: var(--ds-font-family-code, ui-monospace, SFMono-Regular, monospace);
  font-size: 24px;
  font-weight: 500;
  letter-spacing: 3px;
  overflow-wrap: anywhere;
  color: var(--dsw-alias-label-primary, light-dark(#222, #eee));
}

.kh-device-pairing-feedback {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
}

.kh-device-pairing-countdown {
  grid-column: 2;
}

.kh-device-pairing-button {
  box-sizing: border-box;
  min-height: 44px;
  padding: 8px 12px;
  font: inherit;
  font-weight: 500;
  border: 0.5px solid var(--dsw-alias-border-l2, color-mix(in srgb, currentColor 16%, transparent));
  border-radius: var(--dsw-radius-sm, 8px);
  color: var(--dsw-alias-label-primary, light-dark(#222, #eee));
  background: var(--dsw-alias-bg-layer-1, light-dark(#fff, #232324));
  cursor: pointer;
}

.kh-device-pairing-button:disabled {
  cursor: default;
}

.kh-device-pairing-button:disabled:not(.kh-device-pairing-primary) {
  color: var(--dsw-alias-label-tertiary, color-mix(in srgb, currentColor 48%, transparent));
}

.kh-device-pairing-button:focus-visible {
  outline-style: solid;
  outline-offset: 2px;
}

.kh-device-pairing-primary {
  font-size: 14px;
  line-height: 1.5;
  color: var(--dsw-alias-label-primary-foreground, light-dark(#fff, #222));
  background: var(--dsw-alias-button-primary-fill, light-dark(#222, #eee));
  border: 0;
}

@media (hover: hover) {
  .kh-device-pairing-button:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover, light-dark(#f5f5f5, #303031));
  }

  .kh-device-pairing-primary:hover:not(:disabled) {
    background: var(--dsw-alias-button-primary-hover, light-dark(#3c3c3d, #d4d4d4));
  }
}
`
