"""Render-compatible startup entrypoint with conservative CPU threading and single-worker Uvicorn."""

import os
import subprocess
import sys
from pathlib import Path

for env_var in [
    "OMP_NUM_THREADS",
    "OPENBLAS_NUM_THREADS",
    "MKL_NUM_THREADS",
    "NUMEXPR_NUM_THREADS",
    "VECLIB_MAXIMUM_THREADS",
]:
    os.environ.setdefault(env_var, "1")


def main() -> None:
    service_dir = Path(__file__).resolve().parent
    provision_script = service_dir / "scripts" / "provision_artifacts.py"

    # Fail closed if artifacts cannot be provisioned or verified
    subprocess.run([sys.executable, str(provision_script)], check=True)

    port = os.getenv("PORT", "8000")
    cmd = [
        sys.executable,
        "-m",
        "uvicorn",
        "main:app",
        "--host",
        "0.0.0.0",
        "--port",
        str(port),
        "--workers",
        "1",
    ]
    os.execv(sys.executable, cmd)


if __name__ == "__main__":
    main()
