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

// Quem já abriu o site guarda o carimbo antigo; o endereço com versão força o novo.
test('toda página pede o carimbo com versão', () => {
  const arquivos = ['index.html', 'src/components/Travessia.ts', 'src/lib/postalTravessia.ts', 'src/styles/capa.css', 'src/styles/caderno.css', 'scripts/passeios.mjs', 'scripts/lugares.mjs'];
  for (const f of arquivos) {
    const txt = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    const sem = txt.match(/carimbo\.svg(?!\?v=)/g) ?? [];
    assert.equal(sem.length, 0, `${f} pede carimbo.svg sem versão`);
  }
});
