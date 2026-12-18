import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier } from '@/app/lib/rateLimit';
import {
  LAST_UPDATED_COL_INDEX,
  NAB_DATA_START_ROW,
  NAB_FIELDS,
  PID_COL_INDEX,
  countMissingFields,
  createNabToken,
  formatPktTimestamp,
  getDirectoryList,
  getNabSheetRows,
  hashPid,
  rowToRecordMap,
  safeEqual,
  saveNabRow,
  verifyNabToken,
} from '@/app/lib/nabProforma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { rows } = await getNabSheetRows();
    const items = getDirectoryList(rows);
    return NextResponse.json({
      success: true,
      items,
      totalStaff: items.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load NAB Proforma directory.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { rowId?: string; pid?: string };
    const rowNumber = Number(body.rowId || 0);
    const pid = String(body.pid ?? '').trim();

    if (!Number.isInteger(rowNumber) || rowNumber < NAB_DATA_START_ROW || !pid) {
      return NextResponse.json(
        { success: false, message: 'Please select your name and enter your Personal Number (PID).' },
        { status: 400 }
      );
    }

    const ip = getClientIdentifier(request);
    const rl = checkRateLimit(`nab-unlock:${ip}:${rowNumber}`, 12, 300);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many login attempts. Please wait ${rl.retryAfterSeconds} seconds and try again.`,
        },
        { status: 429 }
      );
    }

    const { rows } = await getNabSheetRows();
    const row = rows[rowNumber - 1];
    if (!row || !String(row[1] ?? '').trim()) {
      return NextResponse.json({ success: false, message: 'Staff record not found.' }, { status: 404 });
    }

    const storedPid = String(row[PID_COL_INDEX] ?? '').trim();
    if (!storedPid || !safeEqual(storedPid, pid)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Incorrect Personal Number (PID). Please check your 8-digit PID and try again.',
        },
        { status: 401 }
      );
    }

    const record = rowToRecordMap(row);
    const lastUpdated = String(row[LAST_UPDATED_COL_INDEX] ?? '').trim();
    const verifyToken = createNabToken(rowNumber, storedPid);

    return NextResponse.json({
      success: true,
      record,
      fields: NAB_FIELDS,
      lastUpdated,
      missingCount: countMissingFields(row),
      verifyToken,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to unlock NAB Proforma.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      verifyToken?: string;
      updates?: Record<string, string>;
    };

    const token = String(body.verifyToken ?? '').trim();
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Session expired. Please unlock your proforma again.' },
        { status: 401 }
      );
    }

    const verified = verifyNabToken(token);
    if (!verified) {
      return NextResponse.json(
        { success: false, message: 'Session expired or invalid. Please unlock your proforma again.' },
        { status: 401 }
      );
    }

    const { spreadsheetId, rows } = await getNabSheetRows();
    const targetRow = rows[verified.rowNumber - 1];
    if (!targetRow || !String(targetRow[1] ?? '').trim()) {
      return NextResponse.json({ success: false, message: 'Staff record not found.' }, { status: 404 });
    }

    const storedPid = String(targetRow[PID_COL_INDEX] ?? '').trim();
    if (hashPid(storedPid) !== verified.pidHash) {
      return NextResponse.json(
        { success: false, message: 'Verification mismatch. Please unlock again.' },
        { status: 401 }
      );
    }

    const updates = body.updates ?? {};
    const values23 = Array.from({ length: 23 }, (_, idx) => String(targetRow[idx] ?? '').trim());

    for (const field of NAB_FIELDS) {
      if (field.locked) continue;
      if (Object.prototype.hasOwnProperty.call(updates, field.key)) {
        const cleaned = String(updates[field.key] ?? '')
          .replace(/[\r\n]+/g, ' ')
          .trim()
          .slice(0, 500);
        values23[field.index] = cleaned;
      }
    }

    const timestamp = formatPktTimestamp();
    values23[LAST_UPDATED_COL_INDEX] = timestamp;

    await saveNabRow(spreadsheetId, verified.rowNumber, values23);

    return NextResponse.json({
      success: true,
      record: rowToRecordMap(values23),
      lastUpdated: timestamp,
      missingCount: countMissingFields(values23),
      message: 'Your NAB Proforma has been saved successfully.',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to save NAB Proforma updates.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
