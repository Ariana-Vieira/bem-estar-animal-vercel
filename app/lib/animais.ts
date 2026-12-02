// =============================================================================
// ANIMAIS NO SITE (Meetin'Pet)
// Busca os animais disponíveis cadastrados no banco (GET /adocao/animais, ver
// Server/rotasAdocao.js). A resposta tem o mesmo formato que antes vinha do arquivo
// data/animais.json. Usado pela lista com filtros (ListaAnimais), pela página de
// detalhe do animal e pela busca do site.
// =============================================================================
import { useEffect, useState } from "react";
import { urlFoto } from "@/app/Admin/utils/urlFoto";

export interface AnimalSite {
    idAnimal: number;
    nome: string;
    imagem: string;
    especie: string;
    sexo: string;
    porte: string;
    idade: string;
    peso: string;
    raca: string;
    vacinacao: boolean;
    ambiente: string;
    exercicio: string;
    experiencia: string;
    personalidade: string;
    status: string;
    cor: string;
    idadeDetalhada: string;
    pesoDetalhado: string;
    descricao: string;
    vermifugado: boolean;
    castrado: boolean;
    microchipado: boolean;
    alergico: boolean;
    fotos: { idFoto: number; urlFoto: string }[];
    vacinas: {
        idVacinaAnimal: number; nomeVacina: string; lote: string; dataAplicacao: string;
        dataValidade: string; doseRecomendada: string; observacoes: string;
    }[];
    prontuarios: {
        idProntuario: number; diagnostico: string; dataProntuario: string; statusTratamento: string;
        observacoes: string; cadastrado: boolean; microchipado: boolean;
        veterinario: { idUsuario: number; nomeUsuario: string } | null;
    }[];
    adestramento: {
        idAdestramento: number; dataAdestramento: string; comportamentoAlvo: string; metodoUtilizado: string;
        nivelTreinamento: string; resultadoFinal: string; observacao: string; truques: string[];
        tempoAdestramento: string; adestrador: { idUsuario: number; nomeUsuario: string } | null;
    }[];
}

// As fotos podem estar na pasta public do site ("/kairi.jpg"), no servidor ("/img/...") ou no
// Vercel Blob (endereço completo): urlFoto resolve cada caso.
function comEnderecoDasFotos(a: AnimalSite): AnimalSite {
    return {
        ...a,
        imagem: urlFoto(a.imagem),
        fotos: a.fotos.map((f) => ({ ...f, urlFoto: urlFoto(f.urlFoto) })),
    };
}

// animais === null: ainda buscando. erro === true: o servidor não respondeu.
export function useAnimaisSite(): { animais: AnimalSite[] | null; erro: boolean } {
    const [animais, setAnimais] = useState<AnimalSite[] | null>(null);
    const [erro, setErro] = useState(false);

    useEffect(() => {
        const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3010";
        const controle = new AbortController();
        let cancelado = false; // desmontou: não mexe mais no estado

        // O banco na nuvem pode "acordar" devagar: espera até 15 segundos antes de desistir.
        const limite = window.setTimeout(() => controle.abort(), 15000);

        fetch(`${api}/adocao/animais`, { signal: controle.signal })
            .then((resposta) => {
                if (!resposta.ok) throw new Error("erro " + resposta.status);
                return resposta.json();
            })
            .then((dados: AnimalSite[]) => {
                if (cancelado) return;
                setAnimais(Array.isArray(dados) ? dados.map(comEnderecoDasFotos) : []);
            })
            .catch(() => { if (!cancelado) { setErro(true); setAnimais([]); } })
            .finally(() => window.clearTimeout(limite));

        return () => {
            cancelado = true;
            window.clearTimeout(limite);
            controle.abort();
        };
    }, []);

    return { animais, erro };
}

// -----------------------------------------------------------------------------
// FILTROS: as opções vêm dos animais cadastrados (só aparece o que existe no banco)
// -----------------------------------------------------------------------------
export type OpcaoFiltro = { label: string; value: string; icone?: string };

type Rotulos = Record<string, { label: string; icone?: string }>;

const primeiraMaiuscula = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

// Monta a lista de opções com os valores que existem nos animais, na ordem de "ordem"
// (o que não estiver na ordem vem depois, em ordem alfabética).
function montarOpcoes(valores: string[], rotulos: Rotulos, ordem: string[]): OpcaoFiltro[] {
    const unicos = Array.from(new Set(valores.filter((v) => v)));
    unicos.sort((a, b) => {
        const ia = ordem.indexOf(a), ib = ordem.indexOf(b);
        if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
        return a.localeCompare(b);
    });
    return unicos.map((v) => ({
        value: v,
        label: rotulos[v]?.label ?? primeiraMaiuscula(v),
        ...(rotulos[v]?.icone ? { icone: rotulos[v].icone } : {}),
    }));
}

const ROTULOS_ESPECIE: Rotulos = { gato: { label: "Gato", icone: "🐱" }, cachorro: { label: "Cachorro", icone: "🐶" } };
const ROTULOS_SEXO: Rotulos = { macho: { label: "Macho", icone: "♂" }, femea: { label: "Fêmea", icone: "♀" } };
const ROTULOS_PORTE: Rotulos = { pequeno: { label: "Pequeno" }, medio: { label: "Médio" }, grande: { label: "Grande" } };
const ROTULOS_PERSONALIDADE: Rotulos = { calmo: { label: "Calmo", icone: "😌" }, ativo: { label: "Brincalhão", icone: "🎾" } };
const ROTULOS_IDADE: Rotulos = {
    "menor que 03 meses": { label: "Menor que 03 meses" },
    "3 meses a 05 meses": { label: "03 meses a 05 meses" },
    "06 meses a 07 anos": { label: "06 meses a 07 anos" },
    "acima de 07 anos": { label: "Acima de 07 anos" },
};

export function opcoesDosFiltros(animais: AnimalSite[]) {
    return {
        especie: montarOpcoes(animais.map((a) => a.especie), ROTULOS_ESPECIE, ["gato", "cachorro"]),
        sexo: montarOpcoes(animais.map((a) => a.sexo), ROTULOS_SEXO, ["macho", "femea"]),
        // porte só vale para cachorro: gato não entra na lista de portes
        porte: montarOpcoes(animais.filter((a) => a.especie !== "gato").map((a) => a.porte), ROTULOS_PORTE, ["pequeno", "medio", "grande"]),
        personalidade: montarOpcoes(animais.map((a) => a.personalidade), ROTULOS_PERSONALIDADE, ["calmo", "ativo"]),
        idade: montarOpcoes(animais.map((a) => a.idade), ROTULOS_IDADE, Object.keys(ROTULOS_IDADE)),
    };
}
