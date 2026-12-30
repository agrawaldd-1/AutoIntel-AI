import hashlib
import json
import zipfile
from pathlib import Path
import pytest

from scripts.provision_artifacts import provision, sha256_file, verify_artifacts_dir


def _build_synthetic_zip(tmp_path: Path, tamper_manifest_hash: bool = False, unsafe_entry: bool = False) -> tuple[Path, str]:
    src = tmp_path / "src_files"
    src.mkdir(parents=True, exist_ok=True)
    expected = [
        "champion_price_model.joblib", "tfidf_vectorizer.joblib", "tfidf_matrix.joblib",
        "rec_num_scaler.joblib", "rec_num_scaled.joblib", "knn_finder.joblib",
        "cluster_scaler.joblib", "kmeans_model.joblib", "car_catalog.csv",
        "model_metadata.json", "drift_baseline.json", "inference_test_cases.json", "requirements-inference.txt",
    ]
    checksums = {}
    for fn in expected:
        p = src / fn
        p.write_text(f"synthetic-{fn}", encoding="utf-8")
        checksums[fn] = sha256_file(p)

    if tamper_manifest_hash:
        checksums["model_metadata.json"] = "0" * 64

    manifest = {
        "model_version": "1.1.1",
        "expected_artifacts": expected,
        "checksums_sha256": checksums,
    }
    (src / "artifact_manifest.json").write_text(json.dumps(manifest), encoding="utf-8")

    zip_path = tmp_path / "synthetic_artifacts.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for fn in expected + ["artifact_manifest.json"]:
            zf.write(src / fn, arcname=fn)
        if unsafe_entry:
            zf.writestr("../evil.txt", "blocked")
    return zip_path, sha256_file(zip_path)


def test_provision_valid_synthetic_archive(tmp_path: Path):
    zip_path, zip_sha = _build_synthetic_zip(tmp_path)
    target_dir = tmp_path / "artifacts"
    provision(target_dir, archive_url=zip_path.as_uri(), archive_sha256=zip_sha)
    assert verify_artifacts_dir(target_dir) is True


def test_provision_rejects_archive_sha_mismatch(tmp_path: Path):
    zip_path, _ = _build_synthetic_zip(tmp_path)
    with pytest.raises(ValueError, match="Archive SHA-256 mismatch"):
        provision(tmp_path / "artifacts", archive_url=zip_path.as_uri(), archive_sha256="f" * 64)


def test_provision_rejects_unsafe_zip_traversal(tmp_path: Path):
    zip_path, zip_sha = _build_synthetic_zip(tmp_path, unsafe_entry=True)
    with pytest.raises(ValueError, match="Unsafe ZIP entry rejected"):
        provision(tmp_path / "artifacts", archive_url=zip_path.as_uri(), archive_sha256=zip_sha)


def test_provision_rejects_tampered_artifact_checksum(tmp_path: Path):
    zip_path, zip_sha = _build_synthetic_zip(tmp_path, tamper_manifest_hash=True)
    with pytest.raises(ValueError, match="SHA-256 checksum mismatch"):
        provision(tmp_path / "artifacts", archive_url=zip_path.as_uri(), archive_sha256=zip_sha)


def test_provision_fails_closed_when_unconfigured(tmp_path: Path):
    with pytest.raises(RuntimeError, match="ARTIFACT_ARCHIVE_URL is not configured"):
        provision(tmp_path / "empty_artifacts")
