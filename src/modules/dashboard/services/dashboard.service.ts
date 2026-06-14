import { FastifyInstance } from 'fastify';

export class DashboardService {
  constructor(private app: FastifyInstance) {}

  async getOverview(userId: string) {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [
      balanceAgg,
      totalIncome,
      totalExpense,
      monthlyIncome,
      monthlyExpense,
      recentTransactions,
      expenseByCategory,
      incomeTrend,
      goals,
      budgets,
    ] = await Promise.all([
      this.app.prisma.account.aggregate({ where: { userId }, _sum: { balance: true } }),
      this.app.prisma.transaction.aggregate({ where: { userId, type: 'INCOME' }, _sum: { amount: true } }),
      this.app.prisma.transaction.aggregate({ where: { userId, type: 'EXPENSE' }, _sum: { amount: true } }),
      this.app.prisma.transaction.aggregate({
        where: { userId, type: 'INCOME', date: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true },
      }),
      this.app.prisma.transaction.aggregate({
        where: { userId, type: 'EXPENSE', date: { gte: monthStart, lte: monthEnd } },
        _sum: { amount: true },
      }),
      this.app.prisma.transaction.findMany({
        where: { userId },
        take: 10,
        orderBy: { date: 'desc' },
        include: { account: true, category: true },
      }),
      this.app.prisma.transaction.groupBy({
        by: ['categoryId'],
        where: { userId, type: 'EXPENSE', date: { gte: monthStart, lte: monthEnd }, categoryId: { not: null } },
        _sum: { amount: true },
      }),
      this.getMonthlyTrend(userId, 'INCOME', now.getFullYear()),
      this.app.prisma.goal.findMany({ where: { userId, status: 'ACTIVE' }, take: 5 }),
      this.getBudgetUsage(userId, now.getMonth() + 1, now.getFullYear()),
    ]);

    const income = Number(totalIncome._sum.amount ?? 0);
    const expense = Number(totalExpense._sum.amount ?? 0);
    const categories = await this.app.prisma.category.findMany({ where: { userId } });
    const catMap = new Map(categories.map((c) => [c.id, c.name]));

    return {
      currentBalance: Number(balanceAgg._sum.balance ?? 0),
      totalIncome: income,
      totalExpense: expense,
      savings: income - expense,
      monthlyIncome: Number(monthlyIncome._sum.amount ?? 0),
      monthlyExpense: Number(monthlyExpense._sum.amount ?? 0),
      recentTransactions,
      expenseByCategory: expenseByCategory.map((e) => ({
        categoryId: e.categoryId,
        categoryName: catMap.get(e.categoryId!) ?? 'Uncategorized',
        amount: Number(e._sum.amount ?? 0),
      })),
      incomeTrend,
      goalProgress: goals.map((g) => ({
        ...g,
        targetAmount: Number(g.targetAmount),
        savedAmount: Number(g.savedAmount),
        percentComplete: Number(g.targetAmount) > 0
          ? Math.min((Number(g.savedAmount) / Number(g.targetAmount)) * 100, 100)
          : 0,
      })),
      budgetUsage: budgets,
    };
  }

  private async getMonthlyTrend(userId: string, type: 'INCOME' | 'EXPENSE', year: number) {
    const results = await this.app.prisma.$queryRaw<{ month: number; total: number }[]>`
      SELECT EXTRACT(MONTH FROM date)::int as month, COALESCE(SUM(amount), 0)::float as total
      FROM transactions
      WHERE user_id = ${userId}::uuid AND type = ${type}::"TransactionType"
        AND EXTRACT(YEAR FROM date) = ${year}
      GROUP BY EXTRACT(MONTH FROM date)
      ORDER BY month
    `;
    return Array.from({ length: 12 }, (_, i) => {
      const found = results.find((r) => r.month === i + 1);
      return { month: i + 1, amount: found ? Number(found.total) : 0 };
    });
  }

  private async getBudgetUsage(userId: string, month: number, year: number) {
    const budgets = await this.app.prisma.budget.findMany({
      where: { userId, month, year },
      include: { category: true },
    });

    return Promise.all(
      budgets.map(async (b) => {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);
        const spent = await this.app.prisma.transaction.aggregate({
          where: {
            userId,
            categoryId: b.categoryId,
            type: 'EXPENSE',
            date: { gte: startDate, lte: endDate },
          },
          _sum: { amount: true },
        });
        const spentAmount = Number(spent._sum.amount ?? 0);
        const budgetAmount = Number(b.amount);
        return {
          id: b.id,
          name: b.name,
          amount: budgetAmount,
          spent: spentAmount,
          percentUsed: budgetAmount > 0 ? (spentAmount / budgetAmount) * 100 : 0,
          category: b.category.name,
        };
      }),
    );
  }

  async getMonthlyReport(userId: string, month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const [income, expense, transactions] = await Promise.all([
      this.app.prisma.transaction.aggregate({
        where: { userId, type: 'INCOME', date: { gte: startDate, lte: endDate } },
        _sum: { amount: true },
      }),
      this.app.prisma.transaction.aggregate({
        where: { userId, type: 'EXPENSE', date: { gte: startDate, lte: endDate } },
        _sum: { amount: true },
      }),
      this.app.prisma.transaction.findMany({
        where: { userId, date: { gte: startDate, lte: endDate } },
        include: { category: true, account: true },
        orderBy: { date: 'desc' },
      }),
    ]);

    const inc = Number(income._sum.amount ?? 0);
    const exp = Number(expense._sum.amount ?? 0);

    return {
      month,
      year,
      income: inc,
      expense: exp,
      savings: inc - exp,
      savingsRate: inc > 0 ? ((inc - exp) / inc) * 100 : 0,
      transactions,
    };
  }

  async getYearlyReport(userId: string, year: number) {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);

    const [income, expense] = await Promise.all([
      this.app.prisma.transaction.aggregate({
        where: { userId, type: 'INCOME', date: { gte: startDate, lte: endDate } },
        _sum: { amount: true },
      }),
      this.app.prisma.transaction.aggregate({
        where: { userId, type: 'EXPENSE', date: { gte: startDate, lte: endDate } },
        _sum: { amount: true },
      }),
    ]);

    const incomeTrend = await this.getMonthlyTrend(userId, 'INCOME', year);
    const expenseTrend = await this.getMonthlyTrend(userId, 'EXPENSE', year);
    const inc = Number(income._sum.amount ?? 0);
    const exp = Number(expense._sum.amount ?? 0);

    return {
      year,
      totalIncome: inc,
      totalExpense: exp,
      savings: inc - exp,
      savingsRate: inc > 0 ? ((inc - exp) / inc) * 100 : 0,
      incomeTrend,
      expenseTrend,
    };
  }

  async getExpenseBreakdown(userId: string, month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const grouped = await this.app.prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { userId, type: 'EXPENSE', date: { gte: startDate, lte: endDate }, categoryId: { not: null } },
      _sum: { amount: true },
    });

    const categories = await this.app.prisma.category.findMany({ where: { userId } });
    const catMap = new Map(categories.map((c) => [c.id, c.name]));
    const total = grouped.reduce((sum, g) => sum + Number(g._sum.amount ?? 0), 0);

    return grouped.map((g) => ({
      categoryId: g.categoryId,
      categoryName: catMap.get(g.categoryId!) ?? 'Unknown',
      amount: Number(g._sum.amount ?? 0),
      percentage: total > 0 ? (Number(g._sum.amount ?? 0) / total) * 100 : 0,
    }));
  }

  async getSavingsRate(userId: string, month: number, year: number) {
    const report = await this.getMonthlyReport(userId, month, year);
    return { savingsRate: report.savingsRate, savings: report.savings, income: report.income };
  }

  async getFinancialScore(userId: string) {
    const overview = await this.getOverview(userId);
    const savingsRate = overview.totalIncome > 0
      ? ((overview.totalIncome - overview.totalExpense) / overview.totalIncome) * 100
      : 0;

    const budgetScore = overview.budgetUsage.length > 0
      ? overview.budgetUsage.filter((b) => b.percentUsed <= 100).length / overview.budgetUsage.length * 100
      : 50;

    const goalScore = overview.goalProgress.length > 0
      ? overview.goalProgress.reduce((sum, g) => sum + g.percentComplete, 0) / overview.goalProgress.length
      : 50;

    const score = Math.round(savingsRate * 0.4 + budgetScore * 0.3 + goalScore * 0.3);

    return {
      score: Math.min(Math.max(score, 0), 100),
      breakdown: { savingsRate, budgetScore, goalScore },
      rating: score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Improvement',
    };
  }
}
