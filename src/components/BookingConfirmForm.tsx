import { useState } from "react";
import { Booking } from "../services/bookingService";
import { plusDaysISO, Salutation } from "../types/Bookingconstant";
import SalutationSelect from "./SalutationSelect";

export type ConfirmValues = {
  total: string;
  deadline: string;
  salutation: Salutation;
  note: string;
};

type Props = {
  booking: Booking;
  busy: boolean;
  onSubmit: (values: ConfirmValues) => void;
  onCancel: () => void;
};

const BookingConfirmForm: React.FC<Props> = ({ booking: b, busy, onSubmit, onCancel }) => {
  const [total, setTotal] = useState(String(b.grandTotal));
  const [deadline, setDeadline] = useState(b.paymentDeadline ?? plusDaysISO(7));
  const [salutation, setSalutation] = useState<Salutation>((b.salutation ?? "") as Salutation);
  const [note, setNote] = useState("");

  return (
    <div className="admin-confirm">
      <p className="admin-confirm__title">Buchungsbestätigung an {b.email} senden</p>
      <div className="admin-form__row">
        <label className="admin-confirm__field">
          Gesamtpreis (€)
          <input className="admin-panel__input" type="number" min={0} step="0.01" value={total} onChange={(e) => setTotal(e.target.value)} />
        </label>
        <label className="admin-confirm__field">
          Zahlungsfrist
          <input className="admin-panel__input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </label>
        <label className="admin-confirm__field">
          Anrede
          <SalutationSelect value={salutation} onChange={setSalutation} />
        </label>
      </div>
      <textarea
        className="admin-panel__input"
        rows={2}
        maxLength={1000}
        placeholder="Persönliche Nachricht (optional, erscheint im Mailtext)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <p className="admin-confirm__hint">
        Weitere Daten (Termine, Gäste, Kontakt) vorher über „Bearbeiten“ ändern.
      </p>
      <div className="admin-list__actions">
        <button
          className="admin-list__save"
          disabled={busy}
          onClick={() => onSubmit({ total, deadline, salutation, note })}
        >
          {busy ? "Wird gesendet…" : "Bestätigung senden"}
        </button>
        <button className="admin-list__cancel" onClick={onCancel}>Abbrechen</button>
      </div>
    </div>
  );
};

export default BookingConfirmForm;
