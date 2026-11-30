// Importa a instância do Prisma Client configurada para acessar o banco de dados.
import prisma from '../lib/services/prismaClient.js';

export default class ColaboradorProjetoModel {
    constructor({
        id = null,
        projetoId,
        alunoId,
        funcao,
        criadaEm = null,
        projeto = null,
        aluno = null,
    } = {}) {
        this.id = id;
        this.projetoId = projetoId;
        this.alunoId = alunoId;
        this.funcao = funcao;
        this.criadaEm = criadaEm;
        this.projeto = projeto;
        this.aluno = aluno;
    }

    async criar() {
        // Prepara os dados do colaborador para criação no banco de dados.
        // Converte os IDs para inteiros e conecta aos relacionamentos de projeto e aluno.
        const data = {
            funcao: this.funcao,
            projeto: { connect: { id: parseInt(this.projetoId, 10) } },
            aluno: { connect: { id: parseInt(this.alunoId, 10) } },
        };

        return prisma.colaboradorProjeto.create({
            data,
            include: { projeto: true, aluno: true },
        });
    }

    async atualizar() {
        // Atualiza um registro de colaborador existente no banco de dados.
        // Garante que o id esteja presente antes de tentar a atualização.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        const data = {
            funcao: this.funcao,
        };

        if (this.projetoId !== undefined && this.projetoId !== null) {
            data.projeto = { connect: { id: parseInt(this.projetoId, 10) } };
        }

        if (this.alunoId !== undefined && this.alunoId !== null) {
            data.aluno = { connect: { id: parseInt(this.alunoId, 10) } };
        }

        return prisma.colaboradorProjeto.update({
            where: { id: parseInt(this.id, 10) },
            data,
            include: { projeto: true, aluno: true },
        });
    }

    async deletar() {
        // Exclui o colaborador do projeto do banco de dados usando o id informado.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        return prisma.colaboradorProjeto.delete({
            where: { id: parseInt(this.id, 10) },
        });
    }

    static async buscarTodos(filtros = {}) {
        // Busca todos os colaboradores com filtros opcionais.
        // Permite filtrar por projetoId, alunoId e funcao.
        const where = {};

        if (filtros.projetoId !== undefined) {
            where.projetoId = parseInt(filtros.projetoId, 10);
        }

        if (filtros.alunoId !== undefined) {
            where.alunoId = parseInt(filtros.alunoId, 10);
        }

        if (filtros.funcao) {
            where.funcao = { contains: filtros.funcao, mode: 'insensitive' };
        }

        // Inclui os dados do projeto e do aluno relacionados no resultado.
        return prisma.colaboradorProjeto.findMany({
            where,
            include: {
                projeto: true,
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
        });
    }

    static async buscarPorId(id) {
        // Busca um colaborador por id e retorna com seu projeto e aluno relacionados.
        const data = await prisma.colaboradorProjeto.findUnique({
            where: { id: parseInt(id, 10) },
            include: {
                projeto: true,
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
        });

        if (!data) return null;
        return new ColaboradorProjetoModel(data);
    }
}