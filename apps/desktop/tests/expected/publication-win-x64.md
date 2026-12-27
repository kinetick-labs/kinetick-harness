
## Pre-release checklist

After verifying the following information, click **Review deployments**, select <code>desktop-test</code>, and click **Approve and deploy**. If the information is incorrect, click **Reject**.

| Project | Release info |
| --- | --- |
| Environment | <code>test</code> |
| Version | <code>1.0.0</code> |
| Channel | <code>nightly</code> |
| Publication channels | <code>nightly</code> |
| Rollout percentage | Full (not set) |
| Platform | <code>win-x64</code> |
| Test release ID | <code>aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa</code><br>Random prefixes for test download paths reduce the likelihood of address guessing; use the same value for continuous test upgrades. |
| Download preview | <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bin/win-x64/kinetick-harness-1.0.0-win-x64.exe">https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bin/win-x64/kinetick-harness-1.0.0-win-x64.exe</a><br>After publishing, the destination is not guaranteed to be downloadable before approval. |
| Upgrade YAML | <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/feeds/win-x64/nightly.yml">https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/feeds/win-x64/nightly.yml</a><br>This release will update this file; before approval it may not exist or may still point to the old version. |
| Package source | <a href="https&#58;//github.com/owner/repo/actions/runs/10/attempts/2">Inspect package run #10 · attempt 2</a><br>Source code:<code>master @ bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb</code><br>Packaging machine:<code>fixture-runner</code> |
| Signature and notarization | EXE signature verified |
| Git tag | Do not create (test environment) |

### Steps after approval

1. Re-verify artifacts and release goals; stop if they are inconsistent with the approval summary.
2. Lock each selected channel independently, upload missing files and skip content-consistent files; stop on content conflicts.
3. Update the above upgrade YAML and save independent release records per single channel.

**This release is for test only; production will not be modified.**

<details>
<summary>Technical details and file list</summary>

COS bucket:<code>fixture-1250000000</code>

The release ID comes from the original packaged artifact list. Packaging prioritizes the `test_release_id` form; if it is empty, the machine `presets/test.env` value `DOWNLOAD_TEST_RELEASE_ID` is used. Publication does not choose it again.

Approval summary SHA-256: <code>cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc</code>

Uploaded files: 3; sizes and SHA-256 hashes correspond to the actual uploaded bytes, including updated YAML content.

| file | Size | SHA-256 |
| --- | --- | --- |
| <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bin/win-x64/kinetick-harness-1.0.0-win-x64.exe">kinetick-harness-1.0.0-win-x64.exe</a> | 23 Byte | <code>7039e7b3e00d39fbfb2948ba31b6216ac9ffff01b4117a1cec08025255d9ad10</code> |
| <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bin/win-x64/kinetick-harness-1.0.0-win-x64.exe.blockmap">kinetick-harness-1.0.0-win-x64.exe.blockmap</a> | 16 Byte | <code>4fd6c7d73e713d7f54f173dfc845d046d267f9e62c80a92670b0696131bfb74a</code> |
| <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/feeds/win-x64/nightly.yml">nightly.yml</a> | 271 Byte | <code>45f83a2236a5ee5451684f45a64c9ef0d71dc6a50cbf7439746d6c0c90951c05</code> |

</details>

If the repository is public, the download paths in this summary and the test release ID will also be public. Random prefixes do not replace access authentication.
