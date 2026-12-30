import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RateType } from "../data/roomPageConstants";

export default function RatePicker({ value, onChange, earlyEligible = true }: { value: RateType; onChange: (r: RateType) => void; earlyEligible?: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="rp-rate">
      <div className="rp-rate__label">{t("roomPage.rate")}</div>

      <div className="rp-rate__options" role="radiogroup" aria-label={t("roomPage.chooseRate")}>
        <button
          type="button"
          role="radio"
          aria-checked={value === "flexible"}
          className={`rp-rate__option ${value === "flexible" ? "is-active" : ""}`}
          onClick={() => onChange("flexible")}
        >
          <span className="rp-rate__radio" />
          <span className="rp-rate__text">
            <span className="rp-rate__title">{t("roomPage.rateFlexible")}</span>
            <span className="rp-rate__sub">{t("roomPage.flexSub")}</span>
          </span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={value === "nonrefundable"}
          className={`rp-rate__option ${value === "nonrefundable" ? "is-active" : ""}`}
          onClick={() => onChange("nonrefundable")}
        >
          <span className="rp-rate__radio" />
          <span className="rp-rate__text">
            <span className="rp-rate__title">
              {t("roomPage.rateNonRefundable")}
              <span className="rp-rate__badge">–10 %</span>
            </span>
            <span className="rp-rate__sub">{t("roomPage.nrSub")}</span>
          </span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={value === "early"}
          disabled={!earlyEligible}
          className={`rp-rate__option ${value === "early" ? "is-active" : ""} ${!earlyEligible ? "is-disabled" : ""}`}
          onClick={() => earlyEligible && onChange("early")}
        >
          <span className="rp-rate__radio" />
          <span className="rp-rate__text">
            <span className="rp-rate__title">
              {t("roomPage.rateEarly", { defaultValue: "Frühbucher-Tarif" })}
              <span className="rp-rate__badge">–10 %</span>
            </span>
            <span className="rp-rate__sub">
              {earlyEligible
                ? t("roomPage.earlySub", { defaultValue: "Bei Buchung mind. 30 Tage vor Anreise" })
                : t("roomPage.earlyUnavailable", { defaultValue: "Nur bei Anreise in mind. 30 Tagen" })}
            </span>
          </span>
        </button>
      </div>

      <div className="rp-rate__terms">
        {value === "flexible" ? (
          <>
            <strong>{t("roomPage.flexTermsTitle")}</strong>
            <p>{t("roomPage.flexTermsText")}</p>
            <Link to="/stornobedingungen" target="_blank" rel="noopener noreferrer">
              {t("roomPage.flexTermsLink")}
            </Link>
          </>
        ) : value === "early" ? (
          <>
            <strong>{t("roomPage.earlyTermsTitle", { defaultValue: "Frühbucher-Tarif" })}</strong>
            <p>{t("roomPage.earlyTermsText", { defaultValue: "10 % Rabatt bei Buchung mindestens 30 Tage vor Anreise. Zahlung im Voraus, keine kostenlose Stornierung oder Umbuchung." })}</p>
            <Link to="/stornobedingungen" target="_blank" rel="noopener noreferrer">
              {t("roomPage.nrTermsLink")}
            </Link>
          </>
        ) : (
          <>
            <strong>{t("roomPage.nrTermsTitle")}</strong>
            <p>{t("roomPage.nrTermsText")}</p>
            <Link to="/stornobedingungen" target="_blank" rel="noopener noreferrer">
              {t("roomPage.nrTermsLink")}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
