import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isExternalProjectUrl, isGitHubUrl, projectPath } from '../src/utils/projectUrls.js';

test('project paths stay slash-free and root-relative', () => {
    assert.equal(projectPath('cutly'), '/proyectos/cutly');
});

test('external URLs accept clean http(s) links only', () => {
    assert.equal(isExternalProjectUrl('https://example.com/project'), true);
    assert.equal(isExternalProjectUrl('http://example.com/project'), true);
    for (const value of ['javascript:alert(1)', 'data:text/html,<p>x</p>', 'https://user:pass@example.com', '//example.com', '', null, 42]) {
        assert.equal(isExternalProjectUrl(value), false);
    }
});

test('GitHub URLs require HTTPS on github.com', () => {
    assert.equal(isGitHubUrl('https://github.com/JhosepAC/cutly'), true);
    assert.equal(isGitHubUrl('https://github.com/JhosepAC/cutly/commit/abc123'), true);
    for (const value of [
        'http://github.com/JhosepAC/cutly',
        'https://evil.example/github.com/JhosepAC/cutly',
        'https://github.com.evil.example/JhosepAC/cutly',
        'https://user@github.com/JhosepAC/cutly',
        'javascript:alert(1)',
        'https://api.github.com/repos/JhosepAC/cutly',
    ]) {
        assert.equal(isGitHubUrl(value), false);
    }
});
