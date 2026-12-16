"""No-network tests for the release checksum gate."""
import base64
import contextlib
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location('publisher', Path(__file__).parents[1] / 'scripts/publish_release.py')
publisher = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(publisher)


class PublisherTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / 'output').mkdir()
        (self.root / 'content').mkdir()
        self.body = b'Verified educational film test fixture.'
        self.sha = hashlib.sha1(f'blob {len(self.body)}\0'.encode() + self.body).hexdigest()
        self.sha256 = hashlib.sha256(self.body).hexdigest()
        self.request = {'state': 'probe', 'format': 'github-git-blobs-v1', 'sha256': self.sha256,
                        'parts': [{'sha': self.sha, 'bytes': len(self.body)}]}
        self.request_path = self.root / 'output/publish-request.json'
        self.environment = {'GITHUB_REPOSITORY': 'example/course', 'GH_TOKEN': 'unit-test-only',
                            'RUNNER_TEMP': str(self.root), 'GITHUB_ENV': str(self.root / 'environment')}

    def tearDown(self):
        self.tmp.cleanup()

    def run_gate(self, mutate_blob=None):
        self.request_path.write_text(json.dumps(self.request))
        blob = {'sha': self.sha, 'encoding': 'base64', 'content': base64.b64encode(self.body).decode()}
        if mutate_blob:
            mutate_blob(blob)
        with patch.object(publisher, 'ROOT', self.root), patch.object(publisher, 'REQUEST', self.request_path), \
                patch.dict(os.environ, self.environment), \
                patch.object(publisher.urllib.request, 'urlopen', return_value=io.BytesIO(json.dumps(blob).encode())) as network, \
                contextlib.redirect_stdout(io.StringIO()):
            publisher.main()
            return network

    def final_reports(self, status='passed'):
        self.request['state'] = 'publish'
        verification = {'status': status, 'durationSeconds': 10,
                        'video': {'sha256': self.sha256, 'bytes': len(self.body)}}
        (self.root / 'output/verification.json').write_text(json.dumps(verification))
        (self.root / 'output/course.json').write_text(json.dumps({'ready': True, 'duration': 10}))
        (self.root / 'content/source-review.json').write_text(json.dumps({'status': 'complete', 'pendingFiles': []}))
        (self.root / 'output/browser-verification.json').write_text(json.dumps({'status': 'passed', 'videoSha256': self.sha256}))
        (self.root / 'output/RELEASE-NOTES.md').write_text('Measured film notes.')

    def test_valid_probe_does_not_authorize_publication(self):
        network = self.run_gate()
        self.assertEqual((self.root / 'course-transfer-probe.txt').read_bytes(), self.body)
        self.assertFalse((self.root / 'environment').exists())
        self.assertEqual(network.call_args.args[0].full_url,
                         f'https://api.github.com/repos/example/course/git/blobs/{self.sha}')

    def test_already_published_request_is_a_noop(self):
        self.request['state'] = 'published'
        self.run_gate().assert_not_called()

    def test_corrupt_part_is_rejected_and_removed(self):
        with self.assertRaisesRegex(ValueError, 'content hash'):
            self.run_gate(lambda b: b.update(content=base64.b64encode(b'corrupt').decode()))
        self.assertFalse((self.root / 'course-transfer-probe.txt').exists())

    def test_complete_checksum_is_verified(self):
        self.request['sha256'] = '0' * 64
        with self.assertRaisesRegex(ValueError, 'Complete artifact checksum'):
            self.run_gate()
        self.assertFalse((self.root / 'environment').exists())

    def test_oversized_part_is_rejected(self):
        self.request['parts'][0]['bytes'] = 40_000_001
        with self.assertRaisesRegex(ValueError, 'Invalid binary part'):
            self.run_gate()

    def test_valid_final_reports_authorize_the_matching_film(self):
        self.final_reports()
        self.run_gate()
        self.assertEqual((self.root / 'system-design-masterclass.mp4').read_bytes(), self.body)
        self.assertEqual((self.root / 'environment').read_text(), 'PUBLISH_COURSE=true\n')

    def test_browser_verification_must_match_the_film(self):
        self.final_reports()
        (self.root / 'output/browser-verification.json').write_text(json.dumps({'status': 'passed', 'videoSha256': '0' * 64}))
        with self.assertRaisesRegex(ValueError, 'browser playback'):
            self.run_gate()
        self.assertFalse((self.root / 'environment').exists())

    def test_unverified_film_cannot_be_published(self):
        self.final_reports(status='pending')
        with self.assertRaisesRegex(ValueError, 'completed, verified'):
            self.run_gate()
        self.assertFalse((self.root / 'system-design-masterclass.mp4').exists())
        self.assertFalse((self.root / 'environment').exists())


if __name__ == '__main__':
    unittest.main()
