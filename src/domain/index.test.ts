import { describe, expect, it } from 'vitest';
import { DOMAIN_READY } from './index';

describe('domain scaffold', () => {
  it('loads the pure domain module', () => {
    expect(DOMAIN_READY).toBe(true);
  });
});
