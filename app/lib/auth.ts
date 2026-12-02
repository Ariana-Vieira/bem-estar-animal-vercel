const CHAVE = 'usuario_logado';

export interface UsuarioLogado {
    id_usuario: number;
    nome: string;
    email: string;
    token?: string; // JWT devolvido pelo /login
    permissoes: { id_permissao: number; nome: string; descricao: string }[];
}

export function getUsuario(): UsuarioLogado | null {
    if (typeof window === 'undefined') return null;
    try {
        const dados = localStorage.getItem(CHAVE);
        return dados ? JSON.parse(dados) : null;
    } catch {
        return null;
    }
}

export function setUsuario(usuario: UsuarioLogado): void {
    localStorage.setItem(CHAVE, JSON.stringify(usuario));
}

export function logout(): void {
    localStorage.removeItem(CHAVE);
}

export function temPermissao(nomePermissao: string): boolean {
    const usuario = getUsuario();
    if (!usuario) return false;
    return usuario.permissoes.some(p => p.nome === nomePermissao);
}

// fetch que já envia o token JWT (Authorization: Bearer ...). Usar nas chamadas que o servidor
// protege (cadastrar, editar e excluir). Sem login, ou com o token vencido (1h), o servidor
// responde 401/403: aí o login é apagado e a pessoa vai para a tela de login.
export async function fetchAutenticado(url: string, opcoes: RequestInit = {}): Promise<Response> {
    const token = getUsuario()?.token;
    const headers = new Headers(opcoes.headers);
    if (token) headers.set('Authorization', 'Bearer ' + token);

    const resposta = await fetch(url, { ...opcoes, headers });

    if ((resposta.status === 401 || resposta.status === 403) && typeof window !== 'undefined') {
        logout();
        alert('Faça login para continuar (sua sessão não existe ou expirou).');
        window.location.href = '/login';
    }
    return resposta;
}
