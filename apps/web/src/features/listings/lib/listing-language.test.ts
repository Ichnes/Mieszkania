import assert from "node:assert/strict";
import test from "node:test";
import {
  getDescriptionHighlightParts,
  getSunExposure,
  normalizeListingText,
} from "./listing-language";

test("distance from busy streets is positive while nearby busy streets remain negative", () => {
  for (const phrase of [
    "z dala od ruchliwej ulicy",
    "daleko od ruchliwych ulic",
    "z dala od ulicy ruchliwej",
  ]) {
    const text = `Mieszkanie jest usytuowane ${phrase}.`;
    const parts = getDescriptionHighlightParts(text);
    assert.equal(parts.map((part) => part.text).join(""), text);
    assert.deepEqual(
      parts.filter((part) => part.tone),
      [{ text: phrase, tone: "positive" }],
    );
  }
  const parts = getDescriptionHighlightParts(
    "Z dala od ruchliwej ulicy. Drugie mieszkanie przy ruchliwej ulicy.",
  );
  assert.deepEqual(
    parts.filter((part) => part.tone).map((part) => part.tone),
    ["positive", "negative"],
  );
});

test("highlighting respects absent, planned and imitation amenities", () => {
  for (const [text, phrase, tone] of [
    ["Balkon: brak.", "Balkon", "negative"],
    ["Brak balkonu ani tarasu.", "tarasu", "negative"],
    ["Brak balkonu, ale jest taras.", "taras", "positive"],
    ["W budynku planowana jest winda.", "winda", "neutral"],
    ["Możliwość montażu klimatyzacji.", "klimatyzacji", "neutral"],
    ["Podłoga z paneli imitujących parkiet.", "parkiet", "neutral"],
    ["Garaż podziemny wyłącznie do wynajęcia.", "Garaż podziemny", "neutral"],
  ] as const) {
    const parts = getDescriptionHighlightParts(text);
    assert.equal(parts.map((p) => p.text).join(""), text);
    assert.equal(parts.find((p) => p.text === phrase)?.tone, tone, text);
  }
  assert.equal(normalizeListingText("ŁÓDŹ"), "lodz");
});

test("floor highlights do not consume the preceding room count", () => {
  for (const text of [
    "Liczba pokoi: 3 Piętro: 1/7",
    "Liczba pokoi: 3\nPiętro: 1/7",
    "Liczba pokoi: 3 Piętro 1/7",
  ]) {
    const parts = getDescriptionHighlightParts(text);
    assert.equal(parts.map((part) => part.text).join(""), text);
    assert.deepEqual(
      parts.filter((part) => part.tone).map((part) => part.text),
      [text.includes("Piętro:") ? "Piętro: 1/7" : "Piętro 1/7"],
    );
  }
  assert.ok(
    getDescriptionHighlightParts("Mieszkanie na 3. piętrze.").some(
      (part) => part.text === "na 3. piętrze" && part.tone === "neutral",
    ),
  );
});

test("detects east-west exposure from the actual two-sided apartment description", () => {
  const result = getSunExposure(
    "Mieszkanie dwustronne - od wschodu ulica Mickiewicza i widok na plac Wilsona; od zachodu widok na park.",
  );

  assert.equal(result.isDoubleSided, true);
  assert.deepEqual(new Set(result.directions), new Set(["E", "W"]));
});

test("does not treat a ring-road name as apartment exposure", () => {
  assert.deepEqual(getSunExposure("Szybki dojazd do Obwodnicy Południowej.").directions, []);
  assert.deepEqual(getSunExposure("Blisko Południowej Obwodnicy Warszawy.").directions, []);
});

test("treats compound window layouts as diagonal directions", () => {
  const result = getSunExposure("Ekspozycja północny - wschód i północny - zachód.");

  assert.deepEqual(result.directions, ["NE", "NW"]);
  assert.equal(result.sideCount, 2);
  assert.equal(result.isDoubleSided, true);
});

test("treats an east-south window layout as a south-east exposure", () => {
  const result = getSunExposure("Mieszkanie ze wschodnio-południowym układem okien.");

  assert.deepEqual(result.directions, ["SE"]);
});

test("recognizes the two diagonal sides and highlights their full inflected names", () => {
  const text = "Ekspozycja okien: północny - wschód/ południowy - zachód";
  const exposure = getSunExposure(text);
  const highlighted = getDescriptionHighlightParts(text)
    .filter((part) => part.tone === "neutral")
    .map((part) => part.text);

  assert.deepEqual(exposure.directions, ["NE", "SW"]);
  assert.equal(exposure.sideCount, 2);
  assert.equal(exposure.isDoubleSided, true);
  assert.deepEqual(highlighted, ["północny - wschód", "południowy - zachód"]);
});

test("recognizes windows facing three cardinal directions", () => {
  const result = getSunExposure("Okna wychodzą na północ, wschód i południe.");

  assert.deepEqual(new Set(result.directions), new Set(["N", "E", "S"]));
});

test("keeps Praga district names unhighlighted beside real window directions", () => {
  for (const district of ["Praga-Północ", "Praga Południe", "Praga‑Południe", "Pradze – Północ"]) {
    const text = `Mieszkanie w dzielnicy ${district}. Okna na zachód i południe.`;
    const parts = getDescriptionHighlightParts(text);
    assert.equal(parts.map((part) => part.text).join(""), text);
    assert.deepEqual(
      parts.filter((part) => part.tone).map((part) => part.text),
      ["zachód", "południe"],
      district,
    );
    assert.deepEqual(getSunExposure(text).directions, ["W", "S"], district);
  }
});

test("recognizes an unspecified three-sided exposure", () => {
  const result = getSunExposure("Mieszkanie ma okna na trzy strony świata.");

  assert.equal(result.sideCount, 3);
  assert.deepEqual(result.directions, []);
});

test("highlights whole bezczynszowe word without turning it into czynszowe", () => {
  const highlighted = getDescriptionHighlightParts("Mieszkanie bezczynszowe z tarasem.").filter(
    (part) => part.tone,
  );

  assert.deepEqual(
    highlighted.map((part) => [part.text, part.tone]),
    [
      ["bezczynszowe", "positive"],
      ["tarasem", "positive"],
    ],
  );
});

test("highlights useful apartment features in their common inflections", () => {
  const text =
    "Do lokalu przynależy piwnica, ogródek, 2 naziemne miejsca postojowe i drewniane podłogi.";
  const positiveText = getDescriptionHighlightParts(text)
    .filter((part) => part.tone === "positive")
    .map((part) => part.text.toLowerCase());
  const premiumText = getDescriptionHighlightParts(text)
    .filter((part) => part.tone === "premium")
    .map((part) => part.text.toLowerCase());

  assert.deepEqual(positiveText, ["piwnica", "ogródek", "2 naziemne miejsca postojowe"]);
  assert.deepEqual(premiumText, ["drewniane podłogi"]);
});

test("highlights the full administrative rent phrase", () => {
  const highlighted = getDescriptionHighlightParts(
    "Czynsz administracyjny: 900 zł miesięcznie.",
  ).filter((part) => part.tone);

  assert.equal(highlighted[0]?.text, "Czynsz administracyjny:");
  assert.equal(highlighted[0]?.tone, "neutral");
});

test("treats western exposure as direction but ignores time of day and sunsets", () => {
  const text =
    "Mieszkanie ma zachodnią ekspozycję, dzięki czemu popołudniami jest pięknie oświetlone, a z balkonu można podziwiać zachody słońca.";
  const result = getSunExposure(text);
  const highlighted = getDescriptionHighlightParts(text)
    .filter((part) => part.tone === "neutral")
    .map((part) => part.text);

  assert.deepEqual(result.directions, ["W"]);
  assert.deepEqual(highlighted, ["zachodnią"]);
});

test("understands colon-separated and window exposure descriptions", () => {
  assert.deepEqual(
    new Set(
      getSunExposure("Ekspozycja: południe (salon, kuchnia) i północ (dwie sypialnie).").directions,
    ),
    new Set(["S", "N"]),
  );
  assert.deepEqual(
    new Set(getSunExposure("Ekspozycja okien-wschód, zachód.").directions),
    new Set(["E", "W"]),
  );
});

test("understands abbreviated south and west window exposure", () => {
  assert.deepEqual(
    new Set(getSunExposure("Wystawa okien płd, przedpokój zach.").directions),
    new Set(["S", "W"]),
  );
});

test("does not turn no-renovation or obligatory parking into negative claims", () => {
  const noRenovation = getDescriptionHighlightParts(
    "Mieszkanie nie wymaga remontu ani odświeżania.",
  ).filter((part) => part.tone);
  const obligatoryParking = getDescriptionHighlightParts(
    "Zakup obligatoryjny - nie ma możliwości zakupu mieszkania bez miejsca postojowego.",
  ).filter((part) => part.tone);

  assert.deepEqual(
    noRenovation.map((part) => part.tone),
    ["positive"],
  );
  assert.deepEqual(
    obligatoryParking.map((part) => part.tone),
    ["neutral"],
  );
});

test("highlights compound floor, count and area expressions in full", () => {
  const highlighted = getDescriptionHighlightParts(
    "Piętro 5/6, lokal na 3 i 4 piętrze, dwa balkony, dwa miejsca postojowe i 8-metrowy taras.",
  )
    .filter((part) => part.tone)
    .map((part) => part.text.toLowerCase());

  assert.deepEqual(highlighted, [
    "piętro 5/6",
    "na 3 i 4 piętrze",
    "dwa balkony",
    "dwa miejsca postojowe",
    "8-metrowy",
    "taras",
  ]);
});

test("highlights premium materials, systems and design phrases", () => {
  const text =
    "Garażu podziemnym, klimatyzowany salon, ogrzewanie podłogowe i wnętrze zaaranżowane przez architekta. Podłogi wykonano z gresu i egzotycznego drewna merbau.";
  const positive = getDescriptionHighlightParts(text)
    .filter((part) => part.tone === "positive")
    .map((part) => part.text.toLowerCase());
  const premium = getDescriptionHighlightParts(text)
    .filter((part) => part.tone === "premium")
    .map((part) => part.text.toLowerCase());

  assert.deepEqual(positive, ["garażu podziemnym"]);
  assert.deepEqual(premium, [
    "klimatyzowany salon",
    "ogrzewanie podłogowe",
    "zaaranżowane przez architekta",
    "egzotycznego drewna merbau",
  ]);
});

test("treats smoked oak on floors as a premium wooden floor", () => {
  const highlighted = getDescriptionHighlightParts(
    "Na podłogach znajduje się dąb wędzony oraz wysokiej jakości gres.",
  ).filter((part) => part.tone);

  assert.deepEqual(
    highlighted.map((part) => [part.text, part.tone]),
    [["podłogach znajduje się dąb wędzony", "premium"]],
  );
});

test("highlights an oak floorboard as a premium material", () => {
  const highlighted = getDescriptionHighlightParts("W salonie położono dębową deskę.").filter(
    (part) => part.tone,
  );

  assert.deepEqual(
    highlighted.map((part) => [part.text, part.tone]),
    [["dębową deskę", "premium"]],
  );
});

test("does not treat blackout blinds and full blackout as a dark-apartment drawback", () => {
  const highlighted = getDescriptionHighlightParts(
    "Duże okno z żaluzją zaciemniającą zapewnia prywatność i możliwość pełnego zaciemnienia.",
  );

  assert.equal(
    highlighted.some((part) => part.tone === "negative"),
    false,
  );
});

test("does not treat darker floor panels as a dark-apartment drawback", () => {
  const highlighted = getDescriptionHighlightParts(
    "W części dziennej jasne panele, w sypialniach ciemniejsze panele.",
  );

  assert.equal(
    highlighted.some((part) => part.tone === "negative"),
    false,
  );
});

test("still treats a dark apartment or room as a drawback", () => {
  const highlighted = getDescriptionHighlightParts(
    "Mieszkanie jest ciemne, a pokój ciemniejszy niż na zdjęciach.",
  );

  assert.equal(highlighted.filter((part) => part.tone === "negative").length, 2);
});

test("highlights a direct offer from the owner", () => {
  const highlighted = getDescriptionHighlightParts("Bezpośrednio od właściciela.").filter(
    (part) => part.tone,
  );

  assert.deepEqual(
    highlighted.map((part) => [part.text, part.tone]),
    [["Bezpośrednio od właściciela", "positive"]],
  );
});

test("highlights developer standard as neutral information about the finish", () => {
  const variants = [
    "Nieruchomość w stanie deweloperskim.",
    "Nieruchomość jest oddana w stanie deweloperskim.",
  ];

  for (const variant of variants) {
    const highlighted = getDescriptionHighlightParts(variant).filter((part) => part.tone);
    assert.equal(highlighted.length, 1);
    assert.equal(highlighted[0]?.tone, "neutral");
    assert.match(highlighted[0]?.text ?? "", /stanie deweloperskim/i);
  }
});

test("keeps descriptive mentions and negations about something else out of red", () => {
  for (const text of [
    "Przy budynku znajduje się bezpłatny parking - nie ma żadnych problemów ze znalezieniem miejsca postojowego.",
    "Położenie oznacza brak sąsiadów nad mieszkaniem, a winda zapewnia wygodny dostęp.",
    "Mieszkanie jest świetnie wyciszone (brak odgłosów windy, klatki czy sąsiadów).",
    "Brak jakichkolwiek obciążeń w księdze wieczystej, garaże i komórka na odrębnych księgach.",
    "Budynek położony w pewnym oddaleniu od głównych, ruchliwych ulic.",
    "Nie organizujemy głośnej wyprzedaży.",
    "Stan techniczny: do zamieszkania / do odświeżenia / do remontu w zależności od potrzeb.",
  ]) {
    const parts = getDescriptionHighlightParts(text);
    assert.equal(parts.map((part) => part.text).join(""), text);
    assert.equal(
      parts.some((part) => part.tone === "negative"),
      false,
      text,
    );
  }
  for (const text of [
    "Klatka bez windy.",
    "Mieszkanie do generalnego remontu.",
    "Mieszkanie przy ruchliwej ulicy.",
  ]) {
    assert.ok(
      getDescriptionHighlightParts(text).some((part) => part.tone === "negative"),
      text,
    );
  }
});

test("noise field names, moderately quiet ratings and speakers are not loudness drawbacks", () => {
  for (const text of [
    "Głośność: umiarkowanie ciche",
    "Głośność: ciche",
    "Wbudowane głośniki.",
    "Mieszkanie nie jest głośne.",
  ]) {
    assert.equal(
      getDescriptionHighlightParts(text).some((p) => p.tone === "negative"),
      false,
      text,
    );
  }
  assert.ok(
    getDescriptionHighlightParts("Mieszkanie jest głośne.").some((p) => p.tone === "negative"),
  );
});

test("amenity negations do not start inside mieszkanie", () => {
  for (const text of [
    "mieszkanie posiada taras",
    "MIESZKANIE POSIADA TARAS.",
    "Mieszkanie ma balkon.",
    "Mieszkanie ma własne miejsce postojowe.",
    "Mieszkanie posiada garaż.",
  ]) {
    const parts = getDescriptionHighlightParts(text);
    assert.equal(parts.map((part) => part.text).join(""), text);
    assert.equal(
      parts.some((part) => part.tone === "negative"),
      false,
      text,
    );
    assert.ok(
      parts.some((part) => part.tone === "positive"),
      text,
    );
  }
  for (const text of [
    "Mieszkanie nie posiada tarasu.",
    "Nie ma balkonu.",
    "Mieszkanie nie ma własnego miejsca postojowego.",
    "Lokal: brak tarasu.",
    "Mieszkanie bez tarasu.",
  ]) {
    assert.ok(
      getDescriptionHighlightParts(text).some((part) => part.tone === "negative"),
      text,
    );
  }
});

test("recognizes abbreviated north-east exposure regardless of letter case", () => {
  assert.deepEqual(getSunExposure("Ekspozycja NE").directions, ["NE"]);
  assert.deepEqual(getSunExposure("Okna: ne").directions, ["NE"]);
});
test("marks explicit transaction and tenancy terms for review", () => {
  for (const phrase of [
    "Grunt jest nieuregulowany",
    "cesji praw z umowy deweloperskiej",
    "obecnie wynajmowane",
  ]) {
    assert.deepEqual(
      getDescriptionHighlightParts(phrase)
        .filter((part) => part.tone)
        .map((part) => [part.text, part.tone]),
      [[phrase, "neutral"]],
    );
  }
});
