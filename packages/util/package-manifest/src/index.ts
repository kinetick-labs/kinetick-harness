/**
 * Public package manifest and plugin display types, with no runtime exports.
 * @module @kinetick-labs/kh-package-manifest
 */

export type {
  ClientModuleStylesheetDescriptor,
  ClientModuleStyleContext,
  ClientModuleMeta,
  ClientModuleMetaFactory,
  ClientAsyncRequireOptions,
  ClientBundleRequire,
  ClientModuleFactory,
  KhClientModuleManifest,
} from './client-module.ts'

export type {
  KhBundleManifest,
  KhClientManifest,
  KhEnginesManifest,
  KhManifest,
  KhPackageManifest,
  KhProfileManifest,
  LocalizedText,
  PluginLocalizedMeta,
} from './types.ts'
