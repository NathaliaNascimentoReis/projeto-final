import express from 'express';
import * as controller from '../controllers/alunoController.js';

const router = express.Router();

// Rotas
router.post('/alunos', controller.criar);
router.post('/alunos/login', controller.login);
router.get('/alunos', controller.buscarTodos);
router.get('/alunos/:id', controller.buscarPorId);
router.put('/alunos/:id', controller.atualizar);
router.delete('/alunos/:id', controller.deletar);
router.post('/alunos/:id/habilidades', controller.adicionarHabilidade);
router.put('/alunos/:id/habilidades/:vinculoId', controller.atualizarHabilidade);
router.delete('/alunos/:id/habilidades/:vinculoId', controller.removerHabilidade);

export default router;