-- Add missing columns to Manager with defaults
ALTER TABLE "Manager" ADD COLUMN IF NOT EXISTS "collegeName" TEXT DEFAULT 'Unknown';
ALTER TABLE "Manager" ADD COLUMN IF NOT EXISTS "idCardUrl" TEXT;
ALTER TABLE "Manager" ADD COLUMN IF NOT EXISTS "bonafideUrl" TEXT;
ALTER TABLE "Manager" ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN DEFAULT true;
ALTER TABLE "Manager" ADD COLUMN IF NOT EXISTS "emailVerified" BOOLEAN DEFAULT false;

-- Update Manager to make collegeName required after setting default
UPDATE "Manager" SET "collegeName" = 'Unknown' WHERE "collegeName" IS NULL;
ALTER TABLE "Manager" ALTER COLUMN "collegeName" SET NOT NULL;

-- Add missing columns to TeamCompetition with defaults
ALTER TABLE "TeamCompetition" ADD COLUMN IF NOT EXISTS "performanceTitle" TEXT;
ALTER TABLE "TeamCompetition" ADD COLUMN IF NOT EXISTS "performanceType" TEXT;
ALTER TABLE "TeamCompetition" ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;
UPDATE "TeamCompetition" SET "updatedAt" = CURRENT_TIMESTAMP WHERE "updatedAt" IS NULL;
ALTER TABLE "TeamCompetition" ALTER COLUMN "updatedAt" SET NOT NULL;

-- Change TeamCompetition paymentStatus to use PaymentStatus enum
-- First drop the default
ALTER TABLE "TeamCompetition" ALTER COLUMN "paymentStatus" DROP DEFAULT;

-- Update the values to match the enum
UPDATE "TeamCompetition" SET "paymentStatus" = 'PENDING' WHERE "paymentStatus" = 'pending';
UPDATE "TeamCompetition" SET "paymentStatus" = 'SUCCESS' WHERE "paymentStatus" = 'paid';

-- Alter column type to use enum
ALTER TABLE "TeamCompetition" 
ALTER COLUMN "paymentStatus" TYPE "PaymentStatus" 
USING "paymentStatus"::"PaymentStatus";

-- Re-add the default with proper enum type
ALTER TABLE "TeamCompetition" ALTER COLUMN "paymentStatus" SET DEFAULT 'PENDING'::"PaymentStatus";

-- Create indexes on Manager
CREATE INDEX IF NOT EXISTS "Manager_email_idx" ON "Manager"("email");
CREATE INDEX IF NOT EXISTS "Manager_collegeName_idx" ON "Manager"("collegeName");

-- Add managerId to Payment table for manager reference
ALTER TABLE "Payment" ADD COLUMN IF NOT EXISTS "managerId" TEXT;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_managerId_fkey" 
FOREIGN KEY ("managerId") REFERENCES "Manager"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Create index on Payment.managerId
CREATE INDEX IF NOT EXISTS "Payment_managerId_idx" ON "Payment"("managerId");
