#!/usr/bin/env python3
"""Speaker diarization script for VoxSplit Electron app."""

import sys
import json
import os

def main():
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: diarize.py <audio_path> <num_speakers>"}))
        sys.exit(1)

    audio_path = sys.argv[1]

    try:
        num_speakers = int(sys.argv[2])
        if num_speakers < 1 or num_speakers > 20:
            raise ValueError("num_speakers must be between 1 and 20")
    except ValueError as e:
        print(json.dumps({"error": f"Invalid num_speakers argument: {e}"}))
        sys.exit(1)

    # Resolve path to prevent traversal via symlinks
    audio_path = os.path.realpath(audio_path)

    if not os.path.exists(audio_path):
        print(json.dumps({"error": f"File not found: {audio_path}"}))
        sys.exit(1)

    if not os.path.isfile(audio_path):
        print(json.dumps({"error": f"Path is not a file: {audio_path}"}))
        sys.exit(1)

    print("Loading diarization model...", flush=True)

    try:
        from simple_diarizer.diarizer import Diarizer

        print("Initializing diarizer...", flush=True)
        diar = Diarizer(embed_model='xvec', cluster_method='sc')

        print(f"Running diarization on: {os.path.basename(audio_path)}", flush=True)
        print(f"Looking for {num_speakers} speakers...", flush=True)

        segments = diar.diarize(
            audio_path,
            num_speakers=num_speakers,
            threshold=0.5
        )

        print(f"Found {len(segments)} segments", flush=True)

        # Calculate speaker statistics
        speaker_stats = {}
        for seg in segments:
            speaker = seg['label']
            duration = seg['end'] - seg['start']

            if speaker not in speaker_stats:
                speaker_stats[speaker] = {
                    'count': 0,
                    'total_duration': 0.0
                }

            speaker_stats[speaker]['count'] += 1
            speaker_stats[speaker]['total_duration'] += duration

        # Convert segments to serializable format
        segments_json = [
            {
                'start': float(s['start']),
                'end': float(s['end']),
                'label': int(s['label'])
            }
            for s in segments
        ]

        # Convert speaker_stats keys to strings for JSON
        stats_json = {str(k): v for k, v in speaker_stats.items()}

        result = {
            "segments": segments_json,
            "stats": stats_json,
            "num_segments": len(segments),
            "num_speakers": len(speaker_stats)
        }

        print(json.dumps(result))

    except ImportError as e:
        print(json.dumps({"error": f"Missing dependency: {e}. Run: pip install simple-diarizer"}))
        sys.exit(1)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)


if __name__ == "__main__":
    main()
