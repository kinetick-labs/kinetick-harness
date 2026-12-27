
## Pre-release checklist

After verifying the following information, click **Review deployments**, select <code>desktop-production</code>, and click **Approve and deploy**. If the information is incorrect, click **Reject**.

| Project | Release info |
| --- | --- |
| Environment | <code>production</code> |
| Version | <code>1.0.0</code> |
| Channel | <code>stable</code> |
| Publication channels | <code>stable</code> |
| Rollout percentage | Full (not set) |
| Platform | <code>win-x64</code> |
| Download preview | <a href="https&#58;//download.example.com/kh-desk/bin/win-x64/stable/kinetick-harness-1.0.0-win-x64.exe">https&#58;//download.example.com/kh-desk/bin/win-x64/stable/kinetick-harness-1.0.0-win-x64.exe</a><br>After publishing, the destination is not guaranteed to be downloadable before approval. |
| Upgrade YAML | <a href="https&#58;//download.example.com/kh-desk/feeds/win-x64/stable.yml">https&#58;//download.example.com/kh-desk/feeds/win-x64/stable.yml</a><br>This release will update this file; before approval it may not exist or may still point to the old version. |
| Package source | <a href="https&#58;//github.com/owner/repo/actions/runs/20/attempts/3">Inspect package run #20 · attempt 3</a><br>Source code:<code>kh-v1.0.0 @ aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa</code><br>Packaging machine:<code>windows-publisher</code> |
| Signature and notarization | EXE signature verified |
| Official website installer | <a href="https&#58;//download.deepseek.com/desktop/kh-latest-windows-x64.exe">https&#58;//download.deepseek.com/desktop/kh-latest-windows-x64.exe</a><br>Replace with version <code>1.0.0</code>; existing installers will be replaced, with no anti-downgrade protection; the official website upload and reload run in a subsequent job and may require another approval. |
| Git tag | <code>desktop-v1.0.0</code> |

### Steps after approval

1. Re-verify artifacts and release goals; stop if they are inconsistent with the approval summary.
2. Lock each selected channel independently, upload missing files and skip content-consistent files; stop on content conflicts.
3. Update the above upgrade YAML and save independent release records per single channel.
4. Create the above Git tag for the actual packaging commit; if tag creation fails, log "Released, pending tag supplement".

<details>
<summary>Technical details and file list</summary>

COS bucket:<code>production-1234567890</code>

Approval summary SHA-256: <code>cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc</code>

Uploaded files: 2; sizes and SHA-256 hashes correspond to the actual uploaded bytes, including updated YAML content.

| file | Size | SHA-256 |
| --- | --- | --- |
| <a href="https&#58;//download.example.com/kh-desk/bin/win-x64/stable/kinetick-harness-1.0.0-win-x64.exe">kinetick-harness-1.0.0-win-x64.exe</a> | 15 Byte | <code>e34210a6de4f653edf588301431c3d69a633638cbf587345cc50a7fed9f38f4c</code> |
| <a href="https&#58;//download.example.com/kh-desk/feeds/win-x64/stable.yml">stable.yml</a> | 15 Byte | <code>8850e6075dda0080c526269a4de29848c32c2a65e3d81f4a64ed8ce53d4b47c1</code> |

</details>

If the repository is public, the download paths in this summary and the test release ID will also be public. Random prefixes do not replace access authentication.
