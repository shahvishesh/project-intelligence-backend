import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  PermissionScope,
} from "../src/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const permissions = [
  {
    name: "ORGANIZATION_VIEW",
    scope: PermissionScope.SYSTEM,
  },
  {
    name: "ORGANIZATION_UPDATE",
    scope: PermissionScope.SYSTEM,
  },
  {
    name: "MEMBER_VIEW",
    scope: PermissionScope.SYSTEM,
  },
  {
    name: "MEMBER_INVITE",
    scope: PermissionScope.SYSTEM,
  },
  {
    name: "PROJECT_CREATE",
    scope: PermissionScope.SYSTEM,
  },
  {
    name: "PROJECT_VIEW",
    scope: PermissionScope.PROJECT,
  },
  {
    name: "PROJECT_UPDATE",
    scope: PermissionScope.PROJECT,
  },
  {
    name: "PROJECT_DELETE",
    scope: PermissionScope.PROJECT,
  },
];

const roles = [
  "SYSTEM_ADMIN",
  "ORG_ADMIN",
  "ORG_MEMBER",
];

const rolePermissions: Record<string, string[]> = {
  SYSTEM_ADMIN: [
    "ORGANIZATION_VIEW",
    "ORGANIZATION_UPDATE",
    "MEMBER_VIEW",
    "MEMBER_INVITE",
    "PROJECT_CREATE",
  ],

  ORG_ADMIN: [
    "ORGANIZATION_VIEW",
    "MEMBER_VIEW",
    "MEMBER_INVITE",
    "PROJECT_CREATE",
  ],

  ORG_MEMBER: [
    "ORGANIZATION_VIEW",
  ],
};

async function main() {
  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: {
        name: permission.name,
      },
      update: {
        scope: permission.scope,
      },
      create: permission,
    });
  }

  for (const role of roles) {
    await prisma.systemRole.upsert({
      where: {
        name: role,
      },
      update: {},
      create: {
        name: role,
      },
    });
  }

  for (const [roleName, permissionNames] of Object.entries(rolePermissions)) {
    const role = await prisma.systemRole.findUniqueOrThrow({
      where: {
        name: roleName,
      },
    });

    for (const permissionName of permissionNames) {
      const permission = await prisma.permission.findUniqueOrThrow({
        where: {
          name: permissionName,
        },
      });

      await prisma.systemRolePermission.upsert({
        where: {
          systemRoleId_permissionId: {
            systemRoleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          systemRoleId: role.id,
          permissionId: permission.id,
        },
      });
    }
  }

  console.log("Database seeded successfully.");
}

main()
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });