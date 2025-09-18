/*
  Warnings:

  - You are about to drop the column `userId` on the `UserSubmission` table. All the data in the column will be lost.
  - Added the required column `authorId` to the `UserSubmission` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."UserSubmission" DROP COLUMN "userId",
ADD COLUMN     "authorId" TEXT NOT NULL,
ADD COLUMN     "questionnaireAnswers" JSONB;

-- AddForeignKey
ALTER TABLE "public"."UserSubmission" ADD CONSTRAINT "UserSubmission_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
