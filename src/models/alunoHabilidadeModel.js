// Importa a instância do Prisma Client configurada para acessar o banco de dados.
import prisma from '../lib/services/prismaClient.js';

export default class AlunoHabilidadesModel {
    constructor({
        id = null,
        alunoId,
        habilidadeId,
        descricao = null,
        aluno = null,
        habilidade = null,
    } = {}) {
        this.id = id;
        this.alunoId = alunoId;
        this.habilidadeId = habilidadeId;
        this.descricao = descricao;
        this.aluno = aluno;
        this.habilidade = habilidade;
    }

    async criar() {
        // Valida se o vínculo entre aluno e habilidade já existe (@@unique([alunoId, habilidadeId]))
        const alunoIdNum = parseInt(this.alunoId, 10);
        const habilidadeIdNum = parseInt(this.habilidadeId, 10);

        const existente = await prisma.alunoHabilidade.findUnique({
            where: {
                alunoId_habilidadeId: {
                    alunoId: alunoIdNum,
                    habilidadeId: habilidadeIdNum,
                },
            },
        });

        if (existente) {
            throw new Error('Este aluno já possui essa habilidade vinculada ao portfólio.');
        }

        const data = {
            alunoId: alunoIdNum,
            habilidadeId: habilidadeIdNum,
            descricao: this.descricao || null,
        };

        return prisma.alunoHabilidade.create({
            data,
            include: {
                aluno: {
                    select: { id: true, nome: true, email: true, turma: true, fotoUrl: true },
                },
                habilidade: true,
            },
        });
    }

    async atualizar() {
        // Atualiza um vínculo existente no banco de dados.
        // Garante que o id esteja presente antes de tentar a atualização.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        const data = {};

        if (this.alunoId !== undefined && this.alunoId !== null) {
            data.alunoId = parseInt(this.alunoId, 10);
        }

        if (this.habilidadeId !== undefined && this.habilidadeId !== null) {
            data.habilidadeId = parseInt(this.habilidadeId, 10);
        }

        if (this.descricao !== undefined) {
            data.descricao = this.descricao;
        }

        return prisma.alunoHabilidade.update({
            where: { id: parseInt(this.id, 10) },
            data,
            include: {
                aluno: {
                    select: { id: true, nome: true, email: true, turma: true, fotoUrl: true },
                },
                habilidade: true,
            },
        });
    }

    async deletar() {
        // Exclui o vínculo do banco de dados usando o id informado.
        // Se não houver id, lança uma exceção para impedir operação inválida.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        return prisma.alunoHabilidade.delete({
            where: { id: parseInt(this.id, 10) },
        });
    }

    static async buscarTodos(filtros = {}) {
        // Busca todos os vínculos de habilidades com filtros opcionais por alunoId ou habilidadeId.
        const where = {};

        if (filtros.alunoId !== undefined) {
            where.alunoId = parseInt(filtros.alunoId, 10);
        }

        if (filtros.habilidadeId !== undefined) {
            where.habilidadeId = parseInt(filtros.habilidadeId, 10);
        }

        // Inclui os dados do aluno (sem senhaHash) e da habilidade relacionada.
        return prisma.alunoHabilidade.findMany({
            where,
            include: {
                aluno: {
                    select: { id: true, nome: true, email: true, turma: true, fotoUrl: true },
                },
                habilidade: true,
            },
        });
    }

    static async buscarPorId(id) {
        // Busca um vínculo por id e retorna a instância com aluno e habilidade relacionados.
        const data = await prisma.alunoHabilidade.findUnique({
            where: { id: parseInt(id, 10) },
            include: {
                aluno: {
                    select: { id: true, nome: true, email: true, turma: true, fotoUrl: true },
                },
                habilidade: true,
            },
        });

        if (!data) return null;
        return new AlunoHabilidadesModel(data);
    }
}