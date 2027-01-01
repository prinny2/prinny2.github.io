import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validar, telefoneValido, emailValido, montarMensagem, linkWhatsapp, lerOrigem, descreverOrigem, pareceRobo } from '../../assets/js/orcamento-core.js';

const completo = {
  tipo: 'site-catalogo', segmento: 'Loja ou comércio', problema: 'Mando foto e preço um por um no WhatsApp.',
  ferramentas: ['WhatsApp', 'Instagram'], prazo: 'Este mês', investimento: 'Até R$ 1.000',
  nome: 'Ana Souza', whatsapp: '(91) 98888-7777', empresa: 'Loja da Ana', email: 'ana@loja.com.br', complemento: ''
};

test('telefone brasileiro com DDD', () => {
  assert.equal(telefoneValido('(91) 98888-7777'), true);
  assert.equal(telefoneValido('+55 91 98888-7777'), true);
  assert.equal(telefoneValido('91 3222-1111'), true);
  assert.equal(telefoneValido('98888-7777'), false, 'sem DDD');
  assert.equal(telefoneValido('(91) 88888-7777'), false, 'celular sem 9');
  assert.equal(telefoneValido('(01) 98888-7777'), false, 'DDD inválido');
  assert.equal(telefoneValido(''), false);
});

test('e-mail é opcional, mas se vier precisa ser válido', () => {
  assert.equal(emailValido(''), true);
  assert.equal(emailValido('ana@loja.com.br'), true);
  assert.equal(emailValido('ana@'), false);
});

test('cada etapa valida só os seus campos', () => {
  assert.equal(validar({}, 1).ok, false);
  assert.ok(validar({}, 1).erros.tipo);
  assert.equal(validar({ tipo: 'nao-sei' }, 1).ok, true);
  assert.deepEqual(Object.keys(validar({ segmento: '', problema: 'curto' }, 2).erros).sort(), ['problema', 'segmento']);
  assert.equal(validar({}, 'nenhuma').ok, true, 'etapa 3 não tem campo obrigatório');
  assert.ok(validar({ nome: 'A', whatsapp: '123', email: 'x' }, 4).erros.whatsapp);
  assert.equal(validar(completo).ok, true);
});

test('resumo leva todos os dados e a origem da visita', () => {
  const m = montarMensagem(completo, { nomesTipo: { 'site-catalogo': 'Site-catálogo' }, origem: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'catalogo-belem' } });
  for (const trecho of ['Site-catálogo', 'Loja ou comércio', 'WhatsApp, Instagram', 'Este mês', 'Até R$ 1.000', 'Ana Souza', '(91) 98888-7777', 'Loja da Ana', 'ana@loja.com.br', 'google / cpc / catalogo-belem']) {
    assert.ok(m.includes(trecho), `faltou ${trecho}`);
  }
  assert.ok(!m.includes('Mais informações'), 'campo opcional vazio não aparece');
});

test('resumo corta texto longo e junta quebras de linha', () => {
  const m = montarMensagem({ ...completo, problema: 'a\n\n\nb ' + 'x'.repeat(2000) }, {});
  assert.ok(m.includes('a b'));
  assert.ok(m.length < 2000);
});

test('link do WhatsApp codifica o texto', () => {
  const l = linkWhatsapp('+55 (91) 99287-5776', 'Olá & até já?');
  assert.equal(l, 'https://wa.me/5591992875776?text=Ol%C3%A1%20%26%20at%C3%A9%20j%C3%A1%3F');
});

test('origem: UTM, clique de anúncio, site de referência ou direto', () => {
  assert.deepEqual(lerOrigem('?utm_source=meta&utm_campaign=natal&x=1'), { utm_source: 'meta', utm_campaign: 'natal' });
  assert.equal(descreverOrigem(lerOrigem('?gclid=abc')), 'Google Ads');
  assert.equal(descreverOrigem(lerOrigem('?fbclid=abc')), 'Facebook ou Instagram');
  assert.equal(descreverOrigem(lerOrigem('', 'https://www.google.com/search?q=x')), 'www.google.com');
  assert.equal(descreverOrigem(lerOrigem('', 'nao é url')), 'Acesso direto');
});

test('campo isca descarta robô', () => {
  assert.equal(pareceRobo({ site_url: 'http://spam' }), true);
  assert.equal(pareceRobo({ site_url: '' }), false);
});
