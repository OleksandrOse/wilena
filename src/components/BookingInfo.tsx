import { Booking } from "../services/bookingService";
import { fmtDate } from "../utils/pricing";
import { PET_FEE, COT_FEE, RATE_LABELS, STATUS_LABELS } from "../types/Bookingconstant";

type Props = { booking: Booking };

const BookingInfo: React.FC<Props> = ({ booking: b }) => {
  const kurtaxPerNight = b.nights > 0 ? b.kurtaxTotal / b.nights : 0;

  return (
    <div className="admin-list__info admin-list__info--review">
      <div className="admin-list__review-head">
        <span className="admin-list__review-name">
          {b.firstName} {b.lastName} · {b.roomName ?? b.roomId}
        </span>
        <span className="admin-list__price">€{b.grandTotal}</span>
      </div>
      <p className="admin-list__review-text">
        <span className={`admin-status admin-status--${b.status ?? "requested"}`}>
          {STATUS_LABELS[b.status ?? "requested"]}
        </span>
        {b.paymentDeadline && b.status !== "paid"
          ? ` · Zahlungsfrist: ${fmtDate(b.paymentDeadline)}`
          : ""}
      </p>
      <p className="admin-list__review-text">
        {fmtDate(b.dateFrom)} – {fmtDate(b.dateTo)} ({b.nights} Nacht{b.nights !== 1 ? "e" : ""}) ·{" "}
        {b.adults} Erw.{b.children > 0 ? `, ${b.children} Kind${b.children !== 1 ? "er" : ""}` : ""}
        {b.hasDog ? ` · 🐕 Hund (+€${PET_FEE})` : ""}
        {b.hasCot ? ` · 🛏️ Gitterbett (+€${COT_FEE})` : ""}
      </p>
      <p className="admin-list__review-text">
        Aufenthaltsabgabe: €{b.kurtaxTotal}
        {b.nights > 0 ? ` (€${kurtaxPerNight.toFixed(2)}/Nacht)` : ""}
      </p>
      <p className="admin-list__review-text">
        Tarif: {RATE_LABELS[b.rateType ?? "flexible"] ?? RATE_LABELS.flexible}
        {b.rateType === "nonrefundable" && Number(b.rateDiscount) > 0
          ? ` (–€${Number(b.rateDiscount).toFixed(2)})`
          : ""}
      </p>
      <p className="admin-list__review-text">
        {b.email} {b.phone ? `· ${b.phone}` : ""}
      </p>
      {b.wishes && (
        <p className="admin-list__wishes">
          <strong>Besondere Wünsche:</strong> {b.wishes}
        </p>
      )}
    </div>
  );
};

export default BookingInfo;
