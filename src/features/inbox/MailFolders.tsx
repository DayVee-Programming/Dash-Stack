import { useMessages } from "@/locales";
import { useState } from "react";
import { Dialog, DialogTitle } from "@mui/material";
import { Archive, Check, Plus } from "lucide-react";
import { listByView, type FolderView, type Label, type Thread, type View } from "./mail";
import inbox from "./assets/inbox.svg";
import starred from "./assets/star-folder.svg";
import sent from "./assets/sent.svg";
import draft from "./assets/draft.svg";
import spam from "./assets/spam.svg";
import important from "./assets/important.svg";
import bin from "./assets/bin.svg";

type Props = {
  threads: Thread[];
  labels: Label[];
  view: View;
  changeView: (view: View) => void;
  createLabel: (label: Label) => void;
  compose: () => void;
};

export default function MailFolders({ threads, labels, view, changeView, createLabel, compose }: Props) {
  const msg = useMessages();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const folders: { id: FolderView; name: string; icon?: string }[] = [
    { id: "inbox", name: msg("header.inbox"), icon: inbox },
    { id: "starred", name: msg("inbox.starred"), icon: starred },
    { id: "sent", name: msg("inbox.sent"), icon: sent },
    { id: "draft", name: msg("inbox.draft"), icon: draft },
    { id: "spam", name: msg("inbox.spam"), icon: spam },
    { id: "important", name: msg("inbox.important"), icon: important },
    { id: "bin", name: msg("inbox.bin"), icon: bin },
  ];
  if (view === "archive" || threads.some((thread) => thread.folder === "archive"))
    folders.push({ id: "archive", name: msg("inbox.archive") });

  const myEmail = msg("inbox.myEmail");
  const label = msg("inbox.label");
  const create = msg("inbox.createNewLabel");
  const duplicate = labels.some((item) => item.name.toLowerCase() === name.trim().toLowerCase());
  const selected = Array.isArray(view) ? view : [];

  function toggleLabel(id: string) {
    const next = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id];
    changeView(next.length ? next : "inbox");
  }

  const compact = (
    <select aria-label={myEmail} className="mail-mobile-view field" value={Array.isArray(view) ? "" : view}
      onChange={(event) => {
        const value = event.target.value;
        if (value.startsWith("label:")) toggleLabel(value.slice(6));
        else changeView(value as FolderView);
      }}>
      {!!selected.length && (
        <option disabled value="">{labels.filter(({ id }) => selected.includes(id)).map(({ name }) => name).join(", ")}</option>
      )}
      <optgroup label={myEmail}>
        {folders.map(({ id, name }) => <option key={id} value={id}>{name} ({listByView(threads, id).length})</option>)}
      </optgroup>
      <optgroup label={label}>
        {labels.map(({ id, name }) => (
          <option key={id} value={`label:${id}`}>{selected.includes(id) ? `✓ ${name}` : name}</option>
        ))}
      </optgroup>
    </select>
  );

  return (
    <nav className="mail-folders panel" aria-label={myEmail}>
      <button className="primary-btn" onClick={compose}><Plus size={14} />{msg("compose.compose")}</button>
      {compact}
      <div className="mail-folders-desktop">
        <h2>{myEmail}</h2>
        {folders.map(({ id, name, icon }) => (
          <button key={id} aria-current={view === id} onClick={() => changeView(id)}>
            {icon ? <img src={icon} alt="" /> : <Archive size={16} />}
            <span>{name}</span>
            <span className="mail-count">{listByView(threads, id).length}</span>
          </button>
        ))}
        <h2 id="mail-label-heading">{label}</h2>
        <div role="group" aria-labelledby="mail-label-heading">
          {labels.map(({ id, name }) => (
            <label key={id} className="mail-label-filter">
              <input type="checkbox" checked={selected.includes(id)} onChange={() => toggleLabel(id)} />
              <span className="mail-label-square" data-label={id}>
                <Check size={14} strokeWidth={3} aria-hidden="true" />
              </span>
              {name}
            </label>
          ))}
        </div>
      </div>
      <button className="mail-add-label" title={create} aria-label={create}
        onClick={() => { setCreating(true); setName(""); }}>
        <Plus size={16} /><span>{create}</span>
      </button>
      <Dialog open={creating} onClose={() => setCreating(false)} aria-labelledby="label-heading">
        <DialogTitle id="label-heading">{create}</DialogTitle>
        <form className="mail-editor" onSubmit={(event) => {
          event.preventDefault();
          if (duplicate || !name.trim()) return;
          createLabel({ id: crypto.randomUUID(), name: name.trim() });
          setCreating(false);
        }}>
          <label>
            {label}
            <input className="field" maxLength={36} autoFocus required value={name}
              onChange={(event) => setName(event.target.value)} />
          </label>
          {duplicate && <p role="alert">{msg("inbox.thisLabelAlreadyExists")}</p>}
          <div className="mail-footer">
            <button type="button" className="secondary-btn" onClick={() => setCreating(false)}>
              {msg("common.cancel")}
            </button>
            <button type="submit" className="primary-btn" disabled={duplicate || !name.trim()}>
              {msg("inbox.create")}
            </button>
          </div>
        </form>
      </Dialog>
    </nav>
  );
}
