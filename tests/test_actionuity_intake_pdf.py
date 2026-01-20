import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from backend.actionuity_intake_pdf import generate_actionuity_intake_pdf


def test_generate_actionuity_intake_pdf(tmp_path: Path) -> None:
    output_path = tmp_path / "Actionuity_Intake_TrueFillable.pdf"
    result = generate_actionuity_intake_pdf(output_path)

    assert result == output_path
    assert output_path.exists()
    assert output_path.stat().st_size > 0
