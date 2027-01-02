import React from "react";
import { Link } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import "../styles/NonRefundableOffer.scss"; // gleiche Optik wie der Nicht-erstattbar-Tarif

const APARTMENT_LINKS = [
  { label: "Apartment 166", to: "/apartment-166?rate=early" },
  { label: "Apartment 172", to: "/apartment-172?rate=early" },
];

const BENEFITS = [
  { key: "earlyOffer.benefit1", de: "10 % Preisvorteil" },
  { key: "earlyOffer.benefit2", de: "Buchung mindestens 30 Tage vor Anreise" },
  { key: "earlyOffer.benefit3", de: "Keine Rückerstattung bei Stornierung, Änderung oder Nichtanreise" },
];

const EarlyBirdOffer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <section className="nr-offer" aria-labelledby="early-offer-title" style={{ marginTop: 24 }}>
      <p className="nr-offer__eyebrow">
        {t("earlyOffer.eyebrow", { defaultValue: t("nrOffer.eyebrow") })}
      </p>
      <h3 className="nr-offer__title" id="early-offer-title">
        <Trans
          i18nKey="earlyOffer.title"
          defaults="Frühbucher-Tarif: <hl>10 % sparen</hl>"
          components={{ hl: <span /> }}
        />
      </h3>
      <p className="nr-offer__text">
        {t("earlyOffer.text", {
          defaultValue:
            "Sie planen rechtzeitig? Buchen Sie mindestens 30 Tage vor Anreise und sparen Sie 10 % auf den regulären Übernachtungspreis.",
        })}
      </p>

      <ul className="nr-offer__list">
        {BENEFITS.map((b) => (
          <li key={b.key}>
            <span aria-hidden="true">✓</span> {t(b.key, { defaultValue: b.de })}
          </li>
        ))}
      </ul>

      <div className="nr-offer__actions">
        <span className="nr-offer__cta-label">{t("common.bookNow")}</span>
        <div className="nr-offer__buttons">
          {APARTMENT_LINKS.map((a) => (
            <Link key={a.to} to={a.to} className="nr-offer__btn">
              {a.label} →
            </Link>
          ))}
        </div>
      </div>

      <p className="nr-offer__note">{t("nrOffer.note")}</p>
    </section>
  );
};

export default EarlyBirdOffer;
