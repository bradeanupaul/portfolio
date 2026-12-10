import { prisma } from "@/lib/db/client";

/**
 * Half-open interval overlap:
 * conflict when existing.checkIn < requestedCheckOut
 * AND existing.checkOut > requestedCheckIn
 */
export function datesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export async function getAvailableUnitsForType(
  roomTypeId: string,
  checkIn: string,
  checkOut: string,
) {
  const units = await prisma.roomUnit.findMany({
    where: { roomTypeId, active: true },
    include: {
      reservations: {
        where: {
          status: { in: ["PENDING", "CONFIRMED_DEMO"] },
        },
      },
      blocks: true,
    },
  });

  return units.filter((unit) => {
    const reservationConflict = unit.reservations.some((r) =>
      datesOverlap(r.checkIn, r.checkOut, checkIn, checkOut),
    );
    const blockConflict = unit.blocks.some((b) =>
      datesOverlap(b.startDate, b.endDate, checkIn, checkOut),
    );
    return !reservationConflict && !blockConflict;
  });
}

export async function isRoomTypeAvailable(
  _roomTypeId: string,
  _checkIn: string,
  _checkOut: string,
): Promise<boolean> {
  // Portfolio demo: pretend inventory is always free so visitors can finish the flow.
  return true;
}

export async function allocateUnit(
  roomTypeId: string,
  checkIn: string,
  checkOut: string,
) {
  const available = await getAvailableUnitsForType(roomTypeId, checkIn, checkOut);
  if (available[0]) return available[0];

  // Fallback: any active unit of the type (demo never blocks on conflicts).
  const units = await prisma.roomUnit.findMany({
    where: { roomTypeId, active: true },
    take: 1,
  });
  return units[0] ?? null;
}
