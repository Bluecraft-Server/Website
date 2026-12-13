import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

describe('Operational data integrity', () => {
  it('notices.json contains valid notice entries', () => {
    const notices = readJson('src/data/notices.json');
    assert.ok(Array.isArray(notices) && notices.length > 0, 'notices.json must be a non-empty array');
    for (const notice of notices) {
      assert.ok(typeof notice.title === 'string' && notice.title.length > 0);
      assert.ok(Array.isArray(notice.items) && notice.items.length > 0);
    }
  });

  it('architecture.json references existing image assets', () => {
    const list = readJson('src/data/architecture.json');
    assert.ok(Array.isArray(list) && list.length > 0);
    for (const item of list) {
      const filePath = path.join(ROOT, 'src/assets/architecture', item.file);
      assert.ok(fs.existsSync(filePath), `Missing architecture asset: ${item.file}`);
    }
  });

  it('hardware.json has overview metrics and nodes with English spec keys', () => {
    const hw = readJson('src/data/hardware.json');
    assert.ok(Array.isArray(hw.overview) && hw.overview.length >= 4);
    assert.ok(Array.isArray(hw.nodes) && hw.nodes.length >= 4);
    for (const node of hw.nodes) {
      assert.ok(Array.isArray(node.specs) && node.specs.length > 0);
      for (const spec of node.specs) {
        assert.match(spec.key, /^[A-Za-z0-9/_-]+$/, `Expected English spec key, got "${spec.key}"`);
      }
    }
  });

  it('committee.json, reviews.json, and bans.json are valid', () => {
    const committee = readJson('src/data/committee.json');
    const reviews = readJson('src/data/reviews.json');
    const bans = readJson('src/data/bans.json');
    assert.ok(Array.isArray(committee) && committee.length > 0);
    assert.ok(Array.isArray(reviews.featured) && reviews.featured.length > 0);
    assert.ok(Array.isArray(reviews.honorWall) && reviews.honorWall.length > 0);
    assert.ok(Array.isArray(bans));
  });
});

describe('Built static site verification', () => {
  const distDir = path.join(ROOT, 'dist');

  it('generates all expected routes and static files', () => {
    assert.ok(fs.existsSync(distDir), 'dist/ directory must exist (run npm run build first)');
    for (const rel of ['index.html', 'ban-players/index.html', '404.html', 'robots.txt']) {
      assert.ok(fs.existsSync(path.join(distDir, rel)), `Missing built file: dist/${rel}`);
    }
  });

  it('includes essential SEO metadata and removes legacy Bootstrap Icons', () => {
    const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    assert.match(html, /<title>.*Bluecraft.*<\/title>/);
    assert.match(html, /rel="canonical"/);
    assert.match(html, /property="og:title"/);
    assert.doesNotMatch(html, /bootstrap-icons\.css/);
  });
});
