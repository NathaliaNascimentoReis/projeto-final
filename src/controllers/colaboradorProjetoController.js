import ColaboradorProjetoModel from '../models/colaboradorProjetoModel.js';

export const criar = async (req, res) => {
    // Controlador que trata a adição de um novo colaborador a um projeto.
    try {
        const { projetoId, alunoId, funcao } = req.body;

        // Validações de presença
        if (!projetoId) {
            return res.status(400).json({ error: 'O campo "projetoId" é obrigatório.' });
        }
        if (!alunoId) {
            return res.status(400).json({ error: 'O campo "alunoId" é obrigatório.' });
        }
        if (!funcao) {
            return res.status(400).json({ error: 'O campo "funcao" é obrigatório.' });
        }

        if (isNaN(projetoId) || isNaN(alunoId)) {
            return res.status(400).json({ error: 'Os IDs de projeto e aluno devem ser numéricos.' });
        }

        const colaborador = new ColaboradorProjetoModel({
            projetoId: parseInt(projetoId, 10),
            alunoId: parseInt(alunoId, 10),
            funcao,
        });

        const data = await colaborador.criar();

        return res.status(201).json({
            message: 'Colaborador adicionado ao projeto com sucesso!',
            data,
        });
    } catch (error) {
        console.error(error);
        // Trata erro de chave única composta @@unique([projetoId, alunoId]) do Prisma
        if (error.code === 'P2002') {
            return res.status(409).json({
                error: 'Este aluno já está cadastrado como colaborador neste projeto.',
            });
        }
        // Trata erro caso projetoId ou alunoId não existam no banco
        if (error.code === 'P2025') {
            return res.status(404).json({
                error: 'Projeto ou Aluno informado não foi encontrado.',
            });
        }
        return res.status(500).json({ error: 'Erro ao salvar o colaborador do projeto.' });
    }
};

export const buscarTodos = async (req, res) => {
    // Controlador que retorna todos os colaboradores de acordo com os filtros informados.
    try {
        const registros = await ColaboradorProjetoModel.buscarTodos(req.query);

        if (!registros || registros.length === 0) {
            return res.status(404).json({ message: 'Nenhum registro encontrado.' });
        }

        return res.status(200).json(registros);
    } catch (error) {
        console.error('Erro ao buscar:', error);
        return res.status(500).json({ error: 'Erro ao buscar registros.' });
    }
};

export const buscarPorId = async (req, res) => {
    // Controlador para recuperar um registro de colaborador por seu id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const item = await ColaboradorProjetoModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Registro não encontrado.' });
        }

        return res.status(200).json({ data: item });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        return res.status(500).json({ error: 'Erro ao buscar registro.' });
    }
};

export const atualizar = async (req, res) => {
    // Controlador para atualizar campos de um colaborador existente (ex.: alterar função).
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ error: 'Corpo da requisição vazio. Envie os dados!' });
        }

        const item = await ColaboradorProjetoModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Registro não encontrado para atualizar.' });
        }

        if (req.body.funcao !== undefined) item.funcao = req.body.funcao;
        if (req.body.projetoId !== undefined && req.body.projetoId !== null) {
            item.projetoId = parseInt(req.body.projetoId, 10);
        }
        if (req.body.alunoId !== undefined && req.body.alunoId !== null) {
            item.alunoId = parseInt(req.body.alunoId, 10);
        }

        const data = await item.atualizar();

        return res.status(200).json({
            message: `O registro "${data.funcao || data.id}" foi atualizado com sucesso!`,
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar:', error);
        if (error.code === 'P2002') {
            return res.status(409).json({
                error: 'Este aluno já está vinculado a este projeto.',
            });
        }
        if (error.code === 'P2025') {
            return res.status(404).json({
                error: 'Projeto ou Aluno informado não foi encontrado.',
            });
        }
        return res.status(500).json({ error: 'Erro ao atualizar registro.' });
    }
};

export const deletar = async (req, res) => {
    // Controlador para remover um colaborador de um projeto pelo id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const item = await ColaboradorProjetoModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Registro não encontrado para deletar.' });
        }

        await item.deletar();

        return res.status(200).json({
            message: `O colaborador (ID: ${item.id}) foi removido do projeto com sucesso!`,
            deletado: item,
        });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        return res.status(500).json({ error: 'Erro ao deletar registro.' });
    }
};