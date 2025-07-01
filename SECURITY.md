# Security Policy

## Supported Versions

Currently supported versions of VoxSplit:

| Version | Supported          |
|---------|--------------------|
| 1.0.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in VoxSplit, please report it responsibly.

**DO NOT** create a public GitHub issue for security vulnerabilities.

### How to Report

Send an email to: software@jasonpaulmichaels.co

Include:
- Description of the vulnerability
- Steps to reproduce (if applicable)
- Potential impact
- Suggested fix (if known)

### Response Timeline

- Initial response within 48 hours
- Confirmation and triage within 7 days
- Patch release timeline depends on severity

### What Happens Next

1. We will acknowledge receipt of your report
2. We will investigate the vulnerability
3. We will work on a fix
4. We will release a security update
5. We will credit you in the release notes (if you wish)

## Security Considerations

VoxSplit is a desktop application with the following security boundaries:

### Local Processing
- All audio processing happens locally on your machine
- No data is sent to external servers (except YouTube download)
- No telemetry or analytics collection

### Python Subprocess Execution
- Python scripts are spawned locally by the Electron main process
- File paths are validated before being passed to subprocesses
- No arbitrary code execution

### YouTube URLs
- URLs are validated client-side and server-side
- Only standard YouTube URLs are accepted
- yt-dlp handles the actual download (separate security boundary)

### File System Access
- User explicitly selects input and output directories
- No automatic file deletion or modification
- Output files are created in user-selected locations

### External Dependencies
- simple-diarizer (ML library for speaker diarization)
- yt-dlp (YouTube downloader)
- Both are widely-used open-source projects

## Security Best Practices for Users

1. **Download from official sources**: Only install VoxSplit from the official GitHub repository
2. **Verify downloads**: Check file hashes when available
3. **Keep updated**: Install security updates promptly
4. **Scan audio files**: If processing untrusted audio, be aware that malformed files could crash the app
5. **Review YouTube URLs**: Only download from trusted sources

## Disclaimer

VoxSplit is provided as-is without warranty. While we strive to follow security best practices, no software is completely secure.
