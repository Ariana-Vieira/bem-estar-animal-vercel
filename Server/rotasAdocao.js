// =============================================================================
// ANIMAIS PARA O SITE (Meetin'Pet)  -  rota GET /adocao/animais
// Registrada no index_ProjIn.js com:
//     app.use("/adocao", require("./rotasAdocao")({ conectar, sql }));
//
// Entrega os animais DISPONÍVEIS cadastrados no banco, já no formato que as telas
// públicas usam (o mesmo que antes vinha do arquivo data/animais.json): lista com
// filtros, página de detalhe do animal e busca do site.
// Só lê; não altera nada. As rotas /animais do Admin continuam como estavam.
// =============================================================================

const express = require("express");

module.exports = function ({ conectar, sql }) {
    const router = express.Router();

    const texto = (v) => (v === null || v === undefined ? "" : String(v));
    const numero = (v) => (v === null || v === undefined ? null : Number(v));

    // No banco a espécie pode estar como "cao" (cadastro antigo); o site usa "cachorro"/"gato"
    const especieSite = (e) => {
        const v = texto(e).toLowerCase();
        return v === "cao" ? "cachorro" : v;
    };
    // No banco o sexo é "M"/"F"; o site usa "macho"/"femea"
    const sexoSite = (s) => (s === "M" ? "macho" : s === "F" ? "femea" : "");

    router.get("/animais", async (req, resp) => {
        try {
            const cn = await conectar();

            const animais = await cn.request().query(`
                SELECT id_animal, nome, especie, raca, sexo, porte, faixa_idade, faixa_peso, idade_detalhada,
                       peso_detalhado, cor, vacinado, castrado, microchipado, vermifugado, alergico,
                       personalidade, ambiente, exercicio, experiencia, descricao, status
                FROM ANIMAL
                WHERE status = 'disponivel'
                ORDER BY id_animal`);

            // fotos (a principal vem primeiro), adestramentos e truques: uma consulta de cada,
            // depois juntadas por animal aqui no JavaScript
            const fotos = await cn.request().query(`
                SELECT f.id_foto, f.id_animal, f.url_foto
                FROM FOTO f INNER JOIN ANIMAL a ON a.id_animal = f.id_animal
                WHERE a.status = 'disponivel'
                ORDER BY f.id_animal, f.principal DESC, f.id_foto`);

            const adestramentos = await cn.request().query(`
                SELECT t.id_adestramento, t.id_animal, CONVERT(VARCHAR(10), t.data_adestramento, 23) AS data_adestramento,
                       t.comportamento_alvo, t.metodo, t.nivel, t.resultado_final, t.tempo, t.observacao,
                       p.id_profissional, p.nome AS adestrador
                FROM ADESTRAMENTO t
                INNER JOIN ANIMAL a ON a.id_animal = t.id_animal
                LEFT JOIN PROFISSIONAL p ON p.id_profissional = t.id_profissional
                WHERE a.status = 'disponivel'
                ORDER BY t.id_animal, t.data_adestramento DESC, t.id_adestramento DESC`);

            const truques = await cn.request().query(`
                SELECT k.id_adestramento, k.truque
                FROM ADESTRAMENTO_TRUQUE k
                INNER JOIN ADESTRAMENTO t ON t.id_adestramento = k.id_adestramento
                ORDER BY k.id_truque`);

            const vacinas = await cn.request().query(`
                SELECT v.id_vacina_animal, v.id_animal, v.nome_vacina, v.lote,
                       CONVERT(VARCHAR(10), v.data_aplicacao, 23) AS data_aplicacao,
                       CONVERT(VARCHAR(10), v.data_validade, 23) AS data_validade,
                       v.dose_recomendada, v.observacao
                FROM VACINA_ANIMAL v INNER JOIN ANIMAL a ON a.id_animal = v.id_animal
                WHERE a.status = 'disponivel'
                ORDER BY v.id_animal, v.id_vacina_animal`);

            const prontuarios = await cn.request().query(`
                SELECT p.id_prontuario, p.id_animal, p.descricao, p.observacao, p.status_tratamento,
                       CONVERT(VARCHAR(10), p.data_atendimento, 23) AS data_atendimento,
                       p.id_profissional, pr.nome AS veterinario
                FROM PRONTUARIO p
                INNER JOIN ANIMAL a ON a.id_animal = p.id_animal
                LEFT JOIN PROFISSIONAL pr ON pr.id_profissional = p.id_profissional
                WHERE a.status = 'disponivel'
                ORDER BY p.id_animal, p.id_prontuario`);

            resp.json(animais.recordset.map((a) => {
                const idAnimal = numero(a.id_animal);
                const fotosDoAnimal = fotos.recordset
                    .filter((f) => numero(f.id_animal) === idAnimal)
                    .map((f) => ({ idFoto: numero(f.id_foto), urlFoto: f.url_foto }));

                return {
                    idAnimal,
                    nome: texto(a.nome),
                    imagem: fotosDoAnimal.length > 0 ? fotosDoAnimal[0].urlFoto : "",
                    especie: especieSite(a.especie),
                    sexo: sexoSite(a.sexo),
                    porte: texto(a.porte),
                    idade: texto(a.faixa_idade),
                    peso: texto(a.faixa_peso),
                    raca: texto(a.raca),
                    vacinacao: !!a.vacinado,
                    ambiente: texto(a.ambiente),
                    exercicio: texto(a.exercicio),
                    experiencia: texto(a.experiencia),
                    personalidade: texto(a.personalidade),
                    status: texto(a.status),
                    cor: texto(a.cor),
                    idadeDetalhada: texto(a.idade_detalhada),
                    pesoDetalhado: texto(a.peso_detalhado),
                    descricao: texto(a.descricao),
                    vermifugado: !!a.vermifugado,
                    castrado: !!a.castrado,
                    microchipado: !!a.microchipado,
                    alergico: !!a.alergico,
                    fotos: fotosDoAnimal,
                    vacinas: vacinas.recordset
                        .filter((v) => numero(v.id_animal) === idAnimal)
                        .map((v) => ({
                            idVacinaAnimal: numero(v.id_vacina_animal),
                            nomeVacina: texto(v.nome_vacina),
                            lote: texto(v.lote),
                            dataAplicacao: texto(v.data_aplicacao),
                            dataValidade: texto(v.data_validade),
                            doseRecomendada: texto(v.dose_recomendada),
                            observacoes: texto(v.observacao),
                        })),
                    prontuarios: prontuarios.recordset
                        .filter((p) => numero(p.id_animal) === idAnimal)
                        .map((p) => ({
                            idProntuario: numero(p.id_prontuario),
                            diagnostico: texto(p.descricao),
                            dataProntuario: texto(p.data_atendimento),
                            statusTratamento: texto(p.status_tratamento),
                            observacoes: texto(p.observacao),
                            cadastrado: true, // prontuário existe = cadastrado
                            microchipado: !!a.microchipado,
                            veterinario: p.veterinario
                                ? { idUsuario: numero(p.id_profissional), nomeUsuario: p.veterinario }
                                : null,
                        })),
                    adestramento: adestramentos.recordset
                        .filter((t) => numero(t.id_animal) === idAnimal)
                        .map((t) => ({
                            idAdestramento: numero(t.id_adestramento),
                            dataAdestramento: texto(t.data_adestramento),
                            comportamentoAlvo: texto(t.comportamento_alvo),
                            metodoUtilizado: texto(t.metodo),
                            nivelTreinamento: texto(t.nivel),
                            resultadoFinal: texto(t.resultado_final),
                            observacao: texto(t.observacao),
                            truques: truques.recordset
                                .filter((k) => numero(k.id_adestramento) === numero(t.id_adestramento))
                                .map((k) => k.truque),
                            tempoAdestramento: texto(t.tempo),
                            adestrador: t.adestrador
                                ? { idUsuario: numero(t.id_profissional), nomeUsuario: t.adestrador }
                                : null,
                        })),
                };
            }));
        } catch (e) {
            console.error("Erro ao listar animais para o site:", e.message);
            resp.status(500).json({ erro: "Não foi possível carregar os animais." });
        }
    });

    return router;
};
