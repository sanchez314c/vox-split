# VoxSplit Deployment Guide

How to release and distribute VoxSplit.

## Release Channels

### GitHub Releases (Primary)

All releases are published via GitHub Releases.

**URL:** https://github.com/sanchez314c/vox-split/releases

**Artifacts:**
- `VoxSplit-1.0.0.AppImage` — Linux portable
- `voxsplit_1.0.0_amd64.deb` — Linux package

---

## Release Process

### 1. Pre-Release Checklist

- [ ] All tests pass
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] Version number incremented in package.json
- [ ] No hardcoded secrets or API keys
- [ ] Build succeeds on all target platforms

---

### 2. Update Version

Edit `package.json`:

```json
{
  "name": "vox-split",
  "version": "1.0.1"
}
```

Also update version references in:
- `CHANGELOG.md`
- `docs/README.md`

---

### 3. Update CHANGELOG.md

```markdown
## v1.0.1 - 2026-04-11

### Added
- New feature

### Fixed
- Bug fix

### Changed
- Improvement
```

---

### 4. Commit Changes

```bash
git add package.json CHANGELOG.md
git commit -m "Bump version to 1.0.1"
```

---

### 5. Create Git Tag

```bash
git tag v1.0.1
git push origin main
git push origin v1.0.1
```

---

### 6. Build Release Artifacts

```bash
# Linux AppImage
npm run build:appimage

# Linux DEB
npm run build:deb
```

Outputs in `dist/`:
- `VoxSplit-1.0.1.AppImage`
- `voxsplit_1.0.1_amd64.deb`

---

### 7. Create GitHub Release

1. Go to GitHub → Releases → "Draft a new release"
2. Tag: Select `v1.0.1`
3. Title: `v1.0.1`
4. Description: Copy from CHANGELOG.md
5. Attach artifacts:
   - `dist/VoxSplit-1.0.1.AppImage`
   - `dist/voxsplit_1.0.1_amd64.deb`
6. Publish release

---

## Versioning Strategy

VoxSplit follows **Semantic Versioning** (SemVer):

- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

Examples:
- `1.0.0` → `1.0.1` — Bug fix
- `1.0.1` → `1.1.0` — New feature
- `1.1.0` → `2.0.0` — Breaking change

---

## Release Channels

### Stable

- Released via GitHub Releases
- Tagged with version number
- Tested on all platforms
- Documented in CHANGELOG

### Beta/Testing

Not currently used. For future:

- Pre-release tag: `v1.1.0-beta.1`
- GitHub pre-release checkbox
- Separate discussion/testing period

---

## Distribution Methods

### Direct Download

Users download from GitHub Releases:
https://github.com/sanchez314c/vox-split/releases

### Package Managers (Future)

**Snap Store:**
```bash
snap install voxsplit
```

**Flathub:**
```bash
flatpak install com.voxsplit.app
```

**Homebrew Cask (macOS):**
```bash
brew install --cask voxsplit
```

**AUR (Arch Linux):**
```bash
yay -S voxsplit
```

---

## Post-Release Tasks

### Announcements

- GitHub Release (automatic via publish)
- Project README update (if major version)
- Social media (optional)

### Monitoring

- Watch for bug reports
- Track download stats (GitHub provides)
- Respond to issues promptly

---

## Rollback Procedure

If a critical issue is found:

### 1. Yank Release

- Delete release from GitHub
- Update release notes: "Yanked due to critical bug"

### 2. Fix Issue

- Create hotfix branch
- Implement fix
- Test thoroughly

### 3. Release Patch

```bash
git checkout -b hotfix/critical-bug
# Fix the bug
git checkout main
git merge hotfix/critical-bug
git tag v1.0.2
git push origin v1.0.2
```

### 4. Build and Publish

Build new release artifacts and publish to GitHub.

---

## Continuous Deployment (Future)

To automate releases:

### GitHub Actions

Create `.github/workflows/release.yml`:

```yaml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 16
      - run: npm install
      - run: npm run build:appimage
      - run: npm run build:deb
      - uses: softprops/action-gh-release@v1
        with:
          files: |
            dist/*.AppImage
            dist/*.deb
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

This automatically builds and publishes when you push a tag.

---

## Security Considerations

### Code Signing

**Not currently implemented.** Recommended for production:

**Linux:**
- Sign AppImage with GPG key
- Publish key fingerprint in README

**macOS:**
- Apple Developer certificate required
- Notarization for macOS 10.15+

**Windows:**
- Code signing certificate required
- Authenticode signing

### Checksums

Provide SHA256 checksums for download verification:

```bash
shasum -a 256 dist/VoxSplit-1.0.0.AppImage > dist/VoxSplit-1.0.0.AppImage.sha256
shasum -a 256 dist/voxsplit_1.0.0_amd64.deb > dist/voxsplit_1.0.0_amd64.deb.sha256
```

Include checksum files in GitHub Release.

---

## Download Statistics

GitHub provides download stats per release:
- Go to Releases → Select release → View downloads

Track over time to measure adoption.

---

## Support Policy

### Supported Versions

Only the latest major version is supported.

| Version | Supported Until |
|---------|-----------------|
| 1.x.x   | 2.0.0 release   |

### Security Updates

Critical security issues will be patched in all supported versions.

### Bug Fixes

Only latest version receives bug fixes. Users encouraged to update.

---

## Next Steps

- [BUILD_COMPILE.md](BUILD_COMPILE.md) — Build system details
- [WORKFLOW.md](WORKFLOW.md) — Development workflow
- [CHANGELOG.md](../CHANGELOG.md) — Version history
