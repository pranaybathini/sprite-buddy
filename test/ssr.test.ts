// @vitest-environment node
import { describe, expect, it } from 'vitest';

describe('server rendering', () => {
  it('can import the element module without a DOM', async () => {
    await expect(import('../src/element')).resolves.toBeDefined();
  });
});
