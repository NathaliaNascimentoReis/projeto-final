import express from 'express';
import * as controller from '../controllers/avisoController.js';

const router = express.Router();

// Rotas
router.post('/aviso', controller.criar);
router.get('/aviso', controller.buscarTodos);
router.get('/aviso/:id', controller.buscarPorId);
router.put('/aviso/:id', controller.atualizar);
router.delete('/aviso/:id', controller.deletar);

export default router;