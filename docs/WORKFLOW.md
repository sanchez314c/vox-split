# VoxSplit Development Workflow

How VoxSplit is developed, tested, and released.

## Development Lifecycle

```
Planning → Development → Testing → Review → Merge → Release
```

---

## Branching Strategy

VoxSplit uses a simple branching model:

### Main Branch

- **Name:** `main`
- **Purpose:** Production-ready code
- **Protection:** Require PR for changes
- **Status:** Always deployable

### Feature Branches

- **Name:** `feature/feature-name` or `fix/bug-name`
- **Created from:** `main`
- **Merged into:** `main` via PR
- **Deleted after:** merge

### Example Branch Names

```
feature/youtube-support
feature/batch-processing
fix/audio-loading-bug
fix/linux-transparency
```

---

## Development Process

### 1. Planning

Before writing code:

- [ ] Check if feature is planned (see [TODO.md](TODO.md))
- [ ] Check for existing issues/PRs
- [ ] Consider impact on other platforms
- [ ] Review relevant documentation

### 2. Development

```bash
# Create feature branch
git checkout -b feature/amazing-feature

# Make changes
# ... code ...

# Test changes
npm start

# Commit
git add .
git commit -m "Add amazing feature"
```

**Commit Message Format:**
```
Add amazing feature

- Implemented X
- Fixed Y
- Updated Z docs

Closes #123
```

### 3. Testing

Manual testing checklist:

- [ ] Test on primary development platform
- [ ] Test on all platforms if possible
- [ ] Test with various audio formats
- [ ] Test error cases
- [ ] Verify no console errors

### 4. Pull Request

```bash
# Push branch
git push origin feature/amazing-feature

# Create PR on GitHub
```

**PR Requirements:**
- Fill out PR template
- Link to related issue
- Include screenshots for UI changes
- Update CHANGELOG.md

### 5. Code Review

Maintainer review checklist:

- [ ] Code follows project conventions
- [ ] No security issues
- [ ] Cross-platform compatibility
- [ ] Documentation updated
- [ ] Tests added (if applicable)

### 6. Merge

- Squash and merge to `main`
- Delete feature branch
- Update version if needed

---

## Release Process

### Pre-Release Checklist

- [ ] All tests pass
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] Version bumped in package.json
- [ ] No hardcoded secrets
- [ ] Build succeeds on all platforms

### Release Steps

```bash
# 1. Update version
vim package.json  # Update "version"

# 2. Update CHANGELOG
vim CHANGELOG.md

# 3. Commit
git add package.json CHANGELOG.md
git commit -m "Bump version to 1.0.1"

# 4. Tag
git tag v1.0.1
git push origin main
git push origin v1.0.1

# 5. Build
npm run build:appimage
npm run build:deb

# 6. Create GitHub Release
# Upload dist/ artifacts
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for details.

---

## Testing Strategy

### Manual Testing

VoxSplit currently relies on manual testing:

**Test Matrix:**

| Platform | Audio Format | Speakers | YouTube |
|----------|--------------|----------|---------|
| Linux    | WAV, MP3     | 2, 5, 10 | Yes     |
| macOS    | WAV, MP3     | 2, 5     | Yes     |
| Windows  | WAV, MP3     | 2, 5     | Yes     |

**Test Cases:**
1. Load local file (each format)
2. YouTube download
3. Diarization (each speaker count)
4. Extraction (all, selected)
5. Error handling (invalid file, URL, etc.)

### Future: Automated Testing

Planned test infrastructure:

```javascript
// Example: Jest unit tests
describe('Diarization', () => {
  test('parses valid JSON result', () => {
    const result = parseDiarizeOutput(validJson);
    expect(result.segments).toHaveLength(42);
  });
});
```

---

## Continuous Integration

### Current: None

VoxSplit does not currently use CI/CD automation.

### Planned: GitHub Actions

Future `.github/workflows/ci.yml`:

```yaml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 16
      - run: npm install
      - run: npm test  # When tests exist
      - run: npm run build
```

---

## Versioning

VoxSplit follows **Semantic Versioning**:

- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

Examples:
- `1.0.0` → `1.0.1` — Bug fix
- `1.0.1` → `1.1.0` — New feature
- `1.1.0` → `2.0.0` — Breaking change

See [VERSION_MAP.md](../VERSION_MAP.md) for version history.

---

## Changelog Maintenance

Every change goes into CHANGELOG.md:

```markdown
## v1.0.1 - 2026-04-11

### Added
- New feature description

### Fixed
- Bug fix description

### Changed
- Improvement description

### Security
- Security fix description
```

---

## Documentation Updates

Documentation is updated with code:

- [README.md](../README.md) — User-facing changes
- [docs/API.md](API.md) — New IPC channels
- [docs/ARCHITECTURE.md](ARCHITECTURE.md) — Architecture changes
- [CHANGELOG.md](../CHANGELOG.md) — Version history

---

## Issue Management

### Issue Labels

- `bug` — Bug reports
- `enhancement` — Feature requests
- `documentation` — Doc improvements
- `help wanted` — Community contributions welcome
- `good first issue` — Good for newcomers

### Issue Triage

1. New issue created
2. Review within 48 hours
3. Assign to milestone or backlog
4. Respond with questions or plan
5. Update status as work progresses

---

## Community Contributions

### How to Contribute

See [CONTRIBUTING.md](../CONTRIBUTING.md) for full guide.

### Pull Request Review Process

1. PR submitted
2. Automated checks (when CI exists)
3. Manual review (currently)
4. Request changes or approve
5. Merge or close

### Recognition

Contributors credited in:
- CHANGELOG.md
- Release notes
- Contributors section in README

---

## Communication Channels

- **Issues:** https://github.com/sanchez314c/vox-split/issues
- **Discussions:** https://github.com/sanchez314c/vox-split/discussions
- **Email:** software@jasonpaulmichaels.co

---

## Project Governance

### Maintainer

- J. Michaels (@sanchez314c)

### Decision Making

- Benevolent dictator model
- Community input via issues/PRs
- Major changes discussed first

### Code of Conduct

See [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md).

---

## Next Steps

- [CONTRIBUTING.md](../CONTRIBUTING.md) — How to contribute
- [DEVELOPMENT.md](DEVELOPMENT.md) — Dev environment
- [DEPLOYMENT.md](DEPLOYMENT.md) — Release process
