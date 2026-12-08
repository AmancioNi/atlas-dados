import { expect, test, type Page } from '@playwright/test';

function vigiarErros(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

const LICAO = '/sessao-1/licao';
const palco = (page: Page) => page.locator('[data-palco]');
const folha = (page: Page) => page.locator('[data-conteudo]');
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });
const passoAtual = (page: Page) => page.locator('[data-aba][aria-current="step"]');

test.describe('com movimento reduzido (estado final direto)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('as setas andam pelos passos e pelas lições, e o endereço acompanha', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(LICAO);
    await expect(page).toHaveURL(/#abertura\.1$/);
    await expect(titulo(page)).toHaveText('OLTP × OLAP');

    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/#abertura\.2$/);
    await expect(passoAtual(page)).toHaveAttribute('aria-label', /^Passo 2:/);

    await page.keyboard.press('PageDown');
    await expect(page).toHaveURL(/#operar-analisar\.1$/);
    await expect(titulo(page)).toHaveText('Uma empresa faz duas coisas com dados');

    // Voltar do primeiro passo leva ao último da lição anterior.
    await page.keyboard.press('ArrowLeft');
    await expect(page).toHaveURL(/#abertura\.4$/);

    // O endereço abre direto na lição e no passo.
    await page.goto(`${LICAO}#oltp-x-olap.3`);
    await expect(titulo(page)).toHaveText('OLTP × OLAP, lado a lado');
    await expect(palco(page).getByRole('rowheader', { name: 'Consulta típica' })).toBeVisible();
    await expect(palco(page).locator('tbody tr').nth(3)).toBeHidden();
    expect(erros).toEqual([]);
  });

  test('a folha se escreve: no último passo, tem a explicação inteira do bloco', async ({
    page,
  }) => {
    await page.goto(`${LICAO}#oltp.1`);
    await expect(folha(page).locator('.licao__trecho')).toHaveCount(1);
    await page.goto(`${LICAO}#oltp.99`);
    const trechos = folha(page).locator('.licao__trecho');
    const total = await page.locator('[data-aba]').count();
    await expect(trechos).toHaveCount(total);
    // A definição e cada característica, com o detalhe, como no antigo modo estudo.
    await expect(folha(page)).toContainText('OLTP é o processamento das operações do dia a dia');
    await expect(folha(page)).toContainText('Vendedores, site e financeiro gravando juntos.');
    await expect(folha(page).locator('.licao__trecho--atual')).toHaveCount(1);
  });

  test('o índice leva a qualquer lição', async ({ page }) => {
    await page.goto(LICAO);
    await page.getByRole('button', { name: /índice/ }).click();
    const indice = page.getByRole('dialog', { name: 'Nesta sessão' });
    await expect(indice).toBeVisible();
    await indice.getByRole('link', { name: 'A última webcam, duas vendas' }).click();
    await expect(indice).toBeHidden();
    await expect(page).toHaveURL(/#ultimo-item\.1$/);
    await expect(titulo(page)).toHaveText('A última webcam, duas vendas');
  });

  test('transação: o vendedor vê 31 antes do COMMIT; os outros, só depois', async ({ page }) => {
    await page.goto(`${LICAO}#transacao-do-pedido.2`);
    const vendedor = palco(page).locator('[data-campo="vendedor"]');
    const outros = palco(page).locator('[data-campo="outros"]');
    await expect(vendedor).toContainText('31');
    await expect(outros).toContainText('32');
    await expect(outros).toContainText('sem PED-0013');
    await expect(palco(page).locator('.cena__selo')).toHaveText('transação aberta');
    await expect(folha(page).getByText('Nada está garantido ainda')).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(outros).toContainText('31');
    await expect(palco(page).locator('.cena__selo')).toHaveText('confirmado ✓');

    await page.keyboard.press('ArrowRight');
    await expect(vendedor).toContainText('32');
    await expect(palco(page).locator('.cena__selo')).toHaveText('desfeito ↺');
  });

  test('queda: sozinho fica inconsistente; numa transação, nada acontece', async ({ page }) => {
    await page.goto(`${LICAO}#queda-no-meio.1`);
    const banco = palco(page).locator('[data-campo="banco"]');
    await expect(banco).toContainText('PED-0013 ✓');
    await expect(banco).toContainText('32');
    await expect(palco(page).locator('.cena__selo')).toHaveText('inconsistente');
    await page.keyboard.press('ArrowRight');
    await expect(banco).toContainText('sem PED-0013');
    await expect(palco(page).locator('.cena__selo')).toHaveText('nada aconteceu');
  });

  test('última webcam: −1 lendo antes de gravar, 0 com a condição; e a ordem livre', async ({
    page,
  }) => {
    await page.goto(`${LICAO}#ultimo-item.1`);
    const estoque = palco(page).locator('[data-campo="estoque"]');
    await expect(estoque).toHaveText('−1');
    await expect(folha(page).getByText('Estoque negativo: −1')).toBeVisible();

    await page.keyboard.press('ArrowRight');
    await expect(estoque).toHaveText('0');
    await expect(palco(page).locator('[data-campo="site"]')).toHaveText('sem estoque');

    // Experimente: a simulação aceita qualquer ordem.
    await page.keyboard.press('ArrowRight');
    await expect(folha(page).getByRole('heading', { name: 'Experimente' })).toBeVisible();
    const sim = palco(page).locator('.sim');
    await sim.getByRole('button', { name: 'Ler e depois gravar' }).click();
    await sim.getByRole('button', { name: 'Loja: próximo passo' }).click();
    await sim.getByRole('button', { name: 'Loja: próximo passo' }).click();
    await sim.getByRole('button', { name: 'Site: próximo passo' }).click();
    await expect(sim.locator('[data-estoque]')).toContainText('0');
    await expect(sim.getByText(/Deu certo por sorte/)).toBeVisible();
  });

  test('consultas: o vendedor lê 1 linha; a diretoria, as 12', async ({ page }) => {
    await page.goto(`${LICAO}#duas-consultas.1`);
    await expect(palco(page).locator('.cena__lida')).toHaveCount(1);
    await expect(palco(page).locator('[data-campo="contagem"]')).toHaveText('1 de 12');
    await page.keyboard.press('ArrowRight');
    await expect(palco(page).locator('.cena__lida')).toHaveCount(12);
  });

  test('volume e Black Friday: os números mudam, com o selo e o aviso', async ({ page }) => {
    await page.goto(`${LICAO}#volume.4`);
    await expect(titulo(page)).toContainText('Números ilustrativos');
    await expect(palco(page).locator('.cena__aviso')).toBeVisible();
    await expect(palco(page).locator('[data-campo="valor-olap"]')).toHaveText(
      '12 milhões de linhas, cerca de 5 s',
    );
    await page.goto(`${LICAO}#horario-de-pico.2`);
    await expect(palco(page).locator('[data-campo="tempo"]')).toContainText('900 ms');
  });

  test('quiz: corrige com carimbo e explicação, e mostra o placar', async ({ page }) => {
    await page.goto(`${LICAO}#quiz-oltp-olap.2`);
    const situacao = folha(page).getByRole('group', { name: 'Alternativas da situação 1' });
    await situacao.getByRole('button').first().click();
    await expect(palco(page).locator('[data-carimbo="0"]')).toBeVisible();
    await expect(folha(page).locator('[data-resposta="0"]')).toBeVisible();
    // A resposta fica guardada ao voltar ao passo.
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await expect(situacao.getByRole('button').first()).toBeDisabled();

    await page.goto(`${LICAO}#quiz-oltp-olap.10`);
    await expect(folha(page).getByText(/Você respondeu 1 de 8/)).toBeVisible();
  });

  test('os endereços do estudo e do deck antigos levam à lição', async ({ page }) => {
    await page.goto('/sessao-1/estudo#bloco-oltp');
    await expect(page).toHaveURL(/\/sessao-1\/licao#oltp\.1$/);
    await expect(titulo(page)).toHaveText('OLTP');
    await page.goto('/sessao-1/apresentacao#9');
    await expect(page).toHaveURL(/\/sessao-1\/licao#abertura\.1$/);
    await page.goto('/sessao-0/estudo#bloco-caminho-do-pedido');
    await expect(page).toHaveURL(/\/sessao-0\/licao#caminho-do-pedido\.1$/);
    await expect(titulo(page)).toHaveText('O caminho de um pedido pelo mapa');
    await page.goto('/sessao-0/estudo');
    await expect(page).toHaveURL(/\/sessao-0\/licao#abertura\.1$/);
    await page.goto('/sessao-0/apresentacao#11.2');
    await expect(page).toHaveURL(/\/sessao-0\/licao#abertura\.1$/);
    await expect(titulo(page)).toHaveText('Onde fica o armazenamento');
  });

  test('funciona só com o teclado', async ({ page }) => {
    await page.goto(`${LICAO}#operar-ou-analisar.2`);
    const alternativa = folha(page)
      .getByRole('group', { name: 'Alternativas da situação 1' })
      .getByRole('button', { name: 'Operar (OLTP)' });
    await alternativa.focus();
    await page.keyboard.press('Enter');
    await expect(folha(page).getByText('Certo!')).toBeVisible();
    // Depois de responder, o foco vai para "próximo".
    await expect(page.getByRole('button', { name: /próximo passo/ })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#operar-ou-analisar\.3$/);
  });

  for (const [sessao, largura, altura] of [
    [0, 1280, 720],
    [0, 1920, 1080],
    [1, 1280, 720],
    [1, 1920, 1080],
  ] as const) {
    test(`projetar a sessão ${sessao}: nada transborda em ${largura} × ${altura}, em nenhum passo`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: largura, height: altura });
      await page.goto(`/sessao-${sessao}/licao`);
      await page.keyboard.press('f');
      await expect(page.locator('html')).toHaveClass(/licao--projetando/);
      await expect(page.locator('header.topo')).toBeHidden();
      const transbordam = await page.evaluate(async () => {
        const espera = () => new Promise((r) => setTimeout(r, 30));
        const ids = [...document.querySelectorAll('[data-indice-licao]')].map((a) =>
          a.getAttribute('href')!.slice(1, -2),
        );
        const achados: string[] = [];
        for (const id of ids) {
          location.hash = `#${id}.1`;
          await espera();
          const total = document.querySelectorAll('[data-aba]').length;
          for (let n = 1; n <= total; n++) {
            location.hash = `#${id}.${n}`;
            await espera();
            const palco = document.querySelector<HTMLElement>('[data-palco]')!;
            const folha = document.querySelector<HTMLElement>('.licao__folha')!;
            const pagina = document.scrollingElement!;
            const experimente = palco.classList.contains('licao__palco--experimente');
            // A folha acumula os passos e rola por dentro: o passo atual precisa
            // começar dentro da área visível do texto.
            const texto = folha
              .querySelector<HTMLElement>('[data-conteudo]')!
              .getBoundingClientRect();
            const atual = folha.querySelector('.licao__trecho--atual')!.getBoundingClientRect();
            if (
              (!experimente && palco.scrollHeight - palco.clientHeight > 1) ||
              folha.scrollHeight - folha.clientHeight > 1 ||
              atual.top < texto.top - 1 ||
              atual.top > texto.bottom - 40 ||
              pagina.scrollHeight - innerHeight > 1 ||
              pagina.scrollWidth - innerWidth > 1
            ) {
              achados.push(`${id}.${n}`);
            }
          }
        }
        return achados;
      });
      expect(transbordam).toEqual([]);
    });
  }

  test('no celular, sem rolagem horizontal, com o palco em cima', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const hash of ['abertura.2', 'oltp-x-olap.4', 'transacao-do-pedido.2', 'ultimo-item.3']) {
      await page.goto(`${LICAO}#${hash}`);
      const [largura, janela] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        window.innerWidth,
      ]);
      expect(largura, hash).toBeLessThanOrEqual(janela!);
    }
    const p = await palco(page).boundingBox();
    const f = await page.locator('.licao__folha').boundingBox();
    expect(p!.y).toBeLessThan(f!.y);
  });
});

test.describe('com animação', () => {
  test('a narração destaca as frases em ordem e termina no estado certo', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${LICAO}#transacao-do-pedido.2`);
    const atual = folha(page).locator('.licao__trecho--atual');
    // A folha guarda o passo 1 acima do atual.
    await expect(folha(page).locator('.licao__trecho--anterior')).toHaveCount(1);
    // No começo, o vendedor ainda vê 32 e a primeira frase é a atual.
    await expect(palco(page).locator('[data-campo="vendedor"]')).toContainText('32');
    await expect(atual.locator('.frase').first()).toHaveClass(/frase--agora/, {
      timeout: 3000,
    });
    // Ao fim do roteiro, o estado é o mesmo do movimento reduzido.
    await expect(palco(page).locator('[data-campo="vendedor"]')).toContainText('31', {
      timeout: 15_000,
    });
    await expect(palco(page).locator('[data-campo="outros"]')).toContainText('32');
    // As três frases da narração e a explicação do conteúdo.
    await expect(atual.locator('.frase--lida')).toHaveCount(4, { timeout: 15_000 });
    expect(erros).toEqual([]);
  });

  test('pausar congela; "de novo" recomeça o passo', async ({ page }) => {
    await page.goto(`${LICAO}#transacao-do-pedido.2`);
    const pausar = palco(page).getByRole('button', { name: /pausar/ });
    await pausar.click();
    await expect(palco(page).getByRole('button', { name: /continuar/ })).toBeVisible();
    await page.waitForTimeout(2500);
    // Pausado desde o começo: nada mudou.
    await expect(palco(page).locator('[data-campo="vendedor"]')).toContainText('32');

    await palco(page)
      .getByRole('button', { name: /continuar/ })
      .click();
    await expect(palco(page).locator('[data-campo="vendedor"]')).toContainText('31', {
      timeout: 15_000,
    });
    await page.keyboard.press('r');
    await expect(palco(page).locator('[data-campo="vendedor"]')).toContainText('32');
  });

  test('a janela do apresentador acompanha a lição, nos dois sentidos', async ({
    page,
    context,
  }) => {
    await page.goto(`${LICAO}#oltp.2`);
    const [janela] = await Promise.all([context.waitForEvent('page'), page.keyboard.press('p')]);
    await janela.waitForLoadState();
    await expect(janela).toHaveURL(/\/sessao-1\/apresentador$/);
    await expect(janela.locator('[data-contador]')).toContainText('passo 2 de');
    await expect(janela.getByRole('region', { name: 'Notas' })).not.toContainText('Sem notas');

    await page.keyboard.press('ArrowRight');
    await expect(janela.locator('[data-contador]')).toContainText('passo 3 de');

    await janela.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/#oltp\.4$/);
  });
});
