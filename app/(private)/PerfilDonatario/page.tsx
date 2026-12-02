
'use client'


import styles from "./PerfilDonatario.module.css"
import perfil from "@/assets/profile_image.png"
import icone from "@/assets/icone.png"


//=============================

// Mudanças
import { useState } from "react";
import { CustomAcessibilidade } from "@/componentes/CustomAcessibilidade/CustomAcessibilidade";
import { CustomAcessoRapido } from "@/componentes/CustomAcessoRapido/CustomAcessoRapido";
import { CustomCarrossel } from "@/componentes/CustomCarrossel/CustomCarrossel";
import { CustomChamadaProjeto } from "@/componentes/CustomChamadaProjeto/CustomChamadaProjeto";
import { CustomFooter } from "@/componentes/CustomFooter/CustomFooter";
import { CustomHeader } from "@/componentes/CustomHeader/CustomHeader";
import { CustomNavBar } from "@/componentes/CustomNavBar/CustomNavBar";
import { CustomNoticias } from "@/componentes/CustomNoticias/CustomNoticias";


//==============================

export default function PerfilDonatario() {

    const [menuAberto, setMenuAberto] = useState(false);
    // Página sem componetizar, pois não pertence a este grupo, estamos usando ela apenas
    // para mostrar a lógica que o site vai seguir
    return (
        <>
            {/* <!-- Icones Acessibilidade --> */}
            <CustomAcessibilidade />

            {/* <!-- Cabeçalho Principal - Header --> */}
            <CustomHeader />

            {/* <!-- Navegação --> */}
            <CustomNavBar isMenuOpen={menuAberto} onOpenMenu={() => setMenuAberto(true)} />


            <div className={styles.container_profile} >
                <div className={styles.profile_card} >
                    <img className={styles.profile_image} src={perfil.src} />
                    <img className={styles.profile_icon} src={icone.src} />
                </div>
                <div>

                </div>
            </div>
            <div className={styles.container_row_profile}>
                <div className={styles.info_profile}>
                    <ul>
                        <li>Nome:</li>
                        <li>CPF:</li>
                        <li>Telefone:</li>
                        <li>Email:</li>
                        <li>CEP:</li>
                    </ul>
                    <img className={styles.info_icon} src={icone.src} />
                </div>
                <div className={styles.buttons_profile}>
                    <a href="../HistoricoRetiradas">Histórico de Retiradas</a>
                    <a href="../CadastroAnimal">Cadastrar Pet</a>
                    <a href="../CatalagoRacao">Nova Retirada</a>
                </div>
            </div>
            {/* <!-- Rodapé --> */}
            <CustomFooter />
        </>
    )
}