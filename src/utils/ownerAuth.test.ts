import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolioData';
import {
  OWNER_EMAIL,
  isVerifiedOwnerUser,
  mergePublishedPortfolioConfig,
  stripUndefinedDeep,
} from './ownerAuth';

test('isVerifiedOwnerUser allows only verified owner email', () => {
  assert.equal(isVerifiedOwnerUser(null), false);
  assert.equal(isVerifiedOwnerUser(undefined), false);
  assert.equal(
    isVerifiedOwnerUser({ email: OWNER_EMAIL, emailVerified: false }),
    false
  );
  assert.equal(
    isVerifiedOwnerUser({ email: 'visitor@example.com', emailVerified: true }),
    false
  );
  assert.equal(
    isVerifiedOwnerUser({ email: 'SANGAMESHMKURI94@gmail.com ', emailVerified: true }),
    true
  );
  assert.equal(
    isVerifiedOwnerUser({ email: OWNER_EMAIL, emailVerified: true }),
    true
  );
});

test('stripUndefinedDeep removes undefined keys recursively without mutating arrays', () => {
  const input = {
    name: 'AlertXBand',
    githubUrl: 'https://github.com/sangamesh-mk/AlertXBand',
    liveDemoUrl: undefined,
    nested: [{ a: 1, b: undefined }],
  };
  const cleaned = stripUndefinedDeep(input);
  assert.equal('liveDemoUrl' in cleaned, false);
  assert.equal('b' in cleaned.nested[0], false);
  assert.equal(cleaned.nested[0].a, 1);
});

test('mergePublishedPortfolioConfig preserves nested defaults when remote is partial', () => {
  const merged = mergePublishedPortfolioConfig(DEFAULT_PORTFOLIO_DATA, {
    profile: {
      ...DEFAULT_PORTFOLIO_DATA.profile,
      location: 'Chikkaballapura, India',
    },
  });
  assert.equal(merged.profile.location, 'Chikkaballapura, India');
  assert.equal(
    merged.profile.aboutDetails.goals,
    DEFAULT_PORTFOLIO_DATA.profile.aboutDetails.goals
  );
  assert.equal(merged.timeline.length, DEFAULT_PORTFOLIO_DATA.timeline.length);
});
