"use client";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import 'bootstrap/dist/css/bootstrap.min.css';
import {
    LayoutDashboard,
    Headset,
    Package,
    BarChart2,
    FileText,
    FolderOpen,
    Users,
    ClipboardList,
    UserPlus,
    Heart,
    FileSearch,
    Calendar,
    CalendarDays,
    CalendarCheck,
    ScrollText,
    LogOut,
    Menu,
    type LucideIcon,
} from "lucide-react";
import styles from "./layoutSidebar.module.css";
import logoDepartamento from "./img/logo_Bem-EstarAnimal.png";
import logoPrefeitura from "./img/logo_prefeituraVotorantim.png";

// Título mostrado no topo de cada página do admin (mesmo ícone do menu lateral)
const tituloPadrao = { texto: "Painel Administrativo", Icone: LayoutDashboard };
const titulos: Record<string, { texto: string; Icone: LucideIcon }> = {
    "/AdminRacao/DashboardAdmin": tituloPadrao,
    "/AdminRacao/Atendimento": { texto: "Atendimento", Icone: Headset },
    "/AdminRacao/ConsultaEstoque": { texto: "Consulta de Estoque", Icone: BarChart2 },
    "/AdminRacao/CadastroProdutos": { texto: "Cadastro de Produtos", Icone: FolderOpen },
    "/AdminRacao/ConsultaDonatario": { texto: "Consulta de Donatários", Icone: ClipboardList },
    "/AdminRacao/ConsultaDoador": { texto: "Consulta de Doadores", Icone: FileSearch },
    "/AdminRacao/AgendamentosRetirada": { texto: "Calendário de Retiradas", Icone: CalendarDays },
    "/AdminRacao/GerenciarAgendas": { texto: "Gerenciar Agendas", Icone: CalendarCheck },
    "/AdminRacao/HistoricoRetiradas": { texto: "Histórico", Icone: ScrollText },
};

// Grupo do menu de cada página: o grupo da página atual abre sozinho
const grupoDaPagina: Record<string, string> = {
    "/AdminRacao/ConsultaEstoque": "estoque",
    "/AdminRacao/CadastroProdutos": "estoque",
    "/AdminRacao/ConsultaDonatario": "donatarios",
    "/AdminRacao/ConsultaDoador": "doadores",
    "/AdminRacao/AgendamentosRetirada": "agendamentos",
    "/AdminRacao/GerenciarAgendas": "agendamentos",
    "/AdminRacao/HistoricoRetiradas": "agendamentos",
};

export default function PrivateLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { texto: tituloTexto, Icone: TituloIcone } = titulos[pathname] ?? tituloPadrao;
    const [openMenu, setOpenMenu] = useState<string | null>(grupoDaPagina[pathname] ?? null);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Ao mudar de página (pelo menu, pelo Dashboard ou pelo navegador), abre o grupo dela.
    // Ajuste de estado durante a renderização: padrão recomendado pelo React no lugar de useEffect.
    const [paginaAnterior, setPaginaAnterior] = useState(pathname);
    if (pathname !== paginaAnterior) {
        setPaginaAnterior(pathname);
        if (grupoDaPagina[pathname]) setOpenMenu(grupoDaPagina[pathname]);
    }

    const toggle = (key: string) => setOpenMenu(openMenu === key ? null : key);
    // No celular, fecha a sidebar ao clicar em um link
    const fechar = () => setSidebarOpen(false);

    // Destaque da página atual
    const ativo = (href: string) => (pathname === href ? styles.linkAtivo : "");
    const grupoAtivo = (grupo: string) => (grupoDaPagina[pathname] === grupo ? styles.menuBtnAtivo : "");

    return (
        <>
            {sidebarOpen && <div className={styles.overlay} onClick={fechar} />}

            <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarMobileOpen : ''}`} id="sidebar">
                <div className={styles.sidebarHeader}>
                    <div className={styles.logos}>
                        <Image src={logoDepartamento} alt="Departamento de Proteção e Bem-Estar Animal" className={styles.logo} />
                        <Image src={logoPrefeitura} alt="Prefeitura Municipal de Votorantim" className={styles.logo} />
                    </div>
                    <h2>Banco de Ração</h2>
                </div>

                <nav className={styles.sidebarNav}>
                    <Link href="/AdminRacao/DashboardAdmin" className={`${styles.submenuLink} ${ativo("/AdminRacao/DashboardAdmin")}`} onClick={fechar}>
                        <LayoutDashboard size={16} /> Dashboard
                    </Link>

                    <Link href="/AdminRacao/Atendimento" className={`${styles.submenuLink} ${ativo("/AdminRacao/Atendimento")}`} onClick={fechar}>
                        <Headset size={16} /> Atendimento
                    </Link>

                    <div>
                        <button type="button" className={`${styles.menuBtn} ${grupoAtivo('estoque')}`} onClick={() => toggle('estoque')}>
                            <Package size={16} /> Controle de Estoque
                        </button>
                        <div className={openMenu === 'estoque' ? styles.submenuOpen : styles.submenu}>
                            <Link href="/AdminRacao/ConsultaEstoque" className={ativo("/AdminRacao/ConsultaEstoque")} onClick={fechar}><BarChart2 size={14} /> Consulta de Estoque</Link>
                            <span className={styles.submenuLinkDisabled}><FileText size={14} /> Relatórios de Estoque</span>
                            <Link href="/AdminRacao/CadastroProdutos" className={ativo("/AdminRacao/CadastroProdutos")} onClick={fechar}><FolderOpen size={14} /> Cadastro de Produtos</Link>
                        </div>
                    </div>

                    <div>
                        <button type="button" className={`${styles.menuBtn} ${grupoAtivo('donatarios')}`} onClick={() => toggle('donatarios')}>
                            <Users size={16} /> Donatários
                        </button>
                        <div className={openMenu === 'donatarios' ? styles.submenuOpen : styles.submenu}>
                            <Link href="/AdminRacao/ConsultaDonatario" className={ativo("/AdminRacao/ConsultaDonatario")} onClick={fechar}><ClipboardList size={14} /> Consulta de Donatários</Link>
                            <span className={styles.submenuLinkDisabled}><UserPlus size={14} /> Cadastro de Donatário</span>
                        </div>
                    </div>

                    <div>
                        <button type="button" className={`${styles.menuBtn} ${grupoAtivo('doadores')}`} onClick={() => toggle('doadores')}>
                            <Heart size={16} /> Doadores
                        </button>
                        <div className={openMenu === 'doadores' ? styles.submenuOpen : styles.submenu}>
                            <Link href="/AdminRacao/ConsultaDoador" className={ativo("/AdminRacao/ConsultaDoador")} onClick={fechar}><FileSearch size={14} /> Consulta de Doadores</Link>
                            <span className={styles.submenuLinkDisabled}><UserPlus size={14} /> Cadastro de Doador</span>
                        </div>
                    </div>

                    <div>
                        <button type="button" className={`${styles.menuBtn} ${grupoAtivo('agendamentos')}`} onClick={() => toggle('agendamentos')}>
                            <Calendar size={16} /> Agendamentos
                        </button>
                        <div className={openMenu === 'agendamentos' ? styles.submenuOpen : styles.submenu}>
                            <Link href="/AdminRacao/AgendamentosRetirada" className={ativo("/AdminRacao/AgendamentosRetirada")} onClick={fechar}><CalendarDays size={14} /> Calendário de Retiradas</Link>
                            <Link href="/AdminRacao/GerenciarAgendas" className={ativo("/AdminRacao/GerenciarAgendas")} onClick={fechar}><CalendarCheck size={14} /> Gerenciar Agendas</Link>
                            <Link href="/AdminRacao/HistoricoRetiradas" className={ativo("/AdminRacao/HistoricoRetiradas")} onClick={fechar}><ScrollText size={14} /> Histórico de Retiradas</Link>
                        </div>
                    </div>
                </nav>

                <div className={styles.sidebarFooter}>
                    {/* Ainda não existe página de login: por enquanto volta para a Home */}
                    <Link href="/" className={styles.btnSair}>
                        <LogOut size={15} /> Sair
                    </Link>
                </div>
            </aside>

            <div className={styles.base}>
                <header className={styles.topbar}>
                    <div className="d-flex align-items-center gap-3">
                        <button type="button" className={styles.hamburger} onClick={() => setSidebarOpen(true)} aria-label="Abrir menu"><Menu size={20} /></button>
                        <h1><TituloIcone size={22} className={styles.tituloIcone} aria-hidden /> {tituloTexto}</h1>
                    </div>
                    <span className="text-muted small">Olá, Administrador</span>
                </header>

                <main className={styles.content}>
                    {children}
                </main>

                <footer className={styles.footer}>
                    Banco de Ração — Prefeitura de Votorantim
                </footer>
            </div>
        </>
    );
}
