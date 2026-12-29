import { useMessages } from "@/locales";
import Pagination from "@/ui/Pagination";
import ConfirmDialog from "@/ui/ConfirmDialog";
import EmptyState from "@/ui/EmptyState";
import { useState } from "react";
import { useLocation } from "react-router";
import { X } from "lucide-react";
import { toast } from "react-toastify";
import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import { useStoredState } from "@/utils/useStoredState";
import { pageIndex, pageParam, useListParams } from "@/utils/useListParams";
import MailFolders from "@/features/inbox/MailFolders";
import MailComposer from "@/features/inbox/MailComposer";
import Conversation from "@/features/inbox/Conversation";
import { deleteFiles } from "@/features/inbox/attachments";
import {
  initialMail,
  listByView,
  mailTime,
  mailView,
  move,
  translate,
  type Label,
  type Message,
  type Thread,
  type View,
} from "@/features/inbox/mail";
import listActions from "@/features/inbox/assets/list-actions.svg";
import star from "@/features/inbox/assets/star.svg";
import starred from "@/features/inbox/assets/starred.svg";
import "@/features/inbox/inbox.scss";

const pageSize = 12;

export default function InboxPage() {
  const msg = useMessages();
  const { t, locale } = usePreferences();
  const { params, update: navigate } = useListParams();
  const location = useLocation();
  const [threads, setThreads] = useStoredState("inbox.threads", initialMail);
  const [customLabels, setLabels] = useStoredState<Label[]>("inbox.labels", []);
  const [pendingDelete, setPendingDelete] = useState("");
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
  const remove = msg("common.delete");
  const restore = t("Restore", "Восстановить", "Tiklash");
  const select = t("Select", "Выбрать", "Tanlash");
  const noSubject = t("(No subject)", "(Без темы)", "(Mavzusiz)");
  const view = mailView(params, labels);
  const search = params.get("q") ?? "";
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
  const current = pageIndex(params, matches.length, pageSize);
  const start = current * pageSize;
  const rows = matches.slice(start, start + pageSize);
  const active = matches.find((thread) => thread.folder !== "draft" && thread.id === params.get("thread"));
  const checkedIds = new Set(params.getAll("selected"));
  const targets = active ? [active] : rows.filter(({ id }) => checkedIds.has(id));
  const targetIds = new Set(targets.map(({ id }) => id));
  const deletionKey = view === "bin" && targets.length ? JSON.stringify([location.key, ...targetIds]) : "";
  const confirm = !!pendingDelete && pendingDelete === deletionKey;
  if (pendingDelete && !confirm) setPendingDelete("");

  function setConfirm(open: boolean) {
    setPendingDelete(open ? deletionKey : "");
  }

  function changeView(next: View, replace = false) {
    navigate({
      folder: Array.isArray(next) || next === "inbox" ? null : next,
      label: Array.isArray(next) ? next : null,
      q: null, page: null, selected: null, thread: null, compose: null, draft: null,
    }, replace);
  }

  function setPage(index: number) {
    navigate({ page: pageParam(index), selected: null, thread: null });
  }

  function update(ids: Set<string>, change: (thread: Thread) => Thread) {
    setThreads((all) => all.map((thread) => ids.has(thread.id) ? change(thread) : thread));
  }

  function changeSelection(change: (thread: Thread) => Thread) {
    update(targetIds, change);
    navigate({ selected: null, thread: null }, true);
  }

  function removeSelection() {
    if (view === "bin") setConfirm(true);
    else changeSelection((thread) => move(thread, "bin"));
  }

  async function permanentlyDelete() {
    if (!confirm) return;
    const files = targets.flatMap((thread) => thread.messages.flatMap((message) => message.files ?? []));
    try {
      await deleteFiles(files);
      setThreads((all) => all.filter((thread) => !targetIds.has(thread.id)));
      navigate({ selected: null, thread: null }, true);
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
    changeView(folder, true);
  }

  function labelFor(thread: Thread) {
    if (view === "starred") return null;
    const label = labels.find(({ id }) => id === thread.label);
    return label && <span className="mail-tag" data-label={label.id}>{label.name}</span>;
  }

  function open(thread: Thread) {
    if (thread.folder === "draft") {
      navigate({ compose: thread.address, draft: thread.id });
      return;
    }
    navigate({ thread: thread.id });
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
          compose={() => navigate({ compose: "", draft: null })}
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
            onBack={() => navigate({ thread: null })}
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
                  onChange={(event) => navigate({
                    q: event.target.value || null, page: null, selected: null, thread: null,
                  }, true)} />
                {actions}
              </div>
              {!!targets.length && (
                <div className="mail-batch">
                  <button onClick={() => navigate({ selected: null })} aria-label={t("Clear selection", "Снять выделение", "Tanlovni bekor qilish")}>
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
                          onChange={() => {
                            const selected = new Set(targetIds);
                            if (checked) selected.delete(thread.id);
                            else selected.add(thread.id);
                            navigate({ selected: [...selected] });
                          }} />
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
                <EmptyState className="mail-empty">{msg("inbox.empty")}</EmptyState>
              )}
            </div>
            <Pagination variant="mail" page={current} count={matches.length} pageSize={pageSize} onChange={setPage} />
          </section>
        )}
      </div>
      {params.has("compose") && (!params.has("draft") || draft) && (
        <MailComposer
          key={draft?.id ?? params.get("compose")}
          compose={{ address: draft?.address ?? params.get("compose") ?? "", draft }}
          close={() => navigate({ compose: null, draft: null })}
          submit={submit}
        />
      )}
      {confirm && (
        <ConfirmDialog title={msg("inbox.confirmDelete")} onCancel={() => setConfirm(false)} onConfirm={permanentlyDelete} />
      )}
    </PageContent>
  );
}
