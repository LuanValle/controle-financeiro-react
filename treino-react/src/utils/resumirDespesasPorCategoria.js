export function resumirDespesasPorCategoria(transacoes) {
    const totaisPorCategoria = new Map();
    let totalGeralSaidas = 0;

    for (const { tipo, categoria, valor } of transacoes) {
        if (tipo !== 'saida') continue;

        // Use a mesma conversão no total geral e no subtotal.
        const valorNumerico = Number(valor);
        totalGeralSaidas += valorNumerico;

        if (categoria === undefined || categoria === null || categoria === '') continue;

        totaisPorCategoria.set(categoria, (totaisPorCategoria.get(categoria) ?? 0) + valorNumerico);
    }

    const categorias = Array.from(totaisPorCategoria, ([categoria, total]) => ({
        categoria,
        total,
        porcentagem: totalGeralSaidas > 0 ? ((total / totalGeralSaidas) * 100).toFixed(1) : 0,
    }));

    return { categorias, totalGeralSaidas };
}
