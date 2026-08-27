-- CreateTable
CREATE TABLE "OrganizationInvitationRole" (
    "id" SERIAL NOT NULL,
    "invitationId" INTEGER NOT NULL,
    "systemRoleId" INTEGER NOT NULL,

    CONSTRAINT "OrganizationInvitationRole_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "OrganizationInvitationRole_invitationId_systemRoleId_key" ON "OrganizationInvitationRole"("invitationId", "systemRoleId");

-- AddForeignKey
ALTER TABLE "OrganizationInvitationRole" ADD CONSTRAINT "OrganizationInvitationRole_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "OrganizationInvitation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrganizationInvitationRole" ADD CONSTRAINT "OrganizationInvitationRole_systemRoleId_fkey" FOREIGN KEY ("systemRoleId") REFERENCES "SystemRole"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
