#!/usr/bin/env python3
"""Speaker extraction script for VoxSplit Electron app."""

import sys
import json
import os


def main():
    if len(sys.argv) < 5:
        print(
            json.dumps(
                {
                    "error": "Usage: extract.py <audio_path> <segments_json> <speakers_json> <output_dir>"
                }
            )
        )
        sys.exit(1)

    audio_path = os.path.realpath(sys.argv[1])

    try:
        segments = json.loads(sys.argv[2])
        if not isinstance(segments, list):
            raise ValueError("segments must be a JSON array")
        for seg in segments:
            if not isinstance(seg, dict) or "start" not in seg or "end" not in seg or "label" not in seg:
                raise ValueError("each segment must have start, end, and label fields")
            if not (isinstance(seg["start"], (int, float)) and isinstance(seg["end"], (int, float))):
                raise ValueError("segment start/end must be numeric")
            if seg["start"] < 0 or seg["end"] < 0 or seg["end"] <= seg["start"]:
                raise ValueError("segment start/end values are invalid")
    except (json.JSONDecodeError, ValueError) as e:
        print(json.dumps({"error": f"Invalid segments argument: {e}"}))
        sys.exit(1)

    try:
        speakers = json.loads(sys.argv[3])
        if not isinstance(speakers, list):
            raise ValueError("speakers must be a JSON array")
        # Validate all speaker IDs are non-negative integers
        speakers = [int(s) for s in speakers]
        if any(s < 0 for s in speakers):
            raise ValueError("speaker IDs must be non-negative integers")
    except (json.JSONDecodeError, ValueError) as e:
        print(json.dumps({"error": f"Invalid speakers argument: {e}"}))
        sys.exit(1)

    output_dir = os.path.realpath(sys.argv[4])

    if not os.path.exists(audio_path):
        print(json.dumps({"error": f"File not found: {audio_path}"}))
        sys.exit(1)

    if not os.path.isfile(audio_path):
        print(json.dumps({"error": f"Path is not a file: {audio_path}"}))
        sys.exit(1)

    os.makedirs(output_dir, exist_ok=True)

    print(f"Loading audio: {os.path.basename(audio_path)}", flush=True)

    try:
        import numpy as np
        import soundfile as sf

        # Load audio
        audio, sr = sf.read(audio_path)

        # Handle stereo by converting to mono
        if len(audio.shape) > 1:
            audio = audio.mean(axis=1)

        base_name = os.path.splitext(os.path.basename(audio_path))[0]
        output_files = []
        total_duration = 0

        for speaker in speakers:
            # speakers list already validated as ints above
            print(f"Extracting Speaker {speaker}...", flush=True)

            # Get segments for this speaker — compare as int on both sides
            speaker_segments = [s for s in segments if int(s["label"]) == speaker]

            if not speaker_segments:
                print(f"No segments found for Speaker {speaker}", flush=True)
                continue

            # Extract audio for each segment
            speaker_audio = []
            for seg in speaker_segments:
                start_sample = int(seg["start"] * sr)
                end_sample = int(seg["end"] * sr)
                speaker_audio.append(audio[start_sample:end_sample])

            # Concatenate all segments
            combined = np.concatenate(speaker_audio)
            duration = len(combined) / sr
            total_duration += duration

            # Save output
            output_filename = f"{base_name}_speaker_{speaker}.wav"
            output_path = os.path.join(output_dir, output_filename)

            sf.write(output_path, combined, sr)

            output_files.append(
                {
                    "speaker": speaker,
                    "path": output_path,
                    "filename": output_filename,
                    "duration": duration,
                }
            )

            print(f"Saved: {output_filename} ({duration:.1f}s)", flush=True)

        result = {
            "files": output_files,
            "total_duration": total_duration,
            "count": len(output_files),
        }

        print(json.dumps(result))

    except ImportError as e:
        print(
            json.dumps(
                {"error": f"Missing dependency: {e}. Run: pip install soundfile numpy"}
            )
        )
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)


if __name__ == "__main__":
    main()
