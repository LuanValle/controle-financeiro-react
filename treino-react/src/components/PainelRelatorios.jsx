import "./PainelRelatorios.css";
import { resumirDespesasPorCategoria } from "../utils/resumirDespesasPorCategoria";

function PainelRelatorios({
    transacoes,
    formatarDinheiro

})
{
    const { categorias, totalGeralSaidas } = resumirDespesasPorCategoria(transacoes);

    return(
        <div className="painel-relatorios">
            <h2 className="titulo-relatorio">Resumo por Categoria</h2>

            <div className="lista-resumo">
            {categorias.map(({ categoria, total, porcentagem }) => {
                return (
                    <div key={categoria} className="resumo-categoria">
                        <div className="info-resumo-esquerda">
                            <span className="resumo-nome">{categoria}</span>
                        </div>
                        <div className="info-resumo-direita">
                            <span className="resumo-valor">{formatarDinheiro(total)}</span>
                            <span className="resumo-porcetagem">{porcentagem}%</span>
                        </div>
                    </div>
                )
            })}
            </div>
            <div className="resumo-total">
                <span className="resumo-total-label">Total Geral de Gastos</span>
                <span className="resumo-total-valor">{formatarDinheiro(totalGeralSaidas)}</span>
            </div>
        </div>
    )
}
export default PainelRelatorios;
