import { useMemo, useState } from 'react';
import { Bell, CalendarClock, CheckCircle2, ListTodo, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  classifyFollowUp,
  formatDateDisplay,
  formatTime12h,
  getLocalDateStr,
  offsetDateStr,
} from '../utils/followUpUtils';

function getFollowUpDeadlineLabel(f, now) {
  const bucket = classifyFollowUp(f, now);
  if (bucket === 'completed') return { text: 'Completed', cls: 'bg-[#E5F5ED] text-[#176B42]' };
  if (bucket === 'overdue') return { text: 'Overdue', cls: 'bg-[#FCE4E4] text-[#C45151]' };
  const todayStr = getLocalDateStr(now);
  const tomorrowStr = offsetDateStr(1);
  if (f.scheduledDate === todayStr) {
    return { text: 'Due Today', cls: 'bg-[#FFF3D8] text-[#956716]' };
  }
  if (f.scheduledDate === tomorrowStr) {
    return { text: 'Due Tomorrow', cls: 'bg-[#E8F0FE] text-[#1D5FBF]' };
  }
  return { text: 'Upcoming', cls: 'bg-[#F8F2E8] text-[#755A2A]' };
}

export default function TasksPage() {
  const { tasks, followUps, toggleTask, addTask, markFollowUpDone } = useApp();
  const [activeView, setActiveView] = useState('reminders'); // 'reminders' | 'tasks'
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title, 'Tomorrow, 11:00 AM', priority);
    setTitle('');
  };

  const scheduledFollowUpReminders = useMemo(() => {
    const now = new Date();
    return followUps
      .filter((f) => f && f.status !== 'Cancelled')
      .slice()
      .sort((a, b) => {
        if (a.status === 'Completed' && b.status !== 'Completed') return 1;
        if (a.status !== 'Completed' && b.status === 'Completed') return -1;
        const dateCmp = (a.scheduledDate || '').localeCompare(b.scheduledDate || '');
        if (dateCmp !== 0) return dateCmp;
        return (a.scheduledTime || '').localeCompare(b.scheduledTime || '');
      })
      .map((f) => ({
        ...f,
        _deadline: getFollowUpDeadlineLabel(f, now),
        _dueLabel: `${formatDateDisplay(f.scheduledDate)} · ${formatTime12h(f.scheduledTime)}`,
      }));
  }, [followUps]);

  const manualTasks = useMemo(
    () => tasks.filter((t) => !t.followUpId),
    [tasks]
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Tasks / Reminders Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div
          role="tablist"
          aria-label="Switch between Reminders and Tasks"
          className="inline-flex items-center p-1 rounded-full bg-light-surface-container border border-light-outline shadow-sm"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'reminders'}
            onClick={() => setActiveView('reminders')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-label-md transition-colors ${
              activeView === 'reminders'
                ? 'bg-champagne-gold text-light-on-primary font-semibold'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Reminders ({scheduledFollowUpReminders.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'tasks'}
            onClick={() => setActiveView('tasks')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-label-md transition-colors ${
              activeView === 'tasks'
                ? 'bg-champagne-gold text-light-on-primary font-semibold'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <ListTodo className="w-4 h-4" />
            <span>Tasks ({manualTasks.length})</span>
          </button>
        </div>

        <span className="text-label-sm text-light-on-surface-variant">
          {activeView === 'reminders'
            ? 'Scheduled customer follow-up reminders'
            : 'Personal RM tasks & to-dos'}
        </span>
      </div>

      {activeView === 'reminders' ? (
        scheduledFollowUpReminders.length === 0 ? (
          <div className="bg-light-surface-container rounded-[14px] border border-light-outline p-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant">
            No scheduled customer follow-up reminders right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md items-stretch">
            {scheduledFollowUpReminders.map((f) => {
              const isDone = f.status === 'Completed';
              return (
                <article
                  key={f.id}
                  className={`bg-white rounded-[14px] border p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md transition-all ${
                    isDone
                      ? 'border-[#B7E4C7] bg-[#FAFDFB]'
                      : 'border-[#EAE5DC] hover:border-[#C5A46D] hover:shadow-md'
                  }`}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2 border-b border-[#EAE5DC] pb-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-medium text-[#888888] tabular-nums block">
                          {f.enquiryId || f.id} · {f.channel || 'Follow-up'}
                        </span>
                        <h3
                          className={`text-[15px] font-semibold truncate mt-0.5 ${
                            isDone ? 'line-through text-[#888888]' : 'text-[#292929]'
                          }`}
                        >
                          {f.customer}
                        </h3>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${f._deadline.cls}`}
                      >
                        {f._deadline.text}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-[12px] text-[#292929] font-medium">
                      <CalendarClock className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                      <span className="tabular-nums">Due: {f._dueLabel}</span>
                    </div>

                    {f.note && (
                      <p className="text-[13px] text-[#6B7280] line-clamp-3">{f.note}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EAE5DC]">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        f.priority === 'High'
                          ? 'bg-[#FCE4E4] text-[#C45151]'
                          : 'bg-[#F8F2E8] text-[#755A2A]'
                      }`}
                    >
                      {f.priority || 'Medium'}
                    </span>

                    {isDone ? (
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#176B42]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => markFollowUpDone(f.id)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E5F5ED] text-[#176B42] text-[12px] font-semibold hover:opacity-90"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Done
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : (
        <>
          <form
            onSubmit={handleAdd}
            className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-md shadow-sm flex flex-wrap items-center gap-gutter-sm"
          >
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a new task..."
              className="flex-1 min-w-[220px] rounded-full border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-full border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
            >
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
            >
              <Plus className="w-4 h-4" /> Add Task
            </button>
          </form>

          <div className="bg-light-surface-container rounded-lg border border-light-outline divide-y divide-light-outline shadow-sm">
            {manualTasks.map((task) => (
              <label
                key={task.id}
                className="p-gutter-lg flex items-center justify-between gap-gutter-md cursor-pointer hover:bg-light-surface-container-high"
              >
                <span className="flex items-center gap-gutter-md">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="rounded text-champagne-gold focus:ring-champagne-gold"
                  />
                  <span>
                    <span className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-title text-title-md ${
                          task.completed
                            ? 'line-through text-light-on-surface-variant'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {task.title}
                      </span>
                      {task.followUpId && (
                        <span className="px-2 py-0.5 rounded-full bg-[#E8F0FE] text-[#285DA8] text-[11px] font-semibold">
                          Follow-up Reminder
                        </span>
                      )}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant block">
                      Due: {task.due}
                    </span>
                    {task.note && (
                      <span className="font-body text-body-sm text-[#6B7280] block mt-0.5">
                        {task.note}
                      </span>
                    )}
                  </span>
                </span>

                <span
                  className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                    task.priority === 'High'
                      ? 'bg-danger-tint text-on-danger-tint'
                      : 'bg-champagne-gold-tint text-champagne-gold-deep'
                  }`}
                >
                  {task.priority}
                </span>
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
