-- AlterTable
ALTER TABLE "TeamMember" ADD COLUMN     "bonafideUrl" TEXT,
ADD COLUMN     "idCardUrl" TEXT,
ADD COLUMN     "isTeamLeader" BOOLEAN NOT NULL DEFAULT false;
