export function calcularSaldo(transacoes){
    return transacoes
    .reduce((acc, transacao) => {
        const valor = Number(transacao.valor);
        if(transacao.tipo === "entrada"){
            return acc + valor;
        }
        return acc - valor;
    }, 0);
}
