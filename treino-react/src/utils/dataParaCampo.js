function preencherNumero(numero, tamanho = 2) {
  return String(numero).padStart(tamanho, "0");
}

function formatarDataCivil({ ano, mes, dia }) {
  return [preencherNumero(ano, 4), preencherNumero(mes), preencherNumero(dia)].join("-");
}

// O input date representa um dia do calendário, não um instante em UTC.
export function dataLocalParaCampo(data = new Date()) {
  return formatarDataCivil({
    ano: data.getFullYear(),
    mes: data.getMonth() + 1,
    dia: data.getDate(),
  });
}

export function dataTransacaoParaCampo({ ano, mes, dia, data }) {
  if ([ano, mes, dia].every(Number.isInteger)) {
    return formatarDataCivil({ ano, mes, dia });
  }

  const instante = new Date(data);
  return Number.isNaN(instante.getTime()) ? "" : dataLocalParaCampo(instante);
}

