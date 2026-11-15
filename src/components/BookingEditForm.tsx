import { useState } from "react";
import { Booking, updateBooking } from "../services/bookingService";
import { PET_FEE } from "../types/Bookingconstant";

export type BookingUpdate = Parameters<typeof updateBooking>[1];

type Props = {
  booking: Booking;
  onSave: (data: BookingUpdate) => void;
  onCancel: () => void;
};

const BookingEditForm: React.FC<Props> = ({ booking: b, onSave, onCancel }) => {
  const [dateFrom, setDateFrom] = useState(b.dateFrom);
  const [dateTo, setDateTo] = useState(b.dateTo);
  const [adults, setAdults] = useState(String(b.adults));
  const [children, setChildren] = useState(String(b.children));
  const [hasDog, setHasDog] = useState(b.hasDog);
  const [grandTotal, setGrandTotal] = useState(String(b.grandTotal));
  const [firstName, setFirstName] = useState(b.firstName);
  const [lastName, setLastName] = useState(b.lastName);
  const [email, setEmail] = useState(b.email);
  const [phone, setPhone] = useState(b.phone ?? "");
  const [wishes, setWishes] = useState(b.wishes ?? "");

  const save = () =>
    onSave({
      dateFrom,
      dateTo,
      adults: Number(adults),
      children: Number(children),
      hasDog,
      grandTotal: Number(grandTotal),
      firstName,
      lastName,
      email,
      phone: phone || undefined,
      wishes,
    });

  return (
    <div className="admin-list__edit">
      <div className="admin-form__row">
        <input className="admin-panel__input" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        <input className="admin-panel__input" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
      </div>
      <div className="admin-form__row">
        <input className="admin-panel__input" type="number" min={1} placeholder="Erwachsene" value={adults} onChange={(e) => setAdults(e.target.value)} />
        <input className="admin-panel__input" type="number" min={0} placeholder="Kinder" value={children} onChange={(e) => setChildren(e.target.value)} />
      </div>
      <div className="admin-form__row">
        <label className="admin-panel__label" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input type="checkbox" checked={hasDog} onChange={(e) => setHasDog(e.target.checked)} />
          Mit Haustieren (+€{PET_FEE})
        </label>
        <input className="admin-panel__input" type="number" min={0} step="0.01" placeholder="Gesamtbetrag (€)" value={grandTotal} onChange={(e) => setGrandTotal(e.target.value)} />
      </div>
      <div className="admin-form__row">
        <input className="admin-panel__input" type="text" placeholder="Vorname" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        <input className="admin-panel__input" type="text" placeholder="Nachname" value={lastName} onChange={(e) => setLastName(e.target.value)} />
      </div>
      <div className="admin-form__row">
        <input className="admin-panel__input" type="email" placeholder="E-Mail" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="admin-panel__input" type="tel" placeholder="Telefon" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div className="admin-form__row">
        <textarea className="admin-panel__input" rows={3} maxLength={1000} placeholder="Besondere Wünsche" value={wishes} onChange={(e) => setWishes(e.target.value)} />
      </div>
      <div className="admin-list__actions">
        <button className="admin-list__save" onClick={save}>Speichern</button>
        <button className="admin-list__cancel" onClick={onCancel}>Abbrechen</button>
      </div>
    </div>
  );
};

export default BookingEditForm;
