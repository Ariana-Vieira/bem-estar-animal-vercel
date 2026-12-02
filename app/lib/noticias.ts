// =============================================================================
// NOTÍCIAS NO SITE
// Busca as notícias ativas e já publicadas no servidor (GET /noticias/ativas, ver
// Server/index_ProjIn.js). Usado pela home (CustomNoticias) e pela página
// Notícias e Eventos (CustomListaNoticias).
// =============================================================================
import { useEffect, useState } from "react";
import { urlFoto } from "@/app/Admin/utils/urlFoto";

export interface NoticiaSite {
    id: number;
    titulo: string;
    resumo: string | null;
    conteudo: string | null;
    urlImagem: string | null;
    dataPublicacao: string; // "2026-01-31"
}

// null = ainda buscando; [] = sem notícias (ou servidor fora do ar)
export function useNoticiasAtivas(): NoticiaSite[] | null {
    const [noticias, setNoticias] = useState<NoticiaSite[] | null>(null);

    useEffect(() => {
        const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3010";
        const controle = new AbortController();
        let cancelado = false; // desmontou: não mexe mais no estado

        // O banco na nuvem pode "acordar" devagar: depois de 6 segundos desiste e
        // a tela mostra o conteúdo de sempre em vez de esperar sem fim.
        const limite = window.setTimeout(() => controle.abort(), 6000);

        fetch(`${api}/noticias/ativas`, { signal: controle.signal })
            .then((resposta) => (resposta.ok ? resposta.json() : []))
            .then((dados) => { if (!cancelado) setNoticias(Array.isArray(dados) ? dados : []); })
            .catch(() => { if (!cancelado) setNoticias([]); })
            .finally(() => window.clearTimeout(limite));

        return () => {
            cancelado = true;
            window.clearTimeout(limite);
            controle.abort();
        };
    }, []);

    return noticias;
}

// "2026-01-31" -> "31/01/2026"
export function dataBR(data: string): string {
    const [a, m, d] = data.slice(0, 10).split("-");
    return `${d}/${m}/${a}`;
}

// Endereço da imagem da notícia ("" quando não tem)
export function imagemDaNoticia(n: NoticiaSite): string {
    return urlFoto(n.urlImagem);
}

// O texto completo vem em parágrafos separados por linha em branco
export function paragrafosDa(n: NoticiaSite): string[] {
    return (n.conteudo ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
}

// Texto curto para os cartões: o resumo, ou o primeiro parágrafo da notícia
export function textoCurto(n: NoticiaSite, max = 280): string {
    const base = (n.resumo || paragrafosDa(n)[0] || "").trim();
    return base.length > max ? base.slice(0, max).trimEnd() + "…" : base;
}

// Frase de destaque do cartão: quando a notícia tem mais de um parágrafo, o último
// é a frase em itálico que aparece no rodapé do cartão (como nas notícias da home).
export function fraseDestaque(n: NoticiaSite): string {
    const p = paragrafosDa(n);
    return !n.resumo && p.length > 1 ? p[p.length - 1] : "";
}
