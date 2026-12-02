import assert from 'node:assert/strict';
import { test } from 'node:test';
import { obterDiasDoMes } from './obterDiasDoMes.js';

for (const [ano, mes, esperado] of [
    [2026, 2, 28],
    [2028, 2, 29],
    [2026, 4, 30],
    [2026, 12, 31],
    [2027, 1, 31],
]) {
    test(`retorna ${esperado} dias para mês ${mes} de ${ano}`, () => {
        assert.equal(obterDiasDoMes(ano, mes), esperado);
    });
}
