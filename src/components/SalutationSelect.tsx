import { Salutation } from "../types/Bookingconstant";

type Props = {
  value: Salutation;
  onChange: (v: Salutation) => void;
};

const SalutationSelect: React.FC<Props> = ({ value, onChange }) => (
  <select
    className="admin-panel__input"
    value={value}
    onChange={(e) => onChange(e.target.value as Salutation)}
  >
    <option value="">Guten Tag …</option>
    <option value="frau">Liebe Frau …</option>
    <option value="herr">Lieber Herr …</option>
  </select>
);

export default SalutationSelect;
