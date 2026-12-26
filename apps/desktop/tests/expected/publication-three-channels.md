
## Pre-release checklist

After verifying the following information, Click **Review deployments**, select <code>desktop-production</code> and Click **Approve and deploy**; if the information is incorrect, Click **Reject**.

| Project | Release info |
| --- | --- |
| publishEnvironment | <code>production</code> |
| Versionnumber | <code>1.0.0</code> |
| Channel markers within package | <code>stable</code> |
| publishGoalchannel | <code>stable</code>、<code>develop</code>、<code>nightly</code> |
| Rollout percentage (stable) | 20% |
| Rollout percentage (develop) | 20% |
| Rollout percentage (nightly) | 20% |
| Platform | <code>mac-arm64</code> |
| DownloadaddressPreview | <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/stable/kinetick-harness-1.0.0-mac-arm64.dmg">https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/stable/kinetick-harness-1.0.0-mac-arm64.dmg</a><br><a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/develop/kinetick-harness-1.0.0-mac-arm64.dmg">https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/develop/kinetick-harness-1.0.0-mac-arm64.dmg</a><br><a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/kinetick-harness-1.0.0-mac-arm64.dmg">https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/kinetick-harness-1.0.0-mac-arm64.dmg</a><br>after publishingGoaladdress,Approvalcan’t guarantee beforeDownload。 |
| upgrade YAML | <a href="https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/stable-mac.yml">https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/stable-mac.yml</a><br><a href="https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/develop-mac.yml">https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/develop-mac.yml</a><br><a href="https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/nightly-mac.yml">https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/nightly-mac.yml</a><br>this release willUpdatedthisfile；Approvalmay not exist before or still pointing to oldVersion。 |
| packageSource | <a href="https&#58;//github.com/owner/repo/actions/runs/11/attempts/1">InspectpackageRun #11 · the 1 time attempt</a><br>source code:<code>master @ bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb</code><br>Packaging machine:<code>fixture-runner</code> |
| signature and notarization | DMG ValidatePassed<br>ZIP Internal application validationPassed |
| Official website fixed Install package | <a href="https&#58;//download.deepseek.com/desktop/kh-latest-macos-arm64.dmg">https&#58;//download.deepseek.com/desktop/kh-latest-macos-arm64.dmg</a><br>replaceForVersion <code>1.0.0</code>; haveInstallPackage will bereplace, Noneanti-downgrade protection; official website upload andReloadin subsequent job MediumExecutelines. You can can need otherlinesApproval。 |
| Git tag | <code>desktop-v1.0.0</code> |

### Approvewill execute afterlines

1. Re-verify artifacts and release goals; stop if inconsistent with approval summary.
2. Lock each selected channel independently, upload missing files and skip content-consistent files; stop on content conflicts.
3. Update the above upgrade YAML and save independent release records per single channel.
4. Create the above Git tag for actual packaging commit; if tag creation fails, log "Released, pending tag supplement".

<details>
<summary>Technical Details and File List</summary>

COS Bucket:<code>prod-1250000000</code>

ApprovalSummary SHA-256：<code>cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc</code>

Shared 12 onefile; size and SHA-256 corresponding actual uploaded bytes, includingUpdatedof after YAML Content。

| file | Size | SHA-256 |
| --- | --- | --- |
| <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/stable/kinetick-harness-1.0.0-mac-arm64.dmg">kinetick-harness-1.0.0-mac-arm64.dmg</a> | 11 Byte | <code>eac5da462cb16554774d722fa4093739ffc9ade2f4c6e8ee54041e71908f1408</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/stable/kinetick-harness-1.0.0-mac-arm64.zip">kinetick-harness-1.0.0-mac-arm64.zip</a> | 17 Byte | <code>2a0b19afdfe6ba2d01a822bf194bf3a6e59fb0cf1dd907141a6f081a735bfd88</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/stable/kinetick-harness-1.0.0-mac-arm64.zip.blockmap">kinetick-harness-1.0.0-mac-arm64.zip.blockmap</a> | 16 Byte | <code>4fd6c7d73e713d7f54f173dfc845d046d267f9e62c80a92670b0696131bfb74a</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/stable-mac.yml">stable-mac.yml</a> | 281 Byte | <code>7e077dcf6f5d3ce570ed26c59c7aa8efa491dd7882203be94c807798c852aa48</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/develop/kinetick-harness-1.0.0-mac-arm64.dmg">kinetick-harness-1.0.0-mac-arm64.dmg</a> | 11 Byte | <code>eac5da462cb16554774d722fa4093739ffc9ade2f4c6e8ee54041e71908f1408</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/develop/kinetick-harness-1.0.0-mac-arm64.zip">kinetick-harness-1.0.0-mac-arm64.zip</a> | 17 Byte | <code>2a0b19afdfe6ba2d01a822bf194bf3a6e59fb0cf1dd907141a6f081a735bfd88</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/develop/kinetick-harness-1.0.0-mac-arm64.zip.blockmap">kinetick-harness-1.0.0-mac-arm64.zip.blockmap</a> | 16 Byte | <code>4fd6c7d73e713d7f54f173dfc845d046d267f9e62c80a92670b0696131bfb74a</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/develop-mac.yml">develop-mac.yml</a> | 282 Byte | <code>2281c05c95998362a00e260be0af61e20af1a8e4dd442090c0608231f723c5f3</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/kinetick-harness-1.0.0-mac-arm64.dmg">kinetick-harness-1.0.0-mac-arm64.dmg</a> | 11 Byte | <code>eac5da462cb16554774d722fa4093739ffc9ade2f4c6e8ee54041e71908f1408</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/kinetick-harness-1.0.0-mac-arm64.zip">kinetick-harness-1.0.0-mac-arm64.zip</a> | 17 Byte | <code>2a0b19afdfe6ba2d01a822bf194bf3a6e59fb0cf1dd907141a6f081a735bfd88</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/kinetick-harness-1.0.0-mac-arm64.zip.blockmap">kinetick-harness-1.0.0-mac-arm64.zip.blockmap</a> | 16 Byte | <code>4fd6c7d73e713d7f54f173dfc845d046d267f9e62c80a92670b0696131bfb74a</code> |
| <a href="https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/nightly-mac.yml">nightly-mac.yml</a> | 274 Byte | <code>f64792d492d3ffc5f9d8188990002c3c4afbfb38c7230a79f47eb8a5c297132a</code> |

</details>

If the Repository is a public Repository, the Download path of this Medium summary and the test release ID will also be public. Random prefixes cannot replace access authentication.
