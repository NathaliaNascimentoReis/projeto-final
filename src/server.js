import express from 'express';
import cors from 'cors';
import { apiKey } from './lib/middlewares/apiKey.js';
import 'dotenv/config';

import alunoRoutes from './routes/alunoRoutes.js';
import alunoHabilidadesRoute from './routes/alunoHabilidadeRoutes.js';
import apresentacoesRoute from './routes/apresentacaoRoutes.js';
import avisoRoute from './routes/avisoRoutes.js';
import colaboradorProjetoRoute from './routes/colaboradorProjetoRoutes.js';
import habilidadeRoute from './routes/habilidadeRoutes.js';
import projetoRoute from './routes/projetoRoutes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
    res.send('🚀 API funcionando');
});

// Rotas
app.use('/', apiKey, alunoRoutes);
app.use('/', apiKey, alunoHabilidadesRoute);
app.use('/', apiKey, apresentacoesRoute);
app.use('/', apiKey, avisoRoute);
app.use('/', apiKey, colaboradorProjetoRoute);
app.use('/', apiKey, habilidadeRoute);
app.use('/', apiKey, projetoRoute);

app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});