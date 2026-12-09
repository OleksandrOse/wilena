export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'lines'; items: string[] };

export interface LegalSection {
  heading?: string;
  blocks: LegalBlock[];
}

export interface LegalDoc {
  slug: string;
  title: string;
  subtitle?: string;
  intro?: string;
  sections: LegalSection[];
  outro?: string;
}

const CHECK_TIMES: LegalSection = {
  heading: 'Check-in & Check-out',
  blocks: [
    { type: 'p', text: 'Sommersaison – Mai bis Ende September' },
    { type: 'lines', items: ['Check-in ab 16:00 Uhr', 'Check-out bis 10:00 Uhr'] },
    { type: 'p', text: 'Wintersaison – Oktober bis Ende April' },
    { type: 'lines', items: ['Check-in ab 15:00 Uhr', 'Check-out bis 11:00 Uhr'] },
    { type: 'p', text: 'Early Check-in und Late Check-out sind nach Verfügbarkeit und vorheriger Absprache möglich.' },
  ],
};

const GUEST_COUNT: LegalSection = {
  heading: 'Gästezahl',
  blocks: [
    { type: 'p', text: 'Das Apartment ist für die bei der Buchung angegebene Anzahl von Gästen vorgesehen. Zusätzliche Übernachtungsgäste sind nur nach vorheriger Absprache gestattet.' },
  ],
};

export const stornoDoc: LegalDoc = {
  slug: 'stornobedingungen',
  title: 'Buchungs- & Stornobedingungen',
  sections: [
    {
      heading: 'Flexibler Tarif',
      blocks: [{ type: 'p', text: 'Für Gäste, die flexibel bleiben möchten.' }],
    },
    {
      heading: 'Stornobedingungen',
      blocks: [
        { type: 'list', items: [
          'Bei einer Stornierung mindestens 30 Tage vor Anreise fallen keine Stornogebühren an.',
          'Bei einer Stornierung 29 bis 14 Tage vor Anreise werden 50 % des Gesamtpreises berechnet.',
          'Bei einer Stornierung 13 bis 7 Tage vor Anreise werden 70 % des Gesamtpreises berechnet.',
          'Bei einer Stornierung ab sechs Tagen vor Anreise oder bei Nichtanreise werden 100 % des Gesamtpreises berechnet.',
          'Bei vorzeitiger Abreise erfolgt keine Rückerstattung für nicht in Anspruch genommene Übernachtungen.',
        ] },
      ],
    },
    {
      heading: 'Änderungen der Buchung',
      blocks: [{ type: 'p', text: 'Änderungen der Reisedaten oder der Aufenthaltsdauer sind nach vorheriger Absprache und je nach Verfügbarkeit möglich. Der Preis kann sich dadurch ändern.' }],
    },
    CHECK_TIMES,
    GUEST_COUNT,
    {
      heading: 'Preise & Zusatzleistungen',
      blocks: [{ type: 'p', text: 'Es gelten die zum Zeitpunkt der Buchung angegebenen Preise. Zusätzliche Leistungen und Services können je nach Verfügbarkeit und gegebenenfalls gegen Aufpreis angeboten werden.' }],
    },
    {
      heading: 'Rabatte & Sonderangebote',
      blocks: [{ type: 'p', text: 'Rabatte und Sonderangebote sind nicht miteinander kombinierbar. Es gilt jeweils der für den Gast günstigste anwendbare Tarif, sofern beim jeweiligen Angebot nichts anderes angegeben ist.' }],
    },
    {
      heading: 'Nicht erstattbarer Tarif: 10 % sparen',
      blocks: [
        { type: 'p', text: 'Sicher planen & sparen. Buchen Sie zum günstigeren nicht erstattbaren Tarif und sparen Sie 10 % auf den regulären Übernachtungspreis.' },
        { type: 'list', items: [
          '10 % Preisvorteil',
          'Zahlung bei Buchung',
          'Nicht stornierbar und nicht erstattungsfähig',
        ] },
        { type: 'p', text: 'Der Gesamtbetrag ist bei der Buchung fällig. Bei Stornierung, Änderung oder Nichtanreise erfolgt keine Rückerstattung. Der nicht erstattbare Tarif ist nicht mit anderen Rabatten oder Sonderangeboten kombinierbar.' },
      ],
    },
  ],
};

export const hausordnungDoc: LegalDoc = {
  slug: 'hausordnung',
  title: 'Hausordnung',
  intro: 'Willkommen in den Wilena Apartments. Bitte beachten Sie unsere Hausordnung, damit sich alle Gäste und Hausbewohner wohlfühlen.',
  sections: [
    CHECK_TIMES,
    { heading: 'Ruhezeiten', blocks: [{ type: 'p', text: 'Bitte nehmen Sie Rücksicht auf andere Gäste und Bewohner. Die Nachtruhe gilt von 22:00 bis 07:00 Uhr. Während dieser Zeit bitten wir darum, Lärm in den Apartments sowie in den Gemeinschaftsbereichen zu vermeiden.' }] },
    { heading: 'Rauchen', blocks: [{ type: 'p', text: 'Das Rauchen ist in den Apartments nicht gestattet. Bitte nutzen Sie hierfür ausschließlich geeignete Außenbereiche.' }] },
    { heading: 'Partys & Veranstaltungen', blocks: [{ type: 'p', text: 'Partys, Veranstaltungen und größere Zusammenkünfte sind in den Apartments nicht gestattet.' }] },
    GUEST_COUNT,
    { heading: 'Haustiere', blocks: [{ type: 'p', text: 'Haustiere sind ausschließlich nach vorheriger Anfrage und Bestätigung gestattet. Eventuelle Zusatzkosten werden vor der Anreise vereinbart.' }] },
    { heading: 'Sauberkeit & Müll', blocks: [{ type: 'p', text: 'Bitte hinterlassen Sie das Apartment ordentlich und entsorgen Sie Ihren Abfall getrennt in den dafür vorgesehenen Behältern.' }] },
    { heading: 'Inventar & Schäden', blocks: [{ type: 'p', text: 'Bitte geben Sie uns so bald wie möglich Bescheid, wenn während Ihres Aufenthalts etwas beschädigt wird oder nicht funktioniert.' }] },
    { heading: 'Schlüssel', blocks: [
      { type: 'p', text: 'Bitte legen Sie den Schlüssel bei der Abreise in die Schlüsselbox zurück, die wir Ihnen mitgeteilt haben.' },
      { type: 'p', text: 'Bei Verlust eines Schlüssels können die tatsächlich entstehenden Kosten für Ersatz bzw. erforderliche Sicherheitsmaßnahmen berechnet werden.' },
    ] },
    { heading: 'Sicherheit', blocks: [{ type: 'p', text: 'Bitte schließen Sie beim Verlassen des Apartments Fenster und Türen. Schalten Sie Herd, Klimaanlage und alle nicht benötigten Elektrogeräte aus.' }] },
  ],
  outro: 'Vielen Dank für Ihre Rücksichtnahme und Ihr Verständnis. Wir wünschen Ihnen einen angenehmen Aufenthalt in den Wilena Apartments.',
};


export const impressumDoc: LegalDoc = {
  slug: 'impressum',
  title: 'Impressum',
  sections: [
    {
      heading: 'Wilena Apartments',
      blocks: [
        { type: 'lines', items: [
          'Gewerbeinhaberin: Dr. Elena Schollenberg',
          'Warmbader Allee 53',
          '9504 Villach',
          'Österreich',
        ] },
        { type: 'lines', items: ['Telefon: +43 664 737 48 88', 'E-Mail: wilena@speed.at'] },
      ],
    },
  ],
};

export const datenschutzDoc: LegalDoc = {
  slug: 'datenschutz',
  title: 'Datenschutzerklärung',
  sections: [
    {
      heading: 'Verantwortliche für die Datenverarbeitung',
      blocks: [
        { type: 'lines', items: [
          'Wilena Apartments',
          'Dr. Elena Schollenberg',
          'Warmbader Allee 53',
          '9504 Villach',
          'Österreich',
        ] },
        { type: 'lines', items: ['E-Mail: wilena@speed.at', 'Telefon: +43 664 737 48 88'] },
      ],
    },
    { heading: 'Schutz Ihrer persönlichen Daten', blocks: [{ type: 'p', text: 'Der Schutz Ihrer persönlichen Daten ist uns wichtig. Personenbezogene Daten, die Sie uns im Rahmen einer Anfrage, Kontaktaufnahme oder Buchung übermitteln, werden vertraulich und entsprechend den geltenden datenschutzrechtlichen Bestimmungen behandelt.' }] },
    { heading: 'Kontaktaufnahme', blocks: [{ type: 'p', text: 'Wenn Sie uns per Kontaktformular, E-Mail oder Telefon kontaktieren, verarbeiten wir die von Ihnen übermittelten Daten ausschließlich zur Bearbeitung Ihrer Anfrage und zur weiteren Kommunikation mit Ihnen.' }] },
    { heading: 'Buchungsdaten', blocks: [
      { type: 'p', text: 'Bei einer Buchungsanfrage oder Buchung verarbeiten wir die dafür erforderlichen personenbezogenen Daten, insbesondere Ihren Namen, Ihre Kontaktdaten und die Angaben zu Ihrem Aufenthalt.' },
      { type: 'p', text: 'Ihre personenbezogenen Daten werden ausschließlich für die Bearbeitung Ihrer Anfrage, die Abwicklung Ihrer Buchung und die Durchführung Ihres Aufenthalts sowie zur Erfüllung gesetzlicher Verpflichtungen verwendet.' },
    ] },
    { heading: 'Weitergabe von Daten', blocks: [{ type: 'p', text: 'Eine Weitergabe personenbezogener Daten an Dritte erfolgt nur, soweit dies zur Abwicklung der Buchung oder zur Erfüllung gesetzlicher Verpflichtungen erforderlich ist oder eine entsprechende Einwilligung vorliegt.' }] },
    { heading: 'Speicherdauer', blocks: [{ type: 'p', text: 'Personenbezogene Daten werden nur so lange gespeichert, wie dies für die jeweiligen Zwecke erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen.' }] },
    { heading: 'Ihre Rechte', blocks: [
      { type: 'p', text: 'Sie haben im Rahmen der gesetzlichen Bestimmungen insbesondere das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit sowie gegebenenfalls ein Widerspruchsrecht.' },
      { type: 'p', text: 'Bei Fragen zum Datenschutz können Sie sich jederzeit an uns wenden: wilena@speed.at' },
    ] },
    {
      heading: 'Cookies & lokale Speicherung',
      blocks: [
        { type: 'p', text: 'Diese Website verwendet ausschließlich technisch notwendige Speichermechanismen (z. B. Cookies oder die lokale Speicherung im Browser), die für den Betrieb der Website erforderlich sind. Dazu zählt insbesondere die Anmeldung im internen Verwaltungsbereich.' },
        { type: 'p', text: 'Diese Daten werden nicht für Tracking-, Analyse- oder Werbezwecke verwendet. Es werden keine Analyse- oder Marketing-Cookies eingesetzt. Für technisch notwendige Speicherungen ist keine Einwilligung erforderlich.' },
        { type: 'p', text: 'Sie können Cookies und lokal gespeicherte Daten in Ihren Browsereinstellungen löschen oder blockieren. Dadurch können einzelne Funktionen der Website eingeschränkt sein.' },
      ],
    },
    {
      heading: 'Externe Links',
      blocks: [
        { type: 'p', text: 'Wenn Sie einem externen Link folgen, gelten auf der verlinkten Website die Datenschutzbestimmungen des jeweiligen Anbieters.' },
      ],
    },
  ],
};

export const cookiesDoc: LegalDoc = {
  slug: 'cookies',
  title: 'Cookies',
  intro: 'Hier erfahren Sie, wie unsere Website Cookies und ähnliche Technologien verwendet.',
  sections: [
    {
      heading: 'Was sind Cookies?',
      blocks: [{ type: 'p', text: 'Cookies sind kleine Textdateien, die auf Ihrem Endgerät gespeichert werden. Die lokale Speicherung im Browser (Local Storage) erfüllt eine ähnliche Funktion.' }],
    },
    {
      heading: 'Technisch notwendige Speicherung',
      blocks: [
        { type: 'p', text: 'Wir verwenden ausschließlich technisch notwendige Speichermechanismen, die für den Betrieb der Website erforderlich sind, insbesondere für die Anmeldung im internen Verwaltungsbereich. Hierfür ist keine Einwilligung erforderlich.' },
      ],
    },
    {
      heading: 'Keine Analyse- und Marketing-Cookies',
      blocks: [
        { type: 'list', items: [
          'Keine Analyse- oder Tracking-Dienste',
          'Keine Marketing- oder Werbe-Cookies',
          'Schriften werden lokal bereitgestellt',
        ] },
      ],
    },
    {
      heading: 'Eingebettete Karte',
      blocks: [{ type: 'p', text: 'Auf der Kontaktseite ist eine Karte von Google Maps eingebettet. Beim Laden der Karte kann Ihre IP-Adresse an Google übermittelt werden. Es werden keine weiteren Inhalte von Drittanbietern eingebunden.' }],
    },
    {
      heading: 'Verwaltung von Cookies',
      blocks: [{ type: 'p', text: 'Sie können Cookies und lokal gespeicherte Daten in Ihren Browsereinstellungen löschen oder blockieren. Dadurch können einzelne Funktionen der Website eingeschränkt sein.' }],
    },
    {
      heading: 'Weitere Informationen',
      blocks: [{ type: 'p', text: 'Weitere Informationen zur Verarbeitung personenbezogener Daten finden Sie in unserer Datenschutzerklärung. Bei Fragen erreichen Sie uns unter wilena@speed.at.' }],
    },
  ],
};

export const legalDocs: Record<string, LegalDoc> = {
  stornobedingungen: stornoDoc,
  hausordnung: hausordnungDoc,
  impressum: impressumDoc,
  datenschutz: datenschutzDoc,
  cookies: cookiesDoc,
};
