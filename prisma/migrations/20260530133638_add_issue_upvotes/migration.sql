-- CreateTable
CREATE TABLE "issue_upvotes" (
    "id" TEXT NOT NULL,
    "issueId" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "issue_upvotes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "issue_upvotes_memberId_idx" ON "issue_upvotes"("memberId");

-- CreateIndex
CREATE UNIQUE INDEX "issue_upvotes_issueId_memberId_key" ON "issue_upvotes"("issueId", "memberId");

-- AddForeignKey
ALTER TABLE "issue_upvotes" ADD CONSTRAINT "issue_upvotes_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_upvotes" ADD CONSTRAINT "issue_upvotes_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "members"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
