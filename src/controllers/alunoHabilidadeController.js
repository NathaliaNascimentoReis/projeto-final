import AlunoHabilidadesModel from '../models/alunoHabilidadeModel.js';

export const criar = async (req, res) => {
    // Controlador que trata o vínculo de uma nova habilidade ao portfólio do aluno.
    // Recebe os dados no corpo da requisição e chama o modelo para persistir.
    try {
        const { alunoId, habilidadeId } = req.body;

        // Validações de presença (descricao é opcional no schema)
        if (!alunoId) return res.status(400).json({ error: 'O campo "alunoId" é obrigatório.' });
        if (isNaN(alunoId)) return res.status(400).json({ error: 'O "alunoId" deve ser numérico.' });

        if (!habilidadeId)
            return res.status(400).json({ error: 'O campo "habilidadeId" é obrigatório.' });
        if (isNaN(habilidadeId))
            return res.status(400).json({ error: 'O "habilidadeId" deve ser numérico.' });

        const alunoHabilidade = new AlunoHabilidadesModel(req.body);
        const data = await alunoHabilidade.criar();

        return res.status(201).json({
            message: 'Habilidade vinculada ao aluno com sucesso!',
            data,
        });
    } catch (error) {
        console.error(error);

        // Tratamento específico quando o aluno já possui a mesma habilidade vinculada
        if (error.message.includes('já possui essa habilidade')) {
            return res.status(409).json({ error: error.message });
        }

        // Tratamento de chave estrangeira caso alunoId ou habilidadeId não existam
        if (error.code === 'P2003') {
            return res.status(404).json({ error: 'Aluno ou Habilidade não encontrados.' });
        }

        return res.status(500).json({ error: 'Erro ao vincular habilidade ao aluno.' });
    }
};

export const buscarTodos = async (req, res) => {
    // Controlador que retorna todos os vínculos de acordo com os filtros informados (alunoId, habilidadeId).
    // Chamadas sem filtros retornam todos os registros disponíveis.
    try {
        const registros = await AlunoHabilidadesModel.buscarTodos(req.query);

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
    // Controlador para recuperar um vínculo específico por seu id.
    // Valida se o id é numérico antes de consultar o modelo.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'O ID enviado não é um número válido.' });
        }

        const item = await AlunoHabilidadesModel.buscarPorId(parseInt(id, 10));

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
    // Controlador para atualizar campos de um vínculo existente (como a descrição ou troca de skill).
    // Verifica a existência do registro antes de aplicar alterações parciais.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ error: 'Corpo da requisição vazio. Envie os dados!' });
        }

        const item = await AlunoHabilidadesModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Registro não encontrado para atualizar.' });
        }

        if (req.body.alunoId !== undefined && req.body.alunoId !== null) {
            if (isNaN(req.body.alunoId)) {
                return res.status(400).json({ error: 'O "alunoId" deve ser numérico.' });
            }
            item.alunoId = parseInt(req.body.alunoId, 10);
        }

        if (req.body.habilidadeId !== undefined && req.body.habilidadeId !== null) {
            if (isNaN(req.body.habilidadeId)) {
                return res.status(400).json({ error: 'O "habilidadeId" deve ser numérico.' });
            }
            item.habilidadeId = parseInt(req.body.habilidadeId, 10);
        }

        if (req.body.descricao !== undefined) {
            item.descricao = req.body.descricao;
        }

        const data = await item.atualizar();

        return res.status(200).json({
            message: `O vínculo #${data.id} foi atualizado com sucesso!`,
            data,
        });
    } catch (error) {
        console.error('Erro ao atualizar:', error);

        if (error.code === 'P2002') {
            return res.status(409).json({
                error: 'Este aluno já possui essa habilidade vinculada ao portfólio.',
            });
        }

        if (error.code === 'P2003') {
            return res.status(404).json({ error: 'Aluno ou Habilidade não encontrados.' });
        }

        return res.status(500).json({ error: 'Erro ao atualizar registro.' });
    }
};

export const deletar = async (req, res) => {
    // Controlador para remover uma habilidade do portfólio do aluno pelo id do vínculo.
    // Garante que o registro exista antes de deletar.
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({ error: 'ID inválido.' });
        }

        const item = await AlunoHabilidadesModel.buscarPorId(parseInt(id, 10));

        if (!item) {
            return res.status(404).json({ error: 'Registro não encontrado para deletar.' });
        }

        await item.deletar();

        return res.status(200).json({
            message: `O vínculo #${item.id} foi deletado com sucesso!`,
            deletado: item,
        });
    } catch (error) {
        console.error('Erro ao deletar:', error);
        return res.status(500).json({ error: 'Erro ao deletar registro.' });
    }
};