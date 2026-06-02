'use client';

import { FileDown, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportToExcel, exportToPdf } from '@/lib/exportReport';

interface ReportExportActionsProps {
  title: string;
  filename: string;
  headers: string[];
  rows: (string | number)[][];
  excelRows: Record<string, string | number>[];
}

export function ReportExportActions({ title, filename, headers, rows, excelRows }: ReportExportActionsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => exportToPdf(filename, title, headers, rows)}
        disabled={rows.length === 0}
      >
        <FileDown className="mr-1 h-4 w-4" />Export PDF
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => exportToExcel(filename, 'Report', excelRows)}
        disabled={excelRows.length === 0}
      >
        <FileSpreadsheet className="mr-1 h-4 w-4" />Export Excel
      </Button>
    </div>
  );
}
