import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { checkId } from '../middleware/params.js';
import { validate } from '../middleware/validate.js';
import * as applicationService from '../services/application.service.js';
import * as requestService from '../services/request.service.js';
import * as taskService from '../services/task.service.js';
import { badRequest } from '../utils/httpError.js';

const router = Router();
router.use(requireAuth);
router.param('id', checkId);

const date = z
  .string({ required_error: 'Polje je obvezno' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Vnesite datum')
  .refine((s) => !Number.isNaN(Date.parse(s)), 'Neveljaven datum');

const requestSchema = z.object({
  startDate: date,
  endDate: date,
  location: z.string({ required_error: 'Polje je obvezno' }).trim().min(1, 'Polje je obvezno').max(150),
  note: z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? null : v), z.string().trim().max(500).nullable().optional()),
  plantIds: z
    .array(z.string().uuid('Neveljavna rastlina'), { required_error: 'Izberite vsaj eno rastlino' })
    .min(1, 'Izberite vsaj eno rastlino'),
});

router.post('/', validate(requestSchema), async (req, res) => {
  res.status(201).json(await requestService.create(req.user.id, req.body));
});

const applySchema = z.object({
  message: z.preprocess((v) => (typeof v === 'string' && v.trim() === '' ? null : v), z.string().trim().max(500).nullable().optional()),
});

// Filtri za brskanje po odprtih prošnjah (US-04); prazen niz pomeni "brez filtra".
const emptyToUndefined = (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
export const openQuerySchema = z
  .object({
    location: z.preprocess(emptyToUndefined, z.string().trim().max(150).optional()),
    from: z.preprocess(emptyToUndefined, date.optional()),
    to: z.preprocess(emptyToUndefined, date.optional()),
  })
  .refine((q) => !q.from || !q.to || q.to >= q.from, { message: 'Končni datum je pred začetnim', path: ['to'] });

router.get('/open', async (req, res) => {
  const result = openQuerySchema.safeParse(req.query);
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || 'query';
      if (!fields[key]) fields[key] = issue.message;
    }
    throw badRequest('Filtri niso veljavni', fields);
  }
  res.json(await requestService.listOpen(req.user.id, result.data));
});

router.get('/mine', async (req, res) => {
  res.json(await requestService.listOwn(req.user.id));
});

router.get('/:id', async (req, res) => {
  const { request, isOwner } = await requestService.getVisible(req.params.id, req.user);
  res.json({ ...request, isOwner });
});

router.patch('/:id/cancel', async (req, res) => {
  res.json(await requestService.cancel(req.params.id, req.user.id));
});

router.get('/:id/tasks', async (req, res) => {
  res.json(await taskService.listForRequest(req.params.id, req.user.id));
});

router.get('/:id/applications', async (req, res) => {
  res.json(await applicationService.listForRequest(req.params.id, req.user.id));
});

router.post('/:id/applications', validate(applySchema), async (req, res) => {
  res.status(201).json(await applicationService.apply(req.params.id, req.user.id, req.body.message));
});

export default router;
