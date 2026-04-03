import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { db } from '../lib/db';

const createRecordSchema = z.object({
  amount: z.number().positive(),
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.string().min(1),
  date: z.string().datetime(), // ISO datetime string expected
  description: z.string().optional(),
});

const updateRecordSchema = createRecordSchema.partial();

const querySchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  category: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
});

export const createRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createRecordSchema.parse(req.body);
    const userId = req.user!.id;

    const record = await db.financialRecord.create({
      data: {
        ...data,
        userId,
      },
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
};

export const getRecords = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10 } = querySchema.parse(req.query);

    const where: any = {};
    if (type) where.type = type;
    if (category) where.category = category;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      db.financialRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { date: 'desc' },
      }),
      db.financialRecord.count({ where }),
    ]);

    res.json({
      data: records,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getRecordById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const record = await db.financialRecord.findUnique({ where: { id } });

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json(record);
  } catch (err) {
    next(err);
  }
};

export const updateRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const data = updateRecordSchema.parse(req.body);

    const record = await db.financialRecord.update({
      where: { id },
      data,
    });

    res.json(record);
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2025') {
       return res.status(404).json({ error: 'Record not found' });
    }
    next(err);
  }
};

export const deleteRecord = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    await db.financialRecord.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2025') {
       return res.status(404).json({ error: 'Record not found' });
    }
    next(err);
  }
};
