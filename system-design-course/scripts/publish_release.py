#!/usr/bin/env python3
"""Verify staged binary parts on a GitHub runner before release upload.

The production sandbox cannot reach GitHub's separate release-upload host.
TypeScript stages content-addressed Git blobs through the regular Git Data API;
no binary is added to a commit or branch. This runner reconstructs the artifact,
checks every part and the complete SHA-256, then permits normal release upload.
Unreferenced staging objects are not permanent storage; the release is.
"""
import base64
import hashlib
import json
import os
import re
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUEST = ROOT / 'output/publish-request.json'


def main():
    request = json.loads(REQUEST.read_text())
    if request.get('state') not in ('probe', 'publish'):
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
    publish = request['state'] == 'publish'
    name = 'system-design-masterclass.mp4' if publish else 'course-transfer-probe.txt'
    destination = Path(os.environ.get('RUNNER_TEMP', tempfile.gettempdir())) / name
    max_bytes = 2_000_000_000 if publish else 4096
    digest = hashlib.sha256()
    length = 0
    try:
        with destination.open('wb') as out:
            for part in parts:
                sha, size = part['sha'], part['bytes']
                if not re.fullmatch(r'[0-9a-f]{40}', sha) or not 0 < size <= 40_000_000:
                    raise ValueError('Invalid binary part')
                length += size
                if length > max_bytes:
                    raise ValueError('Artifact exceeds transfer bound')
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
        if not publish:
            return
        verification = json.loads((ROOT / 'output/verification.json').read_text())
        course = json.loads((ROOT / 'output/course.json').read_text())
        review = json.loads((ROOT / 'content/source-review.json').read_text())
        if not (verification['status'] == 'passed' and course['ready'] is True
                and verification['video']['sha256'] == expected
                and verification['video']['bytes'] == length
                and verification['durationSeconds'] == course['duration']
                and review['status'] == 'complete' and not review['pendingFiles']):
            raise ValueError('Only the completed, verified course can be published')
        browser = json.loads((ROOT / 'output/browser-verification.json').read_text())
        if not (browser.get('status') == 'passed' and browser.get('videoSha256') == expected):
            raise ValueError('Final browser playback verification is required')
        if not (ROOT / 'output/RELEASE-NOTES.md').is_file():
            raise ValueError('Measured release notes are required')
        with open(os.environ['GITHUB_ENV'], 'a') as env:
            env.write('PUBLISH_COURSE=true\n')
    except Exception:
        destination.unlink(missing_ok=True)
        raise


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        # GitHub's annotation API remains readable even where log storage is not.
        message = str(error).replace('%', '%25').replace('\r', '%0D').replace('\n', '%0A')
        print(f'::error::Course artifact publication failed: {message}', flush=True)
        raise
