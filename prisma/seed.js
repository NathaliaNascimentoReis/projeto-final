import pg from 'pg';
import 'dotenv/config';
import pkg from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const { PrismaClient } = pkg;
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// Helper para converter string "HH:MM:SS" em Date válido para colunas @db.Time
function criarHorario(horaStr) {
  return new Date(`1970-01-01T${horaStr}Z`);
}

async function main() {
  console.log('🌱 Limpando o banco de dados...');
  await prisma.apresentacao.deleteMany();
  await prisma.colaboradorProjeto.deleteMany();
  await prisma.alunoHabilidade.deleteMany();
  await prisma.aviso.deleteMany();
  await prisma.projeto.deleteMany();
  await prisma.habilidade.deleteMany();
  await prisma.aluno.deleteMany();

  console.log('📦 Inserindo alunos fictícios...');

  const alunosCriados = await Promise.all([
    prisma.aluno.create({
      data: {
        nome: 'Camila Andrade',
        email: 'camila.andrade@escola.edu.br',
        senhaHash: '$2b$10$hashFicticioCamila987654',
        turma: '3º Ano A',
        fotoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
      },
    }),
    prisma.aluno.create({
      data: {
        nome: 'Lucas Tavares',
        email: 'lucas.tavares@escola.edu.br',
        senhaHash: '$2b$10$hashFicticioLucas987654',
        turma: '2º Ano B - Informática',
        fotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
      },
    }),
    prisma.aluno.create({
      data: {
        nome: 'Beatriz Nogueira',
        email: 'beatriz.nogueira@escola.edu.br',
        senhaHash: '$2b$10$hashFicticioBeatriz987654',
        turma: '1º Ano C',
        fotoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
      },
    }),
    prisma.aluno.create({
      data: {
        nome: 'Rafael Mendonça',
        email: 'rafael.mendonca@escola.edu.br',
        senhaHash: '$2b$10$hashFicticioRafael987654',
        turma: '3º Ano B - Mecatrônica',
        fotoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
      },
    }),
    prisma.aluno.create({
      data: {
        nome: 'Sofia Carvalho',
        email: 'sofia.carvalho@escola.edu.br',
        senhaHash: '$2b$10$hashFicticioSofia987654',
        turma: '9º Ano A',
        fotoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
      },
    }),
    prisma.aluno.create({
      data: {
        nome: 'Gabriel Monteiro',
        email: 'gabriel.monteiro@escola.edu.br',
        senhaHash: '$2b$10$hashFicticioGabriel987654',
        turma: '2º Ano A',
        fotoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400',
      },
    }),
    prisma.aluno.create({
      data: {
        nome: 'Larissa Vasconcelos',
        email: 'larissa.vasconcelos@escola.edu.br',
        senhaHash: '$2b$10$hashFicticioLarissa987654',
        turma: '1º Ano A - Design',
        fotoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
      },
    }),
    prisma.aluno.create({
      data: {
        nome: 'Thiago Ribeiro',
        email: 'thiago.ribeiro@escola.edu.br',
        senhaHash: '$2b$10$hashFicticioThiago987654',
        turma: '3º Ano C',
        fotoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400',
      },
    }),
  ]);

  const [camila, lucas, beatriz, rafael, sofia, gabriel, larissa, thiago] = alunosCriados;

  console.log('🎯 Inserindo habilidades...');

  const habilidadesCriadas = await Promise.all([
    prisma.habilidade.create({
      data: { nome: 'Arduino e Sensores IoT', categoria: 'Tecnologia' },
    }),
    prisma.habilidade.create({
      data: { nome: 'Ilustração Digital', categoria: 'Artes Visuais' },
    }),
    prisma.habilidade.create({
      data: { nome: 'Teatro e Improvisação', categoria: 'Artes Cênicas' },
    }),
    prisma.habilidade.create({
      data: { nome: 'Teclado e Canto', categoria: 'Música' },
    }),
    prisma.habilidade.create({
      data: { nome: 'Química Experimental', categoria: 'Ciências' },
    }),
    prisma.habilidade.create({
      data: { nome: 'Desenvolvimento Web (HTML/JS)', categoria: 'Programação' },
    }),
    prisma.habilidade.create({
      data: { nome: 'Edição de Vídeo e Motion', categoria: 'Audiovisual' },
    }),
  ]);

  const [
    skillArduino,
    skillIlustracao,
    skillTeatro,
    skillMusica,
    skillQuimica,
    skillWeb,
    skillVideo,
  ] = habilidadesCriadas;

  console.log('🔗 Vinculando habilidades aos alunos...');

  await prisma.alunoHabilidade.createMany({
    data: [
      {
        alunoId: camila.id,
        habilidadeId: skillQuimica.id,
        destaque: true,
        descricao: 'Pesquisa em bioplásticos e soluções sustentáveis de reaproveitamento.',
      },
      {
        alunoId: lucas.id,
        habilidadeId: skillWeb.id,
        destaque: true,
        descricao: 'Criação de painéis interativos e aplicações web em tempo real.',
      },
      {
        alunoId: lucas.id,
        habilidadeId: skillArduino.id,
        destaque: false,
        descricao: 'Integração entre sensores ambientais e dashboards web.',
      },
      {
        alunoId: beatriz.id,
        habilidadeId: skillTeatro.id,
        destaque: true,
        descricao: 'Atuação em peças escolares, dramaturgia e expressão corporal.',
      },
      {
        alunoId: rafael.id,
        habilidadeId: skillArduino.id,
        destaque: true,
        descricao: 'Automação residencial e robótica móvel com microcontroladores.',
      },
      {
        alunoId: sofia.id,
        habilidadeId: skillMusica.id,
        destaque: true,
        descricao: 'Arranjos vocais, teclado e composição autoral.',
      },
      {
        alunoId: gabriel.id,
        habilidadeId: skillMusica.id,
        destaque: true,
        descricao: 'Beatbox, percussão e produção musical independente.',
      },
      {
        alunoId: larissa.id,
        habilidadeId: skillIlustracao.id,
        destaque: true,
        descricao: 'Concept art, quadrinhos digitais e identidade visual.',
      },
      {
        alunoId: thiago.id,
        habilidadeId: skillVideo.id,
        destaque: true,
        descricao: 'Captação, montagem e efeitos visuais para curtas-metragens.',
      },
    ],
  });

  console.log('🚀 Inserindo projetos e colaboradores...');

  const projetoEstufa = await prisma.projeto.create({
    data: {
      titulo: 'EcoSense - Estufa Inteligente Automatizada',
      descricao:
        'Protótipo de estufa agrícola controlada por sensores de umidade, temperatura e luminosidade com monitoramento remoto via navegador.',
      categoria: 'TECNOLOGIA_ROBOTICA',
      capaUrl: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800',
      colaboradores: {
        create: [
          { alunoId: rafael.id, funcao: 'Engenheiro de Hardware e Sensores' },
          { alunoId: lucas.id, funcao: 'Desenvolvedor do Painel Web' },
          { alunoId: camila.id, funcao: 'Consultora de Solo e Nutrientes' },
        ],
      },
    },
  });

  const projetoBioplastico = await prisma.projeto.create({
    data: {
      titulo: 'BioPack - Embalagens Biodegradáveis de Amido',
      descricao:
        'Desenvolvimento de filmes plásticos biodegradáveis produzidos a partir de resíduos orgânicos e amido de mandioca para substituir descartáveis.',
      categoria: 'CIENCIAS',
      capaUrl: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800',
      colaboradores: {
        create: [
          { alunoId: camila.id, funcao: 'Pesquisadora Principal' },
          { alunoId: thiago.id, funcao: 'Documentarista e Editor de Vídeo' },
        ],
      },
    },
  });

  const projetoCurtaAnimado = await prisma.projeto.create({
    data: {
      titulo: 'Além do Quadro - Curta de Animação & Trilha Original',
      descricao:
        'Curta-metragem experimental que combina ilustração quadro a quadro, atuação teatral e trilha sonora gravada ao vivo.',
      categoria: 'ARTES_VISUAIS',
      capaUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800',
      colaboradores: {
        create: [
          { alunoId: larissa.id, funcao: 'Diretora de Arte e Ilustradora' },
          { alunoId: beatriz.id, funcao: 'Roteirista e Dubladora' },
          { alunoId: sofia.id, funcao: 'Compositora da Trilha Sonora' },
          { alunoId: thiago.id, funcao: 'Editor e Finalizador' },
        ],
      },
    },
  });

  const projetoBanda = await prisma.projeto.create({
    data: {
      titulo: 'Coletivo Frequência Livre',
      descricao:
        'Apresentação musical autoral misturando synth-pop, MPB contemporânea e improvisação teatral no palco.',
      categoria: 'MUSICA',
      colaboradores: {
        create: [
          { alunoId: sofia.id, funcao: 'Vocal e Sintetizador' },
          { alunoId: gabriel.id, funcao: 'Percussão e Backing Vocal' },
          { alunoId: beatriz.id, funcao: 'Performance Cênica' },
        ],
      },
    },
  });

  console.log('📢 Inserindo aviso oficial do evento...');

  const avisoEvento = await prisma.aviso.create({
    data: {
      titulo: 'Mostra Cultural & Científica - Skills Show',
      conteudo:
        'O evento acontecerá das 08:30 às 17:30. Todos os grupos devem chegar ao local designado com 15 minutos de antecedência para passagem de som e testes técnicos.',
      autor: 'Comissão Organizadora',
      dataEvento: new Date('2026-12-12T00:00:00Z'),
      horaInicio: criarHorario('08:30:00'),
      horaTermino: criarHorario('17:30:00'),
    },
  });

  console.log('🎤 Inserindo apresentações dentro do horário do evento (sem conflitos)...');

  await prisma.apresentacao.createMany({
    data: [
      {
        titulo: 'Demonstração ao Vivo: Estufa EcoSense',
        descricao:
          'Teste prático dos sensores de irrigação automática e visualização dos gráficos em tempo real.',
        categoria: 'TECNOLOGIA_ROBOTICA',
        horaInicio: criarHorario('09:00:00'),
        horaTermino: criarHorario('09:30:00'),
        local: 'Laboratório Maker',
        ordem: 1,
        avisoId: avisoEvento.id,
        responsavelId: rafael.id,
        projetoId: projetoEstufa.id,
      },
      {
        titulo: 'Experimento Aberto: Resistência de Bioplásticos',
        descricao:
          'Comparação de solubilidade e resistência mecânica entre amostras biodegradáveis e plásticos convencionais.',
        categoria: 'CIENCIAS',
        horaInicio: criarHorario('10:00:00'),
        horaTermino: criarHorario('10:35:00'),
        local: 'Laboratório Maker',
        ordem: 2,
        avisoId: avisoEvento.id,
        responsavelId: camila.id,
        projetoId: projetoBioplastico.id,
      },
      {
        titulo: 'Exibição Comentada: Curta Além do Quadro',
        descricao:
          'Sessão de estreia do curta-metragem seguido de bate-papo sobre o processo de animação e sonoplastia.',
        categoria: 'ARTES_VISUAIS',
        horaInicio: criarHorario('11:00:00'),
        horaTermino: criarHorario('11:45:00'),
        local: 'Auditório Principal',
        ordem: 3,
        avisoId: avisoEvento.id,
        responsavelId: larissa.id,
        projetoId: projetoCurtaAnimado.id,
      },
      {
        titulo: 'Show de Encerramento: Coletivo Frequência Livre',
        descricao:
          'Repertório autoral e releituras de clássicos brasileiros para encerrar a programação da manhã.',
        categoria: 'MUSICA',
        horaInicio: criarHorario('11:00:00'), // Mesmo horário da exibição, mas em local diferente
        horaTermino: criarHorario('11:50:00'),
        local: 'Palco Externo',
        ordem: 4,
        avisoId: avisoEvento.id,
        responsavelId: sofia.id,
        projetoId: projetoBanda.id,
      },
    ],
  });

  console.log('✅ Seed concluído com dados fictícios!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });