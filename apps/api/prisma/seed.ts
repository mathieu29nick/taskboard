
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = [
    {
      name: 'Alice Martin',
      email: 'alice@example.com',
    },
    {
      name: 'Thomas Bernard',
      email: 'thomas@example.com',
    },
    {
      name: 'Sarah Dupont',
      email: 'sarah@example.com',
    },
    {
      name: 'Lucas Robert',
      email: 'lucas@example.com',
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: user,
    });
  }

  console.log('Database seeded successfully.');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
