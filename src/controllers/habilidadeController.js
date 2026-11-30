import HabilidadeModel from '../models/habilidadeModel.js';

export const criar = async (req, res) => {
    // Controlador que trata a criação de uma nova habilidade.
    try {
        const { nome, categoria } = req.body;

        // Validações de presença
        if (!nome) {
            return res.status(400).json({ error: 'O campo "nome" é obrigatório.' });
        }
        if (!categoria) {
            return res.status(400).json({ error: 'O campo "categoria" é obrigatório.' });
        }

        const habilidade = new HabilidadeModel({ nome, categoria });
        const data = await habilidade.criar();

        return res.status(201).json({
            message: 'Habilidade criada com sucesso!',
            data,
        });
    } catch (error) {
        console.error(error);
        // Trata erro de chave única (@unique no campo nome) do Prisma
        if (error.code === 'P2002') {
            return res.status(409).json({
                error: 'Já existe uma habilidade cadastrada com este nome.',
            });
        }
        return res.status(500).json({ error: 'Erro ao salvar a habilidade.' });
    }
};

export const buscarTodos = async (req, res) => {
    // Controlador que retorna todas as habilidades de acordo com os filtros informados.
    try {
        const registros = await HabilidadeModel.buscarTodos(req.query);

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
    // Controlador para recuperar uma habilidade por seu id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const item = await HabilidadeModel.buscarPorId(parseInt(id, 10));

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
    // Controlador para atualizar campos de uma habilidade existente.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ error: 'Corpo da requisição vazio. Envie os dados!' });
        }

        const item = await HabilidadeModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Registro não encontrado para atualizar.' });
        }

        if (req.body.nome !== undefined) item.nome = req.body.nome;
        if (req.body.categoria !== undefined) item.categoria = req.body.categoria;

        const data = await item.atualizar();

        return res.status(200).json({
            message: `O registro "${data.nome || data.id}" foi atualizado com sucesso!`,
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar:', error);
        if (error.code === 'P2002') {
            return res.status(409).json({
                error: 'Já existe uma habilidade cadastrada com este nome.',
            });
        }
        return res.status(500).json({ error: 'Erro ao atualizar registro.' });
    }
};

export const deletar = async (req, res) => {
    // Controlador para excluir uma habilidade pelo id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const item = await HabilidadeModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Registro não encontrado para deletar.' });
        }

        await item.deletar();

        return res.status(200).json({
            message: `O registro "${item.nome || item.id}" foi deletado com sucesso!`,
            deletado: item,
        });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        return res.status(500).json({ error: 'Erro ao deletar registro.' });
    }
};