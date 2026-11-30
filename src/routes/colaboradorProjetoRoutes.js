import express from 'express';
import * as controller from '../controllers/colaboradorProjetoController.js';

const router = express.Router();

// Rotas
router.post('/', controller.criar);
router.get('/', controller.buscarTodos);
router.get('/:id', controller.buscarPorId);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.deletar);

export default router;