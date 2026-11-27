'use client';

import { useState, useMemo } from 'react';
import { Plus, Trash2, GripVertical, AlertCircle, Minus } from 'lucide-react';
import { ArticleDto, PageSlotDto } from '@/types/cms';

export type BroadsheetSlotType = 'LeadBanner' | 'Feature' | 'StandardColumn' | 'SidebarBrief';

interface BroadsheetSlotBuilderProps {
  slots: PageSlotDto[];
  articles: ArticleDto[];
  onChange: (slots: PageSlotDto[]) => void;
  dir?: 'rtl' | 'ltr';
}

const COLUMNS = Array.from({ length: 6 }, (_, i) => i + 1);

const SLOT_TYPE_LABELS: Record<BroadsheetSlotType, string> = {
  LeadBanner: 'تیتر یک',
  Feature: 'گزارش ویژه',
  StandardColumn: 'معمولی',
  SidebarBrief: 'کوتاه',
};

/** Converts Western digits to Persian digits for RTL display */
function toFaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

/** Checks if [startA, startA + spanA - 1] overlaps with [startB, startB + spanB - 1] */
function rangesOverlap(startA: number, spanA: number, startB: number, spanB: number): boolean {
  const endA = startA + spanA - 1;
  const endB = startB + spanB - 1;
  return startA <= endB && startB <= endA;
}

/** Normalizes rowOrder values so rows stay sequential (1, 2, 3...) without empty gaps */
function normalizeRows(items: PageSlotDto[]): PageSlotDto[] {
  const uniqueRows = Array.from(new Set(items.map((s) => s.rowOrder))).sort((a, b) => a - b);
  const rowMap = new Map<number, number>();
  uniqueRows.forEach((oldRow, index) => rowMap.set(oldRow, index + 1));

  return items
    .map((s) => ({ ...s, rowOrder: rowMap.get(s.rowOrder) ?? 1 }))
    .sort((a, b) => a.rowOrder - b.rowOrder || a.columnStart - b.columnStart);
}

/** Generates a client-side string SlotId */
function generateSlotId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `slot-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function BroadsheetSlotBuilder({
  slots,
  articles,
  onChange,
  dir = 'rtl',
}: BroadsheetSlotBuilderProps) {
  const maxRow = useMemo(
    () => (slots.length > 0 ? Math.max(...slots.map((s) => s.rowOrder)) : 0),
    [slots]
  );

  const [selectedArticleId, setSelectedArticleId] = useState<string>(
    articles[0]?.id ? String(articles[0].id) : ''
  );
  const [targetRow, setTargetRow] = useState<number>(1);
  const [columnStart, setColumnStart] = useState<number>(1);
  const [columnSpan, setColumnSpan] = useState<number>(3);
  const [slotType, setSlotType] = useState<BroadsheetSlotType>('StandardColumn');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Drag-and-drop tracking (string SlotIds)
  const [draggedSlotId, setDraggedSlotId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<{ row: number; col: number } | null>(null);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);

  // Keep selectedArticleId valid if articles load asynchronously
  const effectiveArticleId = useMemo(() => {
    if (articles.some((a) => String(a.id) === selectedArticleId)) {
      return selectedArticleId;
    }
    return articles[0]?.id ? String(articles[0].id) : '';
  }, [articles, selectedArticleId]);

  const hasCollision = (
    row: number,
    start: number,
    span: number,
    ignoreSlotIds: string[] = []
  ): boolean => {
    if (start < 1 || start + span - 1 > 6) return true;
    return slots.some(
      (s) =>
        s.rowOrder === row &&
        !ignoreSlotIds.includes(String(s.slotId)) &&
        rangesOverlap(start, span, s.columnStart, s.columnSpan)
    );
  };

  const findFirstAvailableStart = (
    row: number,
    desiredSpan: number,
    ignoreSlotIds: string[] = []
  ) => {
    for (let col = 1; col <= 7 - desiredSpan; col++) {
      if (!hasCollision(row, col, desiredSpan, ignoreSlotIds)) return col;
    }
    return null;
  };

  const handleRowChange = (newRow: number) => {
    setTargetRow(newRow);
    setErrorMsg(null);
    const freeCol = findFirstAvailableStart(newRow, columnSpan);
    if (freeCol !== null) {
      setColumnStart(freeCol);
    }
  };

  const addSlot = () => {
    setErrorMsg(null);
    if (!effectiveArticleId) return;

    if (hasCollision(targetRow, columnStart, columnSpan)) {
      setErrorMsg(
        `ردیف ${toFaDigits(targetRow)} در ستون ${toFaDigits(columnStart)} فضای کافی برای عرض ${toFaDigits(columnSpan)} ستون ندارد. ستون دیگری را انتخاب کنید یا به ردیف ${toFaDigits(maxRow + 1)} اضافه کنید.`
      );
      return;
    }

    const newSlot = {
      slotId: generateSlotId(),
      articleId: effectiveArticleId,
      slotType,
      columnStart,
      columnSpan,
      rowOrder: targetRow,
    } as PageSlotDto;

    const updated = normalizeRows([...slots, newSlot]);
    onChange(updated);

    const nextCol = findFirstAvailableStart(targetRow, 2);
    if (nextCol !== null) {
      setColumnStart(nextCol);
      setColumnSpan(Math.min(2, 7 - nextCol));
    } else {
      const nextRow = Math.max(...updated.map((s) => s.rowOrder)) + 1;
      setTargetRow(nextRow);
      setColumnStart(1);
      setColumnSpan(3);
    }
  };

  const removeSlot = (slotId: string) => {
    setErrorMsg(null);
    onChange(normalizeRows(slots.filter((s) => String(s.slotId) !== slotId)));
  };

  const updateSlotSpan = (slot: PageSlotDto, delta: number) => {
    setErrorMsg(null);
    const newSpan = slot.columnSpan + delta;
    if (newSpan < 1 || newSpan > 6) return;
    if (hasCollision(slot.rowOrder, slot.columnStart, newSpan, [String(slot.slotId)])) {
      setErrorMsg(`امکان افزایش عرض به ${toFaDigits(newSpan)} ستون وجود ندارد — ستون مجاور پر است.`);
      return;
    }
    onChange(
      slots.map((s) =>
        String(s.slotId) === String(slot.slotId) ? { ...s, columnSpan: newSpan } : s
      )
    );
  };

  const updateSlotType = (slotId: string, newType: BroadsheetSlotType) => {
    onChange(
      slots.map((s) =>
        String(s.slotId) === slotId ? ({ ...s, slotType: newType } as PageSlotDto) : s
      )
    );
  };

  const handleDragStart = (e: React.DragEvent, slotId: string) => {
    setDraggedSlotId(slotId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', slotId);
  };

  const handleDropOnCell = (e: React.DragEvent, destRow: number, destCol: number) => {
    e.preventDefault();
    setDragOverTarget(null);
    setDragOverSlotId(null);
    setErrorMsg(null);

    if (draggedSlotId === null) return;
    const movingSlot = slots.find((s) => String(s.slotId) === draggedSlotId);
    setDraggedSlotId(null);
    if (!movingSlot) return;

    const adjustedSpan = Math.min(movingSlot.columnSpan, 7 - destCol);

    if (hasCollision(destRow, destCol, adjustedSpan, [String(movingSlot.slotId)])) {
      setErrorMsg(
        `امکان جابه‌جایی «${getArticle(String(movingSlot.articleId))?.headline ?? 'مطلب'}» به ردیف ${toFaDigits(destRow)}، ستون ${toFaDigits(destCol)} وجود ندارد — ستون‌ها با مطلب دیگری هم‌پوشانی دارند.`
      );
      return;
    }

    const updated = slots.map((s) =>
      String(s.slotId) === String(movingSlot.slotId)
        ? { ...s, rowOrder: destRow, columnStart: destCol, columnSpan: adjustedSpan }
        : s
    );

    onChange(normalizeRows(updated));
  };

  const handleDropOnCard = (e: React.DragEvent, targetSlot: PageSlotDto) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverTarget(null);
    setDragOverSlotId(null);
    setErrorMsg(null);

    const targetId = String(targetSlot.slotId);
    if (draggedSlotId === null || draggedSlotId === targetId) return;
    const movingSlot = slots.find((s) => String(s.slotId) === draggedSlotId);
    setDraggedSlotId(null);
    if (!movingSlot) return;

    const movingId = String(movingSlot.slotId);
    const movingNewSpan = Math.min(movingSlot.columnSpan, 7 - targetSlot.columnStart);
    const targetNewSpan = Math.min(targetSlot.columnSpan, 7 - movingSlot.columnStart);

    const ignoreIds = [movingId, targetId];
    if (
      hasCollision(targetSlot.rowOrder, targetSlot.columnStart, movingNewSpan, ignoreIds) ||
      hasCollision(movingSlot.rowOrder, movingSlot.columnStart, targetNewSpan, ignoreIds)
    ) {
      setErrorMsg('امکان جابه‌جایی این دو کارت وجود ندارد — عرض ستون‌ها با مطالب مجاور هم‌پوشانی دارد.');
      return;
    }

    const updated = slots.map((s) => {
      const currentId = String(s.slotId);
      if (currentId === movingId) {
        return {
          ...s,
          rowOrder: targetSlot.rowOrder,
          columnStart: targetSlot.columnStart,
          columnSpan: movingNewSpan,
        };
      }
      if (currentId === targetId) {
        return {
          ...s,
          rowOrder: movingSlot.rowOrder,
          columnStart: movingSlot.columnStart,
          columnSpan: targetNewSpan,
        };
      }
      return s;
    });

    onChange(normalizeRows(updated));
  };

  const getArticle = (id: string) => articles.find((a) => String(a.id) === id);

  const rowNumbers = useMemo(() => {
    const existing = Array.from(new Set(slots.map((s) => s.rowOrder))).sort((a, b) => a - b);
    if (existing.length === 0) return [];
    return draggedSlotId !== null ? [...existing, existing[existing.length - 1] + 1] : existing;
  }, [slots, draggedSlotId]);

  const isCurrentPlacementInvalid = hasCollision(targetRow, columnStart, columnSpan);

  return (
    <div dir={dir} className="space-y-6">
      {/* Placement Toolbar */}
      <div className="bg-stone-100 p-4 rounded-lg border border-stone-300 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              مطلب منتشرشده
            </label>
            <select
              value={effectiveArticleId}
              onChange={(e) => setSelectedArticleId(e.target.value)}
              className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              {articles.map((art) => (
                <option key={String(art.id)} value={String(art.id)}>
                  {art.headline}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              نوع جایگاه
            </label>
            <select
              value={slotType}
              onChange={(e) => setSlotType(e.target.value as BroadsheetSlotType)}
              className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="LeadBanner">{SLOT_TYPE_LABELS.LeadBanner}</option>
              <option value="Feature">{SLOT_TYPE_LABELS.Feature}</option>
              <option value="StandardColumn">{SLOT_TYPE_LABELS.StandardColumn}</option>
              <option value="SidebarBrief">{SLOT_TYPE_LABELS.SidebarBrief}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              ردیف
            </label>
            <select
              value={targetRow}
              onChange={(e) => handleRowChange(Number(e.target.value))}
              className="w-full rounded border border-stone-300 bg-white px-2 py-2 text-sm"
            >
              {Array.from({ length: maxRow + 1 }, (_, i) => i + 1).map((r) => (
                <option key={r} value={r}>
                  ردیف {toFaDigits(r)} {r > maxRow ? '(جدید)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                ستون شروع
              </label>
              <select
                value={columnStart}
                onChange={(e) => {
                  setColumnStart(Number(e.target.value));
                  setErrorMsg(null);
                }}
                className="w-full rounded border border-stone-300 bg-white px-2 py-2 text-sm"
              >
                {COLUMNS.map((c) => {
                  const blocked = hasCollision(targetRow, c, 1);
                  return (
                    <option key={c} value={c} disabled={blocked}>
                      ستون {toFaDigits(c)} {blocked ? '(پر)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                عرض (ستون)
              </label>
              <select
                value={columnSpan}
                onChange={(e) => {
                  setColumnSpan(Number(e.target.value));
                  setErrorMsg(null);
                }}
                className="w-full rounded border border-stone-300 bg-white px-2 py-2 text-sm"
              >
                {COLUMNS.map((span) => {
                  const outOfBounds = columnStart + span - 1 > 6;
                  const overlaps = hasCollision(targetRow, columnStart, span);
                  return (
                    <option key={span} value={span} disabled={outOfBounds || overlaps}>
                      {toFaDigits(span)} ستون
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={addSlot}
            disabled={isCurrentPlacementInvalid}
            className="flex items-center justify-center gap-1.5 bg-stone-900 text-white px-4 py-2 rounded text-sm font-medium hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" /> افزودن به صفحه
          </button>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* 6-Column Broadsheet Canvas */}
      <div className="bg-[#FAF8F5] border-2 border-stone-800 p-6 rounded shadow-inner min-h-[500px] space-y-6">
        {/* Column Header Ruler */}
        <div className="grid grid-cols-6 gap-4 pb-2 border-b border-stone-400 text-center text-xs text-stone-600 font-medium">
          {COLUMNS.map((col) => (
            <div key={col} className="bg-stone-200/70 py-1 rounded">
              ستون {toFaDigits(col)}
            </div>
          ))}
        </div>

        {slots.length === 0 && draggedSlotId === null ? (
          <div className="text-center py-20 text-stone-400 font-serif italic">
            هنوز مطلبی در این صفحه چیدمان نشده است. از نوار بالا یک مطلب انتخاب کنید و دکمه «افزودن به صفحه» را بزنید.
          </div>
        ) : (
          rowNumbers.map((rowNum) => {
            const rowSlots = slots
              .filter((s) => s.rowOrder === rowNum)
              .sort((a, b) => a.columnStart - b.columnStart);

            const occupiedCols = new Set<number>();
            rowSlots.forEach((s) => {
              for (let c = s.columnStart; c < s.columnStart + s.columnSpan; c++) {
                occupiedCols.add(c);
              }
            });
            const emptyCols = COLUMNS.filter((c) => !occupiedCols.has(c));

            return (
              <div key={rowNum} className="space-y-1.5">
                <div className="text-xs font-medium text-stone-500">
                  ردیف {toFaDigits(rowNum)}
                </div>

                <div className="grid grid-cols-6 gap-4 items-stretch">
                  {/* Placed Article Cards */}
                  {rowSlots.map((slot) => {
                    const slotIdStr = String(slot.slotId);
                    const article = getArticle(String(slot.articleId));
                    const isDragging = draggedSlotId === slotIdStr;
                    const isSwapTarget =
                      dragOverSlotId === slotIdStr && draggedSlotId !== slotIdStr;
                    const canExpand = !hasCollision(
                      slot.rowOrder,
                      slot.columnStart,
                      slot.columnSpan + 1,
                      [slotIdStr]
                    );

                    return (
                      <div
                        key={slotIdStr}
                        draggable
                        onDragStart={(e) => handleDragStart(e, slotIdStr)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (draggedSlotId !== slotIdStr && dragOverSlotId !== slotIdStr) {
                            setDragOverSlotId(slotIdStr);
                          }
                        }}
                        onDragLeave={() => setDragOverSlotId(null)}
                        onDrop={(e) => handleDropOnCard(e, slot)}
                        onDragEnd={() => {
                          setDraggedSlotId(null);
                          setDragOverTarget(null);
                          setDragOverSlotId(null);
                        }}
                        style={{
                          gridColumnStart: slot.columnStart,
                          gridColumnEnd: `span ${slot.columnSpan}`,
                        }}
                        className={`border bg-white p-4 flex flex-col justify-between transition-all cursor-grab active:cursor-grabbing ${
                          slot.slotType === 'LeadBanner' ? 'border-t-4 border-t-stone-900' : ''
                        } ${
                          isSwapTarget
                            ? 'border-amber-500 ring-2 ring-amber-300 bg-amber-50/40'
                            : 'border-stone-400'
                        } ${isDragging ? 'opacity-40 scale-[0.99]' : 'hover:shadow-md'}`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 mb-2">
                            <span className="flex items-center gap-1">
                              <GripVertical className="w-3.5 h-3.5 text-stone-400" />
                              <select
                                value={slot.slotType}
                                onChange={(e) =>
                                  updateSlotType(
                                    slotIdStr,
                                    e.target.value as BroadsheetSlotType
                                  )
                                }
                                onClick={(e) => e.stopPropagation()}
                                className="bg-stone-100 border border-stone-300 rounded px-1.5 py-0.5 text-[11px] text-stone-700 cursor-pointer"
                              >
                                <option value="LeadBanner">{SLOT_TYPE_LABELS.LeadBanner}</option>
                                <option value="Feature">{SLOT_TYPE_LABELS.Feature}</option>
                                <option value="StandardColumn">{SLOT_TYPE_LABELS.StandardColumn}</option>
                                <option value="SidebarBrief">{SLOT_TYPE_LABELS.SidebarBrief}</option>
                              </select>
                              <span>
                                • ستون {toFaDigits(slot.columnStart)} تا{' '}
                                {toFaDigits(slot.columnStart + slot.columnSpan - 1)}
                              </span>
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => updateSlotSpan(slot, -1)}
                                disabled={slot.columnSpan <= 1}
                                title="کاهش عرض ستون"
                                className="p-0.5 rounded border border-stone-300 hover:bg-stone-100 disabled:opacity-30"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => updateSlotSpan(slot, 1)}
                                disabled={!canExpand}
                                title="افزایش عرض ستون"
                                className="p-0.5 rounded border border-stone-300 hover:bg-stone-100 disabled:opacity-30"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeSlot(slotIdStr)}
                                title="حذف از صفحه"
                                className="p-0.5 ms-1 text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <h3
                            className={`font-serif font-bold text-stone-900 leading-snug ${
                              slot.slotType === 'LeadBanner' ? 'text-2xl' : 'text-lg'
                            }`}
                          >
                            {article?.headline ?? `مطلب شماره ${toFaDigits(slot.articleId)}`}
                          </h3>
                          {article?.byline && (
                            <p className="text-xs text-stone-500 mt-1">نویسنده: {article.byline}</p>
                          )}
                          {article?.summary && (
                            <p className="text-sm text-stone-700 mt-2 line-clamp-3 font-serif">
                              {article.summary}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Empty Column Drop Zones */}
                  {emptyCols.map((col) => {
                    const isOver =
                      dragOverTarget?.row === rowNum && dragOverTarget?.col === col;

                    return (
                      <div
                        key={`empty-${rowNum}-${col}`}
                        style={{ gridColumnStart: col, gridColumnEnd: 'span 1' }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (!isOver) setDragOverTarget({ row: rowNum, col });
                        }}
                        onDragLeave={() => setDragOverTarget(null)}
                        onDrop={(e) => handleDropOnCell(e, rowNum, col)}
                        className={`min-h-[120px] rounded border-2 border-dashed flex items-center justify-center text-xs transition-colors ${
                          isOver
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold'
                            : draggedSlotId !== null
                              ? 'border-stone-400 bg-stone-200/50 text-stone-600'
                              : 'border-stone-300/70 text-stone-400'
                        }`}
                      >
                        {isOver
                          ? `رها کردن در ستون ${toFaDigits(col)}`
                          : `ستون ${toFaDigits(col)} خالی`}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
