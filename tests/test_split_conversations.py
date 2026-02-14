import json
import subprocess
import sys
from pathlib import Path

from scripts.split_conversations import split_conversations


def test_split_conversations_writes_expected_chunks(tmp_path: Path):
    input_file = tmp_path / "conversations.json"
    data = [{"id": i} for i in range(205)]
    input_file.write_text(json.dumps(data), encoding="utf-8")

    chunks = split_conversations(input_file, output_prefix="conversations_part", chunk_size=100)

    assert chunks == 3
    first = json.loads((tmp_path / "conversations_part_1.json").read_text(encoding="utf-8"))
    second = json.loads((tmp_path / "conversations_part_2.json").read_text(encoding="utf-8"))
    third = json.loads((tmp_path / "conversations_part_3.json").read_text(encoding="utf-8"))

    assert len(first) == 100
    assert len(second) == 100
    assert len(third) == 5
    assert first[0]["id"] == 0
    assert third[-1]["id"] == 204


def test_split_conversations_rejects_non_array_input(tmp_path: Path):
    input_file = tmp_path / "conversations.json"
    input_file.write_text(json.dumps({"id": 1}), encoding="utf-8")

    try:
        split_conversations(input_file, output_prefix="conversations_part", chunk_size=100)
    except ValueError as exc:
        assert "must be an array" in str(exc)
    else:
        raise AssertionError("Expected ValueError")


def test_cli_missing_file_returns_error(tmp_path: Path):
    script_path = Path("scripts/split_conversations.py").resolve()

    proc = subprocess.run(
        [sys.executable, str(script_path), str(tmp_path / "missing.json")],
        capture_output=True,
        text=True,
        check=False,
    )

    assert proc.returncode == 1
    assert "input file not found" in proc.stdout
