"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Edit3,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useAgronova } from "@/components/providers/AgronovaProvider";
import { GlassCard } from "@/components/ui/GlassCard";
import type { FarmTask, TaskCategory, TaskPriority, TaskStatus } from "@/types/agronova";
import { cn, formatDateTimeShort } from "@/lib/utils";

const CATEGORY_LABELS: Record<TaskCategory, string> = {
  irrigation: "Irrigation",
  fertilizer: "Fertilizer",
  pest: "Pest Scouting",
  inspection: "Crop Inspection",
  harvest: "Harvest Prep",
  maintenance: "Equipment",
};

export function UpcomingTasksCard() {
  const { data, refreshData } = useAgronova();
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");
  const [viewAllOpen, setViewAllOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<FarmTask | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("irrigation");
  const [fieldId, setFieldId] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [scheduledFor, setScheduledFor] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 16)
  );

  const tasks = useMemo(() => {
    const list = data?.tasks || [];
    if (filter === "all") return list;
    return list.filter((t) => t.status === filter);
  }, [data?.tasks, filter]);

  function openCreate() {
    setEditingTask(null);
    setTitle("");
    setCategory("irrigation");
    setFieldId(data?.fields[0]?.id || "");
    setPriority("medium");
    setScheduledFor(new Date(Date.now() + 86400000).toISOString().slice(0, 16));
    setFormOpen(true);
  }

  function openEdit(t: FarmTask) {
    setEditingTask(t);
    setTitle(t.title);
    setCategory(t.category);
    setFieldId(t.fieldId || "");
    setPriority(t.priority);
    setScheduledFor(t.scheduledFor.slice(0, 16));
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        id: editingTask?.id,
        title,
        category,
        fieldId: fieldId || undefined,
        priority,
        scheduledFor: new Date(scheduledFor).toISOString(),
        status: editingTask?.status || "pending",
      };
      const res = await fetch("/api/tasks", {
        method: editingTask ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setFormOpen(false);
        await refreshData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleCompleted(t: FarmTask) {
    const nextStatus: TaskStatus =
      t.status === "completed" ? "pending" : "completed";
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, status: nextStatus }),
    });
    await refreshData();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/tasks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await refreshData();
  }

  const renderTaskRow = (t: FarmTask) => (
    <div
      key={t.id}
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border p-3 transition",
        t.status === "completed"
          ? "border-emerald-400/10 bg-emerald-950/35 opacity-70"
          : "border-emerald-400/15 bg-emerald-950/55 hover:border-lime-400/30"
      )}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <button
          onClick={() => toggleCompleted(t)}
          aria-label="Toggle task complete"
          className="mt-0.5 shrink-0 text-lime-300 hover:scale-110 transition cursor-pointer"
        >
          {t.status === "completed" ? (
            <CheckCircle2 className="h-4.5 w-4.5 text-lime-400" />
          ) : (
            <Circle className="h-4.5 w-4.5 text-emerald-300/65" />
          )}
        </button>
        <div className="min-w-0">
          <p
            className={cn(
              "truncate text-xs font-semibold text-white",
              t.status === "completed" && "line-through text-emerald-200/60"
            )}
          >
            {t.title}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-emerald-200/70">
            <span className="rounded bg-emerald-400/12 px-1.5 py-0.5 text-[10px] text-emerald-200">
              {CATEGORY_LABELS[t.category]}
            </span>
            {t.fieldName && (
              <span className="truncate max-w-[140px]">{t.fieldName}</span>
            )}
            <span>• {formatDateTimeShort(t.scheduledFor)}</span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase border",
            t.priority === "urgent" || t.priority === "high"
              ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
              : "border-emerald-400/20 bg-emerald-950/70 text-emerald-200/80"
          )}
        >
          {t.priority}
        </span>
        <button
          onClick={() => openEdit(t)}
          aria-label="Edit task"
          className="rounded-lg p-1 text-emerald-200/70 hover:bg-emerald-500/15 hover:text-white cursor-pointer"
        >
          <Edit3 className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => handleDelete(t.id)}
          aria-label="Delete task"
          className="rounded-lg p-1 text-red-300/70 hover:bg-red-500/15 hover:text-red-200 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <GlassCard delay={0.24} className="flex flex-col justify-between" >
        <div id="tasks">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Upcoming Farm Tasks
              </h2>
              <p className="text-xs text-emerald-200/70">
                Irrigation, fertilization, scouting & maintenance
              </p>
            </div>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-1 rounded-xl border border-lime-400/35 bg-lime-400/15 px-2.5 py-1.5 text-xs font-semibold text-lime-200 hover:bg-lime-400/25 transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          {/* Filter Pills */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(["all", "pending", "in_progress", "completed"] as const).map(
              (st) => (
                <button
                  key={st}
                  onClick={() => setFilter(st)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize transition cursor-pointer",
                    filter === st
                      ? "border-lime-400/45 bg-lime-400/18 text-lime-200"
                      : "border-emerald-400/15 bg-emerald-950/50 text-emerald-200/70 hover:text-white"
                  )}
                >
                  {st.replace("_", " ")}
                </button>
              )
            )}
          </div>

          <div className="mt-3 space-y-2">
            {tasks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-emerald-400/20 py-6 text-center text-xs text-emerald-200/70">
                No tasks matching this filter.
              </div>
            ) : (
              tasks.slice(0, 4).map(renderTaskRow)
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-emerald-400/12 pt-3 text-xs">
          <span className="text-emerald-200/65">
            Showing {Math.min(4, tasks.length)} of {tasks.length} tasks
          </span>
          <button
            onClick={() => setViewAllOpen(true)}
            className="font-semibold text-lime-300 hover:underline cursor-pointer"
          >
            View All Tasks →
          </button>
        </div>
      </GlassCard>

      {/* View All Tasks Modal */}
      {viewAllOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl agro-popover p-6">
            <div className="flex items-center justify-between border-b border-emerald-400/15 pb-3">
              <h3 className="font-display text-base font-semibold text-white">
                All Farm Tasks ({tasks.length})
              </h3>
              <button
                onClick={() => setViewAllOpen(false)}
                className="rounded-lg p-1 text-emerald-200 hover:bg-emerald-500/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1">
              {tasks.map(renderTaskRow)}
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Task Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl agro-popover p-6">
            <div className="flex items-center justify-between border-b border-emerald-400/15 pb-3">
              <h3 className="font-display text-base font-semibold text-white">
                {editingTask ? "Edit Farm Task" : "New Farm Task"}
              </h3>
              <button
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1 text-emerald-200 hover:bg-emerald-500/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-emerald-200/80">Task Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Drip irrigation check"
                  className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
                  >
                    {(Object.keys(CATEGORY_LABELS) as TaskCategory[]).map((k) => (
                      <option key={k} value={k}>
                        {CATEGORY_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-emerald-200/80">Field</label>
                  <select
                    value={fieldId}
                    onChange={(e) => setFieldId(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-[#061b12] px-3 py-2 text-white"
                  >
                    <option value="">General Farm</option>
                    {data?.fields.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-emerald-200/80">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                    className="w-full rounded-xl border border-emerald-400/20 bg-emerald-950/70 px-2.5 py-2 text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-emerald-400/20 px-3.5 py-2 text-emerald-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-1.5 rounded-xl bg-lime-400 px-4 py-2 font-semibold text-[#05160f] cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
