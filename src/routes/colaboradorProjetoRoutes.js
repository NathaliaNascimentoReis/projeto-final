import express from 'express';
import * as controller from '../controllers/colaboradorProjetoController.js';

const router = express.Router();

// Rotas
router.post('/colaboracao', controller.criar);
router.get('/colaboracao', controller.buscarTodos);
router.get('/colaboracao/:id', controller.buscarPorId);
router.put('/colaboracao/:id', controller.atualizar);
router.delete('/colaboracao/:id', controller.deletar);

export default router;