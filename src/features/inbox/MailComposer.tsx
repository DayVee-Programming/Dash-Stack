import { useRef, useState, type FormEvent } from "react";
import { Dialog, DialogTitle } from "@mui/material";
import { File, FileImage, Mic, Paperclip, Send, X } from "lucide-react";
import { toast } from "react-toastify";
import { usePreferences } from "@/contexts/Preferences";
import { deleteFiles, download, storeFiles } from "./attachments";
import { translate, type Attachment, type Message, type Thread } from "./mail";

type Compose = { address: string; draft?: Thread };
type ComposerProps = {
  compose?: Compose;
  close?: () => void;
  submit: (message: Message, address: string, subject: string, saveDraft: boolean) => void;
};

export function FileLink({ file }: { file: Attachment }) {
  const { t } = usePreferences();
  return (
    <button type="button" className="mail-file" onClick={() =>
      download(file).catch(() => toast.error(t("File unavailable", "Файл недоступен", "Fayl mavjud emas")))
    }>
      <File size={16} />
      {file.name}
    </button>
  );
}

export default function MailComposer({ compose, close, submit }: ComposerProps) {
  const { t } = usePreferences();
  const input = useRef<HTMLInputElement>(null);
  const draft = compose?.draft;
  const originalFiles = draft?.messages[0].files ?? [];
  const [kept, setKept] = useState(originalFiles);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState(draft ? translate(draft.messages[0].text, t) : "");
  const send = t("Send", "Отправить", "Yuborish");
  const save = t("Save draft", "Сохранить черновик", "Qoralamani saqlash");
  const remove = t("Remove", "Убрать", "Olib tashlash");
  const fileSelectors = [
    { accept: "audio/*", icon: Mic, title: t("Attach audio", "Прикрепить аудио", "Audio biriktirish") },
    { accept: "", icon: Paperclip, title: t("Attach file", "Прикрепить файл", "Fayl biriktirish") },
    { accept: "image/*", icon: FileImage, title: t("Attach image", "Прикрепить изображение", "Rasm biriktirish") },
  ];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const address = String(data.get("address") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim();
    const saveDraft = (event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "draft";
    if (!text.trim() && !files.length && !kept.length && !(saveDraft && (address || subject))) {
      toast.info(t("Write a message or attach a file.", "Введите текст или прикрепите файл.", "Xabar yozing yoki fayl biriktiring."));
      return;
    }
    setBusy(true);
    try {
      const saved = files.length ? await storeFiles(files) : [];
      submit({
        outgoing: true,
        text: text.trim(),
        files: [...kept, ...saved],
        time: new Date().toISOString(),
      }, address, subject, saveDraft);
      setFiles([]);
      setText("");
      await deleteFiles(originalFiles.filter((file) => !kept.includes(file)));
    } catch {
      toast.error(t("Could not store files in this browser.", "Не удалось сохранить файлы в браузере.", "Fayllarni brauzerda saqlab bo‘lmadi."));
    } finally {
      setBusy(false);
    }
  }

  const form = (
    <form className={compose ? "mail-editor" : "mail-reply"} onSubmit={handleSubmit}>
      {compose && (
        <>
          <label>
            {t("To", "Кому", "Kimga")}
            <input className="field" name="address" type="email" required autoFocus
              defaultValue={compose.address} placeholder="name@example.com" />
          </label>
          <label>
            {t("Subject", "Тема", "Mavzu")}
            <input className="field" name="subject" required pattern=".*\S.*" maxLength={180}
              defaultValue={draft && translate(draft.subject, t)} />
          </label>
        </>
      )}
      <div className="mail-input">
        <textarea
          value={text}
          rows={compose ? 6 : 1}
          placeholder={t("Write a message", "Напишите сообщение", "Xabar yozing")}
          aria-label={t("Message", "Сообщение", "Xabar")}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (!compose && event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <input
          ref={input} type="file" multiple hidden
          onChange={(event) => {
            setFiles([...files, ...Array.from(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
        <div className="mail-tools">
          {fileSelectors.map(({ accept, title, icon: Icon }) => (
            <button type="button" key={title} aria-label={title} title={title} className="icon-btn"
              onClick={() => {
                if (input.current) {
                  input.current.accept = accept;
                  input.current.click();
                }
              }}>
              <Icon size={18} />
            </button>
          ))}
        </div>
        {!compose && (
          <button type="submit" disabled={busy} className="primary-btn" aria-label={send}>
            <span>{send}</span><Send size={14} />
          </button>
        )}
      </div>
      {(files.length > 0 || kept.length > 0) && (
        <ul className="mail-files">
          {kept.map((file) => (
            <li key={file.id}>
              <FileLink file={file} />
              <button type="button" aria-label={remove} onClick={() => setKept(kept.filter((f) => f.id !== file.id))}>
                <X size={16} />
              </button>
            </li>
          ))}
          {files.map((file, i) => (
            <li key={i}>
              {file.name}
              <button type="button" aria-label={remove} onClick={() => setFiles(files.filter((_, index) => i !== index))}>
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {compose && (
        <div className="mail-footer">
          <button type="button" className="secondary-btn" onClick={close} disabled={busy}>
            {t("Cancel", "Отмена", "Bekor qilish")}
          </button>
          <button type="submit" className="secondary-btn" value="draft" formNoValidate disabled={busy}>{save}</button>
          <button type="submit" className="primary-btn" disabled={busy}>{send}<Send size={16} /></button>
        </div>
      )}
    </form>
  );

  if (!compose) return form;
  return (
    <Dialog open fullWidth maxWidth="sm" onClose={busy ? undefined : close} aria-labelledby="compose-heading">
      <DialogTitle id="compose-heading">{t("Compose", "Написать", "Xat yozish")}</DialogTitle>
      {form}
    </Dialog>
  );
}
