/** Test-only Simplified Chinese language pack and base dictionaries for legacy localized specs. */
import type { LocaleRuntime } from '@kinetick-labs/kh-client-locale/client'

/** zh base dictionary for the common namespace: cross-feature standard words. */
export const zh = {
  'ok': '确定',
  'cancel': '取消',
  'close': '关闭',
  'copy': '复制',
  'copied': '复制成功',
  'codeBlock.title': '代码块',
  'codeBlock.wrap': '自动换行',
  'codeBlock.unwrap': '取消自动换行',
  'copy.failed': '复制失败',
  'copy.value': '复制值',
  'copy.json': '复制 JSON',
  'copy.path': '复制属性路径',
  'copy.prettyJson': '复制格式化 JSON',
  'copy.compactJson': '复制紧凑 JSON',
  'copy.optionsHint': '{action}；右键点击可选择复制方式',
  'retry': '重试',
  'loading': '加载中…',
  'load.failed': '加载失败',
  'submit': '提交',
  'submitting': '正在提交…',
  'next': '下一步',
  'previous': '上一步',
  'skip': '跳过',
  'delete': '删除',
  'edit': '编辑',
  'save': '保存',
  'search': '搜索',
  'more': '更多',
  'collapse': '收起',
  'expand': '展开',
  'back': '返回',
  'brand.localBuild': 'KH 本地构建',
  'workspace.defaultName': '默认工作区',
  'unknown': '未知',
  'none': '无',
  'truncated': '已截断',
  'json.label': 'JSON',
  'markdown.footnotes': '脚注',
  'markdown.truncatedCharacters': '… 已截断，共 {total} 字符',
  'number.thousand': '{value}K',
  'number.million': '{value}M',
} satisfies Record<string, string>

/** The common vocabulary key union used by localized test fixtures. */
export type CommonKey = keyof typeof zh

/** Test-only settings dictionary matching the base common key set fixture. */
const zhSettings = { 'language.title': '语言' } as const

/**
 * Register an external Simplified Chinese language pack with the shipped base
 * dictionaries so specs written against a bilingual catalog keep asserting
 * their localized copy through the public extension surface.
 * @param locale - runtime under test.
 */
const LEGACY_LANGUAGES = [
  ['zh', '中文'], ['ja', '日本語'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['ru', 'Русский'], ['pt', 'Português'],
] as const

/**
 * Register the legacy Chinese test dictionaries and languages on a locale runtime.
 * @param locale - Locale runtime used by the test.
 */
export function addZhTestLocale(locale: LocaleRuntime): void {
  for (const [id, label] of LEGACY_LANGUAGES) {
    if (!locale.getLocale().locales.some(localeDef => localeDef.id === id)) {
      locale.addLanguage({ id, label, fallback: 'en' })
    }
  }
  try {
    locale.register('common', 'zh', zh)
  } catch (error) {
    // A spec may already carry its own Chinese common fixture; keep that dictionary.
    if (!(error instanceof Error && error.message.includes('already has locale'))) throw error
  }
  try {
    locale.register('settings.locale', 'zh', zhSettings)
  } catch (error) {
    // A spec may already carry its own Chinese settings fixture; keep that dictionary.
    if (!(error instanceof Error && error.message.includes('already has locale'))) throw error
  }
}
