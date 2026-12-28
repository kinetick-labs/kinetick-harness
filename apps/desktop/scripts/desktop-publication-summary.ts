/** Render the verified publication plan for GitHub's native deployment reviewers. */
import { load } from 'js-yaml'
import { z } from 'zod'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { desktopWebsiteInstallerUrl } from '@kinetick-labs/kh-desktop-publisher/desktop-auto-update-environment.mjs'
import type { DesktopRetainedSource } from '@kinetick-labs/kh-desktop-publisher/desktop-release-store.ts'
import type { desktopDeploymentEnvironment } from '@kinetick-labs/kh-desktop-publisher/desktop-publish-route.ts'
import type { DesktopUploadPlan } from './desktop-upload-plan.ts'

function text(value: string): string {
  return value.replace(/[&<>"'|`\r\n\\*_\[\]()!~:]/gu, character => `&#${character.charCodeAt(0)};`)
}

function code(value: string): string { return `<code>${text(value)}</code>` }
function row(label: string, value: string): string { return `| ${label} | ${value} |` }
function link(url: string, label = url): string { return `<a href="${text(url)}">${text(label)}</a>` }

/**
 * Render approval details after package, destination and signature verification succeeds.
 * @param source Verified retained packaging identity; a test plan requires its validated release ID.
 * @param plans Validated per-channel upload plans; YAML contents are the bytes that will be uploaded.
 * @param approval Digest bound to the approved manifest and upload plans.
 * File SHA-256 hex supports `shasum -a 256` on downloads; upload reconciliation separately uses SHA-512 base64.
 * @param uploadWebsite Whether the selected operation also replaces the production website installer.
 * @param environment Deployment environment selected by the preparation job.
 * @param bucketOverride Bucket name used when website-only publication has no channel upload plan.
 * @returns GitHub-flavored Markdown with final URLs and upload-byte fingerprints, without credentials or local paths.
 */
export async function desktopPublicationSummary(
  source: DesktopRetainedSource,
  plans: readonly { readonly channel: 'nightly' | 'stable' | 'develop'; readonly plan: DesktopUploadPlan }[],
  approval: string,
  uploadWebsite: boolean,
  environment: ReturnType<typeof desktopDeploymentEnvironment>,
  bucketOverride?: string,
): Promise<string> {
  const first = plans[0]?.plan
  const environmentName = first?.environment ?? source.preset
  const target = first?.target ?? source.target
  const version = first?.version ?? source.version
  const bucket = first?.bucket ?? bucketOverride ?? ''
  const targetChannels = plans.map(entry => entry.channel)
  const files: string[] = []
  const installers: string[] = []
  const feeds: string[] = []
  const percentageRows: string[] = []
  const installerExtension = target === 'win-x64' ? '.exe' : '.dmg'
  for (const { channel, plan } of plans) {
    const origin = new URL(plan.publicUrl).origin
    const url = (key: string) => `${origin}/${key.split('/').map(encodeURIComponent).join('/')}`
    for (const file of plan.artifacts) {
      const hash = createHash('sha256')
      let size = 0
      const bytes = file.contents === undefined ? createReadStream(file.path) : [Buffer.from(file.contents)]
      for await (const chunk of bytes) { size += chunk.length; hash.update(chunk) }
      files.push(row(link(url(file.key), file.filename), `${size} Byte | ${code(hash.digest('hex'))}`))
      if (!file.channelMetadata && file.filename.endsWith(installerExtension)) installers.push(link(url(file.key)))
      if (file.channelMetadata) {
        feeds.push(link(url(file.key)))
        const metadata = z.object({ stagingPercentage: z.number().optional() }).parse(load(file.contents!))
        const label = plans.length > 1 ? `Rollout percentage (${channel})` : 'Rollout percentage'
        percentageRows.push(row(label, metadata.stagingPercentage === undefined ? 'Full (not set)' : `${metadata.stagingPercentage}%`))
      }
    }
  }
  const runUrl = `https://github.com/${source.repository}/actions/runs/${source.runId}/attempts/${source.attempt}`
  const automatic = environment === 'desktop-production-nightly'
  let tag = 'Do not create (only the official website installer is released)'
  if (environmentName === 'test') tag = 'Do not create (test environment)'
  if (plans.length > 0 && environmentName === 'production') tag = code(`desktop-v${version}`)
  const productionStep = environmentName === 'production'
    ? ['4. Create the above Git tag for the actual packaging commit; if tag creation fails, log "Released, pending tag supplement".']
    : []
  const stepLines = plans.length > 0
    ? [
      '1. Re-verify artifacts and release goals; stop if they are inconsistent with the approval summary.',
      '2. Lock each selected channel independently, upload missing files and skip content-consistent files; stop on content conflicts.',
      '3. Update the above upgrade YAML and save independent release records per single channel.',
      ...productionStep,
    ]
    : [
      '1. Skip automatic update channel release; a subsequent official website job verifies the production installer SHA-512, then replaces the fixed download package and reloads the cache.',
    ]
  return [
    '', '## Pre-release checklist', '',
    automatic ? `Validated by ${code(environment)}; automatic publication.`
      : `After verifying the following information, click **Review deployments**, select ${code(environment)}, and click **Approve and deploy**. If the information is incorrect, click **Reject**.`, '',
    '| Project | Release info |', '| --- | --- |',
    row('Environment', code(environmentName)),
    row('Version', code(version)),
    row('Channel', code(source.channel)),
    row('Publication channels', targetChannels.length > 0 ? targetChannels.map(channel => code(channel)).join(', ') : 'Not published (automatic update channel; official website installer only)'),
    ...percentageRows,
    row('Platform', code(target)),
    ...(environmentName === 'test' ? [row('Test release ID', `${code(source.testReleaseId!)}<br>Random prefixes for test download paths reduce the likelihood of address guessing; use the same value for continuous test upgrades.`)] : []),
    ...(plans.length > 0 ? [
      row('Download preview', `${installers.join('<br>')}<br>After publishing, the destination is not guaranteed to be downloadable before approval.`),
      row('Upgrade YAML', `${feeds.join('<br>')}<br>This release will update this file; before approval it may not exist or may still point to the old version.`),
    ] : []),
    row('Package source', `${link(runUrl, `Inspect package run #${source.runId} · attempt ${source.attempt}`)}<br>Source code:${code(`${source.sourceRef} @ ${source.commit}`)}<br>Packaging machine:${code(source.runnerName)}`),
    row('Signature and notarization', target === 'win-x64' ? 'EXE signature verified' : 'DMG validated<br>ZIP internal application validation passed'),
    ...(uploadWebsite && environmentName === 'production' ? [row('Official website installer',
      `${link(desktopWebsiteInstallerUrl(target))}<br>Replace with version ${code(version)}; existing installers will be replaced, with no anti-downgrade protection; the official website upload and reload run in a subsequent job and may require another approval.`)] : []),
    row('Git tag', tag), '', automatic ? '### Automatic publication steps' : '### Steps after approval', '',
    ...stepLines, '',
    ...(environmentName === 'test' ? ['**This release is for test only; production will not be modified.**', ''] : []),
    '<details>', '<summary>Technical details and file list</summary>', '',
    `COS bucket:${code(bucket)}`, '',
    ...(environmentName === 'test' ? [
      'The release ID comes from the original packaged artifact list. Packaging prioritizes the `test_release_id` form; if it is empty, the machine `presets/test.env` value `DOWNLOAD_TEST_RELEASE_ID` is used. Publication does not choose it again.', '',
    ] : []),
    `Approval summary SHA-256: ${code(approval)}`, '',
    ...(files.length > 0 ? [
      `Uploaded files: ${files.length}; sizes and SHA-256 hashes correspond to the actual uploaded bytes, including updated YAML content.`, '',
      '| file | Size | SHA-256 |', '| --- | --- | --- |', ...files, '',
    ] : ['Automatic update channel not selected; no channel file upload list.', '']),
    '</details>', '',
    'If the repository is public, the download paths in this summary and the test release ID will also be public. Random prefixes do not replace access authentication.', '',
  ].join('\n')
}
