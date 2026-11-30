import express from 'express';
import * as controller from '../controllers/habilidadeController.js';

const router = express.Router();

// Rotas
router.post('/habilidades', controller.criar);
router.get('/habilidades', controller.buscarTodos);
router.get('/habilidades/:id', controller.buscarPorId);
router.put('/habilidades/:id', controller.atualizar);
router.delete('/habilidades/:id', controller.deletar);

export default router;