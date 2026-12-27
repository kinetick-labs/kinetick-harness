/** The settings.locale namespace key union. */
export type SettingsLocaleKey = keyof typeof en

/** English dictionary, checked complete against the English key set. */
export const en = {
  'language.title': 'Language',
} satisfies Record<string, string>

/** Japanese copy, checked against the English keys. */
export const ja = {
  'language.title': '言語',
} satisfies Record<SettingsLocaleKey, string>

/** Spanish dictionary, checked against the English keys. */
export const es = {
  'language.title': 'Idioma',
} satisfies Record<SettingsLocaleKey, string>

/** French dictionary, checked against the English keys. */
export const fr = {
  'language.title': 'Langue',
} satisfies Record<SettingsLocaleKey, string>

/** German dictionary, checked against the English keys. */
export const de = {
  'language.title': 'Sprache',
} satisfies Record<SettingsLocaleKey, string>

/** Russian dictionary, checked against the English keys. */
export const ru = {
  'language.title': 'Язык',
} satisfies Record<SettingsLocaleKey, string>

/** Portuguese dictionary, checked against the English keys. */
export const pt = {
  'language.title': 'Idioma',
} satisfies Record<SettingsLocaleKey, string>
