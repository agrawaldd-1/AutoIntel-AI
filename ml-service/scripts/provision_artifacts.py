"""Fail-closed artifact provisioning script for AutoIntel AI ML Service.

Supports authenticated downloads from private GitHub repositories via the
GitHub REST Contents API (Accept: application/vnd.github.raw+json) or
configured HTTPS storage, while preventing credential forwarding to untrusted
hosts or across redirects.
"""

import hashlib
import json
import os
import shutil
import sys
import tempfile
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

EXPECTED_MODEL_VERSION = "1.1.1"
EXPECTED_ARTIFACT_COUNT = 13
GITHUB_API_HOST = "api.github.com"
DEFAULT_ALLOWED_AUTH_HOSTS = {GITHUB_API_HOST}


class SafeRedirectHandler(urllib.request.HTTPRedirectHandler):
    """Strip Authorization headers on any redirect and block non-HTTPS redirects."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        parsed_new = urllib.parse.urlparse(newurl)
        if parsed_new.scheme != "https":
            raise ValueError(f"Blocked insecure redirect to scheme '{parsed_new.scheme}'")
        new_req = super().redirect_request(req, fp, code, msg, headers, newurl)
        if new_req is not None:
            new_req.headers.pop("Authorization", None)
            new_req.unredirected_hdrs.pop("Authorization", None)
        return new_req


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
            if (info.external_attr >> 16) & 0o170000 == 0o120000:
                raise ValueError(f"Symlink ZIP entry rejected: {info.filename}")
        zf.extractall(dest_dir)


def _get_allowed_auth_hosts() -> set[str]:
    extra = os.getenv("ARTIFACT_ALLOWED_AUTH_HOSTS", "")
    hosts = {h.strip().lower() for h in extra.split(",") if h.strip()}
    return DEFAULT_ALLOWED_AUTH_HOSTS | hosts


def build_download_request(
    url: str,
    auth_token: str = "",
    auth_header: str = "Authorization",
    allowed_auth_hosts: set[str] | None = None,
) -> urllib.request.Request:
    parsed = urllib.parse.urlparse(url)
    req = urllib.request.Request(url)
    host = (parsed.hostname or "").lower()

    if host == GITHUB_API_HOST:
        req.add_header("Accept", "application/vnd.github.raw+json")
        req.add_header("X-GitHub-Api-Version", "2022-11-28")
        req.add_header("User-Agent", "AutoIntel-Artifact-Provisioner")

    if auth_token:
        trusted_hosts = allowed_auth_hosts if allowed_auth_hosts is not None else _get_allowed_auth_hosts()
        if parsed.scheme != "https" or host not in trusted_hosts:
            raise ValueError(
                f"Refusing to send ARTIFACT_AUTH_TOKEN to untrusted or non-HTTPS host: {url}"
            )
        value = auth_token if auth_token.lower().startswith("bearer ") else f"Bearer {auth_token}"
        req.add_header(auth_header, value)

    return req


def download_archive(
    url: str,
    dest_zip: Path,
    auth_token: str = "",
    auth_header: str = "Authorization",
    allowed_auth_hosts: set[str] | None = None,
) -> None:
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme not in ("https", "file"):
        raise ValueError(f"Unsupported archive URL scheme '{parsed.scheme}'; only https or file allowed.")

    req = build_download_request(
        url,
        auth_token=auth_token,
        auth_header=auth_header,
        allowed_auth_hosts=allowed_auth_hosts,
    )
    opener = urllib.request.build_opener(SafeRedirectHandler())
    with opener.open(req, timeout=120) as resp, open(dest_zip, "wb") as out:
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

        print("[provision] Downloading artifact archive...")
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
