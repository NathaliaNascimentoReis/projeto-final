// Importa a instância do Prisma Client configurada para acessar o banco de dados.
import pkg from '@prisma/client';
import prisma from '../lib/services/prismaClient.js';

const { CategoriaTalento } = pkg;

// Helper para converter string "HH:MM" ou "HH:MM:SS" em Date válido para colunas @db.Time
function formatarHorarioTime(valor) {
    if (!valor) return null;
    if (valor instanceof Date) return valor;

    const str = String(valor).trim();
    const horaCompleta = str.length === 5 ? `${str}:00` : str;
    const data = new Date(`1970-01-01T${horaCompleta}Z`);

    if (isNaN(data.getTime())) {
        throw new Error('Formato de horário inválido. Use o padrão "HH:MM" ou "HH:MM:SS".');
    }

    return data;
}

export default class ApresentacoesModel {
    constructor({
        id = null,
        titulo,
        descricao,
        categoria,
        horaInicio,
        horaTermino,
        local,
        ordem = 0,
        avisoId,
        responsavelId,
        projetoId = null,
        criadaEm = null,
        atualizadaEm = null,
        aviso = null,
        responsavel = null,
        projeto = null,
    } = {}) {
        this.id = id;
        this.titulo = titulo;
        this.descricao = descricao;
        this.categoria = categoria;
        this.horaInicio = horaInicio;
        this.horaTermino = horaTermino;
        this.local = local;
        this.ordem = ordem;
        this.avisoId = avisoId;
        this.responsavelId = responsavelId;
        this.projetoId = projetoId;
        this.criadaEm = criadaEm;
        this.atualizadaEm = atualizadaEm;
        this.aviso = aviso;
        this.responsavel = responsavel;
        this.projeto = projeto;
    }

    /**
     * Valida categoria, limites de horário do Aviso (evento) e conflitos de sobreposição no mesmo local.
     */
    async _validarRegrasAgendamento(ignorarId = null) {
        if (!Object.values(CategoriaTalento).includes(this.categoria)) {
            throw new Error(
                `Categoria inválida. Valores aceitos: ${Object.values(CategoriaTalento).join(', ')}.`,
            );
        }

        const inicioDate = formatarHorarioTime(this.horaInicio);
        const terminoDate = formatarHorarioTime(this.horaTermino);

        if (inicioDate >= terminoDate) {
            throw new Error('O horário de início deve ser anterior ao horário de término.');
        }

        const avisoIdNum = parseInt(this.avisoId, 10);
        const avisoEvento = await prisma.aviso.findUnique({
            where: { id: avisoIdNum },
        });

        if (!avisoEvento) {
            throw new Error('Evento (Aviso) vinculado não encontrado.');
        }

        // Verifica se a apresentação está dentro da janela oficial do evento
        if (inicioDate < avisoEvento.horaInicio || terminoDate > avisoEvento.horaTermino) {
            const abertura = avisoEvento.horaInicio.toISOString().substring(11, 16);
            const encerramento = avisoEvento.horaTermino.toISOString().substring(11, 16);
            throw new Error(
                `Horário fora do período do evento (${abertura} às ${encerramento}).`,
            );
        }

        // Verifica conflito de sobreposição no mesmo evento e local
        const conflito = await prisma.apresentacao.findFirst({
            where: {
                avisoId: avisoIdNum,
                local: { equals: this.local.trim(), mode: 'insensitive' },
                ...(ignorarId ? { id: { not: ignorarId } } : {}),
                AND: [
                    { horaInicio: { lt: terminoDate } },
                    { horaTermino: { gt: inicioDate } },
                ],
            },
        });

        if (conflito) {
            throw new Error(
                `Conflito de horário: já existe a apresentação "${conflito.titulo}" agendada para o local "${this.local}" nesse intervalo.`,
            );
        }

        return { inicioDate, terminoDate };
    }

    async criar() {
        const { inicioDate, terminoDate } = await this._validarRegrasAgendamento();

        const data = {
            titulo: this.titulo,
            descricao: this.descricao,
            categoria: this.categoria,
            horaInicio: inicioDate,
            horaTermino: terminoDate,
            local: this.local.trim(),
            ordem: this.ordem !== undefined ? parseInt(this.ordem, 10) : 0,
            avisoId: parseInt(this.avisoId, 10),
            responsavelId: parseInt(this.responsavelId, 10),
            projetoId: this.projetoId ? parseInt(this.projetoId, 10) : null,
        };

        return prisma.apresentacao.create({
            data,
            include: {
                aviso: true,
                responsavel: {
                    select: { id: true, nome: true, email: true, turma: true, fotoUrl: true },
                },
                projeto: true,
            },
        });
    }

    async atualizar() {
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        const idNumerico = parseInt(this.id, 10);
        const { inicioDate, terminoDate } = await this._validarRegrasAgendamento(idNumerico);

        const data = {
            titulo: this.titulo,
            descricao: this.descricao,
            categoria: this.categoria,
            horaInicio: inicioDate,
            horaTermino: terminoDate,
            local: this.local.trim(),
            ordem: this.ordem !== undefined ? parseInt(this.ordem, 10) : 0,
            avisoId: parseInt(this.avisoId, 10),
            responsavelId: parseInt(this.responsavelId, 10),
            projetoId: this.projetoId ? parseInt(this.projetoId, 10) : null,
        };

        return prisma.apresentacao.update({
            where: { id: idNumerico },
            data,
            include: {
                aviso: true,
                responsavel: {
                    select: { id: true, nome: true, email: true, turma: true, fotoUrl: true },
                },
                projeto: true,
            },
        });
    }

    async deletar() {
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        return prisma.apresentacao.delete({
            where: { id: parseInt(this.id, 10) },
        });
    }

    static async buscarTodos(filtros = {}) {
        const where = {};

        if (filtros.titulo) {
            where.titulo = { contains: filtros.titulo, mode: 'insensitive' };
        }

        if (filtros.categoria) {
            where.categoria = filtros.categoria;
        }

        if (filtros.local) {
            where.local = { contains: filtros.local, mode: 'insensitive' };
        }

        if (filtros.avisoId !== undefined) {
            where.avisoId = parseInt(filtros.avisoId, 10);
        }

        if (filtros.responsavelId !== undefined) {
            where.responsavelId = parseInt(filtros.responsavelId, 10);
        }

        if (filtros.projetoId !== undefined) {
            where.projetoId = parseInt(filtros.projetoId, 10);
        }

        return prisma.apresentacao.findMany({
            where,
            include: {
                aviso: true,
                responsavel: {
                    select: { id: true, nome: true, email: true, turma: true, fotoUrl: true },
                },
                projeto: true,
            },
            orderBy: [{ horaInicio: 'asc' }, { ordem: 'asc' }],
        });
    }

    static async buscarPorId(id) {
        const data = await prisma.apresentacao.findUnique({
            where: { id: parseInt(id, 10) },
            include: {
                aviso: true,
                responsavel: {
                    select: { id: true, nome: true, email: true, turma: true, fotoUrl: true },
                },
                projeto: true,
            },
        });

        if (!data) return null;
        return new ApresentacoesModel(data);
    }
}