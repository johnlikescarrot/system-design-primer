#!/usr/bin/env python3
"""Reconstruct and publish the Definitive Edition film on a GitHub runner.

The production sandbox cannot reach GitHub's release-upload host, so the
film was staged as content-addressed Git blobs via the Git Data API (see
src/stage-release.ts). This script runs in GitHub Actions (which can):
fetches every blob, verifies each part's Git SHA-1 and the complete
SHA-256 against out/publish-request.json and out/verification.json,
preserves the previous canonical release asset under a backup name,
uploads the verified film as `system-design-masterclass.mp4` (replacing
the v1 asset at the same release URL), uploads the companion files, and
prepends a Definitive Edition section to the release notes.

Idempotent: if the canonical asset already carries the target digest, the
film upload is skipped (companions are still refreshed). If
publish-request.json flips to state != "publish", the script exits 0
without touching the release, so later merges never re-upload.
"""
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"
REQUEST = OUT / "publish-request.json"
TAG = "system-design-masterclass-v1-8bc64717"
ASSET_NAME = "system-design-masterclass.mp4"
BACKUP_NAME = "system-design-masterclass-predefinitive-v2-backup.mp4"
REPO = os.environ["GITHUB_REPOSITORY"]


def gh(args, capture=True):
    return subprocess.run(["gh"] + args, check=True, text=True,
                          capture_output=capture)


def api_get(path):
    req = urllib.request.Request(
        f"https://api.github.com/repos/{REPO}/{path}",
        headers={
            "Accept": "application/vnd.github+json",
            "Authorization": f"Bearer {os.environ['GH_TOKEN']}",
            "X-GitHub-Api-Version": "2022-11-28",
        },
    )
    with urllib.request.urlopen(req, timeout=300) as response:
        return json.load(response)


def main():
    request = json.loads(REQUEST.read_text())
    if request.get("state") != "publish":
        print("No publication requested (state != publish); nothing to do.")
        return 0
    if request.get("format") != "github-git-blobs-v1":
        raise ValueError("Unknown staging format")
    expected_sha = request["sha256"]
    expected_bytes = int(request["bytes"])
    if not re.fullmatch(r"[0-9a-f]{64}", expected_sha):
        raise ValueError("Expected SHA-256 is required")

    dest = Path(tempfile.gettempdir()) / ASSET_NAME
    digest = hashlib.sha256()
    length = 0
    with dest.open("wb") as out:
        for i, part in enumerate(request["parts"], 1):
            sha, size = part["sha"], int(part["bytes"])
            if not re.fullmatch(r"[0-9a-f]{40}", sha) or not 0 < size <= 40_000_000:
                raise ValueError(f"Invalid part {i}")
            data = api_get(f"git/blobs/{sha}")
            if data.get("encoding") != "base64":
                raise ValueError(f"Part {i}: unexpected encoding")
            chunk = base64.b64decode(data["content"])
            git_sha = hashlib.sha1(f"blob {len(chunk)}\0".encode() + chunk).hexdigest()
            if len(chunk) != size or git_sha != sha or data.get("sha") != sha:
                raise ValueError(f"Part {i} failed its content hash")
            digest.update(chunk)
            out.write(chunk)
            length += size
            print(f"part {i}/{len(request['parts'])} ok ({length} bytes)")
    if length != expected_bytes or digest.hexdigest() != expected_sha:
        raise ValueError("Complete artifact checksum does not match the request")

    verification = json.loads((OUT / "verification.json").read_text())
    entry = next((f for f in verification.get("files", [])
                  if str(f.get("file", "")).endswith("system-design-masterclass-definitive.mp4")), None)
    if not entry or not entry.get("passed") or int(entry.get("bytes", -1)) != length:
        raise ValueError("verification.json does not PASS the reconstructed film")
    if entry["motion"]["staticSeconds"] != 0 or entry["audioCheck"]["silentWindows"] != 0:
        raise ValueError("Verification motion/audio bars not met")
    print(f"Artifact verified: {length} bytes, SHA-256 {expected_sha}")

    release = api_get(f"releases/tags/{TAG}")
    rid = release["id"]
    assets = {a["name"]: a for a in release.get("assets", [])}
    canonical = assets.get(ASSET_NAME)
    already = bool(canonical) and canonical.get("digest") == f"sha256:{expected_sha}"

    if already:
        print("Canonical asset already carries the target digest; skipping film upload.")
    else:
        if canonical:
            backup = assets.get(BACKUP_NAME)
            if backup:
                print(f"Removing previous backup asset {backup['id']}…")
                gh(["api", "--method", "DELETE", f"repos/{REPO}/releases/assets/{backup['id']}"])
            print("Preserving previous canonical asset as backup…")
            gh(["api", "--method", "PATCH", f"repos/{REPO}/releases/assets/{canonical['id']}",
                "-f", f"name={BACKUP_NAME}"], capture=False)
        print("Uploading Definitive Edition film…")
        gh(["release", "upload", TAG, str(dest), "--clobber"], capture=False)
        after = api_get(f"releases/{rid}/assets")
        uploaded = next((a for a in after if a["name"] == ASSET_NAME), None)
        if not uploaded or uploaded.get("digest") != f"sha256:{expected_sha}" or int(uploaded.get("size", -1)) != length:
            raise ValueError("Uploaded asset digest/size does not match the verified film")

    companions = [OUT / name for name in request.get("companions", []) if (OUT / name).exists()]
    if companions:
        print(f"Uploading {len(companions)} companion files…")
        gh(["release", "upload", TAG, *[str(p) for p in companions], "--clobber"], capture=False)

    notes_path = OUT / "RELEASE-NOTES.md"
    if notes_path.exists():
        body = release.get("body") or ""
        header = "# System Design Masterclass — Definitive Edition (v2)"
        if body.lstrip().startswith(header):
            print("Release notes already carry the Definitive Edition section; leaving as-is.")
            merged = None
        else:
            merged = notes_path.read_text() + "\n\n---\n\n" + body
        with tempfile.NamedTemporaryFile("w", suffix=".md", delete=False) as tf:
            tf.write(merged)
            tmp_notes = tf.name
        if merged is not None:
            gh(["release", "edit", TAG, "--notes-file", tmp_notes], capture=False)
            print("Release notes updated.")
    print("Publication complete.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
