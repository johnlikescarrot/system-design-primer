#!/usr/bin/env python3
"""Transfer a checksummed course artifact to a GitHub-hosted release runner.

The production sandbox can reach github.com and api.github.com but not the
uploads.github.com release endpoint. A normal GitHub Actions runner performs
that upload; the binary is never committed to Git. No token is sent to the
workspace's public artifact URL. All final media checks happen before release.
"""
import hashlib
import json
import os
import re
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUEST = ROOT / 'output/publish-request.json'


def main():
    request = json.loads(REQUEST.read_text())
    if request.get('state') not in ('probe', 'publish'):
        print('No publication requested.')
        return
    url = request['url']
    parts = urllib.parse.urlsplit(url)
    if not (parts.scheme == 'https'
            and re.fullmatch(r'\d+-[a-z0-9]+\.e2b\.app', parts.netloc)
            and parts.path.startswith('/output/')
            and not parts.query and not parts.fragment):
        raise ValueError('Only a public workspace output artifact is accepted')
    expected = request['sha256']
    if not re.fullmatch(r'[0-9a-f]{64}', expected):
        raise ValueError('Expected SHA-256 is required')
    publish = request['state'] == 'publish'
    name = 'system-design-masterclass.mp4' if publish else 'course-transfer-probe.txt'
    destination = Path(os.environ.get('RUNNER_TEMP', tempfile.gettempdir())) / name
    max_bytes = 2_000_000_000 if publish else 4096
    digest = hashlib.sha256()
    length = 0
    with urllib.request.urlopen(url, timeout=90) as response, destination.open('wb') as out:
        while chunk := response.read(1024 * 1024):
            length += len(chunk)
            if length > max_bytes:
                raise ValueError('Artifact exceeds the expected transfer bound')
            digest.update(chunk)
            out.write(chunk)
    if digest.hexdigest() != expected:
        destination.unlink(missing_ok=True)
        raise ValueError('Downloaded artifact checksum does not match')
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
    if not (ROOT / 'output/RELEASE-NOTES.md').is_file():
        raise ValueError('Measured release notes are required')
    with open(os.environ['GITHUB_ENV'], 'a') as env:
        env.write('PUBLISH_COURSE=true\n')


if __name__ == '__main__':
    main()
