/*
  Warnings:

  - You are about to drop the column `markdownContent` on the `Note` table. All the data in the column will be lost.
  - Added the required column `canvasContent` to the `Note` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Note" DROP COLUMN "markdownContent",
ADD COLUMN     "canvasContent" JSONB NOT NULL;
