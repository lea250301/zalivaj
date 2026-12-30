import { prisma } from '../prisma.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/httpError.js';
import { toDate, toDateStr, todayStr } from '../utils/dates.js';
import { canSeeProgress, summarizeProgress } from './task.service.js';

const include = {
  plants: { include: { plant: true } },
  owner: { select: { id: true, name: true } },
  sitter: { select: { id: true, name: true } },
};

// Oblika prošnje v odgovoru API: datumi kot "YYYY-MM-DD", rastline kot navaden seznam.
export function serialize(r) {
  return {
    id: r.id,
    startDate: toDateStr(r.startDate),
    endDate: toDateStr(r.endDate),
    location: r.location,
    note: r.note,
    status: r.status,
    owner: r.owner,
    sitter: r.sitter,
    plants: r.plants.map((rp) => rp.plant),
    createdAt: r.createdAt,
  };
}

export async function create(ownerId, { startDate, endDate, location, note, plantIds }) {
  if (startDate < todayStr()) throw badRequest('Začetni datum ne sme biti v preteklosti', { startDate: 'Datum je v preteklosti' });
  if (endDate < startDate) throw badRequest('Končni datum mora biti po začetnem', { endDate: 'Končni datum je pred začetnim' });

  const ids = [...new Set(plantIds)];
  const ownCount = await prisma.plant.count({ where: { id: { in: ids }, ownerId } });
  if (ownCount !== ids.length) throw badRequest('Izberete lahko le svoje rastline', { plantIds: 'Izberete lahko le svoje rastline' });

  const request = await prisma.sittingRequest.create({
    data: {
      ownerId,
      startDate: toDate(startDate),
      endDate: toDate(endDate),
      location,
      note,
      plants: { create: ids.map((plantId) => ({ plantId })) },
    },
    include,
  });
  return serialize(request);
}

// Ali se obdobje prošnje [startDate, endDate] prekriva z [from, to]. Manjkajoča meja pomeni neomejeno.
export function overlaps(startDate, endDate, from, to) {
  if (to && startDate > to) return false;
  if (from && endDate < from) return false;
  return true;
}

// Odprte prošnje drugih uporabnikov, z mojo morebitno prijavo. Neobvezni filtri: location, from, to (US-04).
export async function listOpen(userId, { location, from, to } = {}) {
  const where = { status: 'OPEN', ownerId: { not: userId } };
  if (location) where.location = { contains: location, mode: 'insensitive' };
  if (to) where.startDate = { lte: toDate(to) };
  if (from) where.endDate = { gte: toDate(from) };
  const rows = await prisma.sittingRequest.findMany({
    where,
    include: { ...include, applications: { where: { sitterId: userId } } },
    orderBy: { startDate: 'asc' },
  });
  return rows.map((r) => ({ ...serialize(r), myApplication: r.applications[0] || null }));
}

export async function listOwn(ownerId) {
  const rows = await prisma.sittingRequest.findMany({ where: { ownerId }, include, orderBy: { startDate: 'desc' } });
  return rows.map(serialize);
}

// Prošnjo vidijo lastnik, sprejeti varuh, odprto prošnjo pa tudi drugi uporabniki.
export async function getVisible(id, user) {
  const r = await prisma.sittingRequest.findUnique({
    where: { id },
    include: { ...include, applications: { where: { sitterId: user.id } } },
  });
  if (!r) throw notFound('Prošnja ne obstaja');
  const allowed = r.ownerId === user.id || r.sitterId === user.id || r.status === 'OPEN';
  if (!allowed) throw forbidden();
  const isOwner = r.ownerId === user.id;
  const tasks = canSeeProgress(r, user.id)
    ? await prisma.wateringTask.findMany({ where: { requestId: id }, select: { status: true, dueDate: true } })
    : [];
  return {
    request: {
      ...serialize(r),
      myApplication: r.applications[0] || null,
      canCancel: isOwner && cancelBlocker(r, todayStr()) === null,
      progress: summarizeProgress(tasks, todayStr()),
    },
    isOwner,
  };
}

// Razlog, zakaj prošnje ni mogoče preklicati, ali null, če je preklic mogoč (US-13).
// Preklic je mogoč le pri statusu OPEN ali ACTIVE in le pred začetnim datumom. Izpeljana vrednost, ne shranjuje se (ADR-0007).
export function cancelBlocker(request, today) {
  if (request.status !== 'OPEN' && request.status !== 'ACTIVE') return 'Prekličete lahko le odprto ali aktivno prošnjo';
  if (today >= toDateStr(request.startDate)) return 'Prošnje ni mogoče preklicati, ker je varstvo že začeto';
  return null;
}

// Preklic prošnje: status CANCELLED, čakajoče prijave REJECTED, opravila izbrisana – vse v eni transakciji (ADR-0006).
export async function cancel(requestId, ownerId) {
  const request = await prisma.sittingRequest.findUnique({ where: { id: requestId } });
  if (!request) throw notFound('Prošnja ne obstaja');
  if (request.ownerId !== ownerId) throw forbidden();
  const blocker = cancelBlocker(request, todayStr());
  if (blocker) throw conflict(blocker);

  return prisma.$transaction(async (tx) => {
    // Pogoj statusa prepreči dvojni preklic ali preklic hkrati s sprejemom varuha.
    const updated = await tx.sittingRequest.updateMany({
      where: { id: requestId, status: request.status },
      data: { status: 'CANCELLED' },
    });
    if (updated.count === 0) throw conflict('Stanje prošnje se je medtem spremenilo');

    await tx.application.updateMany({ where: { requestId, status: 'PENDING' }, data: { status: 'REJECTED' } });
    const deleted = await tx.wateringTask.deleteMany({ where: { requestId } });
    return { requestId, status: 'CANCELLED', tasksDeleted: deleted.count };
  });
}
