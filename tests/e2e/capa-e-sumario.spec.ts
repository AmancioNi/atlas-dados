import { expect, test, type Page } from '@playwright/test';

function vigiarErros(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

const semRolagemHorizontal = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test.use({ reducedMotion: 'reduce' });

test.describe('capa de caderno', () => {
  test('a etiqueta, a estante e as abas da jornada com links para as lições', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto('/');
    await expect(page.locator('.capa-atlas').getByRole('heading', { level: 1 })).toHaveText(
      'Atlas de Dados',
    );
    await expect(page.getByText('Escolha um caderno, ou uma sessão no mapa.')).toBeVisible();

    const jornada = page.getByRole('navigation', { name: 'A jornada' });
    const abas = jornada.getByRole('list', { name: 'Sessões da jornada' }).getByRole('listitem');
    await expect(abas).toHaveCount(5);
    await expect(abas.getByRole('link')).toHaveCount(5);
    await expect(abas.nth(0)).toContainText('10 lições');
    await expect(abas.nth(2)).toContainText('23 lições');
    await expect(abas.nth(3)).toContainText('20 lições');
    await expect(abas.nth(4)).toContainText('13 lições');

    await jornada.getByRole('link', { name: 'Sessão 0 · Onde fica o armazenamento' }).click();
    await expect(page).toHaveURL('/sessao-0/licao#abertura.1');
    expect(erros).toEqual([]);
  });

  test('cabe em 375 px, sem rolagem horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.locator('.capa-atlas')).toBeVisible();
    expect(await semRolagemHorizontal(page)).toBe(true);
  });
});

test.describe('sumário do caderno', () => {
  test('cada linha diz as lições e abre a lição; as abas levam à sessão', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto('/caderno-1');
    await expect(page.getByText('Sumário', { exact: true })).toBeVisible();

    const linhas = page.getByRole('list', { name: 'Sessões do caderno 1' }).getByRole('listitem');
    await expect(linhas).toHaveCount(2);
    await expect(linhas.nth(0)).toContainText('10 lições');
    await expect(linhas.nth(1)).toContainText('20 lições');

    const abas = page.getByRole('navigation', { name: 'Abas das sessões' }).getByRole('link');
    await expect(abas).toHaveText(['Sessão 0', 'Sessão 1']);
    await abas.nth(1).click();
    await expect(page).toHaveURL('/caderno-1#sessao-1');

    await page.getByRole('link', { name: 'Abrir a lição da sessão 1' }).click();
    await expect(page).toHaveURL('/sessao-1/licao#abertura.1');
    expect(erros).toEqual([]);
  });

  test('as sessões 2, 3 e 4 têm link e estão completas', async ({ page }) => {
    await page.goto('/caderno-2');
    const linhas = page.getByRole('list', { name: 'Sessões do caderno 2' }).getByRole('listitem');
    await expect(linhas).toHaveCount(3);
    await expect(linhas.getByRole('link')).toHaveCount(3);
    await expect(page.locator('.sumario__item--breve')).toHaveCount(0);
    await expect(linhas.nth(2)).toContainText('13 lições');
    await expect(linhas.nth(0).locator('.sumario__continua')).toHaveCount(0);
    await expect(linhas.nth(1).locator('.sumario__continua')).toHaveCount(0);
    await page.getByRole('link', { name: 'Abrir a lição da sessão 2' }).click();
    await expect(page).toHaveURL('/sessao-2/licao#abertura.1');
  });

  test('só com o teclado: da aba até abrir a lição', async ({ page }) => {
    await page.goto('/caderno-1');
    const aba = page
      .getByRole('navigation', { name: 'Abas das sessões' })
      .getByRole('link')
      .first();
    await aba.focus();
    await expect(aba).toBeFocused();
    const abrir = page.getByRole('link', { name: 'Abrir a lição da sessão 0' });
    for (let i = 0; i < 10 && !(await abrir.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press('Tab');
    }
    await expect(abrir).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/sessao-0/licao#abertura.1');
  });

  test('cabe em 375 px, com as abas no topo da folha', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const caminho of ['/caderno-1', '/caderno-2']) {
      await page.goto(caminho);
      const folha = await page.locator('.sumario').boundingBox();
      const aba = await page.locator('.sumario__aba').first().boundingBox();
      expect(aba!.y + aba!.height).toBeLessThanOrEqual(folha!.y + 1);
      expect(await semRolagemHorizontal(page)).toBe(true);
    }
  });
});
