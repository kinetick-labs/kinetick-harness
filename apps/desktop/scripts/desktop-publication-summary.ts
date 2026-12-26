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
 * Render Chinese approval details after package, destination and signature verification succeeds.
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
        percentageRows.push(row(label, metadata.stagingPercentage === undefined ? 'Full (Not set）' : `${metadata.stagingPercentage}%`))
      }
    }
  }
  const runUrl = `https://github.com/${source.repository}/actions/runs/${source.runId}/attempts/${source.attempt}`
  const automatic = environment === 'desktop-production-nightly'
  const tag = plans.length > 0 && environmentName === 'production'
    ? code(`desktop-v${version}`)
    : environmentName === 'test' ? 'Do not Create (test Environment)' : 'Do not Create (only official website Install package is released)'
  const productionStep = environmentName === 'production'
    ? ['4. Create the above Git tag for actual packaging commit; if tag creation fails, log "Released, pending tag supplement".']
    : []
  const stepLines = plans.length > 0
    ? [
      '1. Re-verify artifacts and release goals; stop if inconsistent with approval summary.',
      '2. Lock each selected channel independently, upload missing files and skip content-consistent files; stop on content conflicts.',
      '3. Update the above upgrade YAML and save independent release records per single channel.',
      ...productionStep,
    ]
    : [
      '1. SkipAutomaticUpdate channel release, verified by subsequent official website job checking production install package SHA-512, then replace official fixed download package and reload cache.',
    ]
  return [
    '', '## Pre-release checklist', '',
    automatic ? `PassedValidated by ${code(environment)} Automaticpublish.`
      : `After verifying the following information, Click **Review deployments**, select ${code(environment)} and Click **Approve and deploy**; if the information is incorrect, Click **Reject**.`, '',
    '| Project | Release info |', '| --- | --- |',
    row('publishEnvironment', code(environmentName)),
    row('Versionnumber', code(version)),
    row('Channel markers within package', code(source.channel)),
    row('publishGoalchannel', targetChannels.length > 0 ? targetChannels.map(channel => code(channel)).join('、') : 'Not publishedAutomaticUpdate channel(only official websiteInstallWrap)'),
    ...percentageRows,
    row('Platform', code(target)),
    ...(environmentName === 'test' ? [row('Tests release ID', `${code(source.testReleaseId!)}<br>Random prefix for TestsDownload path to reduce the likelihood of Low address being guessed; use the same Value for continuous Tests upgrades.`)] : []),
    ...(plans.length > 0 ? [
      row('DownloadaddressPreview', `${installers.join('<br>')}<br>after publishingGoaladdress,Approvalcan’t guarantee beforeDownload。`),
      row('upgrade YAML', `${feeds.join('<br>')}<br>this release willUpdatedthisfile；Approvalmay not exist before or still pointing to oldVersion。`),
    ] : []),
    row('packageSource', `${link(runUrl, `InspectpackageRun #${source.runId} · the ${source.attempt} time attempt`)}<br>source code:${code(`${source.sourceRef} @ ${source.commit}`)}<br>Packaging machine:${code(source.runnerName)}`),
    row('signature and notarization', target === 'win-x64' ? 'EXE signature verificationPassed' : 'DMG ValidatePassed<br>ZIP Internal application validationPassed'),
    ...(uploadWebsite && environmentName === 'production' ? [row('Official website fixed Install package',
      `${link(desktopWebsiteInstallerUrl(target))}<br>replaceForVersion ${code(version)}; haveInstallPackage will bereplace, Noneanti-downgrade protection; official website upload andReloadin subsequent job MediumExecutelines. You can can need otherlinesApproval。`)] : []),
    row('Git tag', tag), '', automatic ? '### AutomaticpublishStep' : '### Approvewill execute afterlines', '',
    ...stepLines, '',
    ...(environmentName === 'test' ? ['**This release is for test only, production won’t be modified.**', ''] : []),
    '<details>', '<summary>Technical Details and File List</summary>', '',
    `COS Bucket:${code(bucket)}`, '',
    ...(environmentName === 'test' ? [
      'release ID is taken from the original packaged artifact list. The packaging hour prioritizes using the form `test_release_id`; if left empty, it uses the machine `presets/test.env` Medium’s `DOWNLOAD_TEST_RELEASE_ID`. The release hour does not choose again.', '',
    ] : []),
    `ApprovalSummary SHA-256：${code(approval)}`, '',
    ...(files.length > 0 ? [
      `Shared ${files.length} onefile; size and SHA-256 corresponding actual uploaded bytes, includingUpdatedof after YAML Content。`, '',
      '| file | Size | SHA-256 |', '| --- | --- | --- |', ...files, '',
    ] : ['this time uncheckedAutomaticUpdate channel, NonechannelfileUpload list.', '']),
    '</details>', '',
    'If the Repository is a public Repository, the Download path of this Medium summary and the test release ID will also be public. Random prefixes cannot replace access authentication.', '',
  ].join('\n')
}
