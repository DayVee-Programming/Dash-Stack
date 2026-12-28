import { useEffect, useRef, useState } from "react";
import { Menu, MenuItem } from "@mui/material";
import { toast } from "react-toastify";
import { usePreferences } from "@/contexts/Preferences";
import MailComposer, { FileLink } from "./MailComposer";
import { mailTime, translate, type Message, type Thread } from "./mail";
import back from "./assets/back.svg";
import more from "./assets/more.svg";
import moreWhite from "./assets/more-white.svg";
import avatar from "./assets/avatar.svg";
import actions from "./assets/thread-actions.svg";
import type { ReactNode } from "react";

type ConversationProps = {
  thread: Thread;
  label: ReactNode;
  onBack: () => void;
  onStar: () => void;
  onRemove: () => void;
  onReply: (message: Message) => void;
};

export default function Conversation({
  thread,
  label,
  onBack,
  onStar,
  onRemove,
  onReply,
}: ConversationProps) {
  const { t, language } = usePreferences();
  const [menu, setMenu] = useState<{ anchor: HTMLButtonElement; text: string }>();
  const feed = useRef<HTMLDivElement>(null);
  const goBack = t("Back", "Назад", "Orqaga");
  const print = t("Print", "Печать", "Chop etish");
  const star = t("Starred", "Избранное", "Yulduzchali");
  const remove = t("Delete", "Удалить", "O‘chirish");
  const copy = t("Copy text", "Скопировать текст", "Matnni nusxalash");
  const canReply = thread.folder !== "bin" && thread.folder !== "spam";

  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight;
  }, [thread.messages.length]);

  async function copyText() {
    if (!menu) return;
    setMenu(undefined);
    try {
      await navigator.clipboard.writeText(menu.text);
      toast.success(t("Copied", "Скопировано", "Nusxalandi"));
    } catch {
      toast.error(t("Copy failed", "Не удалось скопировать", "Nusxalab bo‘lmadi"));
    }
  }

  return (
    <article className="mail-thread panel">
      <header className="mail-thread-header">
        <button className="mail-back" title={goBack} aria-label={goBack} onClick={onBack}>
          <img src={back} alt="" />
        </button>
        <h2 title={thread.address}>{thread.name || thread.address}</h2>
        {label}
        <div className="mail-actions">
          <img src={actions} alt="" />
          <button title={print} aria-label={print} onClick={() => window.print()} />
          <button title={star} aria-label={star} aria-pressed={!!thread.starred} onClick={onStar} />
          <button title={remove} aria-label={remove} onClick={onRemove} />
        </div>
      </header>
      <div ref={feed} className="mail-messages" role="log" aria-label={translate(thread.subject, t)}>
        {thread.messages.map((message, index) => {
          const text = translate(message.text, t);
          return (
            <div className="mail-message" data-outgoing={!!message.outgoing} key={index}>
              {!message.outgoing && <img src={avatar} className="mail-avatar" alt="" />}
              <div className="mail-bubble">
                {text && <p>{text}</p>}
                {message.files?.map((file) => <FileLink key={file.id} file={file} />)}
                <div className="mail-message-meta">
                  <time>{mailTime(message.time, language)}</time>
                  {text && (
                    <button title={copy} aria-label={copy} aria-haspopup="menu"
                      onClick={(event) => setMenu({ anchor: event.currentTarget, text })}>
                      <img src={message.outgoing ? moreWhite : more} alt="" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <Menu open={!!menu} anchorEl={menu?.anchor} onClose={() => setMenu(undefined)}>
        <MenuItem onClick={copyText}>{copy}</MenuItem>
      </Menu>
      {canReply && <MailComposer submit={onReply} />}
    </article>
  );
}
