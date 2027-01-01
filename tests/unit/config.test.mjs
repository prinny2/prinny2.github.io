import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalogo } from '../../src/templates/layout.mjs';
import { paginasSeo } from '../../src/content/paginas.mjs';
import { projetos } from '../../src/content/projetos.mjs';

const obrigatorios = ['id', 'categoria', 'nome', 'publico', 'problema', 'entregaveis', 'exemplos', 'prazo', 'limites', 'pagamento'];

test('cada serviço tem todos os campos comerciais', () => {
  const ids = new Set();
  for (const s of catalogo.servicos) {
    for (const k of obrigatorios) assert.ok(s[k] && (!Array.isArray(s[k]) || s[k].length), `${s.id}: falta ${k}`);
    assert.ok(s.preco === null || (Number.isInteger(s.preco) && s.preco > 0), `${s.id}: preço inválido`);
    assert.equal(typeof s.aprovado, 'boolean', `${s.id}: aprovado precisa ser true ou false`);
    assert.ok(catalogo.categorias.some((c) => c.id === s.categoria), `${s.id}: categoria desconhecida`);
    assert.ok(['padrao', 'maior'].includes(s.pagamento), `${s.id}: pagamento desconhecido`);
    assert.ok(s.manutencao === null || catalogo.recorrentes[s.manutencao], `${s.id}: manutenção desconhecida`);
    assert.ok(!ids.has(s.id), `id repetido ${s.id}`); ids.add(s.id);
  }
});

test('preços do briefing de 16/12/2026', () => {
  const p = Object.fromEntries(catalogo.servicos.map((s) => [s.id, s.preco]));
  assert.deepEqual(p, { 'landing-page': 490, 'site-catalogo': 590, 'site-institucional': 990, 'atendimento-ia': 1500, 'automacao-empresarial': 1500, 'sistema-personalizado': 2500, 'integracao-dados': null, consultoria: null });
});

test('páginas por assunto apontam para serviços e casos que existem', () => {
  for (const p of paginasSeo) {
    if (p.servico) assert.ok(catalogo.servicos.some((s) => s.id === p.servico), p.slug);
    if (p.caso) assert.ok(projetos.some((x) => x.slug === p.caso), p.slug);
    assert.ok(p.faq.length >= 2, `${p.slug}: poucas perguntas`);
  }
  for (const s of catalogo.servicos) if (s.paginaSeo) assert.ok(paginasSeo.some((p) => `/${p.slug}/` === s.paginaSeo), s.id);
});

test('estudos de caso têm todas as seções e nenhum declara cliente pagante', () => {
  for (const p of projetos) {
    for (const k of ['contexto', 'problema', 'solucao', 'contribuicao', 'arquitetura', 'decisoes', 'evidencias', 'limitacoes', 'links']) assert.ok(p[k]?.length, `${p.slug}: falta ${k}`);
    assert.ok(!/depoimento|faturou|clientes satisfeitos/i.test(JSON.stringify(p)), `${p.slug}: afirmação comercial sem prova`);
  }
});
