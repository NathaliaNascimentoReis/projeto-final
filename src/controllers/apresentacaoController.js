import ApresentacoesModel from '../models/apresentacaoModel.js';

export const criar = async (req, res) => {
    // Controlador que trata a criação de uma nova apresentação no cronograma.
    try {
        const {
            titulo,
            descricao,
            categoria,
            horaInicio,
            horaTermino,
            local,
            avisoId,
            responsavelId,
            projetoId,
        } = req.body;

        // Validações de presença (ordem e projetoId são opcionais)
        if (!titulo) return res.status(400).json({ error: 'O campo "titulo" é obrigatório.' });
        if (!descricao)
            return res.status(400).json({ error: 'O campo "descricao" é obrigatório.' });
        if (!categoria)
            return res.status(400).json({ error: 'O campo "categoria" é obrigatório.' });
        if (!horaInicio)
            return res.status(400).json({ error: 'O campo "horaInicio" é obrigatório.' });
        if (!horaTermino)
            return res.status(400).json({ error: 'O campo "horaTermino" é obrigatório.' });
        if (!local) return res.status(400).json({ error: 'O campo "local" é obrigatório.' });
        if (!avisoId || isNaN(avisoId))
            return res.status(400).json({ error: 'O campo "avisoId" numérico é obrigatório.' });
        if (!responsavelId || isNaN(responsavelId))
            return res
                .status(400)
                .json({ error: 'O campo "responsavelId" numérico é obrigatório.' });
        if (projetoId !== undefined && projetoId !== null && isNaN(projetoId))
            return res.status(400).json({ error: 'O "projetoId" deve ser numérico.' });

        const apresentacao = new ApresentacoesModel(req.body);
        const data = await apresentacao.criar();

        return res.status(201).json({
            message: 'Apresentação agendada com sucesso!',
            data,
        });
    } catch (error) {
        console.error(error);

        if (error.message.includes('Conflito de horário') || error.code === 'P2002') {
            return res.status(409).json({ error: error.message });
        }

        if (
            error.message.includes('Categoria inválida') ||
            error.message.includes('Formato de horário') ||
            error.message.includes('horário de início') ||
            error.message.includes('fora do período')
        ) {
            return res.status(400).json({ error: error.message });
        }

        if (error.message.includes('não encontrado') || error.code === 'P2003') {
            return res
                .status(404)
                .json({ error: 'Aviso, Responsável ou Projeto vinculado não encontrado.' });
        }

        return res.status(500).json({ error: 'Erro ao salvar a apresentação.' });
    }
};

export const buscarTodos = async (req, res) => {
    // Controlador que retorna todas as apresentações com filtros opcionais.
    try {
        const registros = await ApresentacoesModel.buscarTodos(req.query);

        if (!registros || registros.length === 0) {
            return res.status(404).json({ message: 'Nenhuma apresentação encontrada.' });
        }

        return res.status(200).json(registros);
    } catch (error) {
        console.error('Erro ao buscar:', error);
        return res.status(500).json({ error: 'Erro ao buscar registros.' });
    }
};

export const buscarPorId = async (req, res) => {
    // Controlador para recuperar uma apresentação por seu id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const item = await ApresentacoesModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Apresentação não encontrada.' });
        }

        return res.status(200).json({ data: item });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        return res.status(500).json({ error: 'Erro ao buscar registro.' });
    }
};

export const atualizar = async (req, res) => {
    // Controlador para atualizar campos de uma apresentação existente.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ error: 'Corpo da requisição vazio. Envie os dados!' });
        }

        const item = await ApresentacoesModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Apresentação não encontrada para atualizar.' });
        }

        if (req.body.titulo !== undefined) item.titulo = req.body.titulo;
        if (req.body.descricao !== undefined) item.descricao = req.body.descricao;
        if (req.body.categoria !== undefined) item.categoria = req.body.categoria;
        if (req.body.horaInicio !== undefined) item.horaInicio = req.body.horaInicio;
        if (req.body.horaTermino !== undefined) item.horaTermino = req.body.horaTermino;
        if (req.body.local !== undefined) item.local = req.body.local;
        if (req.body.ordem !== undefined && req.body.ordem !== null)
            item.ordem = parseInt(req.body.ordem, 10);
        if (req.body.avisoId !== undefined && req.body.avisoId !== null)
            item.avisoId = parseInt(req.body.avisoId, 10);
        if (req.body.responsavelId !== undefined && req.body.responsavelId !== null)
            item.responsavelId = parseInt(req.body.responsavelId, 10);
        if (req.body.projetoId !== undefined)
            item.projetoId =
                req.body.projetoId !== null ? parseInt(req.body.projetoId, 10) : null;

        const data = await item.atualizar();

        return res.status(200).json({
            message: `A apresentação "${data.titulo || data.id}" foi atualizada com sucesso!`,
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar:', error);

        if (error.message.includes('Conflito de horário') || error.code === 'P2002') {
            return res.status(409).json({ error: error.message });
        }

        if (
            error.message.includes('Categoria inválida') ||
            error.message.includes('Formato de horário') ||
            error.message.includes('horário de início') ||
            error.message.includes('fora do período')
        ) {
            return res.status(400).json({ error: error.message });
        }

        if (error.message.includes('não encontrado') || error.code === 'P2003') {
            return res
                .status(404)
                .json({ error: 'Aviso, Responsável ou Projeto vinculado não encontrado.' });
        }

        return res.status(500).json({ error: 'Erro ao atualizar registro.' });
    }
};

export const deletar = async (req, res) => {
    // Controlador para excluir uma apresentação pelo id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const item = await ApresentacoesModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Apresentação não encontrada para deletar.' });
        }

        await item.deletar();

        return res.status(200).json({
            message: `A apresentação "${item.titulo || item.id}" foi deletada com sucesso!`,
            deletado: item,
        });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        return res.status(500).json({ error: 'Erro ao deletar registro.' });
    }
};