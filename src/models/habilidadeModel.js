// Importa a instância do Prisma Client configurada para acessar o banco de dados.
import prisma from '../lib/services/prismaClient.js';

export default class HabilidadeModel {
    constructor({
        id = null,
        nome,
        categoria,
        criadaEm = null,
        atualizadaEm = null,
        alunos = [],
    } = {}) {
        this.id = id;
        this.nome = nome;
        this.categoria = categoria;
        this.criadaEm = criadaEm;
        this.atualizadaEm = atualizadaEm;
        this.alunos = alunos;
    }

    async criar() {
        // Prepara os dados da habilidade para criação no banco de dados.
        const data = {
            nome: this.nome,
            categoria: this.categoria,
        };

        return prisma.habilidade.create({ data });
    }

    async atualizar() {
        // Atualiza uma habilidade existente no banco de dados.
        // Garante que o id esteja presente antes de tentar a atualização.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        return prisma.habilidade.update({
            where: { id: parseInt(this.id, 10) },
            data: {
                nome: this.nome,
                categoria: this.categoria,
            },
        });
    }

    async deletar() {
        // Exclui a habilidade do banco de dados usando o id informado.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        return prisma.habilidade.delete({
            where: { id: parseInt(this.id, 10) },
        });
    }

    static async buscarTodos(filtros = {}) {
        // Busca todas as habilidades com filtros opcionais por nome e categoria.
        const where = {};

        if (filtros.nome) {
            where.nome = { contains: filtros.nome, mode: 'insensitive' };
        }

        if (filtros.categoria) {
            where.categoria = { contains: filtros.categoria, mode: 'insensitive' };
        }

        // Inclui os vínculos com alunos (omitindo senhaHash do aluno) no resultado.
        return prisma.habilidade.findMany({
            where,
            include: {
                alunos: {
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
            },
        });
    }

    static async buscarPorId(id) {
        // Busca uma habilidade por id e retorna com os alunos relacionados.
        const data = await prisma.habilidade.findUnique({
            where: { id: parseInt(id, 10) },
            include: {
                alunos: {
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
            },
        });

        if (!data) return null;
        return new HabilidadeModel(data);
    }
}