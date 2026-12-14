import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function TasksPage() {
  const { tasks, toggleTask, addTask } = useApp();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title, 'Tomorrow, 11:00 AM', priority);
    setTitle('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <form
        onSubmit={handleAdd}
        className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-md shadow-sm flex flex-wrap items-center gap-gutter-sm"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task or reminder..."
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
        {tasks.map((task) => (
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
    </div>
  );
}
