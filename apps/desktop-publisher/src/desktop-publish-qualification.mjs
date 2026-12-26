/** Explain why retained debugging packages cannot enter either publication environment. */

/**
 * Return rebuilding instructions for debugging packages.
 * @param {string} qualification Recorded package qualification.
 * @returns {string | undefined} Diagnostic, or undefined for a non-debugging qualification.
 */
export function desktopPublishQualificationError(qualification) {
  const remedy = qualification === 'unsigned'
    ? 'This package is unsigned. Please rerun Windows packaging and select signing=signed.'
    : qualification === 'unnotarized'
      ? 'This package skipped notarization (unnotarized). Please rerun macOS packaging, uncheck "Skip notarization", and complete notarization and stapling.'
      : undefined
  return remedy && `desktop publish: ${remedy}Current artifacts are for internal debugging only and cannot be released to test  or  production, also cannot be used forAutomaticUpdated. After packaging is successful, use the new run ID / attempt publish; rerun current publishTaskNoneEffect.`
}
