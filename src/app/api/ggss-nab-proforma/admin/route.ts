import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import { checkRateLimit, getClientIdentifier } from '@/app/lib/rateLimit';
import {
  LAST_UPDATED_COL_INDEX,
  NAB_DATA_START_ROW,
  PID_COL_INDEX,
  countMissingFields,
  getMissingFieldLabels,
  getNabSheetRows,
  verifyNabAdminPassword,
} from '@/app/lib/nabProforma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string; action?: 'status' | 'export' };
    const password = String(body.password ?? '');
    const action = body.action === 'export' ? 'export' : 'status';

    const ip = getClientIdentifier(request);
    const rl = checkRateLimit(`nab-admin:${ip}`, 12, 300);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many admin attempts. Please wait ${rl.retryAfterSeconds} seconds.`,
        },
        { status: 429 }
      );
    }

    if (!password || !verifyNabAdminPassword(password)) {
      return NextResponse.json({ success: false, message: 'Incorrect admin password.' }, { status: 401 });
    }

    const { rows } = await getNabSheetRows();

    if (action === 'export') {
      const exportRows = rows.map((r) => Array.from({ length: 22 }, (_, i) => String(r[i] ?? '').trim()));
      const ws = XLSX.utils.aoa_to_sheet(exportRows);
      ws['!cols'] = [
        { wch: 7 },
        { wch: 24 },
        { wch: 26 },
        { wch: 18 },
        { wch: 13 },
        { wch: 24 },
        { wch: 11 },
        { wch: 14 },
        { wch: 13 },
        { wch: 13 },
        { wch: 24 },
        { wch: 28 },
        { wch: 14 },
        { wch: 13 },
        { wch: 13 },
        { wch: 32 },
        { wch: 12 },
        { wch: 36 },
        { wch: 15 },
        { wch: 18 },
        { wch: 18 },
        { wch: 36 },
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': 'attachment; filename="Proforma_NAB_new_Updated.xlsx"',
          'Cache-Control': 'no-store',
        },
      });
    }

    const staff = [];
    let updatedCount = 0;
    let completeCount = 0;

    for (let i = NAB_DATA_START_ROW - 1; i < rows.length; i += 1) {
      const row = rows[i] || [];
      const name = String(row[1] ?? '').trim();
      if (!name) continue;
      const missingCount = countMissingFields(row);
      const missingFields = getMissingFieldLabels(row);
      const lastUpdated = String(row[LAST_UPDATED_COL_INDEX] ?? '').trim();
      if (lastUpdated) updatedCount += 1;
      if (missingCount === 0) completeCount += 1;

      staff.push({
        srNo: String(row[0] ?? '').trim(),
        name,
        pid: String(row[PID_COL_INDEX] ?? '').trim(),
        missingCount,
        missingFields,
        lastUpdated,
      });
    }

    return NextResponse.json({
      success: true,
      summary: {
        total: staff.length,
        updatedCount,
        pendingCount: staff.length - updatedCount,
        completeCount,
      },
      staff,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Admin request failed.';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
