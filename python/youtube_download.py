#!/usr/bin/env python3
"""YouTube download script for VoxSplit Electron app."""

import sys
import json
import os
import subprocess
import re


def sanitize_filename(name):
    """Remove invalid/problematic characters from filename."""
    # Remove characters that cause shell issues
    name = re.sub(r'[<>:"/\\|?*()\'`$!&;]', "", name)
    # Replace spaces with underscores
    name = name.replace(" ", "_")
    # Remove multiple underscores
    name = re.sub(r"_+", "_", name)
    return name.strip("_")


ALLOWED_YOUTUBE_PATTERN = re.compile(
    r"^https?://(www\.|m\.)?(youtube\.com/(watch\?v=|shorts/)[\w-]{11}|youtu\.be/[\w-]{11})(?:[?&][\w=&.%-]*)?$"
)


def main():
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: youtube_download.py <url> <output_dir>"}))
        sys.exit(1)

    url = sys.argv[1]
    output_dir = os.path.realpath(sys.argv[2])

    # Secondary server-side URL validation — the renderer validates too, but
    # defense-in-depth ensures no unexpected URLs reach yt-dlp.
    if not ALLOWED_YOUTUBE_PATTERN.match(url):
        print(json.dumps({"error": "URL does not appear to be a valid YouTube URL"}))
        sys.exit(1)

    os.makedirs(output_dir, exist_ok=True)

    print("Downloading audio from YouTube...", flush=True)

    try:
        # Get video info first
        info_cmd = ["yt-dlp", "--dump-json", "--no-warnings", url]

        result = subprocess.run(info_cmd, capture_output=True, text=True)
        if result.returncode != 0:
            print(json.dumps({"error": f"Failed to get video info: {result.stderr}"}))
            sys.exit(1)

        info = json.loads(result.stdout)
        title = sanitize_filename(info.get("title", "audio"))

        print(f"Video: {info.get('title', 'Unknown')}", flush=True)
        print(f"Duration: {info.get('duration', 0)}s", flush=True)

        output_path = os.path.join(output_dir, f"{title}.wav")

        # Download and convert to WAV
        download_cmd = [
            "yt-dlp",
            "-x",  # Extract audio
            "--audio-format",
            "wav",
            "--audio-quality",
            "0",  # Best quality
            "-o",
            output_path,
            "--no-playlist",
            "--no-warnings",
            url,
        ]

        print("Downloading and converting to WAV...", flush=True)

        process = subprocess.Popen(
            download_cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True
        )

        for line in process.stdout:
            line = line.strip()
            if line:
                print(line, flush=True)

        process.wait()

        if process.returncode != 0:
            print(json.dumps({"error": "Download failed"}))
            sys.exit(1)

        # yt-dlp may add extension, find the actual file
        actual_path = output_path
        if not os.path.exists(actual_path):
            # Look for the file with .wav extension
            for f in os.listdir(output_dir):
                if f.startswith(title) and f.endswith(".wav"):
                    actual_path = os.path.join(output_dir, f)
                    break

        if not os.path.exists(actual_path):
            print(json.dumps({"error": f"Output file not found: {output_path}"}))
            sys.exit(1)

        result = {
            "path": actual_path,
            "title": info.get("title", "Unknown"),
            "duration": info.get("duration", 0),
        }

        print(json.dumps(result))

    except FileNotFoundError:
        print(
            json.dumps({"error": "yt-dlp not found. Install with: pip install yt-dlp"})
        )
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)


if __name__ == "__main__":
    main()
