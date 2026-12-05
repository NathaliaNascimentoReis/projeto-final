// Importa a instância do Prisma Client configurada para acessar o banco de dados.
import bcrypt from 'bcrypt';
import prisma from '../lib/services/prismaClient.js';

const SALT_ROUNDS = 10;
// Expressão regular para identificar hashes válidos no padrão bcrypt ($2a$, $2b$, $2y$)
const BCRYPT_HASH_REGEX = /^\$2[aby]\$\d{2}\$.{53}$/;

export default class AlunosModel {
    constructor({
        id = null,
        nome,
        email,
        senha = null, // Aceita senha em texto plano para gerar o hash automaticamente
        senhaHash = null,
        turma,
        fotoUrl = null,
        criadaEm = null,
        atualizadaEm = null,
        habilidades = [],
        participacoes = [],
        apresentacoes = [],
    } = {}) {
        this.id = id;
        this.nome = nome;
        this.email = email ? email.trim().toLowerCase() : email;
        this.senha = senha;
        this.senhaHash = senhaHash;
        this.turma = turma;
        this.fotoUrl = fotoUrl;
        this.criadaEm = criadaEm;
        this.atualizadaEm = atualizadaEm;
        this.habilidades = habilidades;
        this.participacoes = participacoes;
        this.apresentacoes = apresentacoes;
    }

    /**
     * RN13: Garante que a senha nunca seja armazenada em texto plano,
     * convertendo-a para hash criptográfico bcrypt caso ainda não esteja hasheada.
     */
    async _prepararSenhaHash(obrigatoria = false) {
        const valorSenha = this.senha || this.senhaHash;

        if (!valorSenha) {
            if (obrigatoria) {
                throw new Error('Senha é obrigatória para o cadastro do aluno.');
            }
            return null;
        }

        // Se já for um hash bcrypt válido, mantém como está
        if (BCRYPT_HASH_REGEX.test(valorSenha)) {
            return valorSenha;
        }

        // Caso contrário, gera o hash criptográfico a partir do texto plano
        return bcrypt.hash(valorSenha, SALT_ROUNDS);
    }

    /**
     * RN13: Verifica a unicidade do e-mail institucional antes de persistir.
     */
    async _validarEmailUnico(ignorarId = null) {
        if (!this.email) {
            throw new Error('O e-mail institucional é obrigatório.');
        }

        const existente = await prisma.aluno.findUnique({
            where: { email: this.email },
        });

        if (existente && existente.id !== ignorarId) {
            throw new Error('RN13: Já existe uma conta institucional cadastrada com este e-mail.');
        }
    }

    /**
     * Método auxiliar para validar senha no momento do login.
     */
    async verificarSenha(senhaTextoPlano) {
        if (!this.senhaHash || !senhaTextoPlano) return false;
        return bcrypt.compare(senhaTextoPlano, this.senhaHash);
    }

    async criar() {
        // RN13: Garante unicidade do e-mail e geração obrigatória do hash criptográfico
        await this._validarEmailUnico();
        const hashSeguro = await this._prepararSenhaHash(true);

        const data = {
            nome: this.nome,
            email: this.email,
            senhaHash: hashSeguro,
            turma: this.turma,
            fotoUrl: this.fotoUrl || null,
        };

        const criado = await prisma.aluno.create({ data });
        delete criado.senhaHash; // Evita retornar o hash na resposta de criação
        return criado;
    }

    async atualizar() {
        // Garante que o id esteja presente antes de tentar a atualização.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        const idNumerico = parseInt(this.id, 10);

        // RN13: Impede alterar para um e-mail já pertencente a outro aluno
        if (this.email) {
            await this._validarEmailUnico(idNumerico);
        }

        const data = {
            nome: this.nome,
            email: this.email,
            turma: this.turma,
            fotoUrl: this.fotoUrl,
        };

        // RN13: Se uma nova senha ou hash foi informada, garante que seja salva apenas em hash
        const hashSeguro = await this._prepararSenhaHash(false);
        if (hashSeguro) {
            data.senhaHash = hashSeguro;
        }

        const atualizado = await prisma.aluno.update({
            where: { id: idNumerico },
            data,
        });

        delete atualizado.senhaHash;
        return atualizado;
    }

    async deletar() {
        // Exclui o aluno do banco de dados usando o id informado.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        return prisma.aluno.delete({
            where: { id: parseInt(this.id, 10) },
        });
    }

    static async buscarTodos(filtros = {}) {
        // Busca todos os alunos com filtros opcionais por nome, turma ou e-mail.
        const where = {};

        if (filtros.nome) {
            where.nome = { contains: filtros.nome, mode: 'insensitive' };
        }

        if (filtros.turma) {
            where.turma = { contains: filtros.turma, mode: 'insensitive' };
        }

        if (filtros.email) {
            where.email = { equals: filtros.email.trim().toLowerCase(), mode: 'insensitive' };
        }

        // Seleciona os campos públicos (omitindo senhaHash por segurança) e inclui os relacionamentos.
        return prisma.aluno.findMany({
            where,
            select: {
                id: true,
                nome: true,
                email: true,
                turma: true,
                fotoUrl: true,
                criadaEm: true,
                atualizadaEm: true,
                habilidades: {
                    include: { habilidade: true },
                },
                participacoes: {
                    include: { projeto: true },
                },
                apresentacoes: true,
            },
            orderBy: { nome: 'asc' },
        });
    }

    static async buscarPorId(id) {
        // Busca um aluno por id (omitindo senhaHash) e retorna a instância com seus relacionamentos.
        const data = await prisma.aluno.findUnique({
            where: { id: parseInt(id, 10) },
            select: {
                id: true,
                nome: true,
                email: true,
                turma: true,
                fotoUrl: true,
                criadaEm: true,
                atualizadaEm: true,
                habilidades: {
                    include: { habilidade: true },
                },
                participacoes: {
                    include: { projeto: true },
                },
                apresentacoes: true,
            },
        });

        if (!data) return null;
        return new AlunosModel(data);
    }

    static async buscarPorEmail(email) {
        // Busca por e-mail normalizado, mantendo senhaHash apenas para fluxo de autenticação.
        if (!email) return null;

        const data = await prisma.aluno.findUnique({
            where: { email: email.trim().toLowerCase() },
        });

        if (!data) return null;
        return new AlunosModel(data);
    }

    static async adicionarHabilidade(alunoId, habilidadeId, descricao) {
    // Vincula uma habilidade do catálogo ao aluno, com a descrição dele.
    return prisma.alunoHabilidade.create({
        data: { alunoId, habilidadeId, descricao },
        include: { habilidade: true },
    });
}

static async atualizarHabilidade(alunoId, vinculoId, descricao) {
    // Só atualiza se o vínculo realmente pertencer a esse aluno.
    const vinculo = await prisma.alunoHabilidade.findFirst({
        where: { id: vinculoId, alunoId },
    });

    if (!vinculo) return null;

    return prisma.alunoHabilidade.update({
        where: { id: vinculoId },
        data: { descricao },
        include: { habilidade: true },
    });
}

static async removerHabilidade(alunoId, vinculoId) {
    // Só remove se o vínculo realmente pertencer a esse aluno.
    const vinculo = await prisma.alunoHabilidade.findFirst({
        where: { id: vinculoId, alunoId },
    });

    if (!vinculo) return null;

    await prisma.alunoHabilidade.delete({ where: { id: vinculoId } });
    return vinculo;
}

}