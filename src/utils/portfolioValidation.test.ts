import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PORTFOLIO_DATA } from '../data/portfolioData';

test('strictly excludes prohibited roles, memberships, skills, and unapproved details', () => {
  const serialized = JSON.stringify(PORTFOLIO_DATA).toLowerCase();
  const forbidden = [
    'class representative',
    'aiml club',
    'brahmastra',
    'naukri campus ambassador',
    'cloudflare',
    'cgpa',
    'leadership',
    'published paper',
    'alcohol detection',
  ];

  for (const term of forbidden) {
    assert.ok(!serialized.includes(term), `Forbidden term found in portfolioData: "${term}"`);
  }
});

test('all referenced local portrait, project screenshot, and certificate files exist on disk', () => {
  const checkPublicAsset = (assetPath: string | undefined, label: string) => {
    if (!assetPath) return;
    const rel = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath;
    const full = path.resolve(process.cwd(), 'public', rel);
    assert.ok(fs.existsSync(full), `Missing asset for ${label}: ${full}`);
  };

  checkPublicAsset(PORTFOLIO_DATA.owner.portraitPath, 'owner portrait');
  checkPublicAsset(PORTFOLIO_DATA.owner.landscapeImagePath, 'main Japanese landscape');
  checkPublicAsset(PORTFOLIO_DATA.owner.introBackdropPath, 'intro blurred Naruto backdrop');

  for (const project of PORTFOLIO_DATA.projects) {
    checkPublicAsset(project.screenshotPath, `project ${project.title}`);
  }

  for (const cred of PORTFOLIO_DATA.credentials) {
    checkPublicAsset(cred.imagePath, `credential ${cred.title}`);
  }
});

test('SISTec Innovation Hackathon has no fabricated certificate image', () => {
  const sistec = PORTFOLIO_DATA.credentials.find((c) => c.id === 'sistec-innovation-hackathon');
  assert.ok(sistec);
  assert.equal(sistec.imagePath, undefined);
});

test('Beyond the Code archive does not fabricate artwork or poems attributed to owner', () => {
  for (const item of PORTFOLIO_DATA.beyondCode) {
    assert.equal(item.entries.length, 0);
  }
});

test('exact verified Gemini certificate validity dates are preserved', () => {
  const gemini = PORTFOLIO_DATA.credentials.find((c) => c.id === 'gemini-certified-student');
  assert.ok(gemini);
  assert.equal(gemini.issued, '04/09/2026');
  assert.equal(gemini.validThrough, '04/09/2029');
});
