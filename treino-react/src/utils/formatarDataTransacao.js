export function formatarDataTransacao({ dia, mes, ano }) {
  if (![dia, mes, ano].every(Number.isInteger) || ano < 1000 || ano > 9999) {
    return null;
  }

  const iso = [ano, mes, dia].map((parte) => String(parte).padStart(2, "0")).join("-");
  const data = new Date(iso + "T00:00:00Z");
  if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== iso) {
    return null;
  }

  // É um dia de calendário, não o momento em que a linha foi gravada.
  const [anoTexto, mesTexto, diaTexto] = iso.split("-");
  return { iso, texto: [diaTexto, mesTexto, anoTexto].join("/") };
}
