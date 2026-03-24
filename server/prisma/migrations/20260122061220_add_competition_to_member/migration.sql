-- AlterTable
ALTER TABLE "Announcement" ADD COLUMN     "attachmentName" TEXT,
ADD COLUMN     "attachmentType" TEXT,
ADD COLUMN     "attachmentUrl" TEXT,
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'ANNOUNCEMENT';

-- AlterTable
ALTER TABLE "TeamMember" ADD COLUMN     "teamCompetitionId" TEXT;

-- CreateIndex
CREATE INDEX "Announcement_type_idx" ON "Announcement"("type");

-- CreateIndex
CREATE INDEX "TeamMember_teamCompetitionId_idx" ON "TeamMember"("teamCompetitionId");

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_teamCompetitionId_fkey" FOREIGN KEY ("teamCompetitionId") REFERENCES "TeamCompetition"("id") ON DELETE SET NULL ON UPDATE CASCADE;
