import { expect, test, type Page } from '@playwright/test';

/** Guarda os erros de console e de página para conferir no fim de cada teste. */
function vigiarErros(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

const h1 = (page: Page) => page.getByRole('heading', { level: 1 });

// Sem os efeitos da capa nos testes da casca: o 3D renderizado na CPU, em vários
// testes ao mesmo tempo, deixa a página lenta. Os efeitos têm testes próprios abaixo.
test.use({ reducedMotion: 'reduce' });

test('a capa mostra o título, o lema e os dois cadernos', async ({ page }) => {
  const erros = vigiarErros(page);
  await page.goto('/');

  await expect(page).toHaveTitle('Atlas de Dados');
  await expect(h1(page)).toHaveText('Atlas de Dados');
  await expect(
    page.getByText('Armazenar para transformar. Transformar para decidir.'),
  ).toBeVisible();

  const cadernos = page.getByRole('list', { name: 'Cadernos' }).getByRole('link');
  await expect(cadernos).toHaveCount(2);
  await expect(cadernos.nth(0)).toContainText('Fundacional');
  await expect(cadernos.nth(1)).toContainText('Camada de armazenamento');
  await expect(cadernos.nth(1)).not.toContainText('Em breve');
  expect(erros).toEqual([]);
});

test('da capa até as lições das sessões 0 e 1, e de volta', async ({ page }) => {
  const erros = vigiarErros(page);
  await page.goto('/');

  await page.getByRole('list', { name: 'Cadernos' }).getByRole('link').first().click();
  await expect(page).toHaveURL('/caderno-1');
  await expect(h1(page)).toHaveText('Fundacional');
  await expect(page).toHaveTitle('Caderno 1 · Fundacional · Atlas de Dados');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Onde fica o armazenamento' }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'Abrir a lição da sessão 1' }).click();
  await expect(page).toHaveURL('/sessao-1/licao#abertura.1');
  await expect(h1(page)).toHaveText('OLTP × OLAP');
  await page.goBack();
  await expect(page).toHaveURL('/caderno-1');

  await page.getByRole('link', { name: 'Abrir a lição da sessão 0' }).click();
  await expect(page).toHaveURL('/sessao-0/licao#abertura.1');
  await expect(h1(page)).toHaveText('Onde fica o armazenamento');
  await page.goBack();
  await expect(page).toHaveURL('/caderno-1');

  await page
    .getByRole('navigation', { name: 'Você está em' })
    .getByRole('link', { name: 'Capa' })
    .click();
  await expect(page).toHaveURL('/');
  expect(erros).toEqual([]);
});

test('o caderno 2 lista as sessões 2 a 4, todas com lição', async ({ page }) => {
  await page.goto('/caderno-2');
  const sessoes = page.getByRole('list', { name: 'Sessões do caderno 2' }).getByRole('listitem');
  await expect(sessoes).toHaveCount(3);
  await expect(sessoes.getByRole('link')).toHaveCount(3);
  await expect(sessoes.getByText('Em breve')).toHaveCount(0);
});

test('o endereço de uma sessão abre direto, sem passar pela capa', async ({ page }) => {
  const erros = vigiarErros(page);
  await page.goto('/sessao-0/licao#mapa-da-arquitetura.2');
  await expect(h1(page)).toHaveText('O mapa da arquitetura');
  await expect(page).toHaveTitle(/Sessão 0 · Onde fica o armazenamento · Lição/);
  expect(erros).toEqual([]);
});

test('sessão e endereço desconhecidos mostram a página não encontrada', async ({ page }) => {
  await page.goto('/sessao-9/licao');
  await expect(h1(page)).toHaveText('Página não encontrada');

  await page.goto('/qualquer-coisa');
  await expect(h1(page)).toHaveText('Página não encontrada');
  await page.getByRole('main').getByRole('link', { name: 'Voltar para a capa' }).click();
  await expect(h1(page)).toHaveText('Atlas de Dados');
});

test('só com o teclado: pular para o conteúdo, abrir o caderno e focar o título', async ({
  page,
}) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  const pular = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(pular).toBeFocused();
  await expect(pular).toBeInViewport();

  const caderno1 = page.getByRole('list', { name: 'Cadernos' }).getByRole('link').first();
  for (
    let i = 0;
    i < 20 && !(await caderno1.evaluate((el) => el === document.activeElement));
    i++
  ) {
    await page.keyboard.press('Tab');
  }
  await expect(caderno1).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/caderno-1');
  await expect(h1(page)).toBeFocused();
});

test.describe('no celular (375 px)', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const caminho of [
    '/',
    '/caderno-1',
    '/caderno-2',
    '/sessao-0/licao',
    '/sessao-0/licao#caminho-do-pedido.3',
    '/sessao-0/licao#caminho-do-pedido.6',
    '/sessao-1/licao',
    '/nada',
  ]) {
    test(`${caminho} não tem rolagem horizontal`, async ({ page }) => {
      const erros = vigiarErros(page);
      await page.goto(caminho);
      await expect(h1(page)).toBeVisible();
      const [largura, janela] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        window.innerWidth,
      ]);
      expect(largura).toBeLessThanOrEqual(janela);
      expect(erros).toEqual([]);
    });
  }
});

test.describe('efeitos da capa', () => {
  // Um teste de cada vez, com folga: sem placa de vídeo, o 3D roda na CPU.
  test.describe.configure({ mode: 'serial', timeout: 60_000 });
  test.use({ reducedMotion: 'no-preference' });

  test('com WebGL, os cadernos viram fichários 3D e o link continua levando ao caderno', async ({
    page,
  }) => {
    const temWebGL = await page.evaluate(
      () => !!document.createElement('canvas').getContext('webgl2'),
    );
    test.skip(!temWebGL, 'navegador sem WebGL');

    const erros = vigiarErros(page);
    await page.goto('/');
    // O Three.js é carregado sob demanda: pode demorar com a máquina ocupada.
    await expect(page.locator('canvas.fichario__3d')).toHaveCount(2, { timeout: 30_000 });
    await expect(page.locator('a.fichario--3d')).toHaveCount(2);

    await page.getByRole('list', { name: 'Cadernos' }).getByRole('link').first().click();
    await expect(page).toHaveURL('/caderno-1');
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(erros).toEqual([]);
  });

  test('o glitch termina e deixa o título como era', async ({ page }) => {
    await page.goto('/');
    // O glitch começa 250 ms depois de a capa aparecer e para sozinho.
    await page.waitForTimeout(1000);
    await expect(page.locator('.glitch__copia')).toHaveCount(0, { timeout: 15_000 });
    await expect(h1(page)).not.toHaveAttribute('data-glitch');
    await expect(h1(page)).toHaveText('Atlas de Dados');
    await expect(h1(page)).toHaveAccessibleName('Atlas de Dados');
  });

  test.describe('com movimento reduzido', () => {
    test.use({ reducedMotion: 'reduce' });

    test('a capa fica plana e sem glitch', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(800);
      await expect(page.locator('canvas')).toHaveCount(0);
      await expect(page.locator('.glitch__copia')).toHaveCount(0);
      await expect(page.locator('svg.capa-fichario').first()).toBeVisible();
    });
  });
});
