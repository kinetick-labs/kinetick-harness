

/** English file drag failure copy. */
export const en = { failed: 'Drag failed. Try again.' }

declare module '@kinetick-labs/kh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** File transfer failure feedback. */
    fileDrag: keyof typeof en
  }
}





/** Spanish dictionary, checked against the English keys. */
export const es = { failed: 'Error al arrastrar. Intentar otra vez.' } satisfies Record<keyof typeof en, string>


/** French dictionary, checked against the English keys. */
export const fr = { failed: 'Le glissement a échoué. Essayer à nouveau.' } satisfies Record<keyof typeof en, string>


/** German dictionary, checked against the English keys. */
export const de = { failed: 'Ziehen ist fehlgeschlagen. Versuchen Sie es erneut.' } satisfies Record<keyof typeof en, string>


/** Russian dictionary, checked against the English keys. */
export const ru = { failed: 'Перетащить не удалось. Попробуйте еще раз.' } satisfies Record<keyof typeof en, string>


/** Portuguese dictionary, checked against the English keys. */
export const pt = { failed: 'Falha ao arrastar. Tente novamente.' } satisfies Record<keyof typeof en, string>
