/*
  Warnings:

  - You are about to drop the column `bio` on the `alunos` table. All the data in the column will be lost.
  - You are about to drop the column `disponivel` on the `alunos` table. All the data in the column will be lost.
  - You are about to drop the column `link_portfolio` on the `alunos` table. All the data in the column will be lost.
  - You are about to drop the column `destaque` on the `alunos_habilidades` table. All the data in the column will be lost.
  - You are about to drop the column `nivel` on the `alunos_habilidades` table. All the data in the column will be lost.
  - You are about to drop the column `data_hora` on the `apresentacoes` table. All the data in the column will be lost.
  - You are about to drop the column `duracao_minutos` on the `apresentacoes` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `apresentacoes` table. All the data in the column will be lost.
  - You are about to drop the column `fixado` on the `avisos` table. All the data in the column will be lost.
  - You are about to drop the column `criador_id` on the `projetos` table. All the data in the column will be lost.
  - You are about to drop the column `link_externo` on the `projetos` table. All the data in the column will be lost.
  - You are about to drop the column `resumo` on the `projetos` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `projetos` table. All the data in the column will be lost.
  - You are about to drop the `candidaturas_vagas` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `vagas_colaboracao` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[aviso_id,local,hora_inicio]` on the table `apresentacoes` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `aviso_id` to the `apresentacoes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hora_inicio` to the `apresentacoes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hora_termino` to the `apresentacoes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `data_evento` to the `avisos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hora_inicio` to the `avisos` table without a default value. This is not possible if the table is not empty.
  - Added the required column `hora_termino` to the `avisos` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "candidaturas_vagas" DROP CONSTRAINT "candidaturas_vagas_aluno_id_fkey";

-- DropForeignKey
ALTER TABLE "candidaturas_vagas" DROP CONSTRAINT "candidaturas_vagas_vaga_id_fkey";

-- DropForeignKey
ALTER TABLE "projetos" DROP CONSTRAINT "projetos_criador_id_fkey";

-- DropForeignKey
ALTER TABLE "vagas_colaboracao" DROP CONSTRAINT "vagas_colaboracao_projeto_id_fkey";

-- DropIndex
DROP INDEX "apresentacoes_data_hora_ordem_idx";

-- DropIndex
DROP INDEX "apresentacoes_status_idx";

-- DropIndex
DROP INDEX "avisos_fixado_publicado_em_idx";

-- DropIndex
DROP INDEX "projetos_categoria_status_idx";

-- DropIndex
DROP INDEX "projetos_criador_id_idx";

-- AlterTable
ALTER TABLE "alunos" DROP COLUMN "bio",
DROP COLUMN "disponivel",
DROP COLUMN "link_portfolio";

-- AlterTable
ALTER TABLE "alunos_habilidades" DROP COLUMN "destaque",
DROP COLUMN "nivel";

-- AlterTable
ALTER TABLE "apresentacoes" DROP COLUMN "data_hora",
DROP COLUMN "duracao_minutos",
DROP COLUMN "status",
ADD COLUMN     "aviso_id" INTEGER NOT NULL,
ADD COLUMN     "hora_inicio" TIME NOT NULL,
ADD COLUMN     "hora_termino" TIME NOT NULL;

-- AlterTable
ALTER TABLE "avisos" DROP COLUMN "fixado",
ADD COLUMN     "data_evento" DATE NOT NULL,
ADD COLUMN     "hora_inicio" TIME NOT NULL,
ADD COLUMN     "hora_termino" TIME NOT NULL;

-- AlterTable
ALTER TABLE "projetos" DROP COLUMN "criador_id",
DROP COLUMN "link_externo",
DROP COLUMN "resumo",
DROP COLUMN "status";

-- DropTable
DROP TABLE "candidaturas_vagas";

-- DropTable
DROP TABLE "vagas_colaboracao";

-- DropEnum
DROP TYPE "NivelHabilidade";

-- DropEnum
DROP TYPE "StatusApresentacao";

-- DropEnum
DROP TYPE "StatusCandidatura";

-- DropEnum
DROP TYPE "StatusProjeto";

-- CreateIndex
CREATE INDEX "apresentacoes_aviso_id_local_hora_inicio_idx" ON "apresentacoes"("aviso_id", "local", "hora_inicio");

-- CreateIndex
CREATE UNIQUE INDEX "apresentacoes_aviso_id_local_hora_inicio_key" ON "apresentacoes"("aviso_id", "local", "hora_inicio");

-- CreateIndex
CREATE INDEX "avisos_publicado_em_idx" ON "avisos"("publicado_em");

-- CreateIndex
CREATE INDEX "projetos_categoria_idx" ON "projetos"("categoria");

-- AddForeignKey
ALTER TABLE "apresentacoes" ADD CONSTRAINT "apresentacoes_aviso_id_fkey" FOREIGN KEY ("aviso_id") REFERENCES "avisos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
