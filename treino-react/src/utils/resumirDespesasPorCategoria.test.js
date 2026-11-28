import test from 'node:test';
import assert from 'node:assert/strict';
import { resumirDespesasPorCategoria } from './resumirDespesasPorCategoria.js';

test('subtotal usa os mesmos números que o total, sem concatenar valores de texto', () => {
    const dados = Object.freeze([
        Object.freeze({ tipo: 'entrada', categoria: 'Transporte', valor: 1000 }),
        Object.freeze({ tipo: 'saida', categoria: 'Alimentação', valor: '12.25' }),
        Object.freeze({ tipo: 'saida', categoria: 'Transporte', valor: '15.00' }),
        Object.freeze({ tipo: 'saida', categoria: 'Alimentação', valor: 2.75 }),
    ]);

    assert.deepEqual(resumirDespesasPorCategoria(dados), {
        categorias: [
            { categoria: 'Alimentação', total: 15, porcentagem: '50.0' },
            { categoria: 'Transporte', total: 15, porcentagem: '50.0' },
        ],
        totalGeralSaidas: 30,
    });
    assert.equal(dados[1].valor, '12.25');
});

test('saída sem categoria conta no total, mas não cria linha no relatório', () => {
    const dados = [
        { tipo: 'saida', categoria: '', valor: 5 },
        { tipo: 'saida', categoria: null, valor: 5 },
        { tipo: 'saida', valor: 5 },
        { tipo: 'saida', categoria: 'Estudo', valor: 5 },
    ];
    assert.deepEqual(resumirDespesasPorCategoria(dados), {
        categorias: [{ categoria: 'Estudo', total: 5, porcentagem: '25.0' }],
        totalGeralSaidas: 20,
    });
});

test('lista vazia ou somente entradas não gera despesas', () => {
    const entrada = { tipo: 'entrada', categoria: 'Estudo', valor: 50 };
    for (const dados of [[], [entrada]]) {
        assert.deepEqual(resumirDespesasPorCategoria(dados), { categorias: [], totalGeralSaidas: 0 });
    }
});

test('total não positivo conserva os valores com sinal e usa zero na porcentagem', () => {
    assert.deepEqual(resumirDespesasPorCategoria([
        { tipo: 'saida', categoria: 'Estudo', valor: -2.5 },
        { tipo: 'saida', categoria: 'Transporte', valor: null },
    ]), {
        categorias: [
            { categoria: 'Estudo', total: -2.5, porcentagem: 0 },
            { categoria: 'Transporte', total: 0, porcentagem: 0 },
        ],
        totalGeralSaidas: -2.5,
    });
});

test('um valor ausente ou inválido não é silenciosamente convertido em zero', () => {
    for (const valor of [undefined, NaN, 'inválido']) {
        const { categorias, totalGeralSaidas } = resumirDespesasPorCategoria([
            { tipo: 'saida', categoria: 'Estudo', valor },
            { tipo: 'saida', categoria: 'Transporte', valor: 10 },
        ]);
        assert.ok(Number.isNaN(totalGeralSaidas));
        assert.deepEqual(categorias, [
            { categoria: 'Estudo', total: NaN, porcentagem: 0 },
            { categoria: 'Transporte', total: 10, porcentagem: 0 },
        ]);
    }
});
