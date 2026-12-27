
## Pre-release checklist

After verifying the following information, click **Review deployments**, select <code>desktop-production</code>, and click **Approve and deploy**. If the information is incorrect, click **Reject**.

| Project | Release info |
| --- | --- |
| Environment | <code>production</code> |
| Version | <code>1.0.0</code> |
| Channel | <code>stable</code> |
| Publication channels | <code>stable</code>, <code>develop</code>, <code>nightly</code> |
| Rollout percentage (stable) | 20% |
| Rollout percentage (develop) | 20% |
| Rollout percentage (nightly) | 20% |
| Platform | <code>mac-arm64</code> |
| Download preview | <a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/stable/kinetick-harness-1.0.0-mac-arm64.dmg">https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/stable/kinetick-harness-1.0.0-mac-arm64.dmg</a><br><a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/develop/kinetick-harness-1.0.0-mac-arm64.dmg">https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/develop/kinetick-harness-1.0.0-mac-arm64.dmg</a><br><a href="https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/kinetick-harness-1.0.0-mac-arm64.dmg">https&#58;//download.deepseek.com/kh-desk/bin/mac-arm64/kinetick-harness-1.0.0-mac-arm64.dmg</a><br>After publishing, the destination is not guaranteed to be downloadable before approval. |
| Upgrade YAML | <a href="https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/stable-mac.yml">https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/stable-mac.yml</a><br><a href="https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/develop-mac.yml">https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/develop-mac.yml</a><br><a href="https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/nightly-mac.yml">https&#58;//download.deepseek.com/kh-desk/feeds/mac-arm64/nightly-mac.yml</a><br>This release will update this file; before approval it may not exist or may still point to the old version. |
| Package source | <a href="https&#58;//github.com/owner/repo/actions/runs/11/attempts/1">Inspect package run #11 · attempt 1</a><br>Source code:<code>master @ bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb</code><br>Packaging machine:<code>fixture-runner</code> |
| Signature and notarization | DMG validated<br>ZIP internal application validation passed |
| Official website installer | <a href="https&#58;//download.deepseek.com/desktop/kh-latest-macos-arm64.dmg">https&#58;//download.deepseek.com/desktop/kh-latest-macos-arm64.dmg</a><br>Replace with version <code>1.0.0</code>; existing installers will be replaced, with no anti-downgrade protection; the official website upload and reload run in a subsequent job and may require another approval. |
| Git tag | <code>desktop-v1.0.0</code> |

### Steps after approval

1. Re-verify artifacts and release goals; stop if they are inconsistent with the approval summary.
2. Lock each selected channel independently, upload missing files and skip content-consistent files; stop on content conflicts.
3. Update the above upgrade YAML and save independent release records per single channel.
4. Create the above Git tag for the actual packaging commit; if tag creation fails, log "Released, pending tag supplement".

<details>
<summary>Technical details and file list</summary>

COS bucket:<code>prod-1250000000</code>

Approval summary SHA-256: <code>cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc</code>

Uploaded files: 12; sizes and SHA-256 hashes correspond to the actual uploaded bytes, including updated YAML content.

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

If the repository is public, the download paths in this summary and the test release ID will also be public. Random prefixes do not replace access authentication.
