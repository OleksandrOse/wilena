import { useState } from "react";
import { Booking } from "../services/bookingService";
import { Salutation } from "../types/Bookingconstant";
import SalutationSelect from "./SalutationSelect";

export type DeclineValues = {
  salutation: Salutation;
  alternative: string;
  note: string;
};

type Props = {
  booking: Booking;
  busy: boolean;
  onSubmit: (values: DeclineValues) => void;
  onCancel: () => void;
};

const BookingDeclineForm: React.FC<Props> = ({ booking: b, busy, onSubmit, onCancel }) => {
  const [salutation, setSalutation] = useState<Salutation>((b.salutation ?? "") as Salutation);
  const [alternative, setAlternative] = useState("");
  const [note, setNote] = useState("");

  return (
    <div className="admin-confirm admin-confirm--decline">
      <p className="admin-confirm__title">Absage an {b.email} senden</p>
      <label className="admin-confirm__field">
        Anrede
        <SalutationSelect value={salutation} onChange={setSalutation} />
      </label>
      <label className="admin-confirm__field">
        Alternativvorschlag (optional)
        <textarea
          className="admin-panel__input"
          rows={3}
          maxLength={1000}
          placeholder="z. B. Apartment 172 ist im selben Zeitraum frei (€ 95 / Nacht) oder wir hätten vom 12.–16.12. noch Platz."
          value={alternative}
          onChange={(e) => setAlternative(e.target.value)}
        />
      </label>
      <textarea
        className="admin-panel__input"
        rows={2}
        maxLength={1000}
        placeholder="Persönliche Nachricht (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <p className="admin-confirm__hint">
        Ohne Alternativvorschlag erhält der Gast eine Absage mit dem Angebot, einen anderen Zeitraum zu finden.
        Nach dem Senden werden die Termine wieder freigegeben.
      </p>
      <div className="admin-list__actions">
        <button
          className="admin-list__delete-btn"
          disabled={busy}
          onClick={() => onSubmit({ salutation, alternative, note })}
        >
          {busy ? "Wird gesendet…" : "Absage senden"}
        </button>
        <button className="admin-list__cancel" onClick={onCancel}>Abbrechen</button>
      </div>
    </div>
  );
};

export default BookingDeclineForm;
