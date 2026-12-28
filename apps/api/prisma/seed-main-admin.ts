import 'dotenv/config';
import { PrismaClient, UserRole } from '@prisma/client';
import { hashPassword } from 'better-auth/crypto';

const MAIN_ADMIN_EMAIL = 'agrochord@gmail.com';
const MAIN_ADMIN_PASSWORD = process.env.MAIN_ADMIN_PASSWORD || 'agrochord@admin1';
const MAIN_ADMIN_NAME = 'Agrochord Admin';

async function provisionMainAdmin(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    const passwordHash = await hashPassword(MAIN_ADMIN_PASSWORD);

    const existingUser = await prisma.user.findUnique({
      where: { email: MAIN_ADMIN_EMAIL },
      include: { accounts: true },
    });

    const userRecord = existingUser
      ? await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            role: UserRole.ADMIN,
            emailVerified: true,
            isActive: true,
          },
        })
      : await prisma.user.create({
          data: {
            email: MAIN_ADMIN_EMAIL,
            name: MAIN_ADMIN_NAME,
            firstName: 'Agrochord',
            lastName: 'Admin',
            role: UserRole.ADMIN,
            emailVerified: true,
            isActive: true,
          },
        });

    const credentialAccount = existingUser?.accounts.find(
      (account) => account.providerId === 'credential',
    );

    if (credentialAccount) {
      await prisma.account.update({
        where: { id: credentialAccount.id },
        data: { password: passwordHash },
      });
    } else {
      await prisma.account.create({
        data: {
          id: `cred-${userRecord.id}`,
          accountId: userRecord.id,
          providerId: 'credential',
          userId: userRecord.id,
          password: passwordHash,
        },
      });
    }

    await prisma.wallet.upsert({
      where: { userId: userRecord.id },
      update: {},
      create: {
        userId: userRecord.id,
        currency: 'NGN',
        availableBalanceKobo: 0n,
        lockedBalanceKobo: 0n,
      },
    });

    console.log(`Main Admin ready: ${MAIN_ADMIN_EMAIL} (role=${userRecord.role})`);
  } finally {
    await prisma.$disconnect();
  }
}

provisionMainAdmin().catch((error: unknown) => {
  console.error('Failed to provision Main Admin:', error);
  process.exit(1);
});
