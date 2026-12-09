import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { RateType } from "../data/roomPageConstants";

export default function RatePicker({ value, onChange }: { value: RateType; onChange: (r: RateType) => void }) {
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
