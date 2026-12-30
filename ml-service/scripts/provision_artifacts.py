"""Fail-closed artifact provisioning script for AutoIntel AI ML Service.

Downloads a verified v1.1.1 artifact ZIP from private object storage (or local file://),
checks archive SHA-256, rejects unsafe ZIP paths, validates artifact_manifest.json
and all 13 artifact checksums, and atomically installs them into ARTIFACTS_DIR.
"""

import hashlib
import json
import os
import shutil
import sys
import tempfile
import urllib.request
import zipfile
from pathlib import Path

EXPECTED_MODEL_VERSION = "1.1.1"
EXPECTED_ARTIFACT_COUNT = 13


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_artifacts_dir(artifacts_dir: Path) -> bool:
    manifest_path = artifacts_dir / "artifact_manifest.json"
    if not manifest_path.exists():
        return False
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if manifest.get("model_version") != EXPECTED_MODEL_VERSION:
        raise ValueError(
            f"Manifest model_version '{manifest.get('model_version')}' != '{EXPECTED_MODEL_VERSION}'"
        )
    expected = manifest.get("expected_artifacts", [])
    if len(expected) != EXPECTED_ARTIFACT_COUNT:
        raise ValueError(
            f"Expected {EXPECTED_ARTIFACT_COUNT} artifacts in manifest, found {len(expected)}"
        )
    checksums = manifest.get("checksums_sha256", {})
    for fname in expected:
        fpath = artifacts_dir / fname
        if not fpath.exists():
            raise FileNotFoundError(f"Missing required artifact: {fname}")
        if checksums.get(fname) != sha256_file(fpath):
            raise ValueError(f"SHA-256 checksum mismatch for artifact: {fname}")
    return True


def safe_extract_zip(zip_path: Path, dest_dir: Path) -> None:
    with zipfile.ZipFile(zip_path, "r") as zf:
        for info in zf.infolist():
            rel = Path(info.filename)
            if rel.is_absolute() or ".." in rel.parts:
                raise ValueError(f"Unsafe ZIP entry rejected: {info.filename}")
            # Reject symlinks (POSIX external_attr high bits 0o120000)
            if (info.external_attr >> 16) & 0o170000 == 0o120000:
                raise ValueError(f"Symlink ZIP entry rejected: {info.filename}")
        zf.extractall(dest_dir)


def download_archive(url: str, dest_zip: Path, auth_token: str = "", auth_header: str = "Authorization") -> None:
    req = urllib.request.Request(url)
    if auth_token:
        value = auth_token if auth_token.lower().startswith("bearer ") else f"Bearer {auth_token}"
        req.add_header(auth_header, value)
    with urllib.request.urlopen(req, timeout=120) as resp, open(dest_zip, "wb") as out:
        shutil.copyfileobj(resp, out)


def provision(
    artifacts_dir: Path,
    archive_url: str = "",
    archive_sha256: str = "",
    auth_token: str = "",
) -> None:
    artifacts_dir = Path(artifacts_dir)
    if artifacts_dir.exists():
        try:
            if verify_artifacts_dir(artifacts_dir):
                print(f"[provision] Verified existing v{EXPECTED_MODEL_VERSION} artifacts in {artifacts_dir}")
                return
        except (FileNotFoundError, ValueError) as exc:
            if not archive_url:
                raise RuntimeError(f"Existing artifacts invalid and no ARTIFACT_ARCHIVE_URL provided: {exc}") from exc

    if not archive_url:
        raise RuntimeError(
            f"Artifacts missing in {artifacts_dir} and ARTIFACT_ARCHIVE_URL is not configured."
        )
    if not archive_sha256:
        raise RuntimeError("ARTIFACT_ARCHIVE_SHA256 is required for fail-closed archive verification.")

    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        zip_path = tmp_path / "artifacts.zip"
        stage_dir = tmp_path / "stage"
        stage_dir.mkdir(parents=True, exist_ok=True)

        print(f"[provision] Downloading artifact archive...")
        download_archive(archive_url, zip_path, auth_token=auth_token)

        actual_zip_sha = sha256_file(zip_path)
        if actual_zip_sha.lower() != archive_sha256.strip().lower():
            raise ValueError(
                f"Archive SHA-256 mismatch: expected {archive_sha256}, got {actual_zip_sha}"
            )

        safe_extract_zip(zip_path, stage_dir)
        if not verify_artifacts_dir(stage_dir):
            raise FileNotFoundError("artifact_manifest.json missing in extracted archive.")

        artifacts_dir.mkdir(parents=True, exist_ok=True)
        manifest = json.loads((stage_dir / "artifact_manifest.json").read_text(encoding="utf-8"))
        for fname in manifest["expected_artifacts"] + ["artifact_manifest.json"]:
            shutil.copy2(stage_dir / fname, artifacts_dir / fname)

    verify_artifacts_dir(artifacts_dir)
    print(f"[provision] Successfully provisioned and verified {EXPECTED_ARTIFACT_COUNT} v{EXPECTED_MODEL_VERSION} artifacts.")


if __name__ == "__main__":
    default_dir = Path(__file__).resolve().parent.parent / "artifacts"
    target_dir = Path(os.getenv("ARTIFACTS_DIR", default_dir))
    url = os.getenv("ARTIFACT_ARCHIVE_URL", "").strip()
    expected_sha = os.getenv("ARTIFACT_ARCHIVE_SHA256", "").strip()
    token = os.getenv("ARTIFACT_AUTH_TOKEN", "").strip()
    try:
        provision(target_dir, archive_url=url, archive_sha256=expected_sha, auth_token=token)
    except Exception as exc:
        print(f"[provision] FATAL: {exc}", file=sys.stderr)
        sys.exit(1)
