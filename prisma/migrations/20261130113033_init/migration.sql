-- CreateEnum
CREATE TYPE "NivelHabilidade" AS ENUM ('INICIANTE', 'INTERMEDIARIO', 'AVANCADO');

-- CreateEnum
CREATE TYPE "StatusProjeto" AS ENUM ('EM_ANDAMENTO', 'CONCLUIDO', 'BUSCANDO_EQUIPE');

-- CreateEnum
CREATE TYPE "CategoriaTalento" AS ENUM ('MUSICA', 'TEATRO_DANCA', 'ARTES_VISUAIS', 'TECNOLOGIA_ROBOTICA', 'CIENCIAS', 'ESPORTES', 'LITERATURA_ORATORIA', 'OUTROS');

-- CreateEnum
CREATE TYPE "StatusApresentacao" AS ENUM ('INSCRITA', 'APROVADA', 'APRESENTADA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "StatusCandidatura" AS ENUM ('PENDENTE', 'ACEITA', 'RECUSADA');

-- CreateTable
CREATE TABLE "alunos" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha_hash" TEXT NOT NULL,
    "turma" TEXT NOT NULL,
    "bio" TEXT,
    "foto_url" TEXT,
    "link_portfolio" TEXT,
    "disponivel" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "alunos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "habilidades" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "habilidades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alunos_habilidades" (
    "id" SERIAL NOT NULL,
    "aluno_id" INTEGER NOT NULL,
    "habilidade_id" INTEGER NOT NULL,
    "nivel" "NivelHabilidade" NOT NULL DEFAULT 'INICIANTE',
    "destaque" BOOLEAN NOT NULL DEFAULT false,
    "descricao" TEXT,

    CONSTRAINT "alunos_habilidades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projetos" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "categoria" "CategoriaTalento" NOT NULL,
    "status" "StatusProjeto" NOT NULL DEFAULT 'EM_ANDAMENTO',
    "capa_url" TEXT,
    "link_externo" TEXT,
    "criador_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projetos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "colaboradores_projetos" (
    "id" SERIAL NOT NULL,
    "projeto_id" INTEGER NOT NULL,
    "aluno_id" INTEGER NOT NULL,
    "funcao" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "colaboradores_projetos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vagas_colaboracao" (
    "id" SERIAL NOT NULL,
    "projeto_id" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "skill_desejada" TEXT NOT NULL,
    "aberta" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vagas_colaboracao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "candidaturas_vagas" (
    "id" SERIAL NOT NULL,
    "vaga_id" INTEGER NOT NULL,
    "aluno_id" INTEGER NOT NULL,
    "mensagem" TEXT NOT NULL,
    "status" "StatusCandidatura" NOT NULL DEFAULT 'PENDENTE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "candidaturas_vagas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "apresentacoes" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "categoria" "CategoriaTalento" NOT NULL,
    "status" "StatusApresentacao" NOT NULL DEFAULT 'INSCRITA',
    "data_hora" TIMESTAMP(3) NOT NULL,
    "duracao_minutos" INTEGER NOT NULL DEFAULT 10,
    "local" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "responsavel_id" INTEGER NOT NULL,
    "projeto_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "apresentacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "avisos" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "conteudo" TEXT NOT NULL,
    "autor" TEXT NOT NULL,
    "fixado" BOOLEAN NOT NULL DEFAULT false,
    "publicado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "avisos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "alunos_email_key" ON "alunos"("email");

-- CreateIndex
CREATE INDEX "alunos_turma_idx" ON "alunos"("turma");

-- CreateIndex
CREATE UNIQUE INDEX "habilidades_nome_key" ON "habilidades"("nome");

-- CreateIndex
CREATE INDEX "alunos_habilidades_aluno_id_idx" ON "alunos_habilidades"("aluno_id");

-- CreateIndex
CREATE INDEX "alunos_habilidades_habilidade_id_idx" ON "alunos_habilidades"("habilidade_id");

-- CreateIndex
CREATE UNIQUE INDEX "alunos_habilidades_aluno_id_habilidade_id_key" ON "alunos_habilidades"("aluno_id", "habilidade_id");

-- CreateIndex
CREATE INDEX "projetos_categoria_status_idx" ON "projetos"("categoria", "status");

-- CreateIndex
CREATE INDEX "projetos_criador_id_idx" ON "projetos"("criador_id");

-- CreateIndex
CREATE INDEX "colaboradores_projetos_projeto_id_idx" ON "colaboradores_projetos"("projeto_id");

-- CreateIndex
CREATE INDEX "colaboradores_projetos_aluno_id_idx" ON "colaboradores_projetos"("aluno_id");

-- CreateIndex
CREATE UNIQUE INDEX "colaboradores_projetos_projeto_id_aluno_id_key" ON "colaboradores_projetos"("projeto_id", "aluno_id");

-- CreateIndex
CREATE INDEX "vagas_colaboracao_projeto_id_aberta_idx" ON "vagas_colaboracao"("projeto_id", "aberta");

-- CreateIndex
CREATE INDEX "candidaturas_vagas_vaga_id_idx" ON "candidaturas_vagas"("vaga_id");

-- CreateIndex
CREATE INDEX "candidaturas_vagas_aluno_id_idx" ON "candidaturas_vagas"("aluno_id");

-- CreateIndex
CREATE UNIQUE INDEX "candidaturas_vagas_vaga_id_aluno_id_key" ON "candidaturas_vagas"("vaga_id", "aluno_id");

-- CreateIndex
CREATE INDEX "apresentacoes_data_hora_ordem_idx" ON "apresentacoes"("data_hora", "ordem");

-- CreateIndex
CREATE INDEX "apresentacoes_status_idx" ON "apresentacoes"("status");

-- CreateIndex
CREATE INDEX "avisos_fixado_publicado_em_idx" ON "avisos"("fixado", "publicado_em");

-- AddForeignKey
ALTER TABLE "alunos_habilidades" ADD CONSTRAINT "alunos_habilidades_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alunos_habilidades" ADD CONSTRAINT "alunos_habilidades_habilidade_id_fkey" FOREIGN KEY ("habilidade_id") REFERENCES "habilidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projetos" ADD CONSTRAINT "projetos_criador_id_fkey" FOREIGN KEY ("criador_id") REFERENCES "alunos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "colaboradores_projetos" ADD CONSTRAINT "colaboradores_projetos_projeto_id_fkey" FOREIGN KEY ("projeto_id") REFERENCES "projetos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "colaboradores_projetos" ADD CONSTRAINT "colaboradores_projetos_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vagas_colaboracao" ADD CONSTRAINT "vagas_colaboracao_projeto_id_fkey" FOREIGN KEY ("projeto_id") REFERENCES "projetos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidaturas_vagas" ADD CONSTRAINT "candidaturas_vagas_vaga_id_fkey" FOREIGN KEY ("vaga_id") REFERENCES "vagas_colaboracao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "candidaturas_vagas" ADD CONSTRAINT "candidaturas_vagas_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apresentacoes" ADD CONSTRAINT "apresentacoes_responsavel_id_fkey" FOREIGN KEY ("responsavel_id") REFERENCES "alunos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apresentacoes" ADD CONSTRAINT "apresentacoes_projeto_id_fkey" FOREIGN KEY ("projeto_id") REFERENCES "projetos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
