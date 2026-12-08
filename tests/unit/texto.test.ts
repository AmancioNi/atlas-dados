import { describe, expect, it } from 'vitest';
import { textoParaHtml } from '../../src/lib/texto';

describe('textoParaHtml', () => {
  it('mantém texto simples', () => {
    expect(textoParaHtml('Uma frase.')).toBe('Uma frase.');
  });

  it('converte negrito', () => {
    expect(textoParaHtml('o **OLTP** opera')).toBe('o <strong>OLTP</strong> opera');
  });

  it('converte código e não mexe no que está dentro', () => {
    expect(textoParaHtml('rode `SELECT **x**`')).toBe('rode <code>SELECT **x**</code>');
  });

  it('converte links https e relativos', () => {
    expect(textoParaHtml('[Oracle](https://docs.oracle.com)')).toBe(
      '<a href="https://docs.oracle.com">Oracle</a>',
    );
    expect(textoParaHtml('[fontes](./fontes)')).toBe('<a href="./fontes">fontes</a>');
  });

  it('combina as marcações', () => {
    expect(textoParaHtml('**A** e `B` e [**C**](#c)')).toBe(
      '<strong>A</strong> e <code>B</code> e <a href="#c"><strong>C</strong></a>',
    );
  });

  it('escapa HTML', () => {
    expect(textoParaHtml('<script>alert("x")</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
    );
    expect(textoParaHtml('`<b>`')).toBe('<code>&lt;b&gt;</code>');
  });

  it('recusa links javascript: e http:', () => {
    expect(textoParaHtml('[x](javascript:alert(1))')).not.toContain('<a');
    expect(textoParaHtml('[x](http://exemplo.com)')).toBe('[x](http://exemplo.com)');
  });

  it('deixa marcação sem fechamento como texto', () => {
    expect(textoParaHtml('**aberto')).toBe('**aberto');
    expect(textoParaHtml('`aberto')).toBe('`aberto');
    expect(textoParaHtml('[sem link]')).toBe('[sem link]');
  });
});
