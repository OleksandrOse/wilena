import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import BookingCard from "./BookingCard";
import ModalBooking from "./ModalBooking";
import ModalThankYou from "./ModalThankYou";
import { ROOMS } from "../data/rooms";
import { APARTMENTS } from "../data/apartments";
import { useRoomBooking } from "../data/useRoomBooking";
import "../styles/ModalBooking.scss";
import "../styles/RoomPage2.scss";
import "../styles/QuickBooking.scss";

type Props = {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
};

/**
 * Gleiche Buchungslogik wie auf der Apartment-Seite (useRoomBooking + BookingCard):
 * Tarife, Gitterbett, Aufenthaltsabgabe, Rabatte "nach Anfrage", Buchungsformular.
 * Wird pro Apartment neu aufgebaut (key), damit Datum/Preise zurückgesetzt werden.
 */
function QuickBookingBody({ id, onDone }: { id: string; onDone: () => void }) {
  const room = ROOMS[id] ?? ROOMS["1"];
  const b = useRoomBooking(id, room);

  // Nach dem Dankeschön-Fenster (schließt automatisch) auch das Schnellbuchungs-Fenster schließen
  const wasThankYouOpen = useRef(false);
  useEffect(() => {
    if (wasThankYouOpen.current && !b.thankYouOpen) onDone();
    wasThankYouOpen.current = b.thankYouOpen;
  }, [b.thankYouOpen, onDone]);

  return (
    <>
      <div className="qb-card">
        <BookingCard b={b} />
      </div>

      {createPortal(
        <>
          <ModalBooking
            isOpen={b.bookingOpen}
            setIsOpen={b.setBookingOpen}
            summary={b.bookingSummary}
            onSuccess={b.handleBookingSuccess}
          />
          <ModalThankYou isOpen={b.thankYouOpen} setIsOpen={b.setThankYouOpen} />
        </>,
        document.body
      )}
    </>
  );
}

const QuickBookingModal: React.FC<Props> = ({ isOpen, setIsOpen }) => {
  const { t } = useTranslation();
  const [apartmentId, setApartmentId] = useState("1");

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal__overlay" onClick={() => setIsOpen(false)}></div>

      <div className="modal__content qb-content">
        <button className="modal__close" aria-label={t("common.close")} onClick={() => setIsOpen(false)}>
          ×
        </button>

        <h2 className="modal__title">{t("quickBooking.title")}</h2>

        <div className="modal__field">
          <label className="modal__label">Apartment</label>
          <select
            className="modal__input"
            value={apartmentId}
            onChange={(e) => setApartmentId(e.target.value)}
          >
            {APARTMENTS.map((a) => (
              <option key={a.id} value={a.id}>{a.label}</option>
            ))}
          </select>
        </div>

        <QuickBookingBody key={apartmentId} id={apartmentId} onDone={() => setIsOpen(false)} />
      </div>
    </div>
  );
};

export default QuickBookingModal;
