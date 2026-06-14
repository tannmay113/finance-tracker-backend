import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password123!', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@finance-tracker.com' },
    update: {},
    create: {
      name: 'Demo User',
      email: 'demo@finance-tracker.com',
      password,
      isVerified: true,
      role: 'USER',
      settings: { create: { currency: 'USD', theme: 'system' } },
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@finance-tracker.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@finance-tracker.com',
      password,
      isVerified: true,
      role: 'ADMIN',
      settings: { create: {} },
    },
  });

  const account = await prisma.account.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'Main Bank',
      type: 'BANK',
      balance: 5000,
      userId: user.id,
    },
  });

  const categories = await Promise.all(
    [
      { name: 'Salary', type: 'INCOME' as const },
      { name: 'Food', type: 'EXPENSE' as const },
      { name: 'Transport', type: 'EXPENSE' as const },
      { name: 'Shopping', type: 'EXPENSE' as const },
      { name: 'Bills', type: 'EXPENSE' as const },
    ].map((cat) =>
      prisma.category.upsert({
        where: { userId_name_type: { userId: user.id, name: cat.name, type: cat.type } },
        update: {},
        create: { ...cat, userId: user.id },
      }),
    ),
  );

  const salaryCat = categories.find((c) => c.name === 'Salary')!;
  const foodCat = categories.find((c) => c.name === 'Food')!;

  await prisma.transaction.createMany({
    data: [
      {
        amount: 5000,
        description: 'Monthly Salary',
        date: new Date(),
        type: 'INCOME',
        accountId: account.id,
        categoryId: salaryCat.id,
        userId: user.id,
      },
      {
        amount: 45.5,
        description: 'Grocery Store',
        date: new Date(),
        type: 'EXPENSE',
        accountId: account.id,
        categoryId: foodCat.id,
        userId: user.id,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.budget.upsert({
    where: {
      userId_categoryId_month_year: {
        userId: user.id,
        categoryId: foodCat.id,
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
      },
    },
    update: {},
    create: {
      name: 'Food Budget',
      amount: 500,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      categoryId: foodCat.id,
      userId: user.id,
    },
  });

  await prisma.goal.create({
    data: {
      name: 'Emergency Fund',
      targetAmount: 10000,
      savedAmount: 2500,
      targetDate: new Date(new Date().getFullYear() + 1, 0, 1),
      userId: user.id,
    },
  });

  console.log('Seed completed:', { user: user.email, admin: admin.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
