import { Booking } from "../services/bookingService";
import { APARTMENTS } from "../data/apartments";
import "../styles/ManualBooking.scss";

const fmt = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
};

type Props = {
  booking: Booking;
  onDelete: () => void;
};

/** Zeile für eine extern gebuchte (gesperrte) Zeitspanne, z. B. von Booking.com. */
const BlockRow: React.FC<Props> = ({ booking, onDelete }) => {
  const label = APARTMENTS.find((a) => a.id === booking.roomId)?.label ?? `Apartment ${booking.roomId}`;

  const handleDelete = () => {
    if (
      window.confirm(
        `Externe Buchung ${label}, ${fmt(booking.dateFrom)} – ${fmt(booking.dateTo)} löschen? Die Tage sind danach wieder buchbar.`
      )
    ) {
      onDelete();
    }
  };

  return (
    <div className="block-row" id={`booking-${booking.id}`}>
      <div>
        <div className="block-row__top">
          <strong>{label}</strong>
          <span className="block-row__badge">Extern gebucht</span>
        </div>
        <div className="block-row__dates">
          {fmt(booking.dateFrom)} – {fmt(booking.dateTo)} · {booking.nights} {booking.nights === 1 ? "Nacht" : "Nächte"}
        </div>
        {booking.lastName && <div className="block-row__note">{booking.lastName}</div>}
      </div>
      <button type="button" className="block-row__del" onClick={handleDelete}>
        Löschen
      </button>
    </div>
  );
};

export default BlockRow;
