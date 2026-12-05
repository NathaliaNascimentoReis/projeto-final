import AlunosModel from '../models/alunoModel.js';

export const criar = async (req, res) => {
    // Controlador que trata a criação de um novo aluno.
    // Recebe os dados no corpo da requisição e chama o modelo para persistir.
    try {
        const { nome, email, senha, senhaHash, turma } = req.body;

        // Validações de presença (fotoUrl é opcional no schema)
        if (!nome) return res.status(400).json({ error: 'O campo "nome" é obrigatório.' });
        if (!email) return res.status(400).json({ error: 'O campo "email" é obrigatório.' });
        if (!senha && !senhaHash)
            return res.status(400).json({ error: 'O campo "senha" é obrigatório.' });
        if (!turma) return res.status(400).json({ error: 'O campo "turma" é obrigatório.' });

        const aluno = new AlunosModel(req.body);
        const data = await aluno.criar();

        return res.status(201).json({ message: 'Aluno cadastrado com sucesso!', data });
    } catch (error) {
        console.error(error);

        // Tratamento específico para violações de regra de negócio (RN13)
        if (error.message.includes('RN13')) {
            return res.status(409).json({ error: error.message });
        }
        if (error.message.includes('obrigatória') || error.message.includes('obrigatório')) {
            return res.status(400).json({ error: error.message });
        }

        return res.status(500).json({ error: 'Erro ao salvar o aluno.' });
    }
};

export const buscarTodos = async (req, res) => {
    // Controlador que retorna todos os alunos de acordo com os filtros informados.
    // Chamadas sem filtros retornam todos os registros disponíveis.
    try {
        const registros = await AlunosModel.buscarTodos(req.query);

        if (!registros || registros.length === 0) {
            return res.status(404).json({ message: 'Nenhum aluno encontrado.' });
        }

        return res.status(200).json(registros);
    } catch (error) {
        console.error('Erro ao buscar:', error);
        return res.status(500).json({ error: 'Erro ao buscar registros.' });
    }
};

export const buscarPorId = async (req, res) => {
    // Controlador para recuperar um aluno por seu id.
    // Valida se o id é numérico antes de consultar o modelo.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const item = await AlunosModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Aluno não encontrado.' });
        }

        return res.status(200).json({ data: item });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        return res.status(500).json({ error: 'Erro ao buscar registro.' });
    }
};

export const atualizar = async (req, res) => {
    // Controlador para atualizar campos de um aluno existente.
    // Verifica a existência do registro antes de aplicar alterações parciais.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ error: 'Corpo da requisição vazio. Envie os dados!' });
        }

        const item = await AlunosModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Aluno não encontrado para atualizar.' });
        }

        if (req.body.nome !== undefined) item.nome = req.body.nome;
        if (req.body.email !== undefined) item.email = req.body.email.trim().toLowerCase();
        if (req.body.turma !== undefined) item.turma = req.body.turma;
        if (req.body.fotoUrl !== undefined) item.fotoUrl = req.body.fotoUrl;

        // Permite atualização de senha garantindo conversão em hash pelo model (RN13)
        if (req.body.senha !== undefined) item.senha = req.body.senha;
        if (req.body.senhaHash !== undefined) item.senhaHash = req.body.senhaHash;

        const data = await item.atualizar();

        return res.status(200).json({
            message: `O aluno "${data.nome || data.id}" foi atualizado com sucesso!`,
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar:', error);

        if (error.message.includes('RN13')) {
            return res.status(409).json({ error: error.message });
        }

        return res.status(500).json({ error: 'Erro ao atualizar registro.' });
    }
};

export const deletar = async (req, res) => {
    // Controlador para excluir um aluno pelo id.
    // Garante que o registro exista antes de deletar.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const item = await AlunosModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Aluno não encontrado para deletar.' });
        }

        await item.deletar();

        return res.status(200).json({
            message: `O aluno "${item.nome || item.id}" foi deletado com sucesso!`,
            deletado: item,
        });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        return res.status(500).json({ error: 'Erro ao deletar registro.' });
    }
};

export const login = async (req, res) => {
    // Controlador auxiliar para autenticação usando RN13 (email único + hash bcrypt)
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({ error: 'Informe e-mail e senha para entrar.' });
        }

        const aluno = await AlunosModel.buscarPorEmail(email);

        if (!aluno || !(await aluno.verificarSenha(senha))) {
            return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
        }

        // Remove senhaHash antes de devolver os dados do aluno autenticado
        const { senhaHash, senha: _, ...dadosAluno } = aluno;

        return res.status(200).json({
            message: 'Login realizado com sucesso!',
            data: dadosAluno,
        });
    } catch (error) {
        console.error('Erro no login:', error);
        return res.status(500).json({ error: 'Erro ao realizar autenticação.' });
    }
};

export const adicionarHabilidade = async (req, res) => {
    try {
        const alunoId = parseInt(req.params.id, 10);
        const habilidadeId = parseInt(req.body.habilidadeId, 10);
        const descricao = req.body.descricao?.trim();

        if (isNaN(alunoId)) {
            return res.status(400).json({ error: 'ID do aluno inválido.' });
        }
        if (isNaN(habilidadeId)) {
            return res.status(400).json({ error: 'O campo "habilidadeId" é obrigatório.' });
        }
        if (!descricao) {
            return res.status(400).json({ error: 'O campo "descricao" é obrigatório.' });
        }

        const aluno = await AlunosModel.buscarPorId(alunoId);
        if (!aluno) {
            return res.status(404).json({ error: 'Aluno não encontrado.' });
        }

        const data = await AlunosModel.adicionarHabilidade(alunoId, habilidadeId, descricao);

        return res.status(201).json({
            message: 'Habilidade adicionada com sucesso!',
            data,
        });
    } catch (error) {
        console.error('Erro ao adicionar habilidade:', error);

        // Já existe esse vínculo (se o schema tiver @@unique([alunoId, habilidadeId]))
        if (error.code === 'P2002') {
            return res.status(409).json({ error: 'Você já tem esta habilidade no perfil.' });
        }
        // A habilidade informada não existe no catálogo
        if (error.code === 'P2003') {
            return res.status(404).json({ error: 'Habilidade não encontrada.' });
        }

        return res.status(500).json({ error: 'Erro ao adicionar a habilidade.' });
    }
};

export const atualizarHabilidade = async (req, res) => {
    try {
        const alunoId = parseInt(req.params.id, 10);
        const vinculoId = parseInt(req.params.vinculoId, 10);
        const descricao = req.body.descricao?.trim();

        if (isNaN(alunoId) || isNaN(vinculoId)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }
        if (!descricao) {
            return res.status(400).json({ error: 'O campo "descricao" é obrigatório.' });
        }

        const data = await AlunosModel.atualizarHabilidade(alunoId, vinculoId, descricao);

        if (!data) {
            return res.status(404).json({ error: 'Habilidade do aluno não encontrada.' });
        }

        return res.status(200).json({
            message: 'Habilidade atualizada com sucesso!',
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar habilidade:', error);
        return res.status(500).json({ error: 'Erro ao atualizar a habilidade.' });
    }
};

export const removerHabilidade = async (req, res) => {
    try {
        const alunoId = parseInt(req.params.id, 10);
        const vinculoId = parseInt(req.params.vinculoId, 10);

        if (isNaN(alunoId) || isNaN(vinculoId)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const removido = await AlunosModel.removerHabilidade(alunoId, vinculoId);

        if (!removido) {
            return res.status(404).json({ error: 'Habilidade do aluno não encontrada.' });
        }

        return res.status(200).json({
            message: 'Habilidade removida com sucesso!',
            deletado: removido,
        });
    } catch (error) {
        console.error('Erro ao remover habilidade:', error);
        return res.status(500).json({ error: 'Erro ao remover a habilidade.' });
    }
};