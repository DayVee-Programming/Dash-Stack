import { useState } from "react";
import { Mail, Pencil } from "lucide-react";
import { Link } from "react-router";
import PageContent from "@/components/contents/PageContent";
import { usePreferences } from "@/contexts/Preferences";
import { useStoredState } from "@/utils/useStoredState";
import { contacts, initialPerson, members, usePositions, type Person } from "./people";
import PersonEditor from "./PersonEditor";
import "./directory.scss";

export default function PeopleDirectory({ team = false }: { team?: boolean }) {
  const { t } = usePreferences();
  const positionLabel = usePositions();
  const [people, setPeople] = useStoredState(
    team ? "dashstack.team" : "dashstack.contacts",
    team ? members : contacts,
  );
  const [editing, setEditing] = useState<Person | null>(null);
  const title = team ? t("Team", "Команда", "Jamoa") : t("Contact", "Контакты", "Kontaktlar");
  const addLabel = team
    ? t("Add New Member", "Добавить участника", "Yangi a’zo qo‘shish")
    : t("Add New Contact", "Добавить контакт", "Yangi kontakt qo‘shish");
  const editLabel = team
    ? t("Edit Member", "Изменить участника", "A’zoni tahrirlash")
    : t("Edit Contact", "Изменить контакт", "Kontaktni tahrirlash");

  function save(person: Person) {
    if (person.id) {
      setPeople((list) => list.map((entry) => entry.id === person.id ? person : entry));
    } else {
      const entry = { ...person, id: crypto.randomUUID() };
      setPeople((list) => [entry, ...list]);
    }
    setEditing(null);
  }

  function remove() {
    setPeople((list) => list.filter((entry) => entry.id !== editing?.id));
    setEditing(null);
  }

  return (
    <PageContent
      title={title}
      actions={<button className="primary-btn" onClick={() => setEditing(initialPerson())}>{addLabel}</button>}
    >
      <section className={`people-directory ${team ? "team" : "contacts"}`} aria-label={title}>
        {people.map((person) => {
          const { id, first, last, photo, email, position } = person;
          const name = `${first} ${last}`;
          return (
            <article key={id} className="panel person-card">
              <button className="person-profile" onClick={() => setEditing(person)} aria-label={`${editLabel}: ${name}`}>
                {photo ? (
                  <img className="person-photo" src={photo} alt="" />
                ) : (
                  <span className="person-photo initials">{first[0]}{last[0]}</span>
                )}
                <span className="edit-person"><Pencil size={16} /></span>
                <span className="person-name">{name}</span>
              </button>
              {team && <p className="person-role">{positionLabel(position)}</p>}
              <a className="person-email" href={`mailto:${email}`}>{email}</a>
              {!team && (
                <Link className="message-contact" to={`/inbox?compose=${encodeURIComponent(email)}`}>
                  <Mail size={18} />
                  {t("Message", "Написать", "Xabar yozish")}
                </Link>
              )}
            </article>
          );
        })}
      </section>
      {!people.length && (
        <p className="panel px-5 py-10 text-center">
          {team
            ? t("No team members", "Нет участников", "Jamoada a’zolar yo‘q")
            : t("No contacts", "Нет контактов", "Kontaktlar yo‘q")}
        </p>
      )}
      {editing && (
        <PersonEditor
          person={editing}
          team={team}
          title={editing.id ? editLabel : addLabel}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={editing.id ? remove : undefined}
        />
      )}
    </PageContent>
  );
}
