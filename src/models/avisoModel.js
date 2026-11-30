// Importa a instância do Prisma Client configurada para acessar o banco de dados.
import prisma from '../lib/services/prismaClient.js';

// Helper para converter string "YYYY-MM-DD" ou ISO em Date válido para colunas @db.Date
function formatarDataEvento(valor) {
    if (!valor) return null;
    if (valor instanceof Date) return valor;

    const str = String(valor).trim();
    const dataIso = str.includes('T') ? str : `${str}T00:00:00Z`;
    const data = new Date(dataIso);

    if (isNaN(data.getTime())) {
        throw new Error('Formato de data inválido. Use o padrão "YYYY-MM-DD".');
    }

    return data;
}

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

export default class AvisosModel {
    constructor({
        id = null,
        titulo,
        conteudo,
        autor,
        dataEvento,
        horaInicio,
        horaTermino,
        publicadoEm = null,
        criadaEm = null,
        atualizadaEm = null,
        apresentacoes = [],
    } = {}) {
        this.id = id;
        this.titulo = titulo;
        this.conteudo = conteudo;
        this.autor = autor;
        this.dataEvento = dataEvento;
        this.horaInicio = horaInicio;
        this.horaTermino = horaTermino;
        this.publicadoEm = publicadoEm;
        this.criadaEm = criadaEm;
        this.atualizadaEm = atualizadaEm;
        this.apresentacoes = apresentacoes;
    }

    /**
     * Valida data e janela de horários do evento, além de checar apresentações já vinculadas na atualização.
     */
    async _validarConfiguracaoEvento(ignorarId = null) {
        const dataFormatada = formatarDataEvento(this.dataEvento);
        const inicioDate = formatarHorarioTime(this.horaInicio);
        const terminoDate = formatarHorarioTime(this.horaTermino);

        if (inicioDate >= terminoDate) {
            throw new Error('O horário de início do evento deve ser anterior ao horário de término.');
        }

        // Ao atualizar um aviso existente, garante que apresentações já marcadas não fiquem fora do novo intervalo
        if (ignorarId) {
            const apresentacaoForaDoHorario = await prisma.apresentacao.findFirst({
                where: {
                    avisoId: ignorarId,
                    OR: [
                        { horaInicio: { lt: inicioDate } },
                        { horaTermino: { gt: terminoDate } },
                    ],
                },
            });

            if (apresentacaoForaDoHorario) {
                throw new Error(
                    `Não é possível alterar o horário do evento: a apresentação "${apresentacaoForaDoHorario.titulo}" ficaria fora da janela do evento.`,
                );
            }
        }

        return { dataFormatada, inicioDate, terminoDate };
    }

    async criar() {
        // Prepara e valida os dados do aviso/evento para criação no banco de dados.
        const { dataFormatada, inicioDate, terminoDate } = await this._validarConfiguracaoEvento();

        const data = {
            titulo: this.titulo,
            conteudo: this.conteudo,
            autor: this.autor,
            dataEvento: dataFormatada,
            horaInicio: inicioDate,
            horaTermino: terminoDate,
        };

        return prisma.aviso.create({
            data,
            include: {
                apresentacoes: true,
            },
        });
    }

    async atualizar() {
        // Atualiza um aviso existente no banco de dados.
        // Garante que o id esteja presente antes de tentar a atualização.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        const idNumerico = parseInt(this.id, 10);
        const { dataFormatada, inicioDate, terminoDate } =
            await this._validarConfiguracaoEvento(idNumerico);

        return prisma.aviso.update({
            where: { id: idNumerico },
            data: {
                titulo: this.titulo,
                conteudo: this.conteudo,
                autor: this.autor,
                dataEvento: dataFormatada,
                horaInicio: inicioDate,
                horaTermino: terminoDate,
            },
            include: {
                apresentacoes: true,
            },
        });
    }

    async deletar() {
        // Exclui o aviso do banco de dados usando o id informado.
        if (!this.id) {
            throw new Error('ID não fornecido.');
        }

        return prisma.aviso.delete({
            where: { id: parseInt(this.id, 10) },
        });
    }

    static async buscarTodos(filtros = {}) {
        // Busca todos os avisos com filtros opcionais por título, autor ou dataEvento.
        const where = {};

        if (filtros.titulo) {
            where.titulo = { contains: filtros.titulo, mode: 'insensitive' };
        }

        if (filtros.autor) {
            where.autor = { contains: filtros.autor, mode: 'insensitive' };
        }

        if (filtros.dataEvento) {
            where.dataEvento = formatarDataEvento(filtros.dataEvento);
        }

        return prisma.aviso.findMany({
            where,
            include: {
                apresentacoes: {
                    orderBy: [{ horaInicio: 'asc' }, { ordem: 'asc' }],
                },
            },
            orderBy: { publicadoEm: 'desc' },
        });
    }

    static async buscarPorId(id) {
        // Busca um aviso por id e retorna a instância com suas apresentações vinculadas.
        const data = await prisma.aviso.findUnique({
            where: { id: parseInt(id, 10) },
            include: {
                apresentacoes: {
                    orderBy: [{ horaInicio: 'asc' }, { ordem: 'asc' }],
                },
            },
        });

        if (!data) return null;
        return new AvisosModel(data);
    }
}