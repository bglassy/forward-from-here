import { describe, it, expect } from 'vitest';
import { markdown, normalizeReflection, renderReflection, decodeReflection, reflectionText } from '../src/lib/reflection';
describe('reflection editor',()=>{
  it('renders supported Markdown',()=>{expect(markdown('## Title\n\n**bold** and *italic*\n\n---')).toBe('<h2>Title</h2><p><strong>bold</strong> and <em>italic</em></p><hr>')});
  it('escapes raw HTML and blocks unsafe links',()=>{const html=markdown('<script>alert(1)</script> [click](javascript:alert)');expect(html).toContain('&lt;script&gt;');expect(html).not.toContain('<a ');expect(html).not.toContain('<script>')});
  it('preserves legacy text',()=>expect(renderReflection(['**old**'],decodeReflection('{}'))).toBe('<p>**old**</p>'));
  it('renders signature format and attribution',()=>{const r=normalizeReflection({format:'structured',source:'Just for Today',reading:'Romance and Recovery',source_url:'https://na.org/daily-meditations/',closing:'Keep going.'});const html=renderReflection(['A reflection.'],r);expect(html).toContain('The Inspiration');expect(html).toContain('The Reflection');expect(html).toContain('Forward From Here');expect(html).toContain('One day, one reflection, one step forward.');expect(reflectionText(['A reflection.'],r)).toContain('Keep going.')});
  it('omits empty sections',()=>{const html=renderReflection(['Text'],normalizeReflection({format:'structured'}));expect(html).not.toContain('The Inspiration');expect(html).not.toContain('reflection-closing')});
});

it('emphasizes the reading title while escaping its content',()=>{const html=renderReflection(['Text'],normalizeReflection({format:'structured',source:'Just for Today',reading:'<script>Test</script>',source_url:'https://na.org/'}));expect(html).toContain('class="reflection-reading" style="font-weight:600">&lt;script&gt;Test&lt;/script&gt;');expect(html).not.toContain('<script>')});
