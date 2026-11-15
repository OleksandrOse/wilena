import { Booking } from "../services/bookingService";
import { PanelMode } from "../types/Bookingconstant";

type Props = {
  booking: Booking;
  mode: PanelMode | null;
  busy: boolean;
  onDecline: () => void;
  onConfirm: () => void;
  onPaymentConfirmed: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

const BookingActions: React.FC<Props> = ({
  booking: b, mode, busy, onDecline, onConfirm, onPaymentConfirmed, onEdit, onDelete,
}) => {
  const status = b.status ?? "requested";

  return (
    <div className="admin-list__actions">
      {(status === "requested" || status === "awaiting_payment") && mode !== "decline" && (
        <button className="admin-list__edit-btn" onClick={onDecline}>
          Ablehnen / Alternative
        </button>
      )}
      {status === "requested" && mode !== "confirm" && (
        <button className="admin-list__save" onClick={onConfirm}>
          Buchung bestätigen
        </button>
      )}
      {status === "awaiting_payment" && (
        <>
          <button className="admin-list__save" disabled={busy} onClick={onPaymentConfirmed}>
            Zahlung bestätigen
          </button>
          {mode !== "confirm" && (
            <button className="admin-list__edit-btn" onClick={onConfirm}>
              Bestätigung erneut senden
            </button>
          )}
        </>
      )}
      <button className="admin-list__edit-btn" onClick={onEdit}>Bearbeiten</button>
      <button className="admin-list__delete-btn" onClick={onDelete}>Löschen</button>
    </div>
  );
};

export default BookingActions;
