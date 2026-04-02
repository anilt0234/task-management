import { Response } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  status: z.enum(['pending', 'in_progress', 'completed']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueDate: z.string().optional().nullable(),
});

const updateTaskSchema = createTaskSchema.partial();

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.userId;

  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 10));
  const skip = (page - 1) * limit;

  const status = req.query.status as string | undefined;
  const priority = req.query.priority as string | undefined;
  const search = req.query.search as string | undefined;

  const where: Record<string, unknown> = { userId };
  if (status && ['pending', 'in_progress', 'completed'].includes(status)) {
    where.status = status;
  }
  if (priority && ['low', 'medium', 'high'].includes(priority)) {
    where.priority = priority;
  }
  if (search?.trim()) {
    where.title = { contains: search.trim() };
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.task.count({ where }),
  ]);

  res.json({
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
      hasPrev: page > 1,
    },
  });
};

export const getTaskById = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const taskId = parseInt(req.params.id);

  if (isNaN(taskId)) {
    res.status(400).json({ error: 'Invalid task ID' });
    return;
  }

  const task = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!task) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  res.json(task);
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.userId;

  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0].message });
    return;
  }

  const { title, description, status, priority, dueDate } = parsed.data;

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: status || 'pending',
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : null,
      userId,
    },
  });

  res.status(201).json(task);
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const taskId = parseInt(req.params.id);

  if (isNaN(taskId)) {
    res.status(400).json({ error: 'Invalid task ID' });
    return;
  }

  const existingTask = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!existingTask) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.errors[0].message });
    return;
  }

  const { title, description, status, priority, dueDate } = parsed.data;

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(status !== undefined && { status }),
      ...(priority !== undefined && { priority }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
    },
  });

  res.json(task);
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const taskId = parseInt(req.params.id);

  if (isNaN(taskId)) {
    res.status(400).json({ error: 'Invalid task ID' });
    return;
  }

  const existingTask = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!existingTask) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  await prisma.task.delete({ where: { id: taskId } });
  res.json({ message: 'Task deleted successfully' });
};

export const toggleTask = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user!.userId;
  const taskId = parseInt(req.params.id);

  if (isNaN(taskId)) {
    res.status(400).json({ error: 'Invalid task ID' });
    return;
  }

  const existingTask = await prisma.task.findFirst({ where: { id: taskId, userId } });
  if (!existingTask) {
    res.status(404).json({ error: 'Task not found' });
    return;
  }

  const newStatus = existingTask.status === 'completed' ? 'pending' : 'completed';

  const task = await prisma.task.update({
    where: { id: taskId },
    data: { status: newStatus },
  });

  res.json(task);
};
