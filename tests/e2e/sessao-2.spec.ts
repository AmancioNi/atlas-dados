import { expect, test, type Page } from '@playwright/test';

/* Fases 10 e 11: a sessão 2 (RAW, schemas, HDFS, Spark, Parquet e Iceberg) no modo lição. */

function vigiarErros(page: Page): string[] {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

const LICAO = '/sessao-2/licao';
const palco = (page: Page) => page.locator('[data-palco]');
const folha = (page: Page) => page.locator('[data-conteudo]');
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });
const campo = (page: Page, nome: string) => palco(page).locator(`[data-campo="${nome}"]`);

/** Percorre a sessão inteira pelo botão "próximo" e devolve os endereços em que algo transbordou. */
async function transbordos(page: Page): Promise<string[]> {
  const ruins: string[] = [];
  await page.goto(`${LICAO}#abertura.1`);
  let anterior = '';
  for (let i = 0; i < 80 && page.url() !== anterior; i++) {
    anterior = page.url();
    const r = await page.evaluate(() => {
      const p = document.querySelector<HTMLElement>('[data-palco]')!;
      return {
        pagina: document.documentElement.scrollWidth <= innerWidth,
        palco: p.scrollHeight <= p.clientHeight + 1 && p.scrollWidth <= p.clientWidth + 1,
      };
    });
    if (!r.pagina || !r.palco) ruins.push(page.url());
    const proximo = page.locator('[data-acao="proximo"]');
    if (await proximo.isDisabled()) break;
    await proximo.click();
    await page.waitForTimeout(80);
  }
  return ruins;
}

test.describe('sessão 2 na lição (movimento reduzido)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('do sumário até o fim da sessão, sem a nota "continua"', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto('/caderno-2');
    await page.getByRole('link', { name: 'Abrir a lição da sessão 2' }).click();
    await expect(page).toHaveURL(/#abertura\.1$/);
    await expect(titulo(page)).toHaveText('RAW, schemas e formatos');

    await page.getByRole('button', { name: /índice/ }).click();
    const indice = page.getByRole('dialog', { name: 'Nesta sessão' });
    for (const nome of [
      'RAW',
      'Schema',
      'Quando o schema é conferido?',
      'Na entrada ou na leitura?',
      'Schema-on-write × schema-on-read, lado a lado',
      'A mudança de casa',
      'O mesmo arquivo, lido dos dois jeitos',
      'Um campo novo chega no arquivo de pedidos',
      'HDFS',
      'Spark',
      'Parquet',
      'Iceberg',
      'Guardar por linha ou por coluna?',
      'Quatro peças, quatro camadas',
      'O guarda-móveis',
      'O arquivo de um ano, em blocos e cópias',
      'Quatro blocos, quatro tarefas',
      'Só as colunas da consulta',
      'A tabela que lembra',
      'Qual peça resolve?',
    ]) {
      await expect(indice.getByRole('link', { name: nome, exact: true })).toBeVisible();
    }
    await indice.getByRole('link', { name: 'Um campo novo chega no arquivo de pedidos' }).click();
    await expect(page).toHaveURL(/#campo-novo\.1$/);
    await expect(page.locator('[data-depois]')).toContainText('O arquivo de um ano');

    await page.goto(`${LICAO}#cuidado.1`);
    await expect(page.locator('[data-depois]')).toContainText('fim da sessão 2.');
    await expect(page.locator('[data-depois]')).not.toContainText('Continua');
    expect(erros).toEqual([]);
  });

  test('os dois caminhos: a tabela recusa na entrada, a RAW mostra o erro só na leitura', async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto(`${LICAO}#dois-caminhos.1`);
    await expect(campo(page, 'arquivo-nome')).toContainText('pedidos_2026-03-31.csv · lote 1');
    await expect(palco(page).locator('.cena__linha--recusada')).toHaveCount(0);

    await page.keyboard.press('ArrowRight');
    await expect(palco(page).locator('.cena__linha--recusada')).toHaveCount(2);
    await expect(campo(page, 'tabela').locator('.cena__chip')).toHaveCount(7);
    await expect(campo(page, 'aviso')).toContainText('PED-0006 (data inválida)');
    await expect(palco(page).locator('.cena__selo')).toContainText('2 recusadas');

    await page.keyboard.press('ArrowRight');
    await expect(campo(page, 'gaveta')).toContainText('lote 1 · erp · 01/04/2026, 3h · 9 linhas');
    await expect(palco(page).locator('[data-peca="consulta"]')).toBeHidden();

    await page.keyboard.press('ArrowRight');
    const consulta = palco(page).locator('[data-peca="consulta"]');
    await expect(consulta).toBeVisible();
    await expect(consulta.getByRole('row', { name: /PED-0006/ })).toContainText('vazio');
    await expect(folha(page).locator('pre').last()).toContainText('PERMISSIVE');

    await page.keyboard.press('ArrowRight');
    await expect(folha(page).locator('.licao__nota').last()).toBeVisible();
    expect(erros).toEqual([]);
  });

  test('o campo novo: a carga para, a RAW guarda, e as duas leituras', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${LICAO}#campo-novo.1`);
    await expect(campo(page, 'arquivo-linhas').locator('mark').first()).toHaveText('canal_venda');

    await page.keyboard.press('ArrowRight');
    await expect(palco(page).locator('.cena__selo')).toContainText('carga parada');
    await expect(campo(page, 'aviso')).toContainText('a tabela não tem a coluna canal_venda');
    await expect(folha(page).locator('pre').last()).toContainText(
      'ALTER TABLE pedido ADD canal_venda',
    );

    await page.keyboard.press('ArrowRight');
    await expect(campo(page, 'gaveta').getByRole('listitem')).toHaveCount(2);

    await page.keyboard.press('ArrowRight');
    const consulta = palco(page).locator('[data-peca="consulta"]');
    await expect(consulta.getByRole('columnheader')).toHaveText(['id', 'data']);

    await page.keyboard.press('ArrowRight');
    await expect(consulta.getByRole('columnheader')).toHaveText(['id', 'data', 'canal_venda']);
    await expect(consulta.getByRole('row', { name: /PED-0009/ })).toContainText('vazio');
    await expect(consulta.getByRole('row', { name: /PED-0010/ })).toContainText('site');
    expect(erros).toEqual([]);
  });

  test('"Experimente": escolher o caminho e o lote, só com o teclado', async ({ page }) => {
    await page.goto(`${LICAO}#campo-novo.6`);
    const sim = palco(page).locator('[data-interacao="schema-campo-novo"]');
    const mensagem = sim.locator('[data-mensagem]');
    await expect(mensagem).toContainText('Carga parada');

    await sim.getByRole('button', { name: /Lote 1/ }).focus();
    await page.keyboard.press('Enter');
    await expect(sim.getByRole('button', { name: /Lote 1/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(mensagem).toContainText('7 linhas gravadas e 2 recusadas');

    await sim.getByRole('button', { name: 'RAW, lendo com 7 colunas' }).focus();
    await page.keyboard.press('Enter');
    await expect(mensagem).toContainText('9 linhas lidas com 7 colunas');
    await expect(sim.getByRole('row')).toHaveCount(10);

    await sim.getByRole('button', { name: 'Recomeçar' }).click();
    await expect(mensagem).toContainText('Carga parada');
  });

  test('HDFS: a máquina parada some do mapa e os blocos dela ganham cópia em outra', async ({
    page,
  }) => {
    const erros = vigiarErros(page);
    await page.goto(`${LICAO}#blocos-e-copias.3`);
    await expect(palco(page).locator('[data-maquina] .cena__bloco')).toHaveCount(12);
    await page.goto(`${LICAO}#blocos-e-copias.5`);
    await expect(palco(page).locator('[data-maquina="1"]')).toHaveAttribute('data-parada', '');
    await expect(palco(page).locator('.cena__bloco--nova')).toHaveCount(2);
    await expect(campo(page, 'mapa')).not.toContainText('2,');
    await expect(palco(page).locator('.cena__selo')).toContainText('arquivo inteiro');
    expect(erros).toEqual([]);
  });

  test('Spark: quatro tarefas, os parciais e o resultado no driver', async ({ page }) => {
    await page.goto(`${LICAO}#tarefas-em-paralelo.4`);
    await expect(palco(page).locator('[data-trabalhando]')).toHaveCount(4);
    await expect(campo(page, 'driver')).toContainText('entregue 24 · enviado 4 · confirmado 6');
    await expect(campo(page, 'juntar')).toContainText('entregue 24');
  });

  test('Parquet: o filtro de abril pula três grupos', async ({ page }) => {
    await page.goto(`${LICAO}#so-as-colunas.4`);
    await expect(palco(page).locator('.cena__pq-grupo--pulado')).toHaveCount(3);
    await expect(palco(page).locator('.cena__selo')).toContainText('1 grupo de 4');
  });

  test('Iceberg: a viagem no tempo lê o snapshot 1, sem canal_venda', async ({ page }) => {
    await page.goto(`${LICAO}#tabela-com-historia.4`);
    await expect(campo(page, 'consulta')).toContainText('canal_venda');
    await page.goto(`${LICAO}#tabela-com-historia.5`);
    await expect(campo(page, 'consulta-titulo')).toContainText('VERSION AS OF 1');
    await expect(campo(page, 'consulta')).not.toContainText('canal_venda');
    await expect(palco(page).locator('[data-peca="meta-2"]')).toBeVisible();
  });

  test('os três "Experimente" novos, só com o teclado', async ({ page }) => {
    await page.goto(`${LICAO}#blocos-e-copias.6`);
    let sim = palco(page).locator('[data-interacao="hdfs-blocos"]');
    for (const m of ['máquina 1', 'máquina 2', 'máquina 3']) {
      await sim.getByRole('button', { name: `Desligar a ${m}` }).focus();
      await page.keyboard.press('Enter');
    }
    await expect(sim.locator('[data-mensagem]')).toContainText('sem nenhuma cópia');
    await expect(sim.getByText('indisponível')).toHaveCount(1);
    await sim.getByRole('button', { name: 'Recomeçar' }).click();
    await expect(sim.locator('[data-mensagem]')).toContainText('Todas as máquinas ligadas');

    await page.goto(`${LICAO}#so-as-colunas.6`);
    sim = palco(page).locator('[data-interacao="parquet-colunas"]');
    await expect(sim.locator('[data-mensagem]')).toContainText('Com 2 de 7 colunas');
    for (const c of ['id', 'data', 'cliente_id', 'situacao', 'canal_venda']) {
      await sim.getByRole('button', { name: c, exact: true }).focus();
      await page.keyboard.press('Enter');
    }
    await expect(sim.locator('[data-mensagem]')).toContainText('Com 7 de 7 colunas');

    await page.goto(`${LICAO}#tabela-com-historia.6`);
    sim = palco(page).locator('[data-interacao="iceberg-snapshots"]');
    await expect(sim.getByRole('row')).toHaveCount(13);
    await sim.getByRole('button', { name: /VERSION AS OF 1/ }).focus();
    await page.keyboard.press('Enter');
    await expect(sim.locator('[data-mensagem]')).toContainText('9 pedidos e 6 colunas');
    await expect(sim.getByRole('row')).toHaveCount(10);
  });

  test('o teste final tem as cinco peças como resposta', async ({ page }) => {
    await page.goto(`${LICAO}#qual-peca-resolve.2`);
    const grupo = page.getByRole('group', { name: 'Alternativas da situação 1' });
    for (const nome of ['RAW', 'HDFS', 'Spark', 'Parquet', 'Iceberg'])
      await expect(grupo.getByRole('button', { name: nome, exact: true })).toBeVisible();
  });

  for (const [largura, altura] of [
    [1280, 720],
    [1920, 1080],
  ] as const) {
    test(`projetar em ${largura} × ${altura}: nada transborda em nenhum passo`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width: largura, height: altura });
      await page.addInitScript(() =>
        addEventListener('DOMContentLoaded', () =>
          document.documentElement.classList.add('licao--projetando'),
        ),
      );
      expect(await transbordos(page)).toEqual([]);
    });
  }

  test('em 375 px, nenhum passo cria rolagem horizontal', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${LICAO}#abertura.1`);
    let anterior = '';
    for (let i = 0; i < 80 && page.url() !== anterior; i++) {
      anterior = page.url();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        page.url(),
      ).toBe(true);
      const proximo = page.locator('[data-acao="proximo"]');
      if (await proximo.isDisabled()) break;
      await proximo.click();
      await page.waitForTimeout(80);
    }
  });
});

test.describe('sessão 2 com animação', () => {
  test('o lote anda até a portaria e as linhas recusadas aparecem', async ({ page }) => {
    const erros = vigiarErros(page);
    await page.goto(`${LICAO}#dois-caminhos.2`);
    await expect(campo(page, 'tabela').locator('.cena__chip')).toHaveCount(0);
    await expect(palco(page).locator('.pacote')).toHaveCount(1, { timeout: 5000 });
    await expect(campo(page, 'tabela').locator('.cena__chip')).toHaveCount(7, { timeout: 15_000 });
    expect(erros).toEqual([]);
  });
});
