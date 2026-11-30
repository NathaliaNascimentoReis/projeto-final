import express from 'express';
import * as controller from '../controllers/projetoController.js';

const router = express.Router();

// Rotas
router.post('/projetos', controller.criar);
router.get('/projetos', controller.buscarTodos);
router.get('/projetos/:id', controller.buscarPorId);
router.put('/projetos/:id', controller.atualizar);
router.delete('/projetos/:id', controller.deletar);

export default router;