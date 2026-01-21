/*
  Warnings:

  - You are about to drop the column `lastEditTimestamp` on the `Team` table. All the data in the column will be lost.
  - Made the column `isActive` on table `Manager` required. This step will fail if there are existing NULL values in that column.
  - Made the column `emailVerified` on table `Manager` required. This step will fail if there are existing NULL values in that column.
  - Made the column `managerId` on table `Payment` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_managerId_fkey";

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_teamId_fkey";

-- AlterTable
ALTER TABLE "JudgeScore" ALTER COLUMN "competition" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Manager" ALTER COLUMN "updatedAt" DROP DEFAULT,
ALTER COLUMN "collegeName" DROP DEFAULT,
ALTER COLUMN "isActive" SET NOT NULL,
ALTER COLUMN "emailVerified" SET NOT NULL;

-- AlterTable
ALTER TABLE "Payment" ALTER COLUMN "teamId" DROP NOT NULL,
ALTER COLUMN "managerId" SET NOT NULL;

-- AlterTable
ALTER TABLE "Team" DROP COLUMN "lastEditTimestamp";

-- AlterTable
ALTER TABLE "TeamCompetition" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "JudgeScore_competition_idx" ON "JudgeScore"("competition");

-- CreateIndex
CREATE INDEX "Team_managerId_idx" ON "Team"("managerId");

-- CreateIndex
CREATE INDEX "TeamCompetition_teamId_idx" ON "TeamCompetition"("teamId");

-- CreateIndex
CREATE INDEX "TeamCompetition_competition_idx" ON "TeamCompetition"("competition");

-- CreateIndex
CREATE INDEX "TeamCompetition_paymentStatus_idx" ON "TeamCompetition"("paymentStatus");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "Manager"("id") ON DELETE CASCADE ON UPDATE CASCADE;
