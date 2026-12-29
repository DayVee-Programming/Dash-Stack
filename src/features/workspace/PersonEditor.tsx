import { useMessages } from "@/locales";
import { useState } from "react";
import { usePositions, type Person } from "./people";
import PhotoInput from "./PhotoInput";
import WorkspaceDialog from "./WorkspaceDialog";

type Props = {
  person: Person;
  team: boolean;
  title: string;
  onClose: () => void;
  onSave: (person: Person) => void;
  onDelete?: () => void;
};

export default function PersonEditor({ person, team, title, onClose, onSave, onDelete }: Props) {
  const msg = useMessages();
  const positionLabel = usePositions();
  const [uploading, setUploading] = useState(false);
  const position = positionLabel(person.position);

  function save(data: FormData) {
    const job = String(data.get("position") ?? "").trim();
    onSave({
      id: person.id,
      first: String(data.get("first")).trim(),
      last: String(data.get("last")).trim(),
      email: String(data.get("email")).trim(),
      phone: String(data.get("phone")).trim(),
      birthday: String(data.get("birthday") ?? ""),
      position: job === position ? person.position : job,
      gender: String(data.get("gender")),
      photo: String(data.get("photo")),
    });
  }

  return (
    <WorkspaceDialog title={title} onClose={onClose} onSave={save} onDelete={onDelete} busy={uploading}>
      <PhotoInput initial={person.photo} onBusy={setUploading} />
      <label>
        {msg("people.firstName")}
        <input
          className="field"
          name="first"
          autoComplete="given-name"
          required
          maxLength={50}
          pattern=".*\S.*"
          defaultValue={person.first}
        />
      </label>
      <label>
        {msg("people.lastName")}
        <input
          className="field"
          name="last"
          autoComplete="family-name"
          required
          maxLength={50}
          pattern=".*\S.*"
          defaultValue={person.last}
        />
      </label>
      <label>
        {msg("people.email")}
        <input className="field" name="email" autoComplete="email" required type="email" maxLength={128} defaultValue={person.email} />
      </label>
      <label>
        {msg("people.phoneNumber")}
        <input className="field" name="phone" autoComplete="tel" type="tel" maxLength={32} defaultValue={person.phone} />
      </label>
      {team ? (
        <label>
          {msg("people.position")}
          <input className="field" name="position" required maxLength={70} pattern=".*\S.*" defaultValue={position} />
        </label>
      ) : (
        <label>
          {msg("people.dateOfBirth")}
          <input className="field" name="birthday" autoComplete="bday" type="date" max={new Date().toLocaleDateString("sv-SE")} defaultValue={person.birthday} />
        </label>
      )}
      <label>
        {msg("people.gender")}
        <select className="field" name="gender" defaultValue={person.gender}>
          <option value="">{msg("people.unspecified")}</option>
          <option value="male">{msg("people.male")}</option>
          <option value="female">{msg("people.female")}</option>
          <option value="other">{msg("people.other")}</option>
        </select>
      </label>
    </WorkspaceDialog>
  );
}
