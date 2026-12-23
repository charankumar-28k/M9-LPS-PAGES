import { CheckSquare, ClipboardCheck, Square } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PM_PRODUCT_STAGES } from '../data/pmData';

export default function PmProductionPage() {
  const { pmOrders, searchQuery, togglePmChecklistItem, updatePmOrderStage } = useApp();

  const studioQueue = pmOrders.filter((ord) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (ord.orderId || '').toLowerCase().includes(q) ||
      (ord.title || '').toLowerCase().includes(q) ||
      (ord.customerName || '').toLowerCase().includes(q);
    return matchesSearch && (ord.currentStageIndex ?? 0) < 7;
  });

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-md flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-full bg-champagne-gold-tint text-champagne-gold-deep flex items-center justify-center">
            <ClipboardCheck className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Studio Production &amp; Quality Check Queue
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Inspect colour calibration, monogram engraving, and archival packing before dispatch.
            </p>
          </div>
        </div>
        <span className="px-3.5 py-1 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-md">
          {studioQueue.length} In Studio Floor
        </span>
      </div>

      {studioQueue.length === 0 ? (
        <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-xl text-center text-light-on-surface-variant">
          All queued keepsakes have been packed and handed over to dispatch.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
          {studioQueue.map((ord) => {
            const checklist = ord.qcChecklist || [];
            const doneCount = checklist.filter((c) => c.done).length;
            const stageIdx = ord.currentStageIndex ?? 1;
            const nextStageIdx = Math.min(PM_PRODUCT_STAGES.length - 1, stageIdx + 1);

            return (
              <section
                key={ord.id}
                className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-2 border-b border-light-outline pb-3">
                  <div>
                    <span className="font-label text-label-sm text-champagne-gold-deep">
                      {ord.orderId} · {ord.customerName}
                    </span>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      {ord.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                      {ord.specs}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#FFF3D8] text-[#956716] font-label text-label-sm shrink-0">
                    {ord.status}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-label-sm text-light-on-surface-variant">
                    <span>Quality Control Checklist</span>
                    <span>
                      {doneCount}/{checklist.length} Checked
                    </span>
                  </div>
                  {checklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePmChecklistItem(ord.id, item.id)}
                      className="w-full text-left p-2.5 rounded-md bg-light-surface-container-high border border-light-outline flex items-center gap-2.5 hover:border-champagne-gold"
                    >
                      {item.done ? (
                        <CheckSquare className="w-4 h-4 text-[#176B42] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-light-on-surface-variant shrink-0" />
                      )}
                      <span
                        className={`font-body text-body-sm ${
                          item.done
                            ? 'text-light-on-surface font-medium'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-light-outline">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Stage {stageIdx + 1} of {PM_PRODUCT_STAGES.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => updatePmOrderStage(ord.id, nextStageIdx)}
                    className="px-4 py-2 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-sm font-semibold hover:bg-champagne-gold-hover"
                  >
                    Move to {PM_PRODUCT_STAGES[nextStageIdx]}
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
