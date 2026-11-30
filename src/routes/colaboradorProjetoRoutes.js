import express from 'express';
import * as controller from '../controllers/colaboradorProjetoController.js';

const router = express.Router();

// Rotas
router.post('/apresentacao', controller.criar);
router.get('/apresentacao', controller.buscarTodos);
router.get('/apresentacao/:id', controller.buscarPorId);
router.put('/apresentacao/:id', controller.atualizar);
router.delete('/apresentacao/:id', controller.deletar);

export default router;