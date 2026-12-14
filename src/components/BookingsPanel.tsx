import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Booking,
  getBookings,
  updateBooking,
  deleteBooking,
  confirmBooking,
  confirmPayment,
  declineBooking,
} from "../services/bookingService";
import { APARTMENTS } from "../data/apartments";
import { errorMessage } from "../utils/errorMessage";
import { ActivePanel, PanelMode } from "../types/Bookingconstant";
import BookingRow from "./BookingRow";
import { BookingUpdate } from "./BookingEditForm";
import { ConfirmValues } from "./BookingConfirmForm";
import { DeclineValues } from "./BookingDeclineForm";
import ManualBookingForm from "./ManualBookingForm";
import BlockRow from "./BlockRow";

const BookingsPanel: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [apartmentId, setApartmentId] = useState<string>("all");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [active, setActive] = useState<ActivePanel>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getBookings(apartmentId === "all" ? undefined : apartmentId);
      setBookings(data);
    } catch (e) {
      setError(errorMessage(e, "Fehler beim Laden."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
    setActive(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apartmentId]);

  const sortedBookings = useMemo(
    () => [...bookings].sort((a, b) => a.dateFrom.localeCompare(b.dateFrom)),
    [bookings]
  );

  const openPanel = (id: string, mode: PanelMode) => {
    setActive({ id, mode });
    setError(null);
    setSuccess(null);
  };

  const closePanel = () => setActive(null);

  // Посилання з листа: /#/admin?confirm=<id> одразу відкриває панель підтвердження
  useEffect(() => {
    const id = searchParams.get("confirm");
    if (!id || bookings.length === 0) return;
    if (bookings.some((x) => x.id === id)) {
      openPanel(id, "confirm");
      setTimeout(
        () => document.getElementById(`booking-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }),
        50
      );
    }
    searchParams.delete("confirm");
    setSearchParams(searchParams, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings]);

  const sendDecline = async (b: Booking, v: DeclineValues) => {
    const text = v.alternative.trim()
      ? `Absage mit Alternativvorschlag an ${b.email} senden?`
      : `Absage (keine Verfügbarkeit) an ${b.email} senden?`;
    if (!window.confirm(text)) return;
    setBusyId(b.id);
    setError(null);
    setSuccess(null);
    try {
      await declineBooking(b.id, {
        salutation: v.salutation || undefined,
        alternative: v.alternative.trim() || undefined,
        note: v.note.trim() || undefined,
      });
      closePanel();
      setSuccess(`Absage an ${b.email} gesendet. Die Termine sind wieder frei.`);
      await loadBookings();
    } catch (e) {
      setError(errorMessage(e, "Die Absage konnte nicht gesendet werden."));
    } finally {
      setBusyId(null);
    }
  };

  const sendConfirmation = async (b: Booking, v: ConfirmValues) => {
    if (!v.deadline) {
      setError("Bitte eine Zahlungsfrist angeben.");
      return;
    }
    if (!(Number(v.total) > 0)) {
      setError("Bitte einen gültigen Gesamtpreis angeben.");
      return;
    }
    setBusyId(b.id);
    setError(null);
    setSuccess(null);
    try {
      await confirmBooking(b.id, {
        grandTotal: Number(v.total),
        paymentDeadline: v.deadline,
        salutation: v.salutation || undefined,
        note: v.note.trim() || undefined,
      });
      closePanel();
      setSuccess(`Buchungsbestätigung an ${b.email} gesendet.`);
      await loadBookings();
    } catch (e) {
      setError(errorMessage(e, "Die Bestätigung konnte nicht gesendet werden."));
    } finally {
      setBusyId(null);
    }
  };

  const handlePaymentConfirmed = async (b: Booking) => {
    if (!window.confirm(`Zahlungseingang von €${b.grandTotal} bestätigen und E-Mail an ${b.email} senden?`)) return;
    setBusyId(b.id);
    setError(null);
    setSuccess(null);
    try {
      await confirmPayment(b.id);
      setSuccess(`Zahlungsbestätigung an ${b.email} gesendet.`);
      await loadBookings();
    } catch (e) {
      setError(errorMessage(e, "Die Zahlungsbestätigung konnte nicht gesendet werden."));
    } finally {
      setBusyId(null);
    }
  };

  const saveEdit = async (id: string, data: BookingUpdate) => {
    setError(null);
    setSuccess(null);
    try {
      await updateBooking(id, data);
      closePanel();
      setSuccess("Buchung wurde aktualisiert.");
      await loadBookings();
    } catch (e) {
      setError(errorMessage(e, "Fehler beim Aktualisieren."));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBooking(id);
      setSuccess("Buchung wurde gelöscht.");
      await loadBookings();
    } catch (e) {
      setError(errorMessage(e, "Fehler beim Löschen."));
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__field">
        <label className="admin-panel__label">Apartment</label>
        <select
          className="admin-panel__input"
          value={apartmentId}
          onChange={(e) => setApartmentId(e.target.value)}
        >
          <option value="all">Alle Apartments</option>
          {APARTMENTS.map((a) => (
            <option key={a.id} value={a.id}>{a.label}</option>
          ))}
        </select>
      </div>

      {error && <p className="admin-panel__error">{error}</p>}
      {success && <p className="admin-panel__success">{success}</p>}

      <ManualBookingForm
        onCreated={(message) => {
          setError(null);
          setSuccess(message);
          loadBookings();
        }}
      />

      <h3 className="admin-panel__subtitle">Alle Buchungen</h3>

      {loading ? (
        <p className="admin-panel__note">Lädt…</p>
      ) : sortedBookings.length === 0 ? (
        <p className="admin-panel__note">Es gibt noch keine Buchungen.</p>
      ) : (
        <div className="admin-list">
          {sortedBookings.map((b) =>
            (b.status as string) === "blocked" ? (
              <BlockRow key={b.id} booking={b} onDelete={() => handleDelete(b.id)} />
            ) : (
            <BookingRow
              key={b.id}
              booking={b}
              mode={active?.id === b.id ? active.mode : null}
              busy={busyId === b.id}
              onOpen={(mode) => openPanel(b.id, mode)}
              onClose={closePanel}
              onSave={(data) => saveEdit(b.id, data)}
              onSendConfirmation={(v) => sendConfirmation(b, v)}
              onSendDecline={(v) => sendDecline(b, v)}
              onPaymentConfirmed={() => handlePaymentConfirmed(b)}
              onDelete={() => handleDelete(b.id)}
            />
            )
          )}
        </div>
      )}
    </div>
  );
};

export default BookingsPanel;
