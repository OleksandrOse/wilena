import { Booking } from "../services/bookingService";
import { PanelMode } from "../types/Bookingconstant";
import BookingInfo from "./BookingInfo";
import BookingActions from "./BookingActions";
import BookingEditForm, { BookingUpdate } from "./BookingEditForm";
import BookingConfirmForm, { ConfirmValues } from "./BookingConfirmForm";
import BookingDeclineForm, { DeclineValues } from "./BookingDeclineForm";

type Props = {
  booking: Booking;
  mode: PanelMode | null;
  busy: boolean;
  onOpen: (mode: PanelMode) => void;
  onClose: () => void;
  onSave: (data: BookingUpdate) => void;
  onSendConfirmation: (values: ConfirmValues) => void;
  onSendDecline: (values: DeclineValues) => void;
  onPaymentConfirmed: () => void;
  onDelete: () => void;
};

const BookingRow: React.FC<Props> = ({
  booking, mode, busy, onOpen, onClose, onSave,
  onSendConfirmation, onSendDecline, onPaymentConfirmed, onDelete,
}) => (
  <div className="admin-list__row" id={`booking-${booking.id}`}>
    {mode === "edit" ? (
      <BookingEditForm booking={booking} onSave={onSave} onCancel={onClose} />
    ) : (
      <>
        <BookingInfo booking={booking} />
        {mode === "decline" && (
          <BookingDeclineForm booking={booking} busy={busy} onSubmit={onSendDecline} onCancel={onClose} />
        )}
        {mode === "confirm" && (
          <BookingConfirmForm booking={booking} busy={busy} onSubmit={onSendConfirmation} onCancel={onClose} />
        )}
        <BookingActions
          booking={booking}
          mode={mode}
          busy={busy}
          onDecline={() => onOpen("decline")}
          onConfirm={() => onOpen("confirm")}
          onPaymentConfirmed={onPaymentConfirmed}
          onEdit={() => onOpen("edit")}
          onDelete={onDelete}
        />
      </>
    )}
  </div>
);

export default BookingRow;
