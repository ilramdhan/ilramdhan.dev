// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { clean, GET } from '../../api/og';

describe('api/og', () => {
  it('caps and sanitizes params', () => {
    expect(clean(null, 10)).toBe('');
    expect(clean('  a\n\tb\u0000c  ', 10)).toBe('a b c');
    expect(clean('abcdefghijkl', 10)).toBe('abcdefghi…');
  });

  it('renders a cacheable 1200x630 PNG', async () => {
    const res = GET(new Request('https://ilramdhan.dev/api/og?title=Hello&eyebrow=Blog'));
    expect(res.headers.get('content-type')).toBe('image/png');
    expect(res.headers.get('cache-control')).toBe(
      'public, immutable, no-transform, max-age=31536000',
    );
    const png = new DataView(await res.arrayBuffer());
    expect(png.getUint32(0)).toBe(0x89504e47);
    expect([png.getUint32(16), png.getUint32(20)]).toEqual([1200, 630]);
  });
});
