-- Create Manager table
CREATE TABLE "Manager" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "whatsapp" TEXT,
    "gender" TEXT NOT NULL DEFAULT 'male',
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Manager_pkey" PRIMARY KEY ("id")
);

-- Create unique index for Manager email
CREATE UNIQUE INDEX "Manager_email_key" ON "Manager"("email");

-- Create TeamCompetition junction table
CREATE TABLE "TeamCompetition" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "competition" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "paymentStatus" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamCompetition_pkey" PRIMARY KEY ("id")
);

-- Create unique index for TeamCompetition
CREATE UNIQUE INDEX "TeamCompetition_teamId_competition_key" ON "TeamCompetition"("teamId", "competition");

-- Step 1: Create managers from existing team leaders
INSERT INTO "Manager" ("id", "name", "email", "phone", "whatsapp", "gender", "password", "createdAt", "updatedAt")
SELECT 
    gen_random_uuid()::text,
    "leaderName",
    "leaderEmail",
    "leaderPhone",
    "leaderWhatsapp",
    COALESCE("gender", 'male'),
    '$2a$10$defaultpasswordhash1234567890123456789012345678', -- Placeholder hash, users need to reset
    "createdAt",
    "updatedAt"
FROM "Team"
WHERE "leaderEmail" IS NOT NULL
ON CONFLICT ("email") DO NOTHING;

-- Step 2: Add managerId column as nullable first
ALTER TABLE "Team" ADD COLUMN "managerId" TEXT;

-- Step 3: Update existing teams to link to their managers
UPDATE "Team" t
SET "managerId" = m."id"
FROM "Manager" m
WHERE t."leaderEmail" = m."email";

-- Step 4: Create TeamCompetition entries for existing teams
INSERT INTO "TeamCompetition" ("id", "teamId", "competition", "amount", "paymentStatus", "createdAt")
SELECT 
    gen_random_uuid()::text,
    "id",
    "competition",
    0,
    CASE WHEN "paymentStatus"::text = 'SUCCESS' THEN 'paid' ELSE 'pending' END,
    "createdAt"
FROM "Team"
WHERE "competition" IS NOT NULL;

-- Step 5: Make managerId required (after data is migrated)
ALTER TABLE "Team" ALTER COLUMN "managerId" SET NOT NULL;

-- Step 6: Drop old columns from Team (drop indexes first)
DROP INDEX IF EXISTS "Team_competition_idx";
DROP INDEX IF EXISTS "Team_leaderEmail_competition_key";

ALTER TABLE "Team" DROP COLUMN IF EXISTS "leaderName";
ALTER TABLE "Team" DROP COLUMN IF EXISTS "leaderEmail";
ALTER TABLE "Team" DROP COLUMN IF EXISTS "leaderPhone";
ALTER TABLE "Team" DROP COLUMN IF EXISTS "leaderWhatsapp";
ALTER TABLE "Team" DROP COLUMN IF EXISTS "gender";
ALTER TABLE "Team" DROP COLUMN IF EXISTS "collegeName";
ALTER TABLE "Team" DROP COLUMN IF EXISTS "bonafideUrl";
ALTER TABLE "Team" DROP COLUMN IF EXISTS "idCardUrl";
ALTER TABLE "Team" DROP COLUMN IF EXISTS "competition";
ALTER TABLE "Team" DROP COLUMN IF EXISTS "paymentStatus";

-- Add foreign keys
ALTER TABLE "Team" ADD CONSTRAINT "Team_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "Manager"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeamCompetition" ADD CONSTRAINT "TeamCompetition_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Create unique constraint for team name per manager
CREATE UNIQUE INDEX "Team_managerId_teamName_key" ON "Team"("managerId", "teamName");

-- Add competition column to JudgeScore
ALTER TABLE "JudgeScore" ADD COLUMN "competition" TEXT NOT NULL DEFAULT 'general';

-- Update JudgeScore unique constraint
DROP INDEX IF EXISTS "JudgeScore_teamId_judgeId_round_key";
CREATE UNIQUE INDEX "JudgeScore_teamId_judgeId_competition_round_key" ON "JudgeScore"("teamId", "judgeId", "competition", "round");

-- Update Payment table - add competitionIds column
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "competitionIds" TEXT[];
