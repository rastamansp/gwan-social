-- CreateEnum
CREATE TYPE "InteractionContextType" AS ENUM ('social', 'transaction', 'collaboration', 'community');

-- CreateEnum
CREATE TYPE "InteractionStatus" AS ENUM ('pending', 'confirmed', 'declined');

-- CreateTable
CREATE TABLE "interactions" (
    "id" TEXT NOT NULL,
    "from_user_id" TEXT NOT NULL,
    "to_user_id" TEXT NOT NULL,
    "context_type" "InteractionContextType" NOT NULL,
    "source" TEXT,
    "status" "InteractionStatus" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmed_at" TIMESTAMP(3),
    "declined_at" TIMESTAMP(3),

    CONSTRAINT "interactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "interactions_from_user_id_idx" ON "interactions"("from_user_id");

-- CreateIndex
CREATE INDEX "interactions_to_user_id_idx" ON "interactions"("to_user_id");

-- CreateIndex
CREATE INDEX "interactions_created_at_idx" ON "interactions"("created_at");

-- AddForeignKey
ALTER TABLE "interactions" ADD CONSTRAINT "interactions_from_user_id_fkey" FOREIGN KEY ("from_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interactions" ADD CONSTRAINT "interactions_to_user_id_fkey" FOREIGN KEY ("to_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Ninguém interage consigo mesmo (Prisma não gera CHECK; adicionado à mão).
ALTER TABLE "interactions" ADD CONSTRAINT "interactions_not_self" CHECK ("from_user_id" <> "to_user_id");
