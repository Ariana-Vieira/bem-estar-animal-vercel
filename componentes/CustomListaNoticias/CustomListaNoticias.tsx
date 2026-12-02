'use client'

import style from '@/componentes/CustomPaginaServico/CustomPaginaServico.module.css'
import { useEffect } from 'react'
import { dataBR, imagemDaNoticia, useNoticiasAtivas } from '@/app/lib/noticias'

// Lista de notícias da página "Notícias e Eventos".
// Mostra as notícias cadastradas no Admin (as mais recentes primeiro). Se não houver
// nenhuma (ou o servidor estiver fora do ar), mostra o conteúdo de "fallback" de sempre.
// Cada notícia tem uma âncora (#noticia-ID) para os links "Ler notícia" da home.
export const CustomListaNoticias = ({ fallback }: { fallback: React.ReactNode }) => {
    const noticias = useNoticiasAtivas()

    // As notícias chegam depois da página: quando o endereço traz #noticia-ID (link "Ler notícia"
    // da home), rola até ela assim que a lista aparece.
    useEffect(() => {
        if (!noticias || noticias.length === 0 || !window.location.hash) return
        document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: 'start' })
    }, [noticias])

    if (noticias === null) return <p className={style.texto}>Carregando notícias...</p>
    if (noticias.length === 0) return <>{fallback}</>

    return (
        <>
            {noticias.map((n) => {
                const img = imagemDaNoticia(n)
                // o texto completo vem em parágrafos separados por linha em branco
                const paragrafos = (n.conteudo ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)

                return (
                    <div
                        key={n.id}
                        id={`noticia-${n.id}`}
                        className={style.destaque}
                        // sem imagem: o texto ocupa a largura toda
                        style={img ? undefined : { gridTemplateColumns: '1fr' }}
                    >
                        {img && <img src={img} alt={n.titulo} />}
                        <div>
                            <h3>{n.titulo}</h3>
                            <p style={{ margin: '0 0 8px', color: '#6b7a7a', fontSize: '0.85rem' }}>
                                Publicada em {dataBR(n.dataPublicacao)}
                            </p>
                            {n.resumo && <p className={style.texto}><strong>{n.resumo}</strong></p>}
                            {paragrafos.map((p, i) => (
                                <p key={i} className={style.texto}>{p}</p>
                            ))}
                        </div>
                    </div>
                )
            })}
        </>
    )
}
