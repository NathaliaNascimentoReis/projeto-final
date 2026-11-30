import ProjetoModel from '../models/projetoModel.js';

const CATEGORIAS_VALIDAS = [
    'MUSICA',
    'TEATRO_DANCA',
    'ARTES_VISUAIS',
    'TECNOLOGIA_ROBOTICA',
    'CIENCIAS',
    'ESPORTES',
    'LITERATURA_ORATORIA',
    'OUTROS',
];

export const criar = async (req, res) => {
    // Controlador que trata a criação de um novo projeto.
    try {
        const { titulo, descricao, categoria, capaUrl } = req.body;

        // Validações de presença
        if (!titulo) {
            return res.status(400).json({ error: 'O campo "titulo" é obrigatório.' });
        }
        if (!descricao) {
            return res.status(400).json({ error: 'O campo "descricao" é obrigatório.' });
        }
        if (!categoria) {
            return res.status(400).json({ error: 'O campo "categoria" é obrigatório.' });
        }

        // Validação do enum CategoriaTalento
        if (!CATEGORIAS_VALIDAS.includes(categoria)) {
            return res.status(400).json({
                error: `Categoria inválida. Valores aceitos: ${CATEGORIAS_VALIDAS.join(', ')}.`,
            });
        }

        const projeto = new ProjetoModel({ titulo, descricao, categoria, capaUrl });
        const data = await projeto.criar();

        return res.status(201).json({
            message: 'Projeto criado com sucesso!',
            data,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Erro ao salvar o projeto.' });
    }
};

export const buscarTodos = async (req, res) => {
    // Controlador que retorna todos os projetos de acordo com os filtros informados.
    try {
        if (req.query.categoria && !CATEGORIAS_VALIDAS.includes(req.query.categoria)) {
            return res.status(400).json({
                error: `Categoria inválida para filtro. Valores aceitos: ${CATEGORIAS_VALIDAS.join(', ')}.`,
            });
        }

        const registros = await ProjetoModel.buscarTodos(req.query);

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
    // Controlador para recuperar um projeto por seu id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const item = await ProjetoModel.buscarPorId(parseInt(id, 10));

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
    // Controlador para atualizar campos de um projeto existente.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ error: 'Corpo da requisição vazio. Envie os dados!' });
        }

        const item = await ProjetoModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Registro não encontrado para atualizar.' });
        }

        if (req.body.categoria !== undefined && !CATEGORIAS_VALIDAS.includes(req.body.categoria)) {
            return res.status(400).json({
                error: `Categoria inválida. Valores aceitos: ${CATEGORIAS_VALIDAS.join(', ')}.`,
            });
        }

        if (req.body.titulo !== undefined) item.titulo = req.body.titulo;
        if (req.body.descricao !== undefined) item.descricao = req.body.descricao;
        if (req.body.categoria !== undefined) item.categoria = req.body.categoria;
        if (req.body.capaUrl !== undefined) item.capaUrl = req.body.capaUrl;

        const data = await item.atualizar();

        return res.status(200).json({
            message: `O registro "${data.titulo || data.id}" foi atualizado com sucesso!`,
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar:', error);
        return res.status(500).json({ error: 'Erro ao atualizar registro.' });
    }
};

export const deletar = async (req, res) => {
    // Controlador para excluir um projeto pelo id.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const item = await ProjetoModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Registro não encontrado para deletar.' });
        }

        await item.deletar();

        return res.status(200).json({
            message: `O registro "${item.titulo || item.id}" foi deletado com sucesso!`,
            deletado: item,
        });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        return res.status(500).json({ error: 'Erro ao deletar registro.' });
    }
};