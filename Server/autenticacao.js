// =============================================================================
// AUTENTICAÇÃO COM JWT (mesma ideia do projeto do professor)
//  - gerarToken(): chamado no /login, devolve o "crachá" (token) do usuário
//  - autenticarJWT: middleware que se coloca na frente de uma rota para protegê-la
//      sem token ............ 401 (não autorizado)
//      token inválido/vencido  403 (proibido)
//      token válido ......... a rota executa; os dados do usuário ficam em req.usuario
// A chave secreta vem da variável JWT_SECRET (.env / Vercel).
// =============================================================================
const jwt = require("jsonwebtoken");

const chaveSecreta = () => process.env.JWT_SECRET || "chave-apenas-para-desenvolvimento";

function gerarToken(payload, expiraEm = "1h") {
    return jwt.sign(payload, chaveSecreta(), { expiresIn: expiraEm });
}

function autenticarJWT(req, resp, next) {
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
        return resp.status(401).json({ erro: "Não autorizado: envie o token no cabeçalho Authorization (Bearer)." });
    }

    try {
        req.usuario = jwt.verify(cabecalho.split(" ")[1], chaveSecreta());
        next();
    } catch (e) {
        return resp.status(403).json({ erro: "Token inválido ou expirado. Faça login novamente." });
    }
}

module.exports = { gerarToken, autenticarJWT };
