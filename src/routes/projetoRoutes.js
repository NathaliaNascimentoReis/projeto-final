import express from 'express';
import * as controller from '../controllers/projetoController.js';
import { apiKey } from '../lib/middlewares/apiKey.js';

const router = express.Router();

// Rotas públicas
router.get('/projetos', controller.buscarTodos);
router.get('/projetos/:id', controller.buscarPorId);

// Rotas protegidas
router.post('/projetos', apiKey, controller.criar);
router.put('/projetos/:id', apiKey, controller.atualizar);
router.delete('/projetos/:id', apiKey, controller.deletar);

export default router;