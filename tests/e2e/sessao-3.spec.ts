import { expect, test, type Page } from '@playwright/test';

/* Fases 12 e 13: a sessão 3 inteira (áreas lógicas, modelo canônico e DDD) no modo lição. */

function vigiarErros(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

const LICAO = '/sessao-3/licao';
const CENA = `${LICAO}#um-pedido-pelas-areas`;
const TRADUCAO = `${LICAO}#traducao-canonica`;
const REPROCESSO = `${LICAO}#separar-corrigir-reprocessar`;
const palco = (page: Page) => page.locator('[data-palco]');
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });
const area = (page: Page, a: string) => palco(page).locator(`.cena__narrada [data-area="${a}"]`);

/** Percorre a sessão inteira pelo botão "próximo" e devolve os endereços em que algo transbordou. */
async function transbordos(page: Page, comPalco: boolean): Promise<string[]> {
  const ruins: string[] = [];
  await page.goto(`${LICAO}#abertura.1`);
  let anterior = '';
  for (let i = 0; i < 160 && page.url() !== anterior; i++) {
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

test.describe('sessão 3 na lição (movimento reduzido)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('do sumário até o fim da sessão, sem a nota "continua"', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto('/caderno-2');
    await page.getByRole('link', { name: 'Abrir a lição da sessão 3' }).click();
    await expect(page).toHaveURL(/#abertura\.1$/);
    await expect(titulo(page)).toHaveText('Áreas lógicas, modelo canônico e DDD');

    await page.getByRole('button', { name: /índice/ }).click();
    const indice = page.getByRole('dialog', { name: 'Nesta sessão' });
    for (const nome of [
      'Bronze',
      'Silver',
      'Gold',
      'Staging',
      'Staging é o mesmo que Bronze?',
      'Outros termos de armazenamento',
      'Em que área fica?',
      'O "cliente" do Faturamento é o mesmo do Relacionamento?',
      'Traduzir direto ou traduzir para o canônico?',
      'A cozinha do restaurante',
      'A ficha técnica da cozinha',
      'Um pedido pelas áreas',
      'A tradução para o canônico',
      'Separar, corrigir, reprocessar',
      'Área ou conceito?',
    ]) {
      await expect(indice.getByRole('link', { name: nome, exact: true })).toBeVisible();
    }
    await indice.getByRole('link', { name: 'Um pedido pelas áreas' }).click();
    await expect(page).toHaveURL(/#um-pedido-pelas-areas\.1$/);
    await expect(page.locator('[data-depois]')).toContainText('A tradução para o canônico');

    await page.goto(`${LICAO}#cuidado.1`);
    await expect(page.locator('[data-depois]')).toContainText('fim da sessão 3.');
    await expect(page.locator('[data-depois]')).not.toContainText('Continua');
    expect(erros).toEqual([]);
  });

  test('o PED-0004 passa pela Bronze, pela Silver e pela Gold até o painel', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${CENA}.1`);
    await expect(palco(page).locator('[data-peca="erp"]')).toContainText('PED-0004');
    await expect(palco(page).locator('[data-peca="crm"]')).toContainText('doc 0004');
    await expect(palco(page).locator('[data-peca="cartao"]')).toBeHidden();

    await page.keyboard.press('ArrowRight');
    await expect(area(page, 'bronze')).toHaveAttribute('data-atual', '');
    await expect(area(page, 'bronze')).toContainText('PED-0004,2026-02-03,E-104,P05,4,entregue');
    await expect(area(page, 'bronze')).toContainText('erp · lote 1');
    await expect(palco(page).locator('[data-peca="cartao"]')).toContainText('cartão da Bronze');

    await page.keyboard.press('ArrowRight');
    await expect(area(page, 'silver')).toHaveAttribute('data-atual', '');
    await expect(area(page, 'silver')).toContainText('DOC0004');
    await expect(area(page, 'silver')).toContainText('Centro-Oeste');
    await expect(area(page, 'silver').locator('.cena__separados')).toContainText('PED-0006');
    await expect(palco(page).locator('[data-peca="cartao"]')).toContainText(
      'separado para análise',
    );

    await page.keyboard.press('ArrowRight');
    await expect(area(page, 'gold')).toContainText('R$ 1.280');
    await expect(area(page, 'gold')).toContainText('Silver R$ 2.360 = Gold R$ 2.360 ✓');
    await expect(palco(page).locator('.cena__selo')).toContainText('os totais conferem');

    await page.keyboard.press('ArrowRight');
    const painel = palco(page).locator('[data-peca="painel"]');
    await expect(painel).toBeVisible();
    await expect(painel.locator('li[data-destaque]')).toContainText('Centro-Oeste');
    await expect(palco(page).locator('[data-peca="cartao"]')).toBeHidden();
    expect(erros).toEqual([]);
  });

  test('"Experimente" só com o teclado: cada área mostra o pedido de um jeito', async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto(`${CENA}.6`);
    const sim = palco(page).locator('.sim[data-interacao="areas-pedido"]');
    const resultado = sim.locator('[data-resultado-area]');
    await expect(resultado).toContainText('PED-0004,2026-02-03');
    await expect(resultado).toContainText('cartão da Bronze');

    const silver = sim.getByRole('button', { name: 'Silver', exact: true });
    await silver.focus();
    await page.keyboard.press('Enter');
    await expect(silver).toHaveAttribute('aria-pressed', 'true');
    await expect(resultado).toContainText('C-04');
    await expect(resultado).toContainText('cartão da Silver');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(resultado).toContainText('data mart de vendas');
    await expect(sim.locator('[data-aviso]')).toContainText('fevereiro do Centro-Oeste');

    await sim.getByRole('button', { name: 'Recomeçar' }).click();
    await expect(resultado).toContainText('cartão da Bronze');
    expect(erros).toEqual([]);
  });

  test('o exercício tem as quatro áreas como resposta', async ({ page }) => {
    await page.goto(`${LICAO}#em-que-area.2`);
    const grupo = page.getByRole('group', { name: 'Alternativas da situação 1' });
    for (const nome of ['Staging', 'Bronze', 'Silver', 'Gold'])
      await expect(grupo.getByRole('button', { name: nome, exact: true })).toBeVisible();
  });

  test('o teste final tem as áreas e o modelo canônico como resposta', async ({ page }) => {
    await page.goto(`${LICAO}#o-que-resolve.2`);
    const grupo = page.getByRole('group', { name: 'Alternativas da situação 1' });
    for (const nome of ['Staging', 'Bronze', 'Silver', 'Gold', 'Modelo canônico'])
      await expect(grupo.getByRole('button', { name: nome, exact: true })).toBeVisible();
  });

  test('a tradução: os dois contextos, a chave comum e a fonte nova', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${TRADUCAO}.1`);
    await expect(palco(page)).toContainText('Faturamento');
    await expect(palco(page)).toContainText('DOC-0004');
    await page.keyboard.press('ArrowRight');
    await expect(palco(page)).toContainText('DOC0004');
    await page.goto(`${TRADUCAO}.4`);
    await expect(palco(page)).toContainText('Ids de origem');
    expect(erros).toEqual([]);
  });

  test('"Experimente" da tradução só com o teclado: de onde vem cada campo', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${TRADUCAO}.5`);
    const sim = palco(page).locator('.sim[data-interacao="traducao-canonica"]');
    const resultado = sim.locator('[data-resultado-campo]');
    await expect(resultado).toContainText('sem pontuação e em maiúsculas');

    const nome = sim.getByRole('button', { name: 'Nome', exact: true });
    await nome.focus();
    await page.keyboard.press('Enter');
    await expect(nome).toHaveAttribute('aria-pressed', 'true');
    await expect(resultado).toContainText('O nome do ERP, que fatura');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(resultado).toContainText('A cidade e a região do CRM');
    await expect(sim.locator('[data-aviso]')).toContainText('vem de CRM');

    await sim.getByRole('button', { name: 'Recomeçar' }).click();
    await expect(resultado).toContainText('sem pontuação e em maiúsculas');
    expect(erros).toEqual([]);
  });

  test('separar, corrigir e reprocessar: fevereiro passa a somar R$ 2.645', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${REPROCESSO}.1`);
    await expect(palco(page)).toContainText('PED-0006');
    await page.goto(`${REPROCESSO}.5`);
    await expect(palco(page)).toContainText('R$ 2.645');
    expect(erros).toEqual([]);
  });

  test('"Experimente" do reprocessamento só com o teclado: regras e correção', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${REPROCESSO}.6`);
    const sim = palco(page).locator('.sim[data-interacao="reprocessar"]');
    const resultado = sim.locator('[data-resultado-reprocesso]');
    await expect(resultado).toContainText('R$ 2.360');

    const correcao = sim.getByRole('button', { name: 'lote de correção', exact: true });
    await expect(correcao).toHaveAttribute('aria-pressed', 'false');
    await correcao.focus();
    await page.keyboard.press('Enter');
    await expect(correcao).toHaveAttribute('aria-pressed', 'true');
    await expect(resultado).toContainText('R$ 2.645');
    await expect(sim.locator('[data-aviso]')).toContainText('Fevereiro soma R$ 2.645');

    await sim.getByRole('button', { name: 'Recomeçar' }).click();
    const data = sim.getByRole('button', { name: 'data válida', exact: true });
    await data.focus();
    await page.keyboard.press('Enter');
    await expect(data).toHaveAttribute('aria-pressed', 'false');
    await expect(resultado).toContainText('uma data que não existe');
    expect(erros).toEqual([]);
  });

  for (const [largura, altura] of [
    [1280, 720],
    [1920, 1080],
  ] as const) {
    test(`projetar em ${largura} × ${altura}: nada transborda em nenhum passo`, async ({
      page,
    }) => {
      test.setTimeout(180_000);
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
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 375, height: 812 });
    expect(await transbordos(page, false)).toEqual([]);
  });
});

test.describe('sessão 3 com animação', () => {
  test('o pedido anda do ERP até a Bronze', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${CENA}.2`);
    await expect(palco(page).locator('.pacote')).toHaveCount(1, { timeout: 5000 });
    await expect(area(page, 'bronze').locator('[data-parte="bronze-cliente"]')).toBeVisible({
      timeout: 15_000,
    });
    expect(erros).toEqual([]);
  });
});
