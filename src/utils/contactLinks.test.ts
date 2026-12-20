import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getGmailComposeUrl,
  getMailtoUrl,
  isMobileUserAgent,
  resolveEmailContactTarget,
} from './contactLinks';

test('builds Gmail web compose URL with recipient pre-filled', () => {
  assert.equal(
    getGmailComposeUrl('vaibhavv75995@gmail.com'),
    'https://mail.google.com/mail/?view=cm&fs=1&to=vaibhavv75995%40gmail.com'
  );
});

test('uses exact configured Gmail compose URL in new tab on desktop', () => {
  const exactUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=vaibhavv75995@gmail.com';
  const result = resolveEmailContactTarget('vaibhavv75995@gmail.com', {
    isMobile: false,
    gmailComposeUrl: exactUrl,
  });

  assert.equal(result.href, exactUrl);
  assert.equal(result.target, '_blank');
  assert.equal(result.rel, 'noopener noreferrer');
  assert.equal(result.isMailtoFallback, false);
});

test('uses mailto fallback without opening a new tab on mobile', () => {
  const result = resolveEmailContactTarget('vaibhavv75995@gmail.com', {
    isMobile: true,
    gmailComposeUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=vaibhavv75995@gmail.com',
  });

  assert.equal(result.href, getMailtoUrl('vaibhavv75995@gmail.com'));
  assert.equal(result.href, 'mailto:vaibhavv75995@gmail.com');
  assert.equal(result.target, undefined);
  assert.equal(result.rel, undefined);
  assert.equal(result.isMailtoFallback, true);
});

test('detects common mobile user agents accurately', () => {
  assert.equal(
    isMobileUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'),
    true
  );
  assert.equal(
    isMobileUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36'),
    true
  );
  assert.equal(
    isMobileUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
    false
  );
  assert.equal(
    isMobileUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'),
    false
  );
});
