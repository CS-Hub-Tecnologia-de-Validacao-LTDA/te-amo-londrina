// O texto curvo do carimbo precisa caber inteiro no arco. Se passar do fim do
// caminho, o navegador corta as letras das pontas ("E AMO LONDRIN").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const svg = readFileSync(new URL('../public/carimbo.svg', import.meta.url), 'utf8');
const grupo = /<g [^>]*font-size="([\d.]+)" letter-spacing="([\d.]+)"/.exec(svg);

test('o texto curvo do carimbo cabe inteiro no arco', () => {
  assert.ok(grupo, 'grupo de texto do carimbo não encontrado');
  const textos = [...svg.matchAll(/<text([^>]*)><textPath href="#(\w+)"[^>]*>([^<]+)<\/textPath>/g)];
  assert.ok(textos.length >= 2, 'textos curvos não encontrados');
  for (const [, attrs, id, conteudo] of textos) {
    const raio = Number(new RegExp(`id="${id}" d="M[\\d.]+ [\\d.]+a([\\d.]+)`).exec(svg)?.[1]);
    assert.ok(raio > 0, `arco ${id} sem raio`);
    const tamanho = Number(/font-size="([\d.]+)"/.exec(attrs)?.[1] ?? grupo[1]);
    const espaco = Number(/letter-spacing="([\d.]+)"/.exec(attrs)?.[1] ?? grupo[2]);
    // 0,76 em por letra cobre serifas largas em negrito (Georgia, DejaVu Serif).
    const largura = conteudo.length * (tamanho * 0.76 + espaco);
    const arco = Math.PI * raio * 0.92;
    assert.ok(largura <= arco, `"${conteudo}" ocupa ~${largura.toFixed(0)} e o arco aceita ${arco.toFixed(0)}`);
  }
});

// Sem Georgia (Android, Linux), o navegador usa outra serifa, mais larga. O
// textLength trava a largura do texto no arco em qualquer fonte.
test('o texto curvo do carimbo tem largura travada abaixo do arco', () => {
  const caminhos = [...svg.matchAll(/<textPath href="#(\w+)"([^>]*)>/g)];
  assert.ok(caminhos.length >= 2, 'textos curvos não encontrados');
  for (const [, id, attrs] of caminhos) {
    const raio = Number(new RegExp(`id="${id}" d="M[\\d.]+ [\\d.]+a([\\d.]+)`).exec(svg)?.[1]);
    const trava = Number(/textLength="([\d.]+)"/.exec(attrs)?.[1]);
    assert.ok(trava > 0, `arco ${id} sem textLength`);
    assert.ok(trava <= Math.PI * raio * 0.85, `textLength de ${id} (${trava}) passa de 85% do arco e encosta nas estrelas`);
  }
});

// O ncs.org.br guarda o carimbo em cache mesmo com ?v= no endereço; um nome novo de arquivo escapa desse cache.
test('toda página pede o carimbo com versão', () => {
  const arquivos = ['index.html', 'src/components/Travessia.ts', 'src/lib/postalTravessia.ts', 'src/styles/capa.css', 'src/styles/caderno.css', 'scripts/passeios.mjs', 'scripts/lugares.mjs'];
  for (const f of arquivos) {
    const txt = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    const velho = txt.match(/carimbo\.svg/g) ?? [];
    assert.equal(velho.length, 0, `${f} ainda pede carimbo.svg; use carimbo-v4.svg, que nenhum cache guardou`);
    assert.ok(txt.includes('carimbo-v4.svg'), `${f} não pede carimbo-v4.svg`);
  }
});

test('carimbo-v4.svg é igual ao carimbo.svg', () => {
  const novo = readFileSync(new URL('../public/carimbo-v4.svg', import.meta.url), 'utf8');
  assert.equal(novo, svg);
});
