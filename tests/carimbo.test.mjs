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
