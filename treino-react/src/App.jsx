import { useState, useEffect } from "react";
import PainelReserva from "./components/PainelReserva";
import PainelPrincipal from "./components/PainelPrincipal";
import "./App.css";
import {
  salvarTransacao,
  removerTransacao,
  buscarTransacoes,
  atualizarTransacao,
  salvarReserva,
  buscarReserva
} from "./services/transacaoService";
import {auth} from './firebase'
import { onAuthStateChanged } from "firebase/auth";
import Login from "./components/Login";
import { logoutUsuario } from "./services/authServices";
import PainelPlanejamento from "./components/PainelPlanejamento";
import PainelRelatorios from "./components/PainelRelatorios";
import { formatarDinheiro } from "./utils/formatarDinheiro";
import { calcularSaldo } from "./utils/calcularSaldo";
import { filtrarTransacoes } from "./utils/filtrarTransacoes";
import { criarDadosData } from "./utils/criarDadosData";
import { obterCategoriaPadrao } from "./utils/obterCategoriaPadrao";


const CORES = {
  sucesso: "#22c55e",
  erro: "#ef4444",
};

function App() {

  //useStats
  const [transacoes, setTransacoes] = useState([]);

  const [reserva, setReserva] = useState(0);

  const [novaDescricao, setNovaDescricao] = useState("");
  const [novoValor, setNovoValor] = useState("");
  const [novoTipo, setNovoTipo] = useState("entrada"); //ja começa com 'entrada' para vir como padrao essa opçao.
  const [filtro, setFiltro] = useState("todos"); //filtro para mostrar todas as transaçoes, ou somente as de entrada ou somente as de saida
  const [valorInputReserva, setValorInputReserva] = useState(""); //controla o que esta sendo digitado no campo da reserva.
  const [telaAtual, setTelaAtual] = useState("principal"); //variavel para controlar qual tela esta sendo exibida, se a tela de controle ou a tela de relatorios
  const [carregando, setCarregando] = useState(false); //mostrar tela de loading na tela enquanto nao carregou os dados.
  const [usuario, setUsuario] = useState(null); //variavel para armazenar as informaçoes do usuário logado, ou null se nao tiver nenhum usuário logado
  const [modalAberto, setModalAberto] = useState(false); //controla quando abrimos ou fechamos o modal de confirmaçao
  const [novaCategoria, setNovaCategoria] = useState(obterCategoriaPadrao("entrada")); //controla o valor do campo de categoria
  const [transacaoEmEdicao, setTransacaoEmEdicao] = useState(null); //se for null ta criando uma nova, se tiver id, editando
  const [novaData, setNovaData] = useState(new Date().toISOString().split('T')[0])


  //funçao para mudar o tipo e garantir que a categoria faça sentido
  function mudarTipo(tipoSelecionado){
    setNovoTipo(tipoSelecionado);

    //altera a categoria padrao.
    const categoriaPadrao = obterCategoriaPadrao(tipoSelecionado);
    setNovaCategoria(categoriaPadrao);
  }



  //calcular o saldo total
  const resultadoSaldo = calcularSaldo(transacoes);

  //cor inteligente para o resultado do saldo, for + verde, for - vermelho
  const corSaldo = resultadoSaldo >= 0 ? CORES.sucesso : CORES.erro;

  //filtro para mostrar somente as transaçoes de entrada, ou somente as de saida, ou todas as transaçoes
  const transacoesFiltradas = filtrarTransacoes(transacoes, filtro);

  //funçao para adicionar valores
  async function adicionarTransacao() {
    if (!novaDescricao || !novoValor) return;

    setCarregando(true);

    const dataObjeto = new Date(novaData);
    dataObjeto.setMinutes(dataObjeto.getMinutes() + dataObjeto.getTimezoneOffset());

    const dadosData = criarDadosData(dataObjeto);

    const novaTransacao = {
      ...dadosData,
      descricao: novaDescricao,
      categoria: novaCategoria,
      valor: Number(novoValor), //garante que o valor seja um numero
      tipo: novoTipo,
    };

    try {

      //condiçao para verificar se estamos editando ou criando uma nova transaçao
      if(transacaoEmEdicao !== null){
        await atualizarTransacao(transacaoEmEdicao, novaTransacao); //chama a funçao de atualizar a transaçao, passando o id da transaçao em ediçao e os novos dados da transaçao

      }else{
        await salvarTransacao(novaTransacao); //chama a funçao de salvar a nova transaçao, passando os
      }

      setNovaDescricao(""); //limpa o campo de descricao
      setNovoValor(""); //limpa o campo de valor
      setNovoTipo("entrada"); //reseta o tipo para 'entrada'
      setNovaCategoria("Alimentação"); //reseta a categoria para 'Alimentação'
      setModalAberto(false); //fecha o modal de confirmaçao
      setNovaData(new Date().toISOString().split('T')[0]) //reseta a data para a data atual

    } catch (error) {
      //se o valor for igual a zero, nao entra na lista de transaçoes, entao nao tem
      console.error("Erro ao adicionar transação:", error);
      alert(
        "Ocorreu um erro ao adicionar a transação. Por favor, tente novamente.",
      );
    } finally {
      setCarregando(false);
    }
  }

  //funçao para editar transaçoes
  function iniciarEdicao(transacao){

    //preencher os dados.
    setNovaDescricao(transacao.descricao);
    setNovaCategoria(transacao.categoria);
    setNovoValor(transacao.valor);
    setNovoTipo(transacao.tipo);

    //mudar o modo
    setTransacaoEmEdicao(transacao.id);

    //abrir a janela
    setModalAberto(true);

  }

  //funçao para limpar o modal quando for abrir novatransacao
  function prepararNovaTransacao(){
    setNovaDescricao("");
    setNovaCategoria("salario");
    setNovoValor("");
    setNovoTipo("entrada");
    setTransacaoEmEdicao(null);
    setModalAberto(true);
  }

  //funçao para excluir transaçoes
  async function excluirTransacao(idFirebase) {
    try {
      //manda o google excluir ele.
      await removerTransacao(idFirebase);
    } catch (error) {
      console.error("Erro ao excluir transação:", error);
    }
  }

  //effect para pegar as transaçoes do banco de dados do firebase em tempo real, toda vez que tiver uma nova transaçao adicionada, ele atualiza a lista de transaçoes automaticamente
  useEffect(() => {
    //quando a foto estiver pronta, use o setTransacoes para atualizar a tela.
    const desinscrever = buscarTransacoes(setTransacoes);

    return () => {
      if (desinscrever) {
        desinscrever(); //desinscreve o listener para evitar vazamento de memória quando o componente for desmontado
      }
    };
  }, [usuario]); // vai atualizar toda vez que o usuario mudar.

  //effect para monitorar o estado de autenticaçao do usuário, toda vez que o usuário fizer login ou logout, ele atualiza a variavel usuario com as informaçoes do usuário logado ou null se nao tiver nenhum usuário logado
  useEffect(() => {
    const desinscrever = onAuthStateChanged(auth, (usuarioLogado) => {
      setUsuario(usuarioLogado);
    });
    
    return () => desinscrever();
  }, []);

  //monitorar reserva 
  useEffect(() => {
    async function carregarDadosIniciais() {
      if(usuario){
        const valorDaNuvem = await buscarReserva(usuario.uid)
        setReserva(valorDaNuvem)
      }
    }
    carregarDadosIniciais()
  },[usuario])

  //funçao para guardar na reserva de emergencia, toda vez que o valor da reserva mudar, ele salva o novo valor no localstorage
  async function guardarReserva() {
    const valorDigitado = Number(valorInputReserva); //converte o valor digitado para numero

    if (valorDigitado > 0 && valorDigitado <= resultadoSaldo) {

      //guardando o valor antigo caso precise voltar atras.
      const valorAntigo = reserva;

      const novoValorTotal = reserva + valorDigitado;

      try{
        //atualiza a tela antes de salvar
        setReserva(novoValorTotal);

        //salva a reserva no banco de dados junto ao uid do usuario.
        await salvarReserva(usuario.uid, novoValorTotal)

        const dataObjeto = new Date();
        const dadosData = criarDadosData(dataObjeto);
        //toda vez que guardar o valor, ele vai fazer uma transaçao de saida para o valor guardado.
        const transacaoTranferencia = {
        ...dadosData,
        descricao: "Aporte na reserva de Emergência",
        categoria: "Reserva",
        valor: valorDigitado,
        tipo: "saida",
      };

      await salvarTransacao(transacaoTranferencia); //adiciona a transaçao de saida do valor guardado na reserva
      setValorInputReserva(""); //limpa o campo de entrada da reserva

      //se der errado: 
      }catch(erro){
        console.error("erro ao salvar, ", erro);
        setReserva(valorAntigo)
        alert('houve um erro ao salvar sua conexao, verifique sua conexao.')
      }

    } else {
      alert(
        "Valor inválido para guardar na reserva. Verifique se o valor é positivo e não excede o saldo total.",
      );
      setValorInputReserva(""); //limpa o campo de entrada da reserva caso o valor seja inválido
    }
  }

  //funçao para retirar dinheiro da reserva de emergencia, toda vez que o valor da reserva mudar, ele salva o novo valor no localstorage
  async function resgatarReserva() {
    const valorDigitado = Number(valorInputReserva); //converte o valor digitado para numero
    if (valorDigitado > 0 && valorDigitado <= reserva) {

      //salvando valor antigo se der errado
      const valorAntigo = reserva;
      
      // pega o valor atual do cofre e subtrai com o que foi digitado
      const novoValorTotal = reserva - valorDigitado;

      try{
        //setar o valor antes de salvar para ser mais rapido aos olhos do user
        setReserva(novoValorTotal);

        //aqui realmente salvamos no banco de dados os valores.
        await salvarReserva(usuario.uid, novoValorTotal);

        const dataObjeto = new Date();
        const dadosData = criarDadosData(dataObjeto);
        //toda vez que resgatar o valor, ele vai fazer uma transaçao de entrada para o valor resgatado.
        const transacaoTranferencia = {
          ...dadosData,
          categoria: "Reserva",
          descricao: "Resgate da reserva de Emergência",
          valor: valorDigitado,
          tipo: "entrada",
        };

      await salvarTransacao(transacaoTranferencia); //adiciona a transaçao de entrada do valor resgatado da reserva

      setValorInputReserva(""); //limpa o campo de entrada da reserva

      }catch(erro){
        console.error("erro ao salvar, ",erro)
        setReserva(valorAntigo)
        alert("houve um erro ao salvar, verifique sua conexao.")
      }

        
    } else {
      alert(
        "Valor inválido para resgatar da reserva. Verifique se o valor é positivo e não excede o valor disponível na reserva.",
      );
      setValorInputReserva(""); //limpa o campo de entrada da reserva caso o valor seja inválido
    }
  }

  return (
    <div className="App">
      

      {/* Exibe o painel de login se o usuário não estiver autenticado, caso contrário, exibe o conteúdo principal do aplicativo */}
      {!usuario ? (
        <Login />
        ) : (
        <>
        <h1>Meu Controle Financeiro</h1>
        
        <div className="app-header">
          <p className="user-email">logado como: <strong>{usuario.email}</strong></p>
        {/* Botão de logout para o usuário sair da conta */}
          <button
            onClick={logoutUsuario}
            className="btn-logout"
            >Sair da Conta</button>
        {/* Fim do botão de logout */}
        </div>
        
        {/*Menu de Navegação*/}
      <nav className="nav-menu" aria-label="Seções do controle financeiro">

        {/* botao para acessar a tela de controle financeiro */}
        <button
          className={
            telaAtual === "principal"
              ? "btn-filtro btn-filtro-ativo"
              : "btn-filtro"
          }
          aria-current={telaAtual === "principal" ? "true" : undefined}
          onClick={() => setTelaAtual("principal")}
        >
          Dia a Dia
        </button>

        {/* botao para acessar a tela de relatorios financeiros */}
        <button className={telaAtual === "relatorios" ? "btn-filtro btn-filtro-ativo" : "btn-filtro"}
          aria-current={telaAtual === "relatorios" ? "true" : undefined}
          onClick={() => setTelaAtual("relatorios")}>Relatórios</button>

        {/* botao para acessar a tela de planejamento financeiro */}
        <button className={telaAtual === "planejamento" ? "btn-filtro btn-filtro-ativo" : "btn-filtro"} 
          aria-current={telaAtual === "planejamento" ? "true" : undefined}
          onClick={() => setTelaAtual("planejamento")}>Planejamento</button>

        {/* botao para acessar a tela de reserva de emergencia */}
        <button className={telaAtual === "reserva" ? "btn-filtro btn-filtro-ativo" : "btn-filtro"}
          aria-current={telaAtual === "reserva" ? "true" : undefined}
          onClick={() => setTelaAtual("reserva")}>Reserva de Emergência</button>
      </nav>

      <h2 style={{ color: corSaldo }}>
        Saldo Total: {formatarDinheiro(resultadoSaldo)}
      </h2>

      {/*Tela da Reserva de Emergência*/}
      {telaAtual === "reserva" && (
        <PainelReserva
          reserva={reserva}
          formatarDinheiro={formatarDinheiro}
          valorInputReserva={valorInputReserva}
          setValorInputReserva={setValorInputReserva}
          guardarReserva={guardarReserva}
          resgatarReserva={resgatarReserva}
        />
      )}

      {/*Tela do Controle Financeiro*/}
      {telaAtual === "principal" && (
        <PainelPrincipal
          novaDescricao={novaDescricao}
          setNovaDescricao={setNovaDescricao}
          novoValor={novoValor}
          setNovoValor={setNovoValor}
          novoTipo={novoTipo}
          setNovoTipo={mudarTipo}
          adicionarTransacao={adicionarTransacao}
          transacoes={transacoes}
          filtro={filtro}
          setFiltro={setFiltro}
          transacoesFiltradas={transacoesFiltradas}
          excluirTransacao={excluirTransacao}
          formatarDinheiro={formatarDinheiro}
          carregando={carregando}
          setModalAberto={setModalAberto}
          modalAberto={modalAberto}
          novaCategoria={novaCategoria}
          setNovaCategoria={setNovaCategoria}
          iniciarEdicao={iniciarEdicao}
          transacaoEmEdicao={transacaoEmEdicao}
          prepararNovaTransacao={prepararNovaTransacao}
          novaData={novaData}
          setNovaData={setNovaData}
        />
      )}

      {/*Tela de Relatórios Financeiros*/}
      {telaAtual === "relatorios" && (
        <PainelRelatorios
        transacoes={transacoes}
        formatarDinheiro={formatarDinheiro}
        />
      )}

      {/*Tela do Planejamento Financeiro*/}
      {telaAtual === "planejamento" && (
        <PainelPlanejamento
          transacoes={transacoes}
          formatarDinheiro={formatarDinheiro}
          saldoReal={resultadoSaldo}
          
        />
      )}

        </>
      )}
    </div>
  );
}

export default App;
