//tela de login e registro de usuários

import { useState } from 'react';
import { registrarUsuario, loginUsuario } from '../services/authServices';



function Login(){
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState(''); 

    //handlelogin para fazer login do usuário
    async function handleLogin(evento) {
        evento.preventDefault();
        try {
            await loginUsuario(email, senha);
            alert('Login bem-sucedido!');
        }catch (error) {
            alert('Erro ao fazer login: ' + error.message);
        }
    }

    //handleregistro para registrar um novo usuário
    async function handleRegistro(){
        try {
            await registrarUsuario(email, senha);
            alert('Registro bem-sucedido! Agora você pode fazer login.');
        }catch (error) {
            alert('Erro ao registrar usuário: ' + error.message);
        }
    }

    return (
        <div style={{padding:'20px', textAlign:'center'}}>
            <h2>Login / Cadastro</h2>

            <form onSubmit={handleLogin}>
                <div>
                    <label htmlFor="login-email">E-mail</label>{' '}
                    <input
                        id="login-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div>
                    <label htmlFor="login-senha">Senha</label>{' '}
                    <input
                        id="login-senha"
                        name="senha"
                        type="password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                    />
                </div>
                <button type="submit">Login</button>
                <button type="button" onClick={handleRegistro}>Registrar</button>
            </form>
        </div>

    )

}

export default Login;
