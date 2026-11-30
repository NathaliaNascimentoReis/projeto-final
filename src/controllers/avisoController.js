import AvisosModel from '../models/avisoModel.js';

export const criar = async (req, res) => {
    // Controlador que trata a criação de um novo aviso / configuração de evento.
    try {
        const { titulo, conteudo, autor, dataEvento, horaInicio, horaTermino } = req.body;

        // Validações de presença
        if (!titulo) return res.status(400).json({ error: 'O campo "titulo" é obrigatório.' });
        if (!conteudo)
            return res.status(400).json({ error: 'O campo "conteudo" é obrigatório.' });
        if (!autor) return res.status(400).json({ error: 'O campo "autor" é obrigatório.' });
        if (!dataEvento)
            return res.status(400).json({ error: 'O campo "dataEvento" é obrigatório.' });
        if (!horaInicio)
            return res.status(400).json({ error: 'O campo "horaInicio" é obrigatório.' });
        if (!horaTermino)
            return res.status(400).json({ error: 'O campo "horaTermino" é obrigatório.' });

        const aviso = new AvisosModel(req.body);
        const data = await aviso.criar();

        return res.status(201).json({ message: 'Aviso criado com sucesso!', data });
    } catch (error) {
        console.error(error);

        if (
            error.message.includes('Formato de data') ||
            error.message.includes('Formato de horário') ||
            error.message.includes('horário de início')
        ) {
            return res.status(400).json({ error: error.message });
        }

        return res.status(500).json({ error: 'Erro ao salvar o aviso.' });
    }
};

export const buscarTodos = async (req, res) => {
    // Controlador que retorna todos os avisos de acordo com os filtros informados.
    try {
        const registros = await AvisosModel.buscarTodos(req.query);

        if (!registros || registros.length === 0) {
            return res.status(404).json({ message: 'Nenhum aviso encontrado.' });
        }

        return res.status(200).json(registros);
    } catch (error) {
        console.error('Erro ao buscar:', error);

        if (error.message.includes('Formato de data')) {
            return res.status(400).json({ error: error.message });
        }

        return res.status(500).json({ error: 'Erro ao buscar registros.' });
    }
};

export const buscarPorId = async (req, res) => {
    // Controlador para recuperar um aviso por seu id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const item = await AvisosModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Aviso não encontrado.' });
        }

        return res.status(200).json({ data: item });
    } catch (error) {
        console.error('Erro ao buscar:', error);
        return res.status(500).json({ error: 'Erro ao buscar registro.' });
    }
};

export const atualizar = async (req, res) => {
    // Controlador para atualizar campos de um aviso existente.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ error: 'Corpo da requisição vazio. Envie os dados!' });
        }

        const item = await AvisosModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Aviso não encontrado para atualizar.' });
        }

        if (req.body.titulo !== undefined) item.titulo = req.body.titulo;
        if (req.body.conteudo !== undefined) item.conteudo = req.body.conteudo;
        if (req.body.autor !== undefined) item.autor = req.body.autor;
        if (req.body.dataEvento !== undefined) item.dataEvento = req.body.dataEvento;
        if (req.body.horaInicio !== undefined) item.horaInicio = req.body.horaInicio;
        if (req.body.horaTermino !== undefined) item.horaTermino = req.body.horaTermino;

        const data = await item.atualizar();

        return res.status(200).json({
            message: `O aviso "${data.titulo || data.id}" foi atualizado com sucesso!`,
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar:', error);

        if (
            error.message.includes('Formato de data') ||
            error.message.includes('Formato de horário') ||
            error.message.includes('horário de início')
        ) {
            return res.status(400).json({ error: error.message });
        }

        if (error.message.includes('apresentação')) {
            return res.status(409).json({ error: error.message });
        }

        return res.status(500).json({ error: 'Erro ao atualizar registro.' });
    }
};

export const deletar = async (req, res) => {
    // Controlador para excluir um aviso pelo id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const item = await AvisosModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Aviso não encontrado para deletar.' });
        }

        await item.deletar();

        return res.status(200).json({
            message: `O aviso "${item.titulo || item.id}" foi deletado com sucesso!`,
            deletado: item,
        });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        return res.status(500).json({ error: 'Erro ao deletar registro.' });
    }
};