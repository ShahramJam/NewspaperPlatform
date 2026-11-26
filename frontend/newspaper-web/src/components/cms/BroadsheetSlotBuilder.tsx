'use client';

import { useState, useMemo } from 'react';
import { Plus, Trash2, GripVertical, AlertCircle } from 'lucide-react';
import { ArticleDto, PageSlotDto } from '@/types/cms';

interface BroadsheetSlotBuilderProps {
  slots: PageSlotDto[];
  articles: ArticleDto[];
  onChange: (slots: PageSlotDto[]) => void;
  dir?: 'rtl' | 'ltr';
}

const COLUMNS = Array.from({ length: 6 }, (_, i) => i + 1);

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

  const [selectedArticleId, setSelectedArticleId] = useState<number>(articles[0]?.id ?? 0);
  const [targetRow, setTargetRow] = useState<number>(1);
  const [columnStart, setColumnStart] = useState<number>(1);
  const [columnSpan, setColumnSpan] = useState<number>(3);
  const [slotType, setSlotType] = useState<PageSlotDto['slotType']>('standard');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Drag-and-drop tracking
  const [draggedSlotId, setDraggedSlotId] = useState<number | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<{ row: number; col: number } | null>(null);

  // Check if a placement collides with existing slots on the same row
  const hasCollision = (
    row: number,
    start: number,
    span: number,
    ignoreSlotId?: number
  ): boolean => {
    if (start < 1 || start + span - 1 > 6) return true;
    return slots.some(
      (s) =>
        s.rowOrder === row &&
        s.slotId !== ignoreSlotId &&
        rangesOverlap(start, span, s.columnStart, s.columnSpan)
    );
  };

  // Find the first free column range on a given row for a desired span
  const findFirstAvailableStart = (row: number, desiredSpan: number, ignoreSlotId?: number) => {
    for (let col = 1; col <= 7 - desiredSpan; col++) {
      if (!hasCollision(row, col, desiredSpan, ignoreSlotId)) return col;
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
    if (!selectedArticleId) return;

    if (hasCollision(targetRow, columnStart, columnSpan)) {
      setErrorMsg(
        `Row ${targetRow} does not have enough free space at Col ${columnStart} (span ${columnSpan}). Choose another column or add to Row ${maxRow + 1}.`
      );
      return;
    }

    const newSlot: PageSlotDto = {
      slotId: Date.now(),
      articleId: selectedArticleId,
      slotType,
      columnStart,
      columnSpan,
      rowOrder: targetRow,
    };

    const updated = normalizeRows([...slots, newSlot]);
    onChange(updated);

    // Auto-advance toolbar to next free slot on the same row, or start a new row if full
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

  const removeSlot = (slotId: number) => {
    setErrorMsg(null);
    onChange(normalizeRows(slots.filter((s) => s.slotId !== slotId)));
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, slotId: number) => {
    setDraggedSlotId(slotId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(slotId));
  };

  const handleDropOnCell = (e: React.DragEvent, destRow: number, destCol: number) => {
    e.preventDefault();
    setDragOverTarget(null);
    setErrorMsg(null);

    if (draggedSlotId === null) return;
    const movingSlot = slots.find((s) => s.slotId === draggedSlotId);
    setDraggedSlotId(null);
    if (!movingSlot) return;

    // Clamp span if dropped near the right edge (e.g. a 3-col card dropped on Col 5 becomes 2-col)
    const adjustedSpan = Math.min(movingSlot.columnSpan, 7 - destCol);

    if (hasCollision(destRow, destCol, adjustedSpan, movingSlot.slotId)) {
      setErrorMsg(
        `Cannot drop "${getArticle(movingSlot.articleId)?.headline ?? 'story'}" at Row ${destRow}, Col ${destCol} — columns overlap with an existing slot.`
      );
      return;
    }

    const updated = slots.map((s) =>
      s.slotId === movingSlot.slotId
        ? { ...s, rowOrder: destRow, columnStart: destCol, columnSpan: adjustedSpan }
        : s
    );

    onChange(normalizeRows(updated));
  };

  const getArticle = (id: number) => articles.find((a) => a.id === id);

  // Build rows to render (existing rows + 1 empty drop-zone row at the bottom when dragging)
  const rowNumbers = useMemo(() => {
    const existing = Array.from(new Set(slots.map((s) => s.rowOrder))).sort((a, b) => a - b);
    if (existing.length === 0) return;
    return draggedSlotId !== null ? [...existing, existing[existing.length - 1] + 1] : existing;
  }, [slots, draggedSlotId]);

  const isCurrentPlacementInvalid = hasCollision(targetRow, columnStart, columnSpan);

  return (
    <div className="space-y-6">
      {/* Placement Toolbar */}
      <div className="bg-stone-100 p-4 rounded-lg border border-stone-300 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Published Article
            </label>
            <select
              value={selectedArticleId}
              onChange={(e) => setSelectedArticleId(Number(e.target.value))}
              className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              {articles.map((art) => (
                <option key={art.id} value={art.id}>
                  {art.headline}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Slot Style
            </label>
            <select
              value={slotType}
              onChange={(e) => setSlotType(e.target.value as PageSlotDto['slotType'])}
              className="w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="lead">Lead Story</option>
              <option value="feature">Feature</option>
              <option value="standard">Standard</option>
              <option value="brief">Brief</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
              Row
            </label>
            <select
              value={targetRow}
              onChange={(e) => handleRowChange(Number(e.target.value))}
              className="w-full rounded border border-stone-300 bg-white px-2 py-2 text-sm"
            >
              {Array.from({ length: maxRow + 1 }, (_, i) => i + 1).map((r) => (
                <option key={r} value={r}>
                  Row {r} {r > maxRow ? '(New)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Start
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
                      Col {c} {blocked ? '(Full)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Span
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
                      {span} {span === 1 ? 'col' : 'cols'}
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
            <Plus className="w-4 h-4" /> Place Slot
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
      <div
        dir={dir}
        className="bg-[#FAF8F5] border-2 border-stone-800 p-6 rounded shadow-inner min-h-[500px] space-y-6"
      >
        {/* Column Header Ruler */}
        <div className="grid grid-cols-6 gap-4 pb-2 border-b border-stone-400 text-center text-xs font-mono text-stone-500">
          {COLUMNS.map((col) => (
            <div key={col} className="bg-stone-200/70 py-1 rounded">
              COL {col}
            </div>
          ))}
        </div>

        {slots.length === 0 && draggedSlotId === null ? (
          <div className="text-center py-20 text-stone-400 font-serif italic">
            No articles placed on this broadsheet page yet. Select an article above and click Place Slot.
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
                <div className="text-[11px] font-mono uppercase tracking-wider text-stone-400">
                  Row {rowNum}
                </div>

                <div className="grid grid-cols-6 gap-4 items-stretch">
                  {/* Placed Article Cards */}
                  {rowSlots.map((slot) => {
                    const article = getArticle(slot.articleId);
                    const isDragging = draggedSlotId === slot.slotId;

                    return (
                      <div
                        key={slot.slotId}
                        draggable
                        onDragStart={(e) => handleDragStart(e, slot.slotId)}
                        onDragEnd={() => {
                          setDraggedSlotId(null);
                          setDragOverTarget(null);
                        }}
                        style={{
                          gridColumnStart: slot.columnStart,
                          gridColumnEnd: `span ${slot.columnSpan}`,
                        }}
                        className={`border border-stone-400 bg-white p-4 flex flex-col justify-between transition-all cursor-grab active:cursor-grabbing ${
                          slot.slotType === 'lead' ? 'border-t-4 border-t-stone-900' : ''
                        } ${isDragging ? 'opacity-40 scale-[0.99]' : 'hover:shadow-md'}`}
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-stone-500 mb-2">
                            <span className="flex items-center gap-1">
                              <GripVertical className="w-3.5 h-3.5 text-stone-400" />
                              {slot.slotType} • C{slot.columnStart}–
                              {slot.columnStart + slot.columnSpan - 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeSlot(slot.slotId)}
                              title="Remove from page"
                              className="p-0.5 text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <h3
                            className={`font-serif font-bold text-stone-900 leading-snug ${
                              slot.slotType === 'lead' ? 'text-2xl' : 'text-lg'
                            }`}
                          >
                            {article?.headline ?? `Article #${slot.articleId}`}
                          </h3>
                          {article?.byline && (
                            <p className="text-xs text-stone-500 mt-1">By {article.byline}</p>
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
                        className={`min-h-[120px] rounded border-2 border-dashed flex items-center justify-center text-xs font-mono transition-colors ${
                          isOver
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800 font-semibold'
                            : draggedSlotId !== null
                              ? 'border-stone-400 bg-stone-200/50 text-stone-600'
                              : 'border-stone-300/70 text-stone-400'
                        }`}
                      >
                        {isOver ? `Drop at C${col}` : `Col ${col} Open`}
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

