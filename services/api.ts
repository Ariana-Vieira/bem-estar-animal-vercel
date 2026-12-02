// Ligação com o servidor (pasta Server). Mesmo endereço usado pelo resto do site:
// NEXT_PUBLIC_API_URL (na Vercel) ou, sem ela, http://localhost:3010.
//
// As rotas de ração ficam sob /racao (ver Server/rotasRacao.js).
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3010").replace(/\/$/, "");
export const API_RACAO = API_URL + "/racao";

// A área /AdminRacao usa os dados de exemplo (services/mocks) por padrão, porque estoque,
// lotes e atendimento ainda não estão no banco. Para ler doadores e donatários do banco,
// crie o arquivo .env.local com:
//
//     NEXT_PUBLIC_RACAO_SERVIDOR=true
export const usarServidor = process.env.NEXT_PUBLIC_RACAO_SERVIDOR === "true";

// GET no servidor. Se der erro (servidor fora do ar ou erro no banco), lança uma mensagem clara.
export async function apiGet<T>(caminho: string): Promise<T> {
    let resposta: Response;
    try {
        resposta = await fetch(`${API_RACAO}${caminho}`, { cache: "no-store" });
    } catch {
        throw new Error(`Não foi possível conectar ao servidor (${API_RACAO}). Ele está rodando?`);
    }
    if (!resposta.ok) {
        const corpo = await resposta.json().catch(() => null);
        throw new Error(corpo?.erro ?? `O servidor respondeu com erro ${resposta.status}.`);
    }
    return resposta.json() as Promise<T>;
}

// Datas do SQL Server chegam como "2026-03-15T00:00:00.000Z": fica só "AAAA-MM-DD"
export const dataDoBanco = (data: string | null) => (data ?? "").slice(0, 10);
