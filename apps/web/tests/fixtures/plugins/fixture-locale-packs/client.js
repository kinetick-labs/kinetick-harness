/** Test-only language packs used by the forge panel's locale scenarios. */
window.__ModuleLoader__.load({
  id: '@fixture/locale-packs',
  factory() {
    return {
      inject: ['locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.addLanguage({ id: 'es', label: 'Español', fallback: 'en' }))
        ctx.effect(() => ctx.locale.addLanguage({ id: 'de', label: 'Deutsch', fallback: 'en' }))
      },
    }
  },
})
