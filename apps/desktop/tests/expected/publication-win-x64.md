
## Pre-release checklist

After verifying the following information, Click **Review deployments**, select <code>desktop-test</code> and Click **Approve and deploy**; if the information is incorrect, Click **Reject**.

| Project | Release info |
| --- | --- |
| publishEnvironment | <code>test</code> |
| Versionnumber | <code>1.0.0</code> |
| Channel markers within package | <code>nightly</code> |
| publishGoalchannel | <code>nightly</code> |
| Rollout percentage | Full (Not set） |
| Platform | <code>win-x64</code> |
| Tests release ID | <code>aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa</code><br>Random prefix for TestsDownload path to reduce the likelihood of Low address being guessed; use the same Value for continuous Tests upgrades. |
| DownloadaddressPreview | <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bin/win-x64/kinetick-harness-1.0.0-win-x64.exe">https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bin/win-x64/kinetick-harness-1.0.0-win-x64.exe</a><br>after publishingGoaladdress,Approvalcan’t guarantee beforeDownload. |
| upgrade YAML | <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/feeds/win-x64/nightly.yml">https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/feeds/win-x64/nightly.yml</a><br>this release willUpdatedthisfile；Approvalmay not exist before or still pointing to oldVersion. |
| packageSource | <a href="https&#58;//github.com/owner/repo/actions/runs/10/attempts/2">InspectpackageRun #10 · the 2 time attempt</a><br>source code:<code>master @ bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb</code><br>Packaging machine:<code>fixture-runner</code> |
| signature and notarization | EXE signature verificationPassed |
| Git tag | Do not Create (test Environment) |

### Approvewill execute afterlines

1. Re-verify artifacts and release goals; stop if inconsistent with approval summary.
2. Lock each selected channel independently, upload missing files and skip content-consistent files; stop on content conflicts.
3. Update the above upgrade YAML and save independent release records per single channel.

**This release is for test only, production won’t be modified.**

<details>
<summary>Technical Details and File List</summary>

COS Bucket:<code>fixture-1250000000</code>

release ID is taken from the original packaged artifact list. The packaging hour prioritizes using the form `test_release_id`; if left empty, it uses the machine `presets/test.env` Medium’s `DOWNLOAD_TEST_RELEASE_ID`. The release hour does not choose again.

ApprovalSummary SHA-256: <code>cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc</code>

Shared 3 onefile; size and SHA-256 corresponding actual uploaded bytes, includingUpdatedof after YAML Content.

| file | Size | SHA-256 |
| --- | --- | --- |
| <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bin/win-x64/kinetick-harness-1.0.0-win-x64.exe">kinetick-harness-1.0.0-win-x64.exe</a> | 23 Byte | <code>7039e7b3e00d39fbfb2948ba31b6216ac9ffff01b4117a1cec08025255d9ad10</code> |
| <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/bin/win-x64/kinetick-harness-1.0.0-win-x64.exe.blockmap">kinetick-harness-1.0.0-win-x64.exe.blockmap</a> | 16 Byte | <code>4fd6c7d73e713d7f54f173dfc845d046d267f9e62c80a92670b0696131bfb74a</code> |
| <a href="https&#58;//example.com/kh-desk/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa/feeds/win-x64/nightly.yml">nightly.yml</a> | 271 Byte | <code>45f83a2236a5ee5451684f45a64c9ef0d71dc6a50cbf7439746d6c0c90951c05</code> |

</details>

If the Repository is a public Repository, the Download path of this Medium summary and the test release ID will also be public. Random prefixes cannot replace access authentication.
