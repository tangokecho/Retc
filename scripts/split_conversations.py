#!/usr/bin/env python3
"""Split a JSON array of conversations into chunked files."""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def split_conversations(input_path: Path, output_prefix: str, chunk_size: int) -> int:
    """Split conversation records from a JSON array into chunk files.

    Returns the number of files written.
    """
    if chunk_size <= 0:
        raise ValueError("chunk_size must be a positive integer")

    with input_path.open("r", encoding="utf-8") as infile:
        data = json.load(infile)

    if not isinstance(data, list):
        raise ValueError("Input JSON must be an array of conversations")

    if not data:
        return 0

    output_dir = input_path.parent
    chunks_written = 0

    for index in range(0, len(data), chunk_size):
        chunk_number = chunks_written + 1
        output_file = output_dir / f"{output_prefix}_{chunk_number}.json"
        with output_file.open("w", encoding="utf-8") as outfile:
            json.dump(data[index : index + chunk_size], outfile, indent=2)
        chunks_written += 1

    return chunks_written


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "input",
        nargs="?",
        default="conversations.json",
        help="Path to the source JSON file (default: conversations.json)",
    )
    parser.add_argument(
        "--chunk-size",
        type=int,
        default=100,
        help="Number of conversations per output file (default: 100)",
    )
    parser.add_argument(
        "--output-prefix",
        default="conversations_part",
        help="Prefix for output files (default: conversations_part)",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    input_path = Path(args.input)

    if not input_path.exists():
        print(f"Error: input file not found: {input_path}")
        return 1

    try:
        chunks_written = split_conversations(
            input_path=input_path,
            output_prefix=args.output_prefix,
            chunk_size=args.chunk_size,
        )
    except json.JSONDecodeError as exc:
        print(f"Error: invalid JSON in {input_path}: {exc}")
        return 1
    except ValueError as exc:
        print(f"Error: {exc}")
        return 1

    if chunks_written == 0:
        print("No conversations found. No files were written.")
    else:
        print(f"Split complete. Wrote {chunks_written} files.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
