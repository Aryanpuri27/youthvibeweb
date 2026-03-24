-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "color" TEXT,
ADD COLUMN     "icon" TEXT,
ADD COLUMN     "posterUrl" TEXT,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "tagline" TEXT,
ADD COLUMN     "totalPrize" TEXT;

-- CreateTable
CREATE TABLE "SubEvent" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "tagline" TEXT,
    "description" TEXT,
    "posterUrl" TEXT,
    "rulebookUrl" TEXT,
    "minMembers" INTEGER NOT NULL DEFAULT 1,
    "maxMembers" INTEGER NOT NULL DEFAULT 10,
    "registrationFee" DOUBLE PRECISION NOT NULL DEFAULT 200,
    "prizePool" TEXT,
    "date" TIMESTAMP(3),
    "time" TEXT,
    "venue" TEXT,
    "coordinatorName" TEXT,
    "coordinatorPhone" TEXT,
    "guidelines" TEXT,
    "judgingCriteria" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SubEvent_eventId_idx" ON "SubEvent"("eventId");

-- CreateIndex
CREATE INDEX "SubEvent_isActive_idx" ON "SubEvent"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "SubEvent_eventId_slug_key" ON "SubEvent"("eventId", "slug");

-- CreateIndex
CREATE INDEX "Event_sortOrder_idx" ON "Event"("sortOrder");

-- AddForeignKey
ALTER TABLE "SubEvent" ADD CONSTRAINT "SubEvent_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
