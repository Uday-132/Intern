import { Request, Response, NextFunction } from 'express';
import { db } from '../lib/db';

export const getSummaryStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const aggregations = await db.financialRecord.groupBy({
      by: ['type'],
      _sum: {
        amount: true,
      },
    });

    let totalIncome = 0;
    let totalExpenses = 0;

    aggregations.forEach((agg: any) => {
      if (agg.type === 'INCOME') totalIncome = agg._sum.amount || 0;
      if (agg.type === 'EXPENSE') totalExpenses = agg._sum.amount || 0;
    });

    const netBalance = totalIncome - totalExpenses;

    res.json({
      totalIncome,
      totalExpenses,
      netBalance,
    });
  } catch (err) {
    next(err);
  }
};

export const getCategoryTotals = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const type = req.query.type as string | undefined;

    const where = type ? { type } : {};

    const categoryGroups = await db.financialRecord.groupBy({
      by: ['category', 'type'],
      where,
      _sum: {
        amount: true,
      },
      orderBy: {
        _sum: {
          amount: 'desc',
        },
      },
    });

    const formatted = categoryGroups.map((cat: any) => ({
      category: cat.category,
      type: cat.type,
      total: cat._sum.amount || 0,
    }));

    res.json(formatted);
  } catch (err) {
    next(err);
  }
};

export const getRecentActivity = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const records = await db.financialRecord.findMany({
      orderBy: {
        date: 'desc',
      },
      take: 10,
    });

    res.json(records);
  } catch (err) {
    next(err);
  }
};
