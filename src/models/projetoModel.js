// Importa a instância do Prisma Client configurada para acessar o banco de dados.
import prisma from '../lib/services/prismaClient.js';

export default class ProjetoModel {
    constructor({
        id = null,
        titulo,
        descricao,
        categoria,
        capaUrl = null,
        criadaEm = null,
        atualizadaEm = null,
        colaboradores = [],
        apresentacoes = [],
    } = {}) {
        this.id = id;
        this.titulo = titulo;
        this.descricao = descricao;
        this.categoria = categoria;
        this.capaUrl = capaUrl;
        this.criadaEm = criadaEm;
        this.atualizadaEm = atualizadaEm;
        this.colaboradores = colaboradores;
        this.apresentacoes = apresentacoes;
    }

    async criar() {
        // Prepara os dados do projeto para criação no banco de dados.
        const data = {
            titulo: this.titulo,
            descricao: this.descricao,
            categoria: this.categoria,
            capaUrl: this.capaUrl || null,
        };

        return prisma.projeto.create({ data });
    }

    async atualizar() {
        // Atualiza um projeto existente no banco de dados.
        // Garante que o id esteja presente antes de tentar a atualização.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        return prisma.projeto.update({
            where: { id: parseInt(this.id, 10) },
            data: {
                titulo: this.titulo,
                descricao: this.descricao,
                categoria: this.categoria,
                capaUrl: this.capaUrl,
            },
        });
    }

    async deletar() {
        // Exclui o projeto do banco de dados usando o id informado.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        return prisma.projeto.delete({
            where: { id: parseInt(this.id, 10) },
        });
    }

    static async buscarTodos(filtros = {}) {
        // Busca todos os projetos com filtros opcionais por título e categoria.
        const where = {};

        if (filtros.titulo) {
            where.titulo = { contains: filtros.titulo, mode: 'insensitive' };
        }

        if (filtros.categoria) {
            where.categoria = filtros.categoria;
        }

        // Inclui colaboradores (omitindo senhaHash do aluno) e apresentações relacionadas.
        return prisma.projeto.findMany({
            where,
            include: {
                colaboradores: {
                    include: {
                        aluno: {
                            select: {
                                id: true,
                                nome: true,
                                email: true,
                                turma: true,
                                fotoUrl: true,
                            },
                        },
                    },
                },
                apresentacoes: true,
            },
        });
    }

    static async buscarPorId(id) {
        // Busca um projeto por id e retorna com seus colaboradores e apresentações.
        const data = await prisma.projeto.findUnique({
            where: { id: parseInt(id, 10) },
            include: {
                colaboradores: {
                    include: {
                        aluno: {
                            select: {
                                id: true,
                                nome: true,
                                email: true,
                                turma: true,
                                fotoUrl: true,
                            },
                        },
                    },
                },
                apresentacoes: true,
            },
        });

        if (!data) return null;
        return new ProjetoModel(data);
    }
}