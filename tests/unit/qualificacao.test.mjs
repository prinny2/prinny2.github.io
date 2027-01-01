import { test } from 'node:test';
import assert from 'node:assert/strict';
import { qualificar } from '../../assets/js/qualificacao-core.js';

test('contato completo com pedido de orçamento é aceito', () => {
  const r = qualificar({ nome: 'Ana', empresa: 'Ponto Doce', email: 'ana@pontodoce.com.br', telefone: '91988880000', mensagem: 'Quero um orçamento' });
  assert.equal(r.decisao, 'aceitar');
  assert.ok(r.pontos >= 72);
  assert.ok(r.motivos.length >= 2);
});

test('sem canal de contato válido é descartado, com motivo', () => {
  const r = qualificar({ nome: '', empresa: '', email: 'ana@', telefone: '123', mensagem: 'oi' });
  assert.equal(r.decisao, 'descartar');
  assert.ok(r.pontos <= 25);
  assert.match(r.motivos[0], /incompleto/);
});

test('e-mail gratuito e curiosidade vão para revisão', () => {
  const r = qualificar({ nome: 'Carlos', empresa: '', email: 'carlos@gmail.com', telefone: '91988880000', mensagem: 'Só pesquisando' });
  assert.equal(r.decisao, 'revisar');
  assert.ok(r.motivos.some((m) => /gratuito/.test(m)));
});

test('pontuação fica entre 0 e 100', () => {
  for (const lead of [{}, { nome: 'x', empresa: 'y', email: 'a@b.com', telefone: '91988880000' }]) {
    const { pontos } = qualificar(lead);
    assert.ok(pontos >= 0 && pontos <= 100);
  }
});
