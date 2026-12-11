import assert from "node:assert/strict";
import test from "node:test";
import { formatarDataTransacao } from "./formatarDataTransacao.js";

test("exibe a data do lançamento, não a data em que ele foi salvo", () => {
  const dados = { dia: 9, mes: 1, ano: 2026, criadoEm: "2026-12-11T12:00:00Z" };
  assert.deepEqual(formatarDataTransacao(dados), { iso: "2026-01-09", texto: "09/01/2026" });
});

test("preserva o dia bissexto sem converter para o fuso do navegador", () => {
  assert.deepEqual(formatarDataTransacao({ dia: 29, mes: 2, ano: 2024 }), {
    iso: "2024-02-29",
    texto: "29/02/2024",
  });
});

test("não inventa uma data para registros incompletos ou inválidos", () => {
  assert.equal(formatarDataTransacao({ criadoEm: "2026-12-11T12:00:00Z" }), null);
  assert.equal(formatarDataTransacao({ dia: 29, mes: 2, ano: 2025 }), null);
  assert.equal(formatarDataTransacao({ dia: 31, mes: 4, ano: 2026 }), null);
});
