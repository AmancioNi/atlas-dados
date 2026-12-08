import { expect, test, type Page } from '@playwright/test';

/*
 * Fase 9: as cenas 3D da lição (abertura e wireframe), as alternativas planas,
 * o cursor de lápis, o laser do projetar e as microinterações.
 */

function vigiarErros(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

/** Anota se a página pediu o three.js (no dev, o pacote pré-empacotado `three`). */
function vigiarThree(page: Page): { pediu: boolean } {
  const estado = { pediu: false };
  page.on('request', (r) => {
    if (/\/three(\.js|_|\/|\.module|@|\?)|deps\/three/.test(r.url())) estado.pediu = true;
  });
  return estado;
}

/** Roda antes da página: o canvas passa a não ter contexto WebGL. */
const semWebGL = () => {
  const original = HTMLCanvasElement.prototype.getContext;
  const semGl = function (this: HTMLCanvasElement, tipo: string, ...resto: unknown[]) {
    if (/webgl/.test(tipo)) return null;
    return (original as (...a: unknown[]) => unknown).call(this, tipo, ...resto);
  };
  HTMLCanvasElement.prototype.getContext = semGl as typeof original;
};

const ABERTURA = '/sessao-0/licao#abertura';
const CARGA = '/sessao-1/licao#por-que-separar';
const cena = (page: Page) => page.locator('[data-palco] canvas.cena-3d');
const palco = (page: Page) => page.locator('[data-palco]');

async function temWebGL(page: Page): Promise<boolean> {
  return page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
}

async function semTransbordar(page: Page) {
  return page.evaluate(() => {
    const p = document.querySelector<HTMLElement>('[data-palco]')!;
    return {
      pagina: document.documentElement.scrollWidth <= innerWidth,
      palco: p.scrollHeight <= p.clientHeight + 1 && p.scrollWidth <= p.clientWidth + 1,
    };
  });
}

test.describe('cenas 3D com WebGL', () => {
  // Um teste de cada vez, com folga: sem placa de vídeo, o 3D roda na CPU.
  test.describe.configure({ mode: 'serial', timeout: 90_000 });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    test.skip(!(await temWebGL(page)), 'navegador sem WebGL');
  });

  test('a abertura abre o caderno, some no palco plano, repete ao voltar e é descartada', async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    const three = vigiarThree(page);
    await page.goto(`${ABERTURA}.1`);
    await expect(cena(page)).toHaveCount(1, { timeout: 30_000 });
    await expect(cena(page)).toHaveAttribute('aria-hidden', 'true');
    // Termina sumindo e deixa o palco plano.
    await expect(cena(page)).toHaveClass(/cena-3d--fim/, { timeout: 30_000 });
    await expect(palco(page).locator('.cena__aqui')).toBeVisible();
    expect(three.pediu).toBe(true);

    // Passo 2: já aberto. Voltar ao 1: anima de novo.
    await page.keyboard.press('ArrowRight');
    await expect(cena(page)).toHaveClass(/cena-3d--fim/);
    await page.keyboard.press('ArrowLeft');
    await expect(cena(page)).not.toHaveClass(/cena-3d--fim/);
    await expect(cena(page)).toHaveClass(/cena-3d--fim/, { timeout: 30_000 });

    // Outra lição: o canvas sai.
    await page.keyboard.press('PageDown');
    await expect(page.locator('canvas.cena-3d')).toHaveCount(0);
    expect(erros).toEqual([]);
  });

  test('aberta direto num passo posterior, a abertura já está pronta', async ({ page }) => {
    await page.goto(`${ABERTURA}.3`);
    await expect(cena(page)).toHaveCount(1, { timeout: 30_000 });
    await expect(cena(page)).toHaveClass(/cena-3d--fim/);
    await expect(palco(page).locator('.cena__folhinha')).toBeVisible();
  });

  test('o banco vira o cubo no passo da carga, e o canvas sai ao deixar a lição', async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto(`${CARGA}.1`);
    await expect(page.locator('.cena__carga-palco canvas.cena-3d')).toHaveCount(1, {
      timeout: 30_000,
    });
    // O canvas fica na caixa da carga, que só aparece no passo 2.
    await expect(page.locator('.cena__carga')).toBeHidden();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.cena__carga')).toBeVisible();
    await expect(page.locator('.cena__carga-palco--3d')).toHaveCount(1);
    // Com 3D, os desenhos planos dão lugar à cena; a legenda fica.
    await expect(page.locator('.cena__carga-desenhos')).toBeHidden();
    await expect(page.locator('.cena__carga-legenda')).toBeVisible();
    await expect(page.locator('.cena__carga')).toHaveAccessibleName(
      /A carga transforma o banco da operação/,
    );
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.cena__carga')).toBeHidden();

    // Sair da lição pela trilha descarta o canvas.
    await page.getByRole('link', { name: 'Caderno 1' }).click();
    await expect(page).toHaveURL('/caderno-1');
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(erros).toEqual([]);
  });

  test('só com o teclado: o canvas não pega o foco e os passos andam', async ({ page }) => {
    await page.goto(`${CARGA}.1`);
    await expect(page.locator('canvas.cena-3d')).toHaveCount(1, { timeout: 30_000 });
    const proximo = page.getByRole('button', { name: 'próximo passo →' });
    await proximo.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#por-que-separar\.2$/);
    await expect(page.locator('canvas.cena-3d')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('canvas.cena-3d')).not.toHaveAttribute('tabindex');
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(/#por-que-separar\.1$/);
  });

  for (const [largura, altura] of [
    [1280, 720],
    [1920, 1080],
  ] as const) {
    test(`projetar em ${largura} × ${altura}: as cenas cabem no palco`, async ({ page }) => {
      await page.setViewportSize({ width: largura, height: altura });
      for (const endereco of [`${ABERTURA}.1`, `${CARGA}.2`]) {
        await page.goto(endereco);
        await page.evaluate(() => document.documentElement.classList.add('licao--projetando'));
        await expect(page.locator('canvas.cena-3d')).toHaveCount(1, { timeout: 30_000 });
        await page.waitForTimeout(400);
        expect(await semTransbordar(page), endereco).toEqual({ pagina: true, palco: true });
      }
    });
  }

  test('em 375 px, as cenas não criam rolagem horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const endereco of [`${ABERTURA}.1`, `${CARGA}.2`]) {
      await page.goto(endereco);
      await expect(page.locator('canvas.cena-3d')).toHaveCount(1, { timeout: 30_000 });
      expect((await semTransbordar(page)).pagina, endereco).toBe(true);
    }
  });
});

test.describe('sem WebGL', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(semWebGL);
  });

  test('a abertura e a carga ficam planas, sem baixar o three.js', async ({ page }) => {
    const erros = vigiarErros(page);
    const three = vigiarThree(page);
    await page.goto(`${ABERTURA}.1`);
    await expect(palco(page).locator('.cena__aqui')).toBeVisible();
    await page.goto(`${CARGA}.2`);
    await expect(page.locator('.cena__carga-desenhos')).toBeVisible();
    await expect(page.locator('.cena__carga-desenhos svg')).toHaveCount(2);
    await page.waitForTimeout(500);
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(three.pediu).toBe(false);
    expect(erros).toEqual([]);
  });
});

test.describe('com movimento reduzido', () => {
  test.use({ reducedMotion: 'reduce' });

  test('nada de 3D: os palcos planos e nenhum three.js', async ({ page }) => {
    const three = vigiarThree(page);
    await page.goto(`${ABERTURA}.1`);
    await expect(palco(page).locator('.cena__aqui')).toBeVisible();
    await page.goto(`${CARGA}.2`);
    await expect(page.locator('.cena__carga-desenhos')).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(three.pediu).toBe(false);
  });

  test('o post-it não se inclina no hover', async ({ page }) => {
    await page.goto(`${CARGA}.3`);
    await page.locator('.postit').first().hover();
    expect(
      await page
        .locator('.postit')
        .first()
        .evaluate((el) => getComputedStyle(el).rotate),
    ).toBe('none');
  });
});

test.describe('páginas sem cena 3D', () => {
  test('o caderno e uma lição sem cena não baixam o three.js', async ({ page }) => {
    const three = vigiarThree(page);
    await page.goto('/caderno-1');
    await expect(page.locator('.sumario')).toBeVisible();
    await page.goto('/sessao-1/licao#oltp.1');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.waitForTimeout(800);
    expect(three.pediu).toBe(false);
  });
});

test.describe('cursor e microinterações', () => {
  test('o lápis no site, a ponta em botões, e o laser só no projetar', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${CARGA}.3`);
    const cursor = (sel: string) =>
      page
        .locator(sel)
        .first()
        .evaluate((el) => getComputedStyle(el).cursor);
    // Só com mouse (pointer: fine), que é o caso do Chrome de mesa.
    expect(await cursor('html')).toMatch(/^url\("data:image\/svg\+xml/);
    expect(await cursor('[data-acao="proximo"]')).toMatch(/^url\(.*, pointer$/);
    expect(await cursor('html')).not.toEqual(await cursor('[data-acao="proximo"]'));

    // O post-it se inclina no hover.
    await page.locator('.postit').first().hover();
    await expect
      .poll(() =>
        page
          .locator('.postit')
          .first()
          .evaluate((el) => getComputedStyle(el).rotate),
      )
      .toBe('-1.5deg');

    // Projetar: o laser aparece ao mexer o mouse e o cursor some.
    await expect(page.locator('canvas.laser')).toHaveCount(0);
    await page.getByRole('button', { name: /projetar/ }).click();
    await expect(page.locator('canvas.laser')).toHaveCount(1);
    await expect(page.locator('canvas.laser')).toHaveAttribute('aria-hidden', 'true');
    await page.mouse.move(300, 300);
    await page.mouse.move(400, 340, { steps: 5 });
    expect(await cursor('body')).toBe('none');

    // Sair do projetar (tecla F) tira o laser e devolve o lápis.
    await page.keyboard.press('f');
    await expect(page.locator('canvas.laser')).toHaveCount(0);
    expect(await cursor('html')).toMatch(/^url\(/);
    expect(erros).toEqual([]);
  });

  test('a alternativa respondida carimba, e só ela', async ({ page }) => {
    await page.goto('/sessao-0/licao#quiz-blocos.2');
    const alternativas = page.locator('[data-alternativa]');
    await alternativas.first().click();
    await expect(page.locator('.licao__alternativa--carimbo')).toHaveCount(1);
  });
});
