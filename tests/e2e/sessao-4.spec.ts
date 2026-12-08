import { expect, test, type Page } from '@playwright/test';

/* Fase 14: a sessão 4 (modelagem dimensional) no modo lição. */

function vigiarErros(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

const LICAO = '/sessao-4/licao';
const ESTRELA = `${LICAO}#estrela-de-vendas`;
const SUBIDA = `${LICAO}#vendas-por-mes-produto-regiao`;
const palco = (page: Page) => page.locator('[data-palco]');
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });

/** Percorre a sessão inteira pelo botão "próximo" e devolve os endereços em que algo transbordou. */
async function transbordos(page: Page, comPalco: boolean): Promise<string[]> {
  const ruins: string[] = [];
  await page.goto(`${LICAO}#abertura.1`);
  let anterior = '';
  for (let i = 0; i < 120 && page.url() !== anterior; i++) {
    anterior = page.url();
    const r = await page.evaluate(() => {
      const p = document.querySelector<HTMLElement>('[data-palco]')!;
      return {
        pagina: document.documentElement.scrollWidth <= innerWidth,
        palco: p.scrollHeight <= p.clientHeight + 1 && p.scrollWidth <= p.clientWidth + 1,
      };
    });
    if (!r.pagina || (comPalco && !r.palco)) ruins.push(page.url());
    const proximo = page.locator('[data-acao="proximo"]');
    if (await proximo.isDisabled()) break;
    await proximo.click();
    await page.waitForTimeout(80);
  }
  return ruins;
}

test.describe('sessão 4 na lição (movimento reduzido)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('do sumário até o fim da sessão', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto('/caderno-2');
    await page.getByRole('link', { name: 'Abrir a lição da sessão 4' }).click();
    await expect(page).toHaveURL(/#abertura\.1$/);
    await expect(titulo(page)).toHaveText('Modelagem dimensional');

    await page.getByRole('button', { name: /índice/ }).click();
    const indice = page.getByRole('dialog', { name: 'Nesta sessão' });
    for (const nome of [
      'Grão',
      'Fato',
      'Dimensão',
      'Hierarquia',
      'Toda medida se soma?',
      'Modelo normalizado ou esquema estrela?',
      'A nota fiscal do mercado',
      'A estrela de vendas',
      'Vendas por mês, produto e região',
      'Grão, medida, dimensão ou hierarquia?',
    ]) {
      await expect(indice.getByRole('link', { name: nome, exact: true })).toBeVisible();
    }
    await indice.getByRole('link', { name: 'A estrela de vendas' }).click();
    await expect(page).toHaveURL(/#estrela-de-vendas\.1$/);

    await page.goto(`${LICAO}#cuidado.1`);
    await expect(page.locator('[data-depois]')).toContainText('fim da sessão 4.');
    expect(erros).toEqual([]);
  });

  test('a estrela: o grão, as dimensões, a fato e as hierarquias', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${ESTRELA}.1`);
    await expect(palco(page).locator('[data-peca="grao"]')).toContainText(
      '1 linha da fato = 1 pedido',
    );
    await expect(palco(page).locator('[data-peca="fato"]')).toBeHidden();

    await page.keyboard.press('ArrowRight');
    await expect(palco(page).locator('[data-peca="cliente"]')).toContainText('Centro-Oeste');

    await page.keyboard.press('ArrowRight');
    const fato = palco(page).locator('[data-peca="fato"]');
    await expect(fato).toContainText('sk_cliente');
    await expect(fato).toContainText('R$ 1.280');

    await page.keyboard.press('ArrowRight');
    await expect(palco(page).locator('[data-parte="hier-data"]')).toHaveText('dia → mês → ano');
    expect(erros).toEqual([]);
  });

  test('"Experimente" do grão só com o teclado: as perguntas que se perdem', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${ESTRELA}.5`);
    const sim = palco(page).locator('.sim[data-interacao="estrela-grao"]');
    const resultado = sim.locator('[data-resultado-grao]');
    await expect(resultado).toContainText('12 linhas');
    await expect(resultado.locator('[data-nao]')).toHaveCount(0);

    const mes = sim.getByRole('button', { name: 'um mês', exact: true });
    await mes.focus();
    await page.keyboard.press('Enter');
    await expect(mes).toHaveAttribute('aria-pressed', 'true');
    await expect(resultado).toContainText('4 linhas');
    await expect(resultado.locator('[data-nao]')).toHaveCount(4);
    await expect(sim.locator('[data-aviso]')).toContainText('Responde 1 de 5 perguntas');

    await sim.getByRole('button', { name: 'Recomeçar' }).click();
    await expect(resultado).toContainText('12 linhas');
    expect(erros).toEqual([]);
  });

  test('a subida: do dia para o mês, para categoria e região, e confere', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${SUBIDA}.2`);
    const resultado = palco(page).locator('[data-peca="resultado"]');
    await expect(resultado).toContainText('4 linhas');
    await page.goto(`${SUBIDA}.4`);
    await expect(resultado).toContainText('fev/2026: estrela R$ 2.645 = Gold R$ 2.645 ✓');
    expect(erros).toEqual([]);
  });

  test('"Experimente" dos níveis só com o teclado: o total não muda', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${SUBIDA}.5`);
    const sim = palco(page).locator('.sim[data-interacao="subir-descer"]');
    const resultado = sim.locator('[data-resultado-niveis]');
    await expect(resultado).toContainText('12 linhas');
    await expect(resultado).toContainText('R$ 25.180');

    const ano = sim.getByRole('button', { name: 'ano', exact: true });
    await ano.focus();
    await page.keyboard.press('Enter');
    await expect(ano).toHaveAttribute('aria-pressed', 'true');
    const tudo = sim.getByRole('group', { name: 'Nível de Produto' }).getByRole('button', {
      name: 'tudo',
    });
    await tudo.focus();
    await page.keyboard.press('Enter');
    const tudoLocal = sim.getByRole('group', { name: 'Nível de Local' }).getByRole('button', {
      name: 'tudo',
    });
    await tudoLocal.focus();
    await page.keyboard.press('Enter');
    await expect(resultado).toContainText('1 linha ·');
    await expect(resultado).toContainText('R$ 25.180');
    expect(erros).toEqual([]);
  });

  for (const [largura, altura] of [
    [1280, 720],
    [1920, 1080],
  ] as const) {
    test(`projetar em ${largura} × ${altura}: nada transborda em nenhum passo`, async ({
      page,
    }) => {
      test.setTimeout(150_000);
      await page.setViewportSize({ width: largura, height: altura });
      await page.addInitScript(() =>
        addEventListener('DOMContentLoaded', () =>
          document.documentElement.classList.add('licao--projetando'),
        ),
      );
      expect(await transbordos(page, true)).toEqual([]);
    });
  }

  test('em 375 px, nenhum passo cria rolagem horizontal', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 375, height: 812 });
    expect(await transbordos(page, false)).toEqual([]);
  });
});

test.describe('sessão 4 com animação', () => {
  test('o pedido desce do grão para a fato', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${ESTRELA}.3`);
    await expect(palco(page).locator('.pacote')).toHaveCount(1, { timeout: 5000 });
    await expect(palco(page).locator('[data-parte="medidas"]')).toBeVisible({ timeout: 20_000 });
    expect(erros).toEqual([]);
  });
});
