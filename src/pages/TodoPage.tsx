import EmptyState from "@/ui/EmptyState";
import { useMessages } from "@/locales";
import { useListParams } from "@/utils/useListParams";
import { useState } from "react";
import { Pencil, Star, X } from "lucide-react";
import Snackbar from "@mui/material/Snackbar";
import PageContent from "@/components/contents/PageContent";
import WorkspaceDialog from "@/features/workspace/WorkspaceDialog";
import { usePreferences } from "@/contexts/Preferences";
import { useStoredState } from "@/utils/useStoredState";
import "@/features/workspace/todo.scss";

type Task = {
  id: string;
  name: string | [string, string, string];
  done: boolean;
  starred: boolean;
};

const samples: Task[] = [
  { id: "1", name: ["Meeting with CEO", "Встреча с директором", "Direktor bilan uchrashuv"], done: false, starred: false },
  { id: "2", name: ["Pick up kids from school", "Забрать детей из школы", "Bolalarni maktabdan olib ketish"], done: false, starred: true },
  { id: "3", name: ["Shopping with brother", "Покупки с братом", "Akam bilan xarid qilish"], done: true, starred: false },
  { id: "4", name: ["Review the last month's work", "Подвести итоги прошлого месяца", "O‘tgan oy ishini tahlil qilish"], done: false, starred: false },
  { id: "5", name: ["Renew car insurance", "Продлить страховку автомобиля", "Avtomobil sug‘urtasini yangilash"], done: false, starred: true },
  { id: "6", name: ["Book a hotel for the conference", "Забронировать отель для конференции", "Konferensiya uchun mehmonxonani band qilish"], done: true, starred: false },
  { id: "7", name: ["Meeting with the design team", "Встреча с дизайнерами", "Dizaynerlar bilan uchrashuv"], done: false, starred: false },
  { id: "8", name: ["Send the weekly report", "Отправить еженедельный отчёт", "Haftalik hisobotni yuborish"], done: false, starred: true },
  { id: "9", name: ["Client presentation", "Презентация для клиента", "Mijoz uchun taqdimot"], done: false, starred: false },
];

export default function TodoPage() {
  const msg = useMessages();
  const { t } = usePreferences();
  const [tasks, setTasks] = useStoredState("dashstack.tasks", samples);
  const [removed, setRemoved] = useState<{ task: Task; index: number } | null>(null);
  const { params, update: navigate } = useListParams();
  const editing = params.get("new") === "1"
    ? { id: "", name: "", done: false, starred: false }
    : tasks.find(task => task.id === params.get("edit"));

  function setEditing(task: Task | null) {
    navigate({ edit: task?.id || null, new: task && !task.id ? "1" : null });
  }

  function update(task: Task) {
    setTasks((list) => list.map((item) => item.id === task.id ? task : item));
  }

  function save(data: FormData) {
    if (!editing) return;
    const name = String(data.get("name")).trim();
    if (editing.id) {
      const original = typeof editing.name === "string" ? editing.name : t(...editing.name);
      if (name !== original) update({ ...editing, name });
    } else {
      setTasks((list) => [{ ...editing, id: crypto.randomUUID(), name }, ...list]);
    }
    setEditing(null);
  }

  function undo() {
    if (!removed) return;
    setTasks((list) => [
      ...list.slice(0, removed.index),
      removed.task,
      ...list.slice(removed.index),
    ]);
    setRemoved(null);
  }

  const addLabel = t("Add New Task", "Добавить задачу", "Yangi vazifa qo‘shish");
  const editLabel = t("Edit Task", "Изменить задачу", "Vazifani tahrirlash");

  return (
    <PageContent
      title={t("To-Do List", "Список задач", "Vazifalar ro‘yxati")}
      actions={
        <button
          className="primary-btn"
          onClick={() => setEditing({ id: "", name: "", done: false, starred: false })}
        >
          {addLabel}
        </button>
      }
    >
      <ul className="task-list">
        {tasks.map((task, index) => {
          const name = typeof task.name === "string" ? task.name : t(...task.name);
          return (
            <li key={task.id} className={`panel task-row${task.done ? " completed" : ""}`}>
              <label>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => update({ ...task, done: !task.done })}
                />
                <span>{name}</span>
              </label>
              <button
                className="icon-btn task-star"
                aria-label={t("Star task", "Отметить звёздочкой", "Vazifani belgilash")}
                aria-pressed={task.starred}
                onClick={() => update({ ...task, starred: !task.starred })}
              >
                <Star size={24} strokeWidth={1.6} fill={task.starred ? "currentColor" : "none"} />
              </button>
              <button className="icon-btn" aria-label={editLabel} onClick={() => setEditing(task)}>
                <Pencil size={18} />
              </button>
              <button
                className="icon-btn task-delete"
                aria-label={t("Delete task", "Удалить задачу", "Vazifani o‘chirish")}
                onClick={() => {
                  setRemoved({ task, index });
                  setTasks((list) => list.filter((item) => item.id !== task.id));
                }}
              >
                <X size={16} />
              </button>
            </li>
          );
        })}
      </ul>
      {!tasks.length && (
        <EmptyState className="panel task-empty">{msg("workspace.noTasks")}</EmptyState>
      )}
      {editing && (
        <WorkspaceDialog key={editing.id} title={editing.id ? editLabel : addLabel} onClose={() => setEditing(null)} onSave={save}>
          <label className="wide">
            {t("Task name", "Название задачи", "Vazifa nomi")}
            <input
              className="field"
              name="name"
              autoFocus
              required
              pattern=".*\S.*"
              maxLength={180}
              defaultValue={typeof editing.name === "string" ? editing.name : t(...editing.name)}
            />
          </label>
        </WorkspaceDialog>
      )}
      <Snackbar
        key={removed?.task.id}
        open={!!removed}
        onClose={(_, reason) => { if (reason !== "clickaway") setRemoved(null); }}
        autoHideDuration={5000}
        message={t("Task deleted", "Задача удалена", "Vazifa o‘chirildi")}
        action={
          <button className="px-3 py-2 text-blue-300" onClick={undo}>
            {t("Undo", "Вернуть", "Qaytarish")}
          </button>
        }
      />
    </PageContent>
  );
}
