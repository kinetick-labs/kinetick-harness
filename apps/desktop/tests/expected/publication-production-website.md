
## Pre-release checklist

After verifying the following information, Click **Review deployments**, select <code>desktop-production</code> and Click **Approve and deploy**; if the information is incorrect, Click **Reject**.

| Project | Release info |
| --- | --- |
| publishEnvironment | <code>production</code> |
| Versionnumber | <code>1.0.0</code> |
| Channel markers within package | <code>stable</code> |
| publishGoalchannel | <code>stable</code> |
| Rollout percentage | Full (Not set） |
| Platform | <code>win-x64</code> |
| DownloadaddressPreview | <a href="https&#58;//download.example.com/kh-desk/bin/win-x64/stable/kinetick-harness-1.0.0-win-x64.exe">https&#58;//download.example.com/kh-desk/bin/win-x64/stable/kinetick-harness-1.0.0-win-x64.exe</a><br>after publishingGoaladdress,Approvalcan’t guarantee beforeDownload。 |
| upgrade YAML | <a href="https&#58;//download.example.com/kh-desk/feeds/win-x64/stable.yml">https&#58;//download.example.com/kh-desk/feeds/win-x64/stable.yml</a><br>this release willUpdatedthisfile；Approvalmay not exist before or still pointing to oldVersion。 |
| packageSource | <a href="https&#58;//github.com/owner/repo/actions/runs/20/attempts/3">InspectpackageRun #20 · the 3 time attempt</a><br>source code:<code>kh-v1.0.0 @ aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa</code><br>Packaging machine:<code>windows-publisher</code> |
| signature and notarization | EXE signature verificationPassed |
| Official website fixed Install package | <a href="https&#58;//download.deepseek.com/desktop/kh-latest-windows-x64.exe">https&#58;//download.deepseek.com/desktop/kh-latest-windows-x64.exe</a><br>replaceForVersion <code>1.0.0</code>; haveInstallPackage will bereplace, Noneanti-downgrade protection; official website upload andReloadin subsequent job MediumExecutelines. You can can need otherlinesApproval。 |
| Git tag | <code>desktop-v1.0.0</code> |

### Approvewill execute afterlines

1. Re-verify artifacts and release goals; stop if inconsistent with approval summary.
2. Lock each selected channel independently, upload missing files and skip content-consistent files; stop on content conflicts.
3. Update the above upgrade YAML and save independent release records per single channel.
4. Create the above Git tag for actual packaging commit; if tag creation fails, log "Released, pending tag supplement".

<details>
<summary>Technical Details and File List</summary>

COS Bucket:<code>production-1234567890</code>

ApprovalSummary SHA-256：<code>cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc</code>

Shared 2 onefile; size and SHA-256 corresponding actual uploaded bytes, includingUpdatedof after YAML Content。

| file | Size | SHA-256 |
| --- | --- | --- |
| <a href="https&#58;//download.example.com/kh-desk/bin/win-x64/stable/kinetick-harness-1.0.0-win-x64.exe">kinetick-harness-1.0.0-win-x64.exe</a> | 15 Byte | <code>e34210a6de4f653edf588301431c3d69a633638cbf587345cc50a7fed9f38f4c</code> |
| <a href="https&#58;//download.example.com/kh-desk/feeds/win-x64/stable.yml">stable.yml</a> | 15 Byte | <code>8850e6075dda0080c526269a4de29848c32c2a65e3d81f4a64ed8ce53d4b47c1</code> |

</details>

If the Repository is a public Repository, the Download path of this Medium summary and the test release ID will also be public. Random prefixes cannot replace access authentication.
