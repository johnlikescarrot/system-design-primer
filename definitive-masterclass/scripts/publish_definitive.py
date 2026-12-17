#!/usr/bin/env python3
"""Reconstruct and checksum-gate the staged Definitive Masterclass master.

The sandbox that renders the film cannot reach GitHub's release-asset host, so
the picture is staged as content-addressed Git blobs and reconstructed here on
a GitHub runner. Every part is rehashed, the complete SHA-256 and byte count
are compared with `out/verification.json`, and only then is PUBLISH_DEFINITIVE
exported so the workflow may replace the canonical release asset.
"""
from __future__ import annotations

import base64
import hashlib
import json
import os
import re
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUEST = ROOT / 'release/publish-request.json'


def main() -> None:
    request = json.loads(REQUEST.read_text())
    if request.get('state') != 'publish':
        print('No publication requested.')
        return
    if request.get('format') != 'github-git-blobs-v1':
        raise ValueError('Unknown staging format')
    expected = request['sha256']
    if not re.fullmatch(r'[0-9a-f]{64}', expected):
        raise ValueError('Expected SHA-256 is required')
    repository = os.environ['GITHUB_REPOSITORY']
    if not re.fullmatch(r'[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+', repository):
        raise ValueError('Invalid repository')
    parts = request['parts']
    if not 1 <= len(parts) <= 64:
        raise ValueError('Invalid number of binary parts')
    destination = Path(os.environ.get('RUNNER_TEMP', tempfile.gettempdir())) / 'system-design-masterclass.mp4'
    digest = hashlib.sha256()
    length = 0
    try:
        with destination.open('wb') as out:
            for part in parts:
                sha, size = part['sha'], part['bytes']
                if not re.fullmatch(r'[0-9a-f]{40}', sha) or not 0 < size <= 40_000_000:
                    raise ValueError('Invalid binary part')
                length += size
                if length > 2_100_000_000:
                    raise ValueError('Artifact exceeds the 2 GB release-asset bound')
                url = f'https://api.github.com/repos/{repository}/git/blobs/{sha}'
                req = urllib.request.Request(url, headers={
                    'Accept': 'application/vnd.github+json',
                    'Authorization': f'Bearer {os.environ["GH_TOKEN"]}',
                    'X-GitHub-Api-Version': '2022-11-28',
                })
                with urllib.request.urlopen(req, timeout=120) as response:
                    data = json.load(response)
                if data.get('encoding') != 'base64':
                    raise ValueError('Invalid blob response encoding')
                chunk = base64.b64decode(data['content'])
                git_sha = hashlib.sha1(f'blob {len(chunk)}\0'.encode() + chunk).hexdigest()
                if len(chunk) != size or git_sha != sha or data['sha'] != sha:
                    raise ValueError('Binary part failed its content hash')
                digest.update(chunk)
                out.write(chunk)
        if digest.hexdigest() != expected:
            raise ValueError('Complete artifact checksum does not match')
        print(f'Artifact transfer passed: {length} bytes; SHA-256 {expected}')
        verification = json.loads((ROOT / 'out/verification.json').read_text())
        if not (verification.get('passed') is True
                and verification.get('sha256') == expected
                and verification.get('bytes') == length):
            raise ValueError('Only a verified master matching the staged bytes can be published')
        manifest = json.loads((ROOT / 'out/manifest.json').read_text())
        if not (manifest.get('sha256') == expected and manifest.get('bytes') == length):
            raise ValueError('The published manifest does not describe the staged bytes')
        if not (ROOT / 'out/RELEASE-NOTES.md').is_file():
            raise ValueError('Measured release notes are required')
        with open(os.environ['GITHUB_ENV'], 'a') as env:
            env.write('PUBLISH_DEFINITIVE=true\n')
    except Exception:
        destination.unlink(missing_ok=True)
        raise


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        message = str(error).replace('%', '%25').replace('\r', '%0D').replace('\n', '%0A')
        print(f'::error::Definitive master publication failed: {message}', flush=True)
        raise
