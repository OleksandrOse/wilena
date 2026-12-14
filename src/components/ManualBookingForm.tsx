import { useState } from "react";
import { APARTMENTS } from "../data/apartments";
import "../styles/ManualBooking.scss";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8080";

const fmt = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
};

type Props = { onCreated: (message: string) => void };

const ManualBookingForm: React.FC<Props> = ({ onCreated }) => {
  const [open, setOpen] = useState(false);
  const [roomId, setRoomId] = useState<string>(APARTMENTS[0]?.id ?? "1");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [note, setNote] = useState("Booking.com");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setFrom("");
    setTo("");
    setNote("Booking.com");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!from || !to) {
      setError("Bitte Anreise- und Abreisedatum wählen.");
      return;
    }
    if (from >= to) {
      setError("Das Abreisedatum muss nach dem Anreisedatum liegen.");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("adminAccessToken");
      const res = await fetch(`${API_URL}/bookings/block`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ roomId, dateFrom: from, dateTo: to, note }),
      });
      if (!res.ok) {
        let msg = "Die Buchung konnte nicht gespeichert werden.";
        try {
          const data = await res.json();
          if (data?.message) msg = data.message;
        } catch {
          // keine JSON-Antwort: Standardtext bleibt
        }
        throw new Error(msg);
      }
      const label = APARTMENTS.find((a) => a.id === roomId)?.label ?? `Apartment ${roomId}`;
      onCreated(`Externe Buchung eingetragen: ${label}, ${fmt(from)} – ${fmt(to)}. Die Tage sind auf der Website gesperrt.`);
      reset();
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Die Buchung konnte nicht gespeichert werden.");
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button type="button" className="mbook__open" onClick={() => setOpen(true)}>
        + Externe Buchung eintragen
      </button>
    );
  }

  return (
    <form className="mbook" onSubmit={handleSubmit}>
      <h3 className="mbook__title">Externe Buchung eintragen</h3>
      <p className="mbook__hint">
        Für Buchungen, die z.&nbsp;B. über Booking.com eingehen. Die Tage sind danach auf der Website nicht mehr
        buchbar. Der Abreisetag bleibt frei.
      </p>

      <div className="mbook__grid">
        <label className="mbook__field">
          <span>Apartment</span>
          <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            {APARTMENTS.map((a) => (
              <option key={a.id} value={a.id}>{a.label}</option>
            ))}
          </select>
        </label>

        <label className="mbook__field">
          <span>Anreise</span>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} required />
        </label>

        <label className="mbook__field">
          <span>Abreise</span>
          <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} required />
        </label>

        <label className="mbook__field">
          <span>Notiz (z.&nbsp;B. Gastname)</span>
          <input type="text" value={note} maxLength={80} onChange={(e) => setNote(e.target.value)} />
        </label>
      </div>

      {error && <p className="mbook__error">{error}</p>}

      <div className="mbook__buttons">
        <button type="submit" className="mbook__btn" disabled={saving}>
          {saving ? "Speichern…" : "Speichern"}
        </button>
        <button
          type="button"
          className="mbook__btn mbook__btn--ghost"
          disabled={saving}
          onClick={() => { reset(); setOpen(false); }}
        >
          Abbrechen
        </button>
      </div>
    </form>
  );
};

export default ManualBookingForm;
