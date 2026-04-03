import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { db } from '../lib/db';

const updateUserSchema = z.object({
  role: z.enum(['VIEWER', 'ANALYST', 'ADMIN']).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await db.user.findMany({
      select: { id: true, email: true, role: true, status: true, createdAt: true },
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const data = updateUserSchema.parse(req.body);

    const user = await db.user.update({
      where: { id },
      data,
      select: { id: true, email: true, role: true, status: true },
    });

    res.json(user);
  } catch (err) {
    // Handling Prisma not found error
    if (err && typeof err === 'object' && 'code' in err && err.code === 'P2025') {
       return res.status(404).json({ error: 'User not found' });
    }
    next(err);
  }
};
