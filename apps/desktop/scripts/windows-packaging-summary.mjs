/** Render Windows packaging inputs and resolved build identity without loading machine configuration. */
import { appendFile } from 'node:fs/promises'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

function text(value) {
  return value.replace(/[&<>"'|`\r\n\\*_\[\]()!~:]/gu, character => `&#${character.charCodeAt(0)};`)
}

/**
 * Summarize allowlisted workflow inputs separately from resolved checkout and version values.
 * @param {NodeJS.ProcessEnv} environment Workflow inputs and GitHub run identity.
 * @returns {string} Markdown parameter tables; no signature or publication success claim.
 */
export function windowsPackagingSummary(environment) {
  const arch = environment.KH_DESKTOP_TARGET_ARCH
  const target = arch === 'x64' || arch === 'arm64' ? `win-${arch}` : undefined
  const row = (label, value, fallback = 'Not provided') => `| ${label} | ${value ? `<code>${text(value)}</code>` : fallback} |`
  return [
    '## Windows Packaging Arguments', '',
    'The Following RecordsINArgumentswith parsingResult, does not represent build, signing or Published successfully; execlinesResultBy EachStepStatusas standard.', '',
    '### INArguments', '', '| Item | Selected Value |', '| --- | --- |',
    row('source code ref', environment.PACKAGE_SOURCE_REF),
    row('Environment', environment.KH_PACKAGING_PRESET),
    row('upgrade channel', environment.KH_DESKTOP_UPDATE_CHANNEL),
    row('Versionmode', environment.PACKAGE_INPUT_VERSION_MODE),
    row('manualVersionnumber', environment.PACKAGE_BUILD_VERSION, 'not filled'),
    row('signature method (request)', environment.PACKAGE_SIGNING),
    row('InstalldeviceCompactionlevel', environment.PACKAGE_WINDOWS_COMPRESSION_LEVEL),
    row('Tests release ID（IN）', environment.PACKAGE_TEST_RELEASE_ID, 'Use machineDefaultValue(this abstract does notRead）'),
    row('Cache namingEmptyInterval', environment.PACKAGE_CACHE_NAMESPACE, 'Shared cache'), '',
    '### Execution Lines Information', '', '| Item | Known Value |', '| --- | --- |',
    row('Platform', 'win-x64'),
    row('Workflow ref', environment.GITHUB_WORKFLOW_REF),
    row('Workflow SHA', environment.GITHUB_WORKFLOW_SHA),
    row('check out source code SHA', environment.PACKAGE_SOURCE_SHA, 'Not yet obtained'),
    row('ParsedVersionnumber', environment.PACKAGE_VERSION, 'ShangUnknownSuccess'),
    row('Runner', environment.RUNNER_NAME),
    row('Run ID', environment.GITHUB_RUN_ID),
    row('Attempt count', environment.GITHUB_RUN_ATTEMPT), '',
  ].join('\n')
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.env.GITHUB_STEP_SUMMARY) throw new Error('Windows packaging summary requires GITHUB_STEP_SUMMARY')
  await appendFile(process.env.GITHUB_STEP_SUMMARY, windowsPackagingSummary(process.env))
}
