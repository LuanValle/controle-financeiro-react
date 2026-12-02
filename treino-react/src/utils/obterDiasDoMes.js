// O mês recebido começa em 1. Dia zero do mês seguinte é o último deste mês.
export function obterDiasDoMes(ano, mes) {
    return new Date(ano, mes, 0).getDate();
}
