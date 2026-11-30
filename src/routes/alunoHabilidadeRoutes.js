import express from 'express';
import * as controller from '../controllers/alunoHabilidadeController.js';

const router = express.Router();

// Rotas
router.post('/alunohabs', controller.criar);
router.get('/alunohabs', controller.buscarTodos);
router.get('/alunohabs/:id', controller.buscarPorId);
router.put('/alunohabs/:id', controller.atualizar);
router.delete('/alunohabs/:id', controller.deletar);

export default router;