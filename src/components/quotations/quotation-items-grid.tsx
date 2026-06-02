'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { QUOTATION_UNITS } from '@/lib/constants';
import { lineTotal } from '@/lib/quotationCalc';
import { formatCurrency } from '@/lib/utils';
import type { QuotationLineInput } from '@/types/quotation.types';

const emptyLine = (): QuotationLineInput => ({
  description: '',
  quantity: 1,
  unit: 'EA',
  unitPrice: 0,
});

interface QuotationItemsGridProps {
  items: QuotationLineInput[];
  onChange: (items: QuotationLineInput[]) => void;
  disabled?: boolean;
}

export function QuotationItemsGrid({ items, onChange, disabled }: QuotationItemsGridProps) {
  const updateLine = (index: number, patch: Partial<QuotationLineInput>) => {
    const next = items.map((row, i) => (i === index ? { ...row, ...patch } : row));
    onChange(next);
  };

  const addLine = () => onChange([...items, emptyLine()]);

  const removeLine = (index: number) => {
    if (items.length <= 1) return;
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-muted-foreground">
              <th className="p-2 font-medium">Description</th>
              <th className="w-24 p-2 font-medium">Qty</th>
              <th className="w-28 p-2 font-medium">Unit</th>
              <th className="w-32 p-2 font-medium">Unit Price</th>
              <th className="w-32 p-2 text-right font-medium">Total</th>
              <th className="w-12 p-2" />
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <tr key={index} className="border-b">
                <td className="p-2">
                  <Input
                    value={item.description}
                    onChange={(e) => updateLine(index, { description: e.target.value })}
                    placeholder="Item description"
                    disabled={disabled}
                    required
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min={0}
                    step="0.001"
                    value={item.quantity}
                    onChange={(e) => updateLine(index, { quantity: Number(e.target.value) })}
                    disabled={disabled}
                  />
                </td>
                <td className="p-2">
                  <Select
                    value={item.unit}
                    onChange={(e) => updateLine(index, { unit: e.target.value })}
                    disabled={disabled}
                  >
                    {QUOTATION_UNITS.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </Select>
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => updateLine(index, { unitPrice: Number(e.target.value) })}
                    disabled={disabled}
                  />
                </td>
                <td className="p-2 text-right font-medium">{formatCurrency(lineTotal(item))}</td>
                <td className="p-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLine(index)}
                    disabled={disabled || items.length <= 1}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3 md:hidden">
        {items.map((item, index) => (
          <div key={index} className="rounded-lg border p-3 space-y-2">
            <Input
              value={item.description}
              onChange={(e) => updateLine(index, { description: e.target.value })}
              placeholder="Description"
              disabled={disabled}
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="number"
                min={0}
                value={item.quantity}
                onChange={(e) => updateLine(index, { quantity: Number(e.target.value) })}
                disabled={disabled}
              />
              <Select
                value={item.unit}
                onChange={(e) => updateLine(index, { unit: e.target.value })}
                disabled={disabled}
              >
                {QUOTATION_UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </Select>
            </div>
            <Input
              type="number"
              min={0}
              value={item.unitPrice}
              onChange={(e) => updateLine(index, { unitPrice: Number(e.target.value) })}
              disabled={disabled}
            />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Line total</span>
              <span className="font-medium">{formatCurrency(lineTotal(item))}</span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => removeLine(index)}
              disabled={disabled || items.length <= 1}
            >
              Remove line
            </Button>
          </div>
        ))}
      </div>

      <Button type="button" variant="outline" size="sm" onClick={addLine} disabled={disabled}>
        <Plus className="mr-1 h-4 w-4" />Add line item
      </Button>
    </div>
  );
}

export const defaultQuotationItems = (): QuotationLineInput[] => [emptyLine()];
