/* =============================================================================
   CRIAR_RACAO.sql
   Cria as tabelas do Banco de Racao (agendamentos de doacao e retirada, pets
   dos beneficiarios e CadUnico), usadas pelas telas do site de racao e pela
   area /AdminRacao.

   REGRAS DESTE SCRIPT (mesmas dos outros scripts desta pasta):
     - So ACRESCENTA: cria tabelas novas. Nada existente e alterado ou apagado.
     - Pode ser executado varias vezes (verifica se cada tabela ja existe).
     - Tudo roda numa transacao: se algo falhar, desfaz tudo.

   POR QUE TABELAS NOVAS COM O PREFIXO "RACAO_":
     O outro grupo (Banco de Racao) criou o banco dele com tabelas chamadas
     Usuario, Animal, Foto, Movimentacao... O banco GESTAO_ANIMAL ja tem
     USUARIO, ANIMAL, FOTO e MOVIMENTACAO com outras colunas, e o SQL Server
     nao diferencia maiuscula de minuscula. Por isso o script dele NAO deve ser
     executado aqui. Estas tabelas usam o prefixo RACAO_ e se ligam a USUARIO.

   O QUE FICA DE FORA POR ENQUANTO:
     Estoque, lotes e produtos continuam nos dados de exemplo da area
     /AdminRacao (o outro grupo tambem ainda nao ligou isso ao banco).

   Como rodar: abrir no SSMS/Azure Data Studio conectado ao banco
   GESTAO_ANIMAL e executar.
   ========================================================================== */

SET XACT_ABORT ON;   -- qualquer erro desfaz a transacao inteira
BEGIN TRANSACTION;

-- Pedido de doacao ou de retirada de racao feito pelo site
IF OBJECT_ID('RACAO_AGENDAMENTO', 'U') IS NULL
    CREATE TABLE RACAO_AGENDAMENTO (
        id_agendamento INT IDENTITY(1,1) PRIMARY KEY,
        tipo           VARCHAR(10) NOT NULL,            -- 'Doacao' ou 'Retirada'
        data_agendada  DATE        NOT NULL,
        produto        VARCHAR(20) NULL,                -- 'racao' ou 'petisco'
        quantidade     INT         NULL,                -- usado na doacao
        porte_pet      VARCHAR(10) NULL,                -- usado na retirada
        id_usuario     INT         NULL,                -- quem pediu (vazio enquanto nao ha login)
        status         VARCHAR(15) NOT NULL CONSTRAINT DF_RACAO_AGENDAMENTO_status DEFAULT 'pendente',
        criado_em      DATETIME    NOT NULL CONSTRAINT DF_RACAO_AGENDAMENTO_criado_em DEFAULT GETDATE(),
        CONSTRAINT CK_RACAO_AGENDAMENTO_tipo CHECK (tipo IN ('Doacao', 'Retirada')),
        CONSTRAINT FK_RACAO_AGENDAMENTO_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIO (id_usuario)
    );

-- Pet de quem retira racao. NAO e a tabela ANIMAL (que e a vitrine de adocao).
IF OBJECT_ID('RACAO_PET', 'U') IS NULL
    CREATE TABLE RACAO_PET (
        id_pet     INT IDENTITY(1,1) PRIMARY KEY,
        nome       VARCHAR(50)  NOT NULL,
        idade      VARCHAR(10)  NULL,                   -- filhote, adulto, senior
        porte      VARCHAR(10)  NULL,                   -- pequeno, medio, grande
        especie    VARCHAR(10)  NULL,                   -- Canino ou Felino
        sexo       CHAR(1)      NULL,                   -- M ou F
        castrado   BIT          NOT NULL CONSTRAINT DF_RACAO_PET_castrado DEFAULT 0,
        microchip  VARCHAR(40)  NULL,
        url_foto   VARCHAR(500) NULL,
        id_usuario INT          NULL,                   -- dono (vazio enquanto nao ha login)
        criado_em  DATETIME     NOT NULL CONSTRAINT DF_RACAO_PET_criado_em DEFAULT GETDATE(),
        CONSTRAINT FK_RACAO_PET_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIO (id_usuario)
    );

-- Quem e beneficiario (donatario): usuario com CadUnico. USUARIO nao tem esse campo.
IF OBJECT_ID('RACAO_BENEFICIARIO', 'U') IS NULL
    CREATE TABLE RACAO_BENEFICIARIO (
        id_usuario INT         NOT NULL PRIMARY KEY,
        cad_unico  VARCHAR(20) NOT NULL,
        CONSTRAINT FK_RACAO_BENEFICIARIO_usuario FOREIGN KEY (id_usuario) REFERENCES USUARIO (id_usuario)
    );

COMMIT TRANSACTION;
PRINT 'CRIAR_RACAO aplicado com sucesso.';
