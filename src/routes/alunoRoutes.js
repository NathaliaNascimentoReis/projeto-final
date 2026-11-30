import express from 'express';
import * as controller from '../controllers/alunoController.js';

const router = express.Router();

// Rotas
router.post('/', controller.criar);
router.post('/login', controller.login);
router.get('/', controller.buscarTodos);
router.get('/:id', controller.buscarPorId);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.deletar);

export default router;