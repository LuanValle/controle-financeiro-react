import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { dataLocalParaCampo, dataTransacaoParaCampo } from "./dataParaCampo.js";

test("usa mês e dia locais com dois dígitos", () => {
  assert.equal(dataLocalParaCampo(new Date(2026, 0, 2, 23)), "2026-01-02");
});

test("usa o dia de Manaus antes e depois da virada do mês", () => {
  const caminho = new URL("./dataParaCampo.js", import.meta.url).href;
  const programa = `
    import { dataLocalParaCampo } from ${JSON.stringify(caminho)};
    console.log(JSON.stringify([
      dataLocalParaCampo(new Date("2026-12-01T03:59:59.999Z")),
      dataLocalParaCampo(new Date("2026-12-01T04:00:00.000Z")),
    ]));
  `;
  const resultado = spawnSync(process.execPath, ["--input-type=module", "-e", programa], {
    env: { ...process.env, TZ: "America/Manaus" },
    encoding: "utf8",
  });
  assert.equal(resultado.status, 0, resultado.stderr);
  assert.deepEqual(JSON.parse(resultado.stdout), ["2026-11-30", "2026-12-01"]);
});

test("prefere a data civil registrada ao instante ISO", () => {
  const transacao = { ano: 2026, mes: 11, dia: 30, data: "2026-12-01T03:00:00.000Z" };
  assert.equal(dataTransacaoParaCampo(transacao), "2026-11-30");
});

test("usa a data ISO legada quando não há os campos civis; sem data, fica em branco", () => {
  const instante = new Date(2026, 6, 4, 23);
  assert.equal(dataTransacaoParaCampo({ data: instante.toISOString() }), "2026-07-04");
  assert.equal(dataTransacaoParaCampo({}), "");
});

