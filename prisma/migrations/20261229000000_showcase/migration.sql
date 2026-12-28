-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('LIVE', 'IN_DEVELOPMENT', 'COMPLETED', 'PROTOTYPE', 'MAINTENANCE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "LinkKind" AS ENUM ('VIDEO', 'DOCUMENTATION', 'DESIGN', 'OTHER');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "SkillCategory" ADD VALUE 'HOSTING';
ALTER TYPE "SkillCategory" ADD VALUE 'DESIGN';
ALTER TYPE "SkillCategory" ADD VALUE 'AI';

-- AlterTable
ALTER TABLE "project" ADD COLUMN     "category" TEXT,
ADD COLUMN     "demo_checked_at" TIMESTAMP(3),
ADD COLUMN     "demo_ok" BOOLEAN,
ADD COLUMN     "figma_url" TEXT,
ADD COLUMN     "lessons" TEXT,
ADD COLUMN     "live_confirmed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "outcome" TEXT,
ADD COLUMN     "problem" TEXT,
ADD COLUMN     "repo_private" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "responsibilities" TEXT[],
ADD COLUMN     "solution" TEXT,
ADD COLUMN     "status" "ProjectStatus",
ADD COLUMN     "video_url" TEXT;

-- AlterTable
ALTER TABLE "project_image" ADD COLUMN     "caption" TEXT;

-- AlterTable
ALTER TABLE "skill" ADD COLUMN     "icon" TEXT,
ADD COLUMN     "icon_url" TEXT,
ADD COLUMN     "level" TEXT,
ADD COLUMN     "purpose" TEXT;

-- CreateTable
CREATE TABLE "project_link" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "kind" "LinkKind" NOT NULL DEFAULT 'OTHER',
    "label" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "project_link_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_link_project_id_position_idx" ON "project_link"("project_id", "position");

-- AddForeignKey
ALTER TABLE "project_link" ADD CONSTRAINT "project_link_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- These projects already said "In development" in their own note, so the new status starts there.
UPDATE "project" SET "status" = 'IN_DEVELOPMENT' WHERE "stage" ILIKE '%in development%';
UPDATE "project" SET "stage" = 'Group capstone' WHERE "stage" = 'Group capstone, in development';
UPDATE "project" SET "stage" = NULL WHERE "stage" = 'In development';
