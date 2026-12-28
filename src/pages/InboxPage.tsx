import { useState } from "react";
import { useSearchParams } from "react-router";
import { Dialog, DialogTitle } from "@mui/material";
import { X } from "lucide-react";
import { toast } from "react-toastify";
import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import { useStoredState } from "@/utils/useStoredState";
import MailFolders from "@/features/inbox/MailFolders";
import MailComposer from "@/features/inbox/MailComposer";
import Conversation from "@/features/inbox/Conversation";
import { deleteFiles } from "@/features/inbox/attachments";
import {
  initialMail,
  listByView,
  mailTime,
  move,
  translate,
  type Label,
  type Message,
  type Thread,
  type View,
} from "@/features/inbox/mail";
import pages from "@/features/inbox/assets/pages.svg";
import listActions from "@/features/inbox/assets/list-actions.svg";
import star from "@/features/inbox/assets/star.svg";
import starred from "@/features/inbox/assets/starred.svg";
import "@/features/inbox/inbox.scss";

const pageSize = 12;

export default function InboxPage() {
  const { t, locale } = usePreferences();
  const [params, setParams] = useSearchParams();
  const [threads, setThreads] = useStoredState("inbox.threads", initialMail);
  const [customLabels, setLabels] = useStoredState<Label[]>("inbox.labels", []);
  const [view, setView] = useState<View>("inbox");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [activeId, setActiveId] = useState("");
  const [confirm, setConfirm] = useState(false);
  const labels = [
    { id: "primary", name: t("Primary", "Основные", "Asosiy") },
    { id: "social", name: t("Social", "Соцсети", "Ijtimoiy") },
    { id: "work", name: t("Work", "Работа", "Ish") },
    { id: "friends", name: t("Friends", "Друзья", "Do‘stlar") },
    ...customLabels,
  ];
  const title = t("Inbox", "Входящие", "Kiruvchi");
  const starTitle = t("Starred", "Избранное", "Yulduzchali");
  const labelTitle = t("Label", "Ярлык", "Yorliq");
  const remove = t("Delete", "Удалить", "O‘chirish");
  const restore = t("Restore", "Восстановить", "Tiklash");
  const select = t("Select", "Выбрать", "Tanlash");
  const noSubject = t("(No subject)", "(Без темы)", "(Mavzusiz)");
  const active = threads.find((thread) => thread.id === activeId);
  const draft = threads.find((thread) => thread.folder === "draft" && thread.id === params.get("draft"));
  const query = search.trim().toLocaleLowerCase(locale);
  const matches = listByView(threads, view).filter((thread) => {
    if (!query) return true;
    return [
      thread.name,
      thread.address,
      translate(thread.subject, t),
      ...thread.messages.map((message) => translate(message.text, t)),
    ].some((value) => value.toLocaleLowerCase(locale).includes(query));
  });
  const targets = active ? [active] : matches.filter(({ id }) => selected.includes(id));
  const targetIds = new Set(targets.map(({ id }) => id));
  const lastPage = Math.max(0, Math.ceil(matches.length / pageSize) - 1);
  const current = Math.min(page, lastPage);
  const start = current * pageSize;
  const rows = matches.slice(start, start + pageSize);
  const number = (value: number) => value.toLocaleString(locale);
  const range = `${number(start + 1)}-${number(start + rows.length)}`;

  function changeView(next: View) {
    setView(next);
    setPage(0);
    setSelected([]);
    setSearch("");
    setActiveId("");
  }

  function update(ids: Set<string>, change: (thread: Thread) => Thread) {
    setThreads((all) => all.map((thread) => ids.has(thread.id) ? change(thread) : thread));
  }

  function changeSelection(change: (thread: Thread) => Thread) {
    update(targetIds, change);
    setSelected([]);
    setActiveId("");
  }

  function removeSelection() {
    if (view === "bin") setConfirm(true);
    else changeSelection((thread) => move(thread, "bin"));
  }

  async function permanentlyDelete() {
    const files = targets.flatMap((thread) => thread.messages.flatMap((message) => message.files ?? []));
    try {
      await deleteFiles(files);
      setThreads((all) => all.filter((thread) => !targetIds.has(thread.id)));
      setSelected([]);
      setActiveId("");
      setConfirm(false);
    } catch {
      toast.error(t("Could not delete files", "Не удалось удалить файлы", "Fayllarni o‘chirib bo‘lmadi"));
    }
  }

  function submit(message: Message, address: string, subject: string, saveDraft: boolean) {
    const folder = saveDraft ? "draft" : "sent";
    const thread: Thread = {
      ...draft,
      id: draft?.id ?? crypto.randomUUID(),
      folder,
      address,
      name: address,
      subject,
      messages: [message],
    };
    setThreads((all) => [thread, ...all.filter((item) => item.id !== thread.id)]);
    changeView(folder);
    setParams({}, { replace: true });
  }

  function labelFor(thread: Thread) {
    if (view === "starred") return null;
    const label = labels.find(({ id }) => id === thread.label);
    return label && <span className="mail-tag" data-label={label.id}>{label.name}</span>;
  }

  function open(thread: Thread) {
    if (thread.folder === "draft") {
      setParams({ compose: thread.address, draft: thread.id }, { replace: true });
      return;
    }
    setSelected([]);
    setActiveId(thread.id);
  }

  const archive = view === "archive" || view === "bin" ? restore : t("Archive", "Архивировать", "Arxivlash");
  const spam = view === "spam" ? restore : t("Mark as spam", "В спам", "Spamga yuborish");
  const allImportant = targets.every((thread) => thread.important);
  const actions = (
    <div className="mail-actions">
      <img src={listActions} alt="" />
      <button title={archive} aria-label={archive} disabled={!targets.length}
        onClick={() => changeSelection((thread) =>
          move(thread, view === "bin" ? thread.previousFolder ?? "inbox" : view === "archive" ? "inbox" : "archive")
        )} />
      <button title={spam} aria-label={spam} disabled={!targets.length || view === "bin"}
        onClick={() => changeSelection((thread) =>
          move(thread, view === "spam" ? thread.previousFolder ?? "inbox" : "spam")
        )} />
      <button title={remove} aria-label={remove} disabled={!targets.length} onClick={removeSelection} />
    </div>
  );

  return (
    <PageContent title={title}>
      <div className="mail-layout">
        <MailFolders
          view={view} threads={threads} labels={labels}
          changeView={changeView}
          compose={() => setParams({ compose: "" }, { replace: true })}
          createLabel={(label) => {
            setLabels((existing) => [...existing, label]);
            if (targets.length) update(targetIds, (thread) => ({ ...thread, label: label.id }));
          }}
        />
        {active ? (
          <Conversation
            key={active.id}
            thread={active}
            label={labelFor(active)}
            onBack={() => setActiveId("")}
            onStar={() => update(targetIds, (thread) => ({ ...thread, starred: !thread.starred }))}
            onRemove={removeSelection}
            onReply={(message) => update(targetIds, (thread) => ({
              ...thread, messages: [...thread.messages, message],
            }))}
          />
        ) : (
          <section className="mail-list" aria-label={title}>
            <div className="panel">
              <div className="mail-toolbar">
                <input type="search" className="mail-search" value={search}
                  aria-label={t("Search mail", "Поиск по почте", "Xatlarni qidirish")}
                  placeholder={t("Search mail", "Поиск по почте", "Xatlarni qidirish")}
                  onChange={(event) => { setSearch(event.target.value); setPage(0); setSelected([]); }} />
                {actions}
              </div>
              {!!targets.length && (
                <div className="mail-batch">
                  <button onClick={() => setSelected([])} aria-label={t("Clear selection", "Снять выделение", "Tanlovni bekor qilish")}>
                    <X size={16} /> {targets.length}
                  </button>
                  <select aria-label={labelTitle} value="" onChange={(event) => {
                    const label = event.target.value;
                    changeSelection((thread) => ({ ...thread, label: label === "-" ? undefined : label }));
                  }}>
                    <option value="" disabled>{labelTitle}</option>
                    {labels.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                    <option value="-">{t("Remove label", "Снять ярлык", "Yorliqni olib tashlash")}</option>
                  </select>
                  <button onClick={() => changeSelection((thread) => ({ ...thread, important: !allImportant }))}>
                    {allImportant
                      ? t("Mark as unimportant", "Снять отметку важности", "Muhim belgisini olish")
                      : t("Mark as important", "Пометить важным", "Muhim deb belgilash")}
                  </button>
                </div>
              )}
              <ul className="mail-rows">
                {rows.map((thread) => {
                  const checked = targetIds.has(thread.id);
                  const subject = translate(thread.subject, t) || noSubject;
                  const name = thread.name || t("No recipient", "Нет получателя", "Qabul qiluvchi yo‘q");
                  const last = thread.messages[thread.messages.length - 1];
                  return (
                    <li key={thread.id} data-checked={checked}>
                      <label className="mail-select">
                        <input type="checkbox" aria-label={`${select}: ${name}`} checked={checked}
                          onChange={() => setSelected(checked
                            ? selected.filter((id) => id !== thread.id)
                            : [...selected, thread.id]
                          )} />
                      </label>
                      <button className="mail-star" aria-label={`${starTitle}: ${name}`} aria-pressed={!!thread.starred}
                        onClick={() => update(new Set([thread.id]), (item) => ({ ...item, starred: !item.starred }))}>
                        <img alt="" src={thread.starred ? starred : star} />
                      </button>
                      <button className="mail-summary" title={subject} onClick={() => open(thread)}>
                        <span className="mail-sender">{name}</span>
                        {labelFor(thread)}
                        <span className="mail-subject">{subject}</span>
                        <time>{mailTime(last.time, locale)}</time>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {!rows.length && (
                <p className="mail-empty" role="status">{t("No messages found", "Нет писем", "Xatlar topilmadi")}</p>
              )}
            </div>
            {!!rows.length && (
              <footer className="mail-pagination">
                <span aria-live="polite">{t(`Showing ${range} of ${number(matches.length)}`, `${range} из ${number(matches.length)}`, `${number(matches.length)} tadan ${range}`)}</span>
                <div className="mail-actions">
                  <img src={pages} alt="" />
                  <button disabled={current === 0} aria-label={t("Previous page", "Предыдущая страница", "Oldingi sahifa")}
                    onClick={() => { setPage(current - 1); setSelected([]); }} />
                  <button disabled={current >= lastPage} aria-label={t("Next page", "Следующая страница", "Keyingi sahifa")}
                    onClick={() => { setPage(current + 1); setSelected([]); }} />
                </div>
              </footer>
            )}
          </section>
        )}
      </div>
      {params.has("compose") && (
        <MailComposer
          compose={{ address: params.get("compose") ?? "", draft }}
          close={() => setParams({}, { replace: true })}
          submit={submit}
        />
      )}
      <Dialog open={confirm} onClose={() => setConfirm(false)} aria-labelledby="delete-mail-heading">
        <DialogTitle id="delete-mail-heading">
          {t("Delete permanently?", "Удалить безвозвратно?", "Butunlay o‘chirilsinmi?")}
        </DialogTitle>
        <div className="mail-footer">
          <button className="secondary-btn" onClick={() => setConfirm(false)}>
            {t("Cancel", "Отмена", "Bekor qilish")}
          </button>
          <button className="primary-btn" onClick={permanentlyDelete}>{remove}</button>
        </div>
      </Dialog>
    </PageContent>
  );
}
