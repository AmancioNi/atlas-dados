import { expect, test, type Page } from '@playwright/test';

function vigiarErros(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

const LICAO = '/sessao-0/licao';
const palco = (page: Page) => page.locator('[data-palco]');
const folha = (page: Page) => page.locator('[data-conteudo]');
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });
const ficha = (page: Page) => palco(page).locator('[data-campo="ficha"]');
const etapa = (page: Page, id: string) => palco(page).locator(`.cena__etapa[data-etapa="${id}"]`);

test.describe('sessão 0 na lição (movimento reduzido)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('a sessão inteira, da abertura ao "Cuidado com", com as fontes', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(LICAO);
    await expect(page).toHaveURL(/#abertura\.1$/);
    await expect(titulo(page)).toHaveText('Onde fica o armazenamento');
    await expect(palco(page).getByRole('img', { name: /Você está aqui/ })).toBeVisible();

    await page.getByRole('button', { name: /índice/ }).click();
    const indice = page.getByRole('dialog', { name: 'Nesta sessão' });
    for (const nome of [
      'Arquitetura de dados',
      'O mapa da arquitetura',
      'O que entra e o que sai do armazenamento',
      'A jornada pelo armazenamento',
      'O caminho de um pedido pelo mapa',
      'Em que bloco isso acontece?',
      'Para levar',
      'Cuidado com',
    ]) {
      await expect(indice.getByRole('link', { name: nome })).toBeVisible();
    }
    await indice.getByRole('link', { name: 'Cuidado com' }).click();
    await expect(page).toHaveURL(/#cuidado\.1$/);
    expect(erros).toEqual([]);
  });

  test('o mapa da arquitetura acende uma etapa por passo', async ({ page }) => {
    await page.goto(`${LICAO}#mapa-da-arquitetura.1`);
    const bloco = (id: string) => palco(page).locator(`.mapa__bloco[data-etapa="${id}"]`).first();
    await expect(bloco('origens')).toHaveClass(/atual/);
    await page.keyboard.press('ArrowRight');
    await expect(bloco('origens')).toHaveClass(/acesa/);
    await expect(bloco('origens')).not.toHaveClass(/atual/);
    await expect(bloco('aquisicao-transformacao')).toHaveClass(/atual/);
    await expect(folha(page)).toContainText('Seta para Armazenamento (nos dois sentidos)');
  });

  test('o pedido anda pelo mapa: cada etapa acende e a ficha diz o que ele é ali', async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto(`${LICAO}#caminho-do-pedido.1`);
    await expect(etapa(page, 'origens')).toHaveClass(/cena__etapa--atual/);
    await expect(ficha(page)).toContainText('No ERP: PED-0001, cliente E-101');
    await expect(palco(page).locator('[data-peca="crm"]')).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(ficha(page)).toContainText('Cópia do dia');
    await expect(etapa(page, 'origens')).toHaveClass(/cena__etapa--vista/);

    // No armazenamento, o mesmo pedido em três versões.
    await page.keyboard.press('ArrowRight');
    for (const p of ['chegou', 'validado', 'total']) {
      await expect(palco(page).locator(`[data-peca="${p}"]`)).toBeVisible();
    }
    await expect(ficha(page)).toContainText(
      'No total: vendas de janeiro de 2026 da região Sudeste',
    );
    await expect(folha(page).getByText('o mesmo pedido, em três versões')).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(palco(page).locator('[data-peca="previsao"]')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(palco(page).locator('[data-peca="painel"]')).toBeVisible();
    await expect(etapa(page, 'acesso-disponibilizacao')).toHaveClass(/cena__etapa--atual/);

    // Experimente: escolher uma etapa mostra a ficha do pedido nela.
    await page.keyboard.press('ArrowRight');
    const livre = palco(page).getByRole('group', { name: /Escolha uma etapa/ });
    await expect(livre.getByText('O pedido nasce no ERP')).toBeVisible();
    await livre.getByRole('radio', { name: 'Armazenamento' }).check();
    await expect(livre.getByText('O pedido é guardado e tratado')).toBeVisible();
    await expect(livre.getByText('O pedido nasce no ERP')).toBeHidden();
    expect(erros).toEqual([]);
  });

  test('o "Experimente" do caminho funciona só com o teclado', async ({ page }) => {
    await page.goto(`${LICAO}#caminho-do-pedido.6`);
    const livre = palco(page).getByRole('group', { name: /Escolha uma etapa/ });
    await livre.getByRole('radio', { name: 'Origens' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(livre.getByRole('radio', { name: 'Aquisição e Transformação' })).toBeChecked();
    await expect(livre.getByText('Uma rotina traz o pedido')).toBeVisible();
  });

  test('quiz: responde e mostra o placar', async ({ page }) => {
    await page.goto(`${LICAO}#quiz-blocos.2`);
    await folha(page)
      .getByRole('group', { name: 'Alternativas da situação 1' })
      .getByRole('button', { name: 'Origens' })
      .click();
    await expect(palco(page).locator('[data-carimbo="0"]')).toBeVisible();
    await page.goto(`${LICAO}#quiz-blocos.99`);
    await expect(folha(page).getByText(/Você respondeu 1 de 5/)).toBeVisible();
  });

  test('a jornada mostra as próximas sessões no mapa', async ({ page }) => {
    await page.goto(`${LICAO}#jornada.1`);
    await expect(palco(page).getByRole('img', { name: /próximas sessões/ })).toBeVisible();
  });
});

test.describe('sessão 0 com animação', () => {
  test('o pacote do pedido chega e a ficha muda', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${LICAO}#caminho-do-pedido.3`);
    // O passo começa onde o anterior terminou: ainda sem as versões.
    await expect(palco(page).locator('[data-peca="chegou"]')).toBeHidden();
    await expect(palco(page).locator('.pacote')).toHaveCount(1, { timeout: 5000 });
    await expect(palco(page).locator('[data-peca="total"]')).toBeVisible({ timeout: 15_000 });
    await expect(ficha(page)).toContainText('No total');
    expect(erros).toEqual([]);
  });
});
