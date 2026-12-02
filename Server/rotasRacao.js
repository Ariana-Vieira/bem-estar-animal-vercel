// =============================================================================
// ROTAS DO BANCO DE RAÇÃO  (todas começam com /racao)
// Registradas no index_ProjIn.js com:
//     app.use("/racao", require("./rotasRacao")({ conectar, sql, upload, salvarFoto }));
//
// Usam as tabelas RACAO_AGENDAMENTO, RACAO_PET e RACAO_BENEFICIARIO (criadas por
// estruturabanco/CRIAR_RACAO.sql) e, para os dados da pessoa, a tabela USUARIO
// que já existia. Nenhuma tabela existente é alterada.
//
// Estas rotas vieram do servidor do grupo do Banco de Ração (Server/index_Sql.js e
// Server/rotas/admin.js), adaptadas ao banco GESTAO_ANIMAL.
// =============================================================================

const express = require("express");

module.exports = function ({ conectar, sql, upload, salvarFoto }) {
    const router = express.Router();

    // ----- ajudantes -----
    const numero = (v) => (v === null || v === undefined ? null : Number(v));
    const dataValida = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ""));
    const PRODUTOS = ["racao", "petisco"];
    const PORTES = ["pequeno", "medio", "grande"];
    const rotulo = { racao: "Ração", petisco: "Petisco" };

    function erro(resp, contexto, e) {
        console.error(`Erro em ${contexto}:`, e.message);
        resp.status(500).json({ erro: `Não foi possível ${contexto}.`, detalhe: e.message });
    }

    // ----- AGENDAR DOAÇÃO: { tipo, quantidade, dataAgendada } -----
    router.post("/agendarDoacao", async (req, resp) => {
        try {
            const { tipo, quantidade, dataAgendada } = req.body || {};
            const qtd = Number.parseInt(quantidade, 10);

            if (!PRODUTOS.includes(tipo)) return resp.status(400).json({ erro: "Escolha o tipo de produto." });
            if (!Number.isInteger(qtd) || qtd <= 0) return resp.status(400).json({ erro: "Informe a quantidade." });
            if (!dataValida(dataAgendada)) return resp.status(400).json({ erro: "Escolha a data da doação." });

            const cn = await conectar();
            const r = await cn.request()
                .input("data", sql.Date, dataAgendada)
                .input("produto", sql.VarChar(20), tipo)
                .input("quantidade", sql.Int, qtd)
                .query(`INSERT INTO RACAO_AGENDAMENTO (tipo, data_agendada, produto, quantidade)
                        OUTPUT INSERTED.id_agendamento AS id
                        VALUES ('Doacao', @data, @produto, @quantidade)`);

            resp.status(201).json({ MS: "OK", id: r.recordset[0].id });
        } catch (e) {
            erro(resp, "realizar o agendamento", e);
        }
    });

    // ----- AGENDAR RETIRADA: { tipo, porte, dataAgendada } -----
    router.post("/agendarRetirada", async (req, resp) => {
        try {
            const { tipo, porte, dataAgendada } = req.body || {};

            if (!PRODUTOS.includes(tipo)) return resp.status(400).json({ erro: "Escolha o tipo de produto." });
            if (!PORTES.includes(porte)) return resp.status(400).json({ erro: "Escolha o porte do pet." });
            if (!dataValida(dataAgendada)) return resp.status(400).json({ erro: "Escolha a data da retirada." });

            const cn = await conectar();
            const r = await cn.request()
                .input("data", sql.Date, dataAgendada)
                .input("produto", sql.VarChar(20), tipo)
                .input("porte", sql.VarChar(10), porte)
                .query(`INSERT INTO RACAO_AGENDAMENTO (tipo, data_agendada, produto, porte_pet)
                        OUTPUT INSERTED.id_agendamento AS id
                        VALUES ('Retirada', @data, @produto, @porte)`);

            resp.status(201).json({ MS: "OK", id: r.recordset[0].id });
        } catch (e) {
            erro(resp, "realizar o agendamento", e);
        }
    });

    // ----- HISTÓRICOS (telas Histórico de Doações / Histórico de Retiradas) -----
    // O formato é o da tabela do site: Id_agendamento, Categoria, Data_agendada,
    // Validade, Lote, Quantidade. Validade e lote ficam em branco porque estoque e
    // lotes ainda não estão no banco.
    async function historico(resp, tipo) {
        try {
            const cn = await conectar();
            const r = await cn.request()
                .input("tipo", sql.VarChar(10), tipo)
                .query(`SELECT id_agendamento, produto, quantidade,
                               CONVERT(VARCHAR(10), data_agendada, 23) AS data_agendada
                        FROM RACAO_AGENDAMENTO
                        WHERE tipo = @tipo
                        ORDER BY data_agendada DESC, id_agendamento DESC`);

            resp.json(r.recordset.map((a) => ({
                Id_agendamento: numero(a.id_agendamento),
                Categoria: rotulo[a.produto] || a.produto || "",
                Data_agendada: a.data_agendada,
                Validade: "",
                Lote: "",
                Quantidade: a.quantidade === null ? "" : String(a.quantidade),
            })));
        } catch (e) {
            erro(resp, "carregar o histórico", e);
        }
    }

    router.get("/doacao", (req, resp) => historico(resp, "Doacao"));
    router.get("/retirada", (req, resp) => historico(resp, "Retirada"));

    // ----- CADASTRAR PET (formulário com foto no campo "foto") -----
    router.post("/cadastrarPet", upload.single("foto"), async (req, resp) => {
        try {
            const { nome, idade, porte, especie, sexo, castrado, microchipado, microchipado_detalhe } = req.body || {};

            const nomePet = String(nome || "").trim().slice(0, 50);
            if (!nomePet) return resp.status(400).json({ erro: "Informe o nome do animal." });

            if (req.file && !/^image\//.test(req.file.mimetype)) {
                return resp.status(400).json({ erro: "Envie uma imagem (JPG, PNG ou WEBP)." });
            }

            const chip = microchipado === "sim" ? String(microchipado_detalhe || "").trim().slice(0, 40) : "";
            const urlFoto = req.file ? await salvarFoto(req.file, "pets") : null;

            const cn = await conectar();
            await cn.request()
                .input("nome", sql.VarChar(50), nomePet)
                .input("idade", sql.VarChar(10), String(idade || "").slice(0, 10) || null)
                .input("porte", sql.VarChar(10), String(porte || "").slice(0, 10) || null)
                // o banco usa "Canino"/"Felino"
                .input("especie", sql.VarChar(10), especie === "canino" ? "Canino" : especie === "felino" ? "Felino" : null)
                .input("sexo", sql.Char(1), sexo === "macho" ? "M" : sexo === "femea" ? "F" : null)
                .input("castrado", sql.Bit, castrado === "sim" ? 1 : 0)
                .input("microchip", sql.VarChar(40), chip || null)
                .input("urlFoto", sql.VarChar(500), urlFoto)
                .query(`INSERT INTO RACAO_PET (nome, idade, porte, especie, sexo, castrado, microchip, url_foto)
                        VALUES (@nome, @idade, @porte, @especie, @sexo, @castrado, @microchip, @urlFoto)`);

            resp.status(201).json({ mensagem: "Animal cadastrado com sucesso!" });
        } catch (e) {
            erro(resp, "cadastrar o animal", e);
        }
    });

    // ----- ÁREA ADMIN: DONATÁRIOS -----
    // Donatário = usuário com CadÚnico (tabela RACAO_BENEFICIARIO), com os pets dele.
    router.get("/admin/donatarios", async (req, resp) => {
        try {
            const cn = await conectar();

            const pessoas = await cn.request().query(`
                SELECT u.id_usuario AS Id_usuario, u.nome AS Nome, u.email AS Email, u.telefone AS Telefone,
                       (SELECT TOP 1 e.cep FROM ENDERECO e WHERE e.id_usuario = u.id_usuario ORDER BY e.id_endereco) AS CEP,
                       u.cpf_cnpj AS CPF, b.cad_unico AS Cad_unico
                FROM USUARIO u
                INNER JOIN RACAO_BENEFICIARIO b ON b.id_usuario = u.id_usuario
                ORDER BY u.nome`);

            const pets = await cn.request().query(`
                SELECT id_pet AS Id_animal, nome AS Nome, especie AS Especie, porte AS Porte, idade AS Idade, id_usuario
                FROM RACAO_PET WHERE id_usuario IS NOT NULL ORDER BY nome`);

            resp.json(pessoas.recordset.map((p) => ({
                ...p,
                Id_usuario: numero(p.Id_usuario),
                Animais: pets.recordset
                    .filter((a) => numero(a.id_usuario) === numero(p.Id_usuario))
                    .map((a) => ({ Id_animal: numero(a.Id_animal), Nome: a.Nome, Especie: a.Especie, Porte: a.Porte, Idade: a.Idade })),
            })));
        } catch (e) {
            erro(resp, "carregar os donatários", e);
        }
    });

    // ----- ÁREA ADMIN: DOADORES -----
    // Doador = pessoa jurídica (tipo_pessoa 'J') ou quem já agendou uma doação.
    router.get("/admin/doadores", async (req, resp) => {
        try {
            const cn = await conectar();

            const pessoas = await cn.request().query(`
                SELECT u.id_usuario AS Id_usuario, u.nome AS Nome, u.email AS Email, u.telefone AS Telefone,
                       (SELECT TOP 1 e.cep FROM ENDERECO e WHERE e.id_usuario = u.id_usuario ORDER BY e.id_endereco) AS CEP,
                       CASE WHEN u.tipo_pessoa = 'F' THEN u.cpf_cnpj END AS CPF,
                       CASE WHEN u.tipo_pessoa = 'J' THEN u.cpf_cnpj END AS CNPJ
                FROM USUARIO u
                WHERE u.tipo_pessoa = 'J'
                   OR u.id_usuario IN (SELECT id_usuario FROM RACAO_AGENDAMENTO WHERE tipo = 'Doacao' AND id_usuario IS NOT NULL)
                ORDER BY u.nome`);

            const doacoes = await cn.request().query(`
                SELECT id_usuario, id_agendamento, CONVERT(VARCHAR(10), data_agendada, 23) AS data_agendada, produto, quantidade
                FROM RACAO_AGENDAMENTO
                WHERE tipo = 'Doacao' AND id_usuario IS NOT NULL
                ORDER BY data_agendada DESC`);

            resp.json(pessoas.recordset.map((p) => ({
                ...p,
                Id_usuario: numero(p.Id_usuario),
                Doacoes: doacoes.recordset
                    .filter((d) => numero(d.id_usuario) === numero(p.Id_usuario))
                    .map((d) => ({
                        Id_agendamento: numero(d.id_agendamento),
                        Id_lote_produto: 0,
                        Data_agendada: d.data_agendada,
                        Produto: rotulo[d.produto] || d.produto,
                        Peso: null,
                        Categoria: null,
                        Lote: null,
                        Quantidade: numero(d.quantidade),
                    })),
            })));
        } catch (e) {
            erro(resp, "carregar os doadores", e);
        }
    });

    return router;
};
