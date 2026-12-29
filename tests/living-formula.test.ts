import { describe, expect, it } from 'vitest';
import { renderLivingLatex } from '../src/lib/katexLiving';
import { SEMANTIC_COLORS, symTex } from '../src/lib/semantic';

describe('Phase 0 KaTeX Living Formula Proof', () => {
  it('renders data-sym and semantic class hooks via trusted \\htmlData and \\htmlClass', () => {
    const tex = `${symTex('F', 'force', 'F')} = ${symTex('m', 'neutral', 'm')}${symTex('a', 'acceleration', 'a')}`;
    const html = renderLivingLatex(tex, true);
    expect(html).toContain('data-sym="F"');
    expect(html).toContain('sym-force');
    expect(html).toContain('data-sym="m"');
    expect(html).toContain('sym-neutral');
    expect(html).toContain('data-sym="a"');
    expect(html).toContain('sym-acceleration');
  });

  it('blocks untrusted KaTeX commands such as \\href', () => {
    const html = renderLivingLatex('\\href{javascript:alert(1)}{click}', false);
    expect(html).not.toContain('<a ');
    expect(html).not.toContain('href=');
  });

  it('exposes the complete 5-color semantic palette plus neutral', () => {
    expect(Object.keys(SEMANTIC_COLORS)).toEqual([
      'force',
      'kinematics',
      'acceleration',
      'field',
      'energy',
      'neutral'
    ]);
  });
});
