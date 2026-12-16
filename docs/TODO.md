# Bieżące zadania

- [x] 16 grudnia 2026. Audyt importerów ośmiu portali. Przesiano 26 510
      rekordów i odtworzono odczyt 514 archiwalnych stron w końcowej
      próbie 723 ofert. Poprawiono wiązanie ceny z właściwą ofertą JSON-LD,
      odczyt ceny dodatku, pola piętra i pokoi oraz pary współrzędnych.
      Wyłączono 3 rekordy ze stron wyników Morizona, poprawiono 15 pięter
      i usunięto 2 błędne pinezki. Dane źródłowe i historia pozostały w bazie.
      Pełny zestaw zaliczył 427 testów API i 177 testów WWW. Pominięto
      21 testów API zależnych od dodatkowego środowiska. Raport prywatny
      `.local/runs/2026-12-16-audyt-importow/raport.md`.
- [ ] Sprawdzać 190 aktywnych ofert wytypowanych przez rozszerzone
      `data:audit`, w tym rozbieżności cen i metrażu z opisem oraz starsze
      kondygnacje bez dostępnego archiwum. Potwierdzać wynik przed zmianą danych.

- [x] 16 grudnia 2026. Audyt zdjęć w domyślnej puli strony `/oferty`.
      Przesiano 3167 aktywnych ofert. 3154 miały co najmniej jedno zdjęcie
      w lokalnej kopii. Obejrzano po dwa kadry w 30 parach i zebrano
      29 propozycji połączeń bez wcześniejszego rozstrzygnięcia.
      Prywatny raport i zdjęcia są w `.local/runs/2026-12-16-duplikaty-zdjecia/`.
- [x] Po autoryzacji połączono 28 propozycji z audytu (57 ogłoszeń).
      W bazie zweryfikowano wspólną ofertę główną dla każdej propozycji.
      Raport decyzji i stan przed łączeniem są w prywatnym katalogu
      `.local/runs/2026-12-16-gratka-i-laczenia/`.
- [ ] Sprawdzić starszą grupę przy Armii Krajowej przed dołączeniem nowej oferty.
      Kontrola metrażu zatrzymała scalenie grupy obejmującej 63–85 m².
- [x] Naprawiono odczyt cen Gratki. Parser rozwiązuje odsyłacz do oferty
      JSON-LD i rozpoznaje jawną cenę mieszkania przed dopasowaniem ogólnych
      kwot w tekście. Przywrócono 2 000 000 zł w ofercie, migawce i zdarzeniu
      początkowym błędnie wycenionym na 50 000 zł. Surowe dane zachowano.
      Zaliczone 123 testy parsera i kosztów zakupu.
- [x] Zmieniona oferta w połączonej grupie automatycznie kieruje grupę
      do ponownej weryfikacji. Zatwierdzenie czyści oznaczenie zmiany.
      Zaliczone 18 testów z PostgreSQL i kontrola typów API.

- [x] 16 grudnia 2026. Audyt bez zmian w bazie. Sprawdzono 31 079 par
      w 5915 grupach, 144 decyzje bez notatki oraz 1883 ponowne wystawienia.
      Prywatne CSV w `.local/runs/2026-12-16-duplikaty/`. Do kontroli wybrano
      435 par w 217 grupach z różnym piętrem, liczbą pokoi lub różnicą
      powierzchni ponad 2% i mniej niż 30% wspólnych słów względem mniejszego
      zbioru słów od czterech liter. Testy usług zaliczone 16, pominięty 1.
- [ ] Zweryfikować wskazane grupy po zdjęciach, 52 rozbieżne pary ponownych
      wystawień i jedną osobną parę aktywnych ofert o identycznym opisie
      oraz parametrach. Sprawdzić historię zmian danych przed rozłączeniem.

- [x] Audyt 700 ostatnio dodanych ofert (10–15 grudnia). Dla 700 rekordów
      sprawdzono zapis w bazie, archiwalny HTML, wynik importu i szczegóły API.
      Udokumentowano co najmniej 79 publikacji z błędem lub brakującym
      ostrzeżeniem, w tym 32 z doliczonymi opcjami, 10 z pominiętą jawną
      dopłatą, 2 z podwójnym doliczeniem ceny mieszkania, 10 z czynszem
      0 zł mimo kwoty w opisie i 3 rekordy Morizon ze stron wyników.
      Przeszło 129 testów. Raport i lista rekordów są w prywatnym katalogu
      audytu. Audyt nie zmieniał bazy ani działania aplikacji.
- [x] Poprawki po audycie z 15 grudnia i druga, rozłączna próba 700 ofert.
      Zablokowano strony wyników Morizon, uzgodniono cenę mieszkania i
      pakietu, oddzielono dodatki opcjonalne od sumy, usunięto podstawiane
      przez portal zero czynszu i poprawiono odczyt pięter, powierzchni
      z komórką, pokoi, remontu, gotówki i dokładności pinezki w szczegółach.
      Porównano 1400 rekordów z HTML i API, a nowe reguły zmieniły obliczone
      dopłaty w 58 publikacjach z obu prób. W drugiej próbie liczba czerwonych
      fragmentów spadła z 236 do 133. Poza czerwonym pokazano m.in. neutralny
      stan deweloperski, odświeżenie i dostępne opcje zakupu.
- [x] Top 700 „Wymarzone mieszkanie” i audyt logiczny całej bazy
      (26 376 pozycji). Przywrócono m.in. cenę 3,15 mln zł zamiast 769 tys. zł
      i wyłączono wpływ fałszywych zmian ceny. Zmieniono 43 publikacje w bazie,
      w tym 36 indywidualnych cen źródłowych, zarchiwizowano trzy błędne importy
      Morizon, przeliczono 28 grup, skorygowano dwa metraże i zachowano kopię
      208 wykluczonych zdarzeń cenowych. Po odbiorze top 700 nie miało
      rozbieżności między wynikiem z rankingu i przeliczeniem. W całej bazie
      nie pozostała dopłata wynosząca co najmniej 75% zapisanej ceny mieszkania.
      Sprzeczne kwoty i niepewne dopłaty są oznaczone do sprawdzenia.
      Przeszło 414 testów API i 177 WWW, 21 testów API pominięto w pełnym
      uruchomieniu, osobno przeszła integracja cen grup w PostgreSQL oraz 131
      ostatnich testów celowanych. Produkcyjny build Docker i widoki 1440,
      1024 oraz 390 px przeszły. Prywatne raporty i lista 162 publikacji
      są w katalogach audytów.
- [ ] Pozostałe rozbieżności źródeł. Potwierdzić niespójną kondygnację, sumy
      sprzedawców różniące się od składników i ceny opcji rozdzielone pomiędzy
      kilkoma częściami opisu. Wartości bez wiarygodnego źródła pozostają
      niewypełnione lub oznaczone do sprawdzenia.

- [x] Wydajność widoków (6 grudnia). W Dockerze włączono gzip i cache wersjonowanych
      skryptów i stylów. Karty korzystają z lokalnych miniatur WebP, mapa ofert
      pobiera lżejszy zestaw danych po pierwszym filtrze, a mapa w szczegółach
      wczytuje się przy przewinięciu. Podstawowe statystyki pojawiają się przed
      monitorem kupującego. Transfer z lokalnego serwera na desktopie spadł
      z 3,18 do 0,76 MB dla Ofert i z 6,38 do 0,94 MB dla Mapy przed filtrem.
      Sprawdzono na 1440, 1024 i 390 px Oferty, szczegóły, Mapę, Statystyki,
      Porównanie, Kredyt, Duplikaty, Aktualizację, Import i ustawienia oraz
      symulowane logowanie na telefonie. Build w Dockerze, 403 testy API i 176
      testów WWW przeszły. Pominięto 21 testów API.
- [x] Licznik 24 h i audyt 700 ostatnio dodanych ofert (1–6 grudnia). Baza
      potwierdziła przekroczenie 2500 udanych sprawdzeń około trzech minut po
      starcie API, gdy automat podjął zaległą kolejkę. W 295 lokalnych rekordach
      przywrócono 224 opisy z akapitami, poprawiono 82 adresy, 4 pinezki,
      32 metraże z ceną za m² i 9 typów rynku. Otodom rozpoznaje adres mieszkania
      bez adresu biura oraz jednoznaczną sprzedaż deweloperską. Opcjonalne
      miejsca po 15 000 zł za sztukę są widoczne bez doliczania do ceny lokalu.
      Sprawdzono 700 rekordów w bazie oraz 298 odpowiedzi API. Build, 403 testy
      API i 176 testów WWW przeszły. Pominięto 21 testów API. Nierozstrzygnięte
      rozbieżności portali i cztery ogłoszenia Gratki bez galerii opisano
      w prywatnym raporcie.
- [x] Audyt ostatnich 400 rekordów według daty dodania (1–3 grudnia). Dla każdego
      porównano dane z archiwalnym HTML. W 320 rekordach przywrócono 314 opisów
      z akapitami i poprawiono 57 metraży wraz z ceną za m², 6 typów rynku,
      4 adresy i 1 piętro. Poprawiono też wyliczenia lub wskazania dopłat w 51
      rekordach. Sprawdzono 400 rekordów w bazie, 73 przez API i widoki 1440,
      1024 i 390 px. Build, 400 testów API i 176 testów WWW przeszły. Pominięto
      21 testów API. Raport i nierozstrzygnięte sprzeczności z opisów pozostają
      w prywatnym katalogu audytu.
- [x] RCN pod każdą ofertą. Próg trzech transakcji ukrywał średnią na Tyśmienickiej.
      Sprzedaż za 770 000 zł potwierdzono w Deweloperuchu. Kafelki pokazują małą
      próbę od jednej transakcji, przy pustej próbce średnią z 500 m lub Warszawy
      i komunikat przy całkowitym braku danych. Na lokalnej ofercie sprawdzono
      24 mies. (1 transakcja) i 12 mies. (15 transakcji w 500 m), a karty i szczegóły
      przy 1440, 1024, 390 i 320 px. Build, 397 testów API (w tym osobny test RCN
      w PostgreSQL) i 176 testów WWW przeszły. Pominięto 20 innych testów API.
- [x] Ceny dodatków. Parser pomija sumę pakietu po kwocie za mieszkanie
      i odczytuje dopłatę za obowiązkowy garaż. Lokalne API i widok oferty
      przy 1440 i 390 px pokazują 50 000 zł za garaż i 1 445 000 zł łącznie.
      Build API, 396 testów API i 176 testów WWW przeszły. Pominięto 20 testów API.
- [x] Adresy warszawskich ofert. Katalog ulic weryfikuje adres z portalu,
      tytułu i opisu. Parser odrzuca cechy oferty w polu ulicy i sprawdza,
      czy wzmianka z opisu pasuje do dzielnicy. Rozpoznaje Osiedle Begonii oraz
      zachowuje potwierdzone numery budynków. W lokalnej bazie poprawiono siedem
      adresów, z czego w pięciu ustalono ulicę. Sprawdzono Begonii i Strumykową
      na liście ofert i w porównaniach RCN.
- [x] RCN w szczegółach oferty. Dodano przełącznik 12/24 miesięcy i osobną
      średnią za m² w sekcji podobnego metrażu. Główna średnia i mediana
      korzystają z całej próby wybranego okresu. Sprawdzono oba okresy i ceny
      przy 1440, 1024 i 390 px. Build, 394 testy API i 176 testów WWW przeszły.
      Pominięto 20 testów API.

- [x] Pilotaż Deweloperuch (2026-12-01). Sprawdzono cztery kwartalne serie NBP dla Warszawy, odczyty RCN oraz
      agregat cenników deweloperskich w kliencie 0.2.0. Porównano wyniki NBP z tabelą
      źródłową i potwierdzono podział transakcji na oba rynki w lokalnym RCN.
      [Wyniki i podgląd porównania](reference/deweloperuch-pilot.md).
- [x] Ceny transakcyjne Warszawy. Dodano porównanie NBP i lokalnego RCN dla obu
      rynków, odniesienie na dashboardzie oraz próbki ulicy i budynku w
      szczegółach. Uzupełniono historię miejskimi plikami 2024–2026 i porównano
      identyfikatory z publicznym archiwum Deweloperucha.
- [x] Odbiór RCN. Sprawdzono próbki budynku i ulicy oraz kompaktowy układ dla
      próby 0 i 1 transakcji przy szerokościach 1440, 1024 i 390 px.
      Typecheck i build przeszły. Testy API 389 zaliczonych, 20 pominiętych.
      Testy WWW 175 zaliczonych. Ponowny import tego samego pliku RCN nie
      dodał rekordów ani nie zmienił adresów.
- [x] Dodano wybór zakresu RCN w lewym panelu Ofert. Domyślna ulica, promienie
      50, 100, 200 i 500 m, liczebność oraz informacja o przybliżonej pinezce.
      Sprawdzono rosnące próby dla czterech promieni, zapis wybranego zakresu
      i odstęp nad kafelkiem przy 1440, 1024 i 390 px. Typecheck, build,
      389 testów API i 176 testów WWW przeszły. Pominięto 20 testów API.
- [x] Sprawdzono adres z zerową próbą w szczegółach. Miejski RCN i karta
      Deweloperucha miały taką samą liczbę transakcji za 2024–2026. Średnia
      na kartach obejmuje wszystkie metraże z ulicy lub wybranego promienia.
      Przegląd i Statystyki pokazują, ile transakcji mieści się w granicy ±20%.
      Sprawdzono rzeczywistą ofertę, cztery promienie i widok przy 1440, 1024
      oraz 390 px. Build i testy przeszły.
- [ ] Ustalić aktualizację serii NBP i skalibrować użycie cen transakcyjnych
      przy ocenie wartości. [Propozycja dla trzech ocen](reference/deweloperuch-pilot.md#zastosowanie-przy-ocenie-ofert).

- [x] Szczegóły oferty. „Ulubione” i „Więcej” są obok siebie, a pionowe menu otwiera się bez przesuwania galerii. Wybrana oferta ma wypełnioną złotą gwiazdkę. Na LAN sprawdzono jasny i ciemny motyw przy 1440, 1280, 393 i 320 px, obsługę klawiaturą oraz akcje menu. Zapis ulubionych, dociągnięcie i archiwizację sprawdzono na przechwyconych odpowiedziach API. Przeszły build, typecheck i 175 testów WWW. Zaktualizowano lokalny kontener WWW.

- [x] Import 29.11: zarchiwizowana odpowiedź Otodomu zawierała blokadę CloudFront (403). Przy ponownym sprawdzeniu obu adresów parser odczytał te same 36 ofert. Komunikat wznowienia wskazuje pierwszą stronę do sprawdzenia. Kolejka Gratki z panelu aktualizacji działa w tle i pozwala ponowić odczyt wyniku po przejściowym 504. Przeszły build, 175 testów WWW i 2 testy zadań API. Pełny import na żywo pozostaje niesprawdzony.

- [x] Duplikaty → Ponowne wystawienia → Propozycje: wyższe podglądy z całym kadrem i aktualizacja par w tle. Na LAN przy 393 × 852 px po połączeniu i odrzuceniu testowej pary lista pozostała na 6296 px, a sąsiednie karty pozostały zamontowane. Typecheck i 174 testy WWW przeszły.

- [x] Oferty: oddzielne czerwone etykiety dla braku KW i zakupu gotówkowego oraz podświetlenie słów sprzedającego w opisie. Test regresji obejmuje warianty z polskimi znakami i bez oraz płatność alternatywną. Przeszły 174 testy WWW i build. W aplikacji LAN na Makolągwy potwierdzono obie etykiety i oba wyróżnienia w opisie.

- [x] Szczegóły: ulubione przy tytule, pozostałe akcje pod „Więcej”. Gest poziomy w galerii podąża za palcem. Karta, szczegóły i powiększenie współdzielą zdjęcie zapamiętane osobno dla oferty w bieżącej karcie przeglądarki. Sprawdzono na LAN przy 393 px: pięć akcji w menu, powrót i odświeżenie na 5/13, przesunięcie o 75 px bez skalowania. Przeszły typecheck i 173 testy WWW.

- [x] Przywrócono aplikację do stanu 5581a1a, obowiązującego 26 listopada około 22:21. Wycofano cztery późniejsze zmiany ofert i galerii.

- [x] Ręczne powiązanie ponownego wystawienia po dwóch ID i proponowanie par przy skróconej nazwie ulicy patrona, takim samym piętrze i metrażu. Test regresji oraz 12 pozostałych testów dopasowań przeszły.

- [x] Skrócono formularz zakresu skanu i wyrównano podpis do pierwszej strony. Statystyki mają pasek skrótów z ikonami, wartości na końcach wspólnej osi kwartylowej i większą liczebność próby. Produkcyjny build i Playwright dla 390/1440 px przeszły.

## Stabilne rozwijanie zasięgu portali i pola skanu (2026-11-25)

- [x] Odtworzono utratę kliknięcia przy krawędzi „Zasięg portali” wskutek skalowania nagłówków do 96%. Usunięto skalowanie natywnych nagłówków rozwijanych sekcji.
- [x] Umieszczono „Zmień w preferencjach” na prawym końcu pola miasta. Na desktopie i laptopie miasto, początek i liczba stron mieszczą się w jednym rzędzie. Na telefonie pola stron są obok siebie pod miastem.
- [x] Produkcyjny build i 173 testy web. Playwright na 1440, 1024 i 390 px sprawdził wysokość pól (40 px), przejście do preferencji, kliknięcie przy krawędzi nagłówka oraz zamknięcie klawiaturą.

## Etap 5 statystyk i ręczny zakres skanu (2026-11-25)

- [x] Indeks sprawdza także okno rosnące z liczbą dni historii. Do zmiany podaży bierze stan dokładnie na początku tego okna. W odbiorze przy wyborze 180 dni użył 61 dni. Siedem miar monitora jest stale widocznych.
- [x] Odtworzono utratę kliknięcia na brzegu „Podobne mieszkania”. Usunięto skalowanie kontrolki; lista zaczyna od 3 pozycji i rozwija się do wszystkich ofert użytych do wyceny.
- [x] Odbiór w Playwright na 390/1024/1440 px w obu motywach: zwykłe i restrykcyjne filtry, powrót do pełnej próby, wybór MSI klawiaturą, tooltip tygodniowy, otwarcie statystyk i porównań, brak poziomego przepełnienia. Wysokość na telefonie 10 956 px (pierwotnie 22 088 px).
- [x] Dodano początek skanu ośmiu portali z podglądem rzeczywistego zakresu, walidacją i zachowaniem limitów. Kontrolę żądań wykonuje się z przechwyceniem POST, aby odbiór UI nie uruchamiał pobierania.
- [x] Produkcyjny build oraz testy: API 386 zaliczonych, 19 pominiętych; web 173 zaliczone. Kolejne okresy indeksu będą zależeć od dostępności danych.

## Etap 4 statystyk — trendy, struktura, budżet i dostępny indeks (2026-11-25)

- [x] Rynek w czasie łączy sześć analiz w jednym przełączniku, a struktura ofert siedem podziałów ze wspólną skalą kwartylową. Budżet pokazuje kwotę po odjęciu rezerwy oraz dopasowania wśród ofert ze znaną ceną.
- [x] Dodano okres 60 dni w aplikacji, API i zapisie pomiarów. Przy niedostatecznej historii panel pokazuje indeks dla najdłuższego dostępnego okna w tym samym segmencie oraz korekty z całego wybranego okresu. Dostępne miesięczne odczyty mają własne daty.
- [x] Sprawdzono wybór wykresów, wszystkie podziały i rezerwę większą od budżetu na 390/1024/1440 px. Dla wyboru 180 dni odtworzono wynik 14,3/100 z okna 60 dni i 1064 obniżki oraz 316 podwyżek z okna 180 dni.
- [x] Etap 5 zakończony. Wyniki odbioru znajdują się powyżej.

## Redesign statystyk — lokalizacje i okna indeksu (2026-11-25)

- [x] Mapa i ranking są bezpośrednio pod skrótem monitora, z jedną miarą dla obu widoków. Wybór MSI pokazuje dane według nazwy lokalizacji; ranking i mapa synchronizują wybór w obie strony. Widok mobilny ma rozwijany ranking. Prosta mediana dzielnicy jest widoczna od 4 znanych cen.
- [x] Oferta wybrana z heatmapy otwiera statystyki mieszkania nad bieżącą stroną. Zamknięcie zachowuje segment i sortowanie.
- [x] Okres 30/90/180 zmienia pomiar, historyczną rekonstrukcję i zapis indeksu. Przy braku kalibracji widoczne są liczby i struktura rzeczywiście zaobserwowanych korekt cen.
- [x] Produkcyjny build i testy: 385 API, 19 pominiętych; 172 web. Dodatkowo test zapisu w PostgreSQL. Playwright sprawdził trzy okresy, mapę, Augustówkę, sortowanie i otwarcie/zamknięcie statystyk oferty na 390/1024/1440 px. Na telefonie początek bloku lokalizacji przy 3989 px, wcześniej nagłówek mapy przy 8510 px.
- [x] Wdrożono eksplorator trendów, strukturę segmentów i budżet.

## Redesign statystyk — filtry, sygnały i skrót monitora (2026-11-25)

- [x] Uporządkowano górne cztery sekcje. Kompas i okresy pozostały na górze. Filtry sygnalizują oczekujące zmiany, monitor pokazuje pięciosegmentowy wskaźnik, zakres próby, zmiany 30/90 i rozwijane dodatkowe miary.
- [x] Rozróżniono udziały obniżek według zdarzeń i udokumentowanej historii cen. Ranking udziałów pokazuje surowe wyniki od 5 aktywnych ofert, liczebność i ocenę próby.
- [x] Produkcyjny build, 385 zaliczonych testów API (19 pominiętych), 171 testów web. Playwright sprawdził 390/1024/1440 px, kompas, zastosowanie i reset filtrów, dodatkowe miary, zmianę okresów i brak poziomego przepełnienia. Obejrzano mobilny wskaźnik w ciemnym motywie.
- [x] Wdrożono blok mapy i rankingu, lokalny nagłówek MSI oraz przejście z segmentu do oferty.

## Kalibracja wskaźników i obsługa budżetu (2026-11-25)

- [x] Wstępny indeks odtworzono z zapisanych wersji ogłoszeń. Negocjacje uwzględniają krótki czas obserwacji; porównania działają od pięciu mieszkań. W próbie 2896 aktywnych liczba zer spadła z 472 do 6. Testy API: 385 zaliczonych i 19 pominiętych, web: 169 zaliczonych. Osobno potwierdzono niezmienność zapisów w PostgreSQL oraz działanie interfejsu na 390, 1280 i 1680 px.
- [x] Przeprowadzono [audyt i przygotowano plan redesignu statystyk](statystyki-audyt-i-plan.md). Zmierzono pełną stronę na 390, 1024 i 1440 px, sprawdzono oba motywy i wybór Mokotów → Augustówka. Kolejny etap obejmuje kontrakt danych i układ pierwszych czterech sekcji.

- [x] Zastąpiono indeks progowy historyczną kalibracją siedmiu składowych. Dodano trwałe dzienne zapisy segmentów, pokrycie wag, wkłady, zmiany 30/90 dni i ranking dzielnic.
- [x] Monitor pokazuje osiem miar i tabelę przecen według wieku. Kwota i procent łącznej przeceny mają ten sam zbiór odniesienia. W szczegółach mieszkania oceny rynku, negocjacji i pozycji ceny są rozdzielone.
- [x] Pola budżetu mają własny układ i formatowanie kwot. Wpisywanie nie renderuje ponownie całej analityki. Odtworzono utratę kliknięcia przy brzegu rozwijanej metody i usunięto skalowanie tej kontrolki.

## Monitor kupującego i porównania na karcie mieszkania (2026-11-25)

- [x] Dodano porównania aktywnych mieszkań, przesłanki negocjacyjne i przejście z rankingu do oferty. W szczegółach mieszkania otwartego z dashboardu zakładka Statystyki obok Przeglądu pokazuje rozkład cen, wielkość próby i zakres dopasowania.
- [x] Statystyki obejmują indeks powtarzanych cen, krzywe ekspozycji i pierwszej obniżki, wyniki aktywnych i archiwalnych, kwartyle ekspozycji, mapę segmentów, budżet kupującego i obecność mieszkania na portalach. Wykres historyczny korzysta z udokumentowanych cen.
- [x] Porównanie zbiorów w bazie używanej przez API dało 2857 wspólnych ofert oraz wyłącznie na dashboardzie 119 poniżej dolnej granicy ceny i 4 bez liczby pokoi.
- [x] Zakładka oferty pokazuje półkolisty wskaźnik pozycji ceny za m², wyrównane kwoty zakupu, historię ceny i rozwijaną listę podobnych mieszkań. Menu wyboru w Statystykach obsługują dotyk i klawiaturę.
- [x] Przeszło 385 testów API i 164 web. Osobno przeszedł test PostgreSQL dotyczący cen historycznych. Chromium sprawdził przejścia Przegląd → Statystyki → Przegląd, listę porównań cenowych, wskaźnik i menu Statystyk przy 390, 1280 i 1680 px. Sprawdzono małą próbę 6 mieszkań i ofertę z rankingu o wystarczającej liczebności.

## Kliknięcie bezpośrednio w mapę MSI (2026-11-25)

- [x] Wyłączono skalowanie naciskanych wielokątów, ustabilizowano wymiary mapy i usunięto prostokątny obrys. Obszar zmienia wypełnienie, a fokus klawiatury podąża za granicą obszaru. Etykieta na mapie pojawia się tylko w pełnym ekranie.
- [x] Chromium sprawdził pozycję i wymiary kształtu przed naciśnięciem, w trakcie i po zwolnieniu na ekranach 390, 1280 i 1680 px. Sprawdzono również wybór dotykiem i klawiaturą. Przeszło 161 testów web.

## Dymek bilansu i rozwijanie dzielnic (2026-11-25)

- [x] Bilans tygodniowy pokazuje datę, wykryte i zarchiwizowane ogłoszenia oraz wynik ze znakiem. Sprawdzono zakres archiwum w zapytaniach statystyk.
- [x] Usunięto animację rozwijania dzielnicy, uproszczono ramki kart i obrysy obszarów MSI.
- [x] Przeszło 161 testów web. Po przebudowie Chromium sprawdził dymek, rozwinięcie tabeli i wybór obszaru MSI na ekranach 390, 1280 i 1680 px.

## Czynsz w połączonych ogłoszeniach (2026-11-25)

- [x] Sprawdzono 2235 ofert bez jednoznacznej kwoty w segmencie za 180 dni. W próbie było 880 aktywnych i 1355 archiwalnych. Dodatkowe sformułowania i pola własnej oferty dały 26 kwot, zapisane duplikaty z innych portali kolejne 175 (w tym 86 ze źródła archiwalnego).
- [x] Lista, szczegóły i statystyki korzystają z aktualnego składu grupy. Przy sprzecznych kwotach z innych portali wartość pozostaje nieuzupełniona. Szczegóły podają źródło z przejściem do jego ogłoszenia.
- [x] API statystyk po zmianie pokazało 2035 ofert bez jednej kwoty (23,2%). Jedno wcześniejsze przypisanie do kwoty 1250 zł okazało się zakresem 1250–1280 zł. Chromium sprawdził kwoty i otwarcie źródła na ekranach 390, 1280 i 1680 px.
- [x] Przeszło 385 testów API i 161 web, 18 pominięto w głównym przebiegu. Osobny test PostgreSQL sprawdził zgodność kwot, archiwalne źródło, konflikt i rozłączenie grupy.

## Bilans tygodniowy, archiwum i brakujące lata (2026-11-25)

- [x] Wykres bilansu rozciąga się do dolnego marginesu karty. Chromium zmierzył 419 px na desktopie i 250 px przy szerokości 390 px.
- [x] Zbadano kolejne 500 różnych ogłoszeń archiwalnych z siedmiu portali, łącznie 4400 unikalnych rekordów audytu. Dla 200 z ostatniej próby odczytano HTML i zapis parsera. Poprawiono odczyt cennika dodatków bez waluty w każdym wierszu oraz sygnalizację rozbieżności roku budowy. Prywatny raport i rejestr porównań są w katalogu partia-4400 bieżącego audytu.
- [x] Sprawdzono 447 ofert z segmentu bez roku w okresie 180 dni. Uzupełniono 46 lat, w tym 27 z pola budynku właściwego ogłoszenia Gratki, 12 z opisów i 7 ze zgodnych połączonych kopii. API statystyk potwierdziło 401 pozostałych. Nie uzupełniano danych sprzecznych ani lat z polecanych ofert.
- [x] Przeszły 384 testy API i 161 web. W działającym API potwierdzono dopłatę 70 tys. zł i ostrzeżenie o rozbieżnych latach 2025/2020.

## Mobilne filtry i podsumowanie ofert (2026-11-25)

- [x] Rozciągnięto wybór dzielnic na cały wiersz mobilnego panelu filtrów. Zapisane wyszukiwania przewijają się razem z polami.
- [x] Na telefonie obok siebie są aktywne oferty i średnia cena za metr, niżej dwa przyciski otwierają nowe oferty i oferty ze zmianą ceny. Wspólny wybór okresu zajmuje oddzielny wiersz.
- [x] Poprawiono warstwę tła przechwytującą dotyk panelu na szerokości 701–900 px. Chromium sprawdził zakres od 360 do 1680 px, w tym poziomy telefon, otwieranie obu list dla 30 dni, zapis wyszukiwania, przewijanie i zastosowanie dzielnicy. Przeszło 161 testów frontendu i lokalny build.

## Historia wcześniejszych wystawień (2026-11-25)

- [x] Ułożono historię bieżącej oferty i archiwum na wspólnej osi według dni. Oś uwzględnia pierwszy zapis ceny i odnotowane zdjęcie archiwalnego ogłoszenia. W filtrach umieszczono obie granice ceny za m² w jednym wierszu.
- [x] Przy 390, 1280 i 1680 px sprawdzono datę archiwizacji, przejście do archiwum, układ filtrów i obie wartości zapytania. Sprawdzono jasny i ciemny motyw oraz wariant z nieznaną datą zdjęcia. Przeszły testy projektu i osobny test PostgreSQL dla źródeł dat.

- [x] Rozdzielono w szczegółach publikację na portalu i datę pierwszego zapisu w aplikacji. Historia wskazuje najwcześniejszą powiązaną archiwalną ofertę oraz pozwala otworzyć pozostałe. Uwzględniono starszych członków grup duplikatów i zapisane łańcuchy ponownych wystawień.
- [x] Chromium przy szerokościach 390, 1280 i 1680 px potwierdził publikację archiwalną z 6 maja, daty listopadowej publikacji i zapisu oraz otwarcie historii archiwalnej. Przeszły 382 testy API i 161 web, a osobno również test PostgreSQL dla łańcuchów, cykli i źródeł dat. Historia obejmuje powiązania już zapisane w bazie.

## Filtry, RCN, okolica i audyt do 3900 ogłoszeń (2026-11-25)

- [x] Cztery kolejne rozłączne próby obejmowały 500, 500, 300 i 600 ogłoszeń. Razem z wcześniejszymi zapisami potwierdzono 3900 unikalnych identyfikatorów. W ostatniej próbie wszystkie rekordy były archiwalne, osiem bez opisu. Sprawdzono pola, adresy, pinezki, koszty, 272 grupy duplikatów (1202 pary) i 85 powiązań lub propozycji ponownego wystawienia. Prywatne wyniki znajdują się w katalogach partii w `.local/runs/2026-11-25-audyt/`.
- [x] Skorygowano m.in. ceny całych nieruchomości uznawane za dopłaty, oddzielne kwoty parkingu i komórki, ceny pakietów oraz wskazanie metrażu balkonu zamiast mieszkania przez importer. Szczegóły sygnalizują sprzeczny metraż mieszkania, piętro, liczbę pokoi i dokładną pinezkę w innej dzielnicy.
- [x] Usunięto zakładkę Ustalenia. Pełny wynik analizy okolicy pozostaje zapisany przy ofercie do zmiany współrzędnych, wersji analizy lub odświeżenia przez użytkownika. Weryfikacja PostgreSQL objęła odczyt starego wyniku, kopiowanie dla drugiej oferty i przeliczenie dla zmienionej lokalizacji.
- [x] Zmieniono import warszawski na datowany zbiór miejski ZIP/GML, dodano obsługę usterek i odrębne daty aktu oraz zapisu. Import lokalny dodał 12 082 transakcje (łącznie 28 646), ponowienie dodało zero. Najnowszy zakwalifikowany akt pochodzi z 14 sierpnia 2026. Zbiór pozostaje dostępny przez Import.
- [x] Ułożono parami zakresy ceny, metrażu, roku budowy i pokoi. W filtrach ceny i ceny jednostkowej wprowadzono grupowanie tysięcy oraz obsługę wklejania.
- [x] Chromium potwierdził ułożenie czterech zakresów, grupowanie, edycję przy separatorze, wklejanie, grosze i wartości wysyłane do API przy szerokości 390, 1280 i 1680 px. Testy projektu: 382 API i 161 web zakończonych powodzeniem, 16 pominiętych. Zweryfikowano dziesięć poprawionych wyliczeń dopłat przez lokalne API. Poprawiono zapis potwierdzonego mieszkania z 10 na 61,2 m² i sprawdzono nową cenę jednostkową w API.
- [ ] Wśród dawnych rekordów RCN jedna para bez kompletu identyfikatorów wygląda na powtórzenie. Do ręcznego rozstrzygnięcia pozostają historyczne grupy i ponowne wystawienia z rozbieżnościami. Raport wskazuje różniące się pola dla każdej pary.

## Przegląd kolejnych 400 i 500 ofert (2026-11-25)

- [x] Wylosowano dwie rozłączne próby, z wyłączeniem poprzednich 1100 rekordów. Łącznie 2000 unikalnych ofert. Porównano opis, koszty, cechy, adresy, pinezki, ceny jednostkowe i powiązania. Jedna oferta z próby 400 nie miała opisu. W próbach było odpowiednio 218 i 280 grup duplikatów oraz 110 i 148 powiązań lub propozycji ponownego wystawienia.
- [x] Poprawiono podział cen pakietów oraz wykrywanie ceny całego mieszkania przy opisie dodatków. Siedem sum zweryfikowano po wdrożeniu w lokalnym API. Szczegółowe wyniki i raporty powiązań znajdują się w prywatnych katalogach `kolejne-400` i `kolejne-500` w bieżącym audycie.
- [x] Oznaczono warunki transakcji na kartach i w szczegółach. W 2000 opisach wykryto 14 ofert z nieuregulowanym gruntem i 8 cesji mieszkania. Sprawdzono wpływ na surowe punkty oceny wymarzonego mieszkania i widoczność obu etykiet w działającym API.
- [x] Rozdzielono liczebność, udział i ceny w segmentach statystyk. Chromium potwierdził dwie kolumny miar bez poziomego przewijania przy 390, 1280 i 1680 px.
- [x] Rozłączenie jednego członka zachowuje widok większej grupy. Dodano rozłączenie całej grupy. Test przeglądarkowy z kontrolowaną odpowiedzią sprawdził pozostanie w grupie, rozłączenie pary, anulowanie i potwierdzenie operacji grupowej. Osobny test PostgreSQL sprawdził zmianę składu przed zapisem, zachowanie ofert, przywrócenie cen i odrzucenie wszystkich trzech par. Zestaw projektu: 366 testów API i 161 web przeszło, 16 API pominięto.
- [ ] Do dalszej oceny pozostały niejednoznaczne koszty wariantowe, sprzeczne pinezki i historyczne połączenia z rozbieżnymi danymi. Sama różnica pól nie rozstrzyga tożsamości lokalu.

## Audyt opisów, adresów i grup oraz codzienna obsługa (2026-11-25)

- [x] Końcowa weryfikacja: 358 testów API i 159 testów web przeszło, 16 testów API pominięto w głównym przebiegu. Osobno przeszły 4 testy z PostgreSQL.

- [x] Dodatkowe 300 losowych ofert spoza poprzednich prób daje 1100 unikalnych ogłoszeń. Porównano pola z opisami, adresy i pinezki, koszty oraz 160 grup duplikatów (533 członków, 747 par), 45 zapisanych ponownych wystawień i 43 propozycje. W 39 grupach i 6 powiązaniach wykryto różnice wymagające interpretacji. Wszystkie cztery konflikty dzielnicy z dokładną pinezką miały ostrzeżenie w API.
- [x] Poprawiono m.in. oddzielanie ceny mieszkania od dopłat, dwie kwoty podane „odpowiednio”, cenę za oba miejsca, koszty zapisane po znaku równości oraz pomijanie samych skrótów w polu ulicy. Sprawdzono nowe reguły na rzeczywistych opisach i przykładach regresyjnych.
- [x] Sprawdzono w Chromium podpowiedzi tygodni i dzielnic w obu motywach przy 390, 1280 i 1680 px, wybór tygodnia, galerie oraz komunikat dwóch równocześnie pracujących portali (symulowany stan kolejki).

- [x] Wylosowano bez powtórzeń 200 ofert diagnostycznych. Po wdrożeniu pierwszych poprawek sprawdzono 300 innych ofert, następnie 100 kolejnych. Szczegóły poszczególnych ofert i lokalne raporty pozostają w `.local/runs/2026-11-25-audyt/`.
- [x] Ograniczono analizę do właściwego opisu, poprawiono rozpoznawanie dopłat, wyposażenia, pięter, czynszu i ulic. Szczegóły pokazują wykryte sprzeczności metrażu, piętra i dzielnicy pinezki. Liczby z portalu i opis nie zawsze wystarczają do ustalenia prawdziwej wartości.
- [x] Wśród ostatnich 400 ofert sprawdzono 229 grup, 826 rekordów i 1345 porównań między członkami. W 49 grupach znaleziono rozbieżności. Wspólne szablony dewelopera mogą opisywać różne mieszkania. Automatyczne łączenie uwzględnia teraz również jednoznacznie podany numer lokalu. Panel przeglądu sygnalizuje różne numery.
- [x] Dodano wspólny widok wszystkich ulubionych i etykietę archiwum przy tytule. Stan kolejek pokazuje aktywne portale, rodzaj pracy i przykład oferty z partii.
- [ ] Przejrzeć historyczne grupy z rozbieżnościami przed rozłączeniem lub potwierdzeniem. Weryfikacji właściciela wymagają zwłaszcza sprzeczne dane portali i niejednoznaczne pinezki.
- [x] Ostatnia dodatkowa próba 200 ogłoszeń zwiększyła łączną liczbę do 800 różnych rekordów. W tej próbie porównano 115 grup duplikatów i 661 par w grupach, a także 36 powiązań ponownych wystawień i 22 propozycje. Surowe rozbieżności adresów obejmują również skróty i odmiany nazw.
- [x] Dodano niezależne galerie w duplikatach i ponownych wystawieniach. Połączone wystawienia są grupowane przed paginacją. W podsumowaniu usunięto systemowe ramki kafelków, a w statystykach zwiększono wykres do 325 px, dodano wybór tygodnia, tygodniowy bilans i wykres zmian cen w dzielnicach.

## Codzienne przeglądanie ofert (2026-11-25)

- [x] Przejrzano siedem głównych widoków w lokalnym Chromium przy szerokościach 1680, 1280 i 390 px. W sprawdzonych widokach nie było poziomego przewijania całej strony. Na telefonie sprawdzono przejście do listy, otwarcie szczegółów i powrót na poprzednią pozycję.
- [x] Liczniki nowych ofert i zmian cen otwierają wyniki za 7, 30 lub 60 dni. Sprawdzono wszystkie kombinacje na trzech szerokościach.
- [ ] Propozycja: pokazać zakres wyświetlanych wyników i łączną liczbę dopasowań w nagłówku listy. Obecny licznik pokazuje liczbę kart na stronie.
- [x] Po obejrzeniu propozycji użytkownik wybrał obecny układ karty na telefonie.

## Dopłata do garażu i nazwy dzielnic w opisie (2026-11-23)

- [x] Potwierdzono, że API dolicza 25 000 zł za komórkę i pomija zapis `50,000 PLN` za miejsce postojowe. Wyróżnianie kierunków obejmuje nazwy Praga-Północ i Praga-Południe w opisach ze wzmianką o ekspozycji.
- [x] Parser rozpoznaje przecinek jako separator tysięcy przy grupach trzech cyfr. Wspólny wzorzec nazw Pragi-Północ i Pragi-Południe chroni je w opisie i w rozpoznawaniu ekspozycji. Testy regresji objęły różne zapisy kwot i nazwy z łącznikiem lub spacją.
- [x] Przeszło 338 testów API i 159 web, 16 testów API pominięto ze względu na środowisko. Build Docker poprawny. Odczyt zapisanego opisu po poprawce daje 50 000 zł za garaż i 25 000 zł za komórkę.
- [x] Po wdrożeniu lokalne API zgłoszonej oferty zwraca 75 000 zł dopłat i 1 805 750 zł łącznie. Chromium przy 1680, 1280 i 390 px potwierdził te kwoty oraz 22 432 zł/m². Nazwy dzielnic pozostają zwykłym tekstem, a rzeczywiste kierunki okien nadal są wyróżniane. Sprawdzono też skrót NW po nazwie dzielnicy. Wyniki w `.local/runs/2026-11-23-purchase-costs-districts/`.

## Wymiary galerii ofert bez zdjęć (2026-11-23)

- [x] Potwierdzono brak zdjęć w zgłoszonej ofercie. Karta pomijała miniaturę, a pole w szczegółach miało inny limit wysokości niż zdjęcie.
- [x] Dodano czarne pole „Brak zdjęć” na karcie i w szczegółach, z tymi samymi wymiarami co miniatura i zdjęcie główne.
- [x] Wdrożono lokalnie. Chromium przy 1680, 1280 i 390 px potwierdził identyczne wymiary miejsca na miniaturę i zdjęcie główne oraz otwieranie karty bez zdjęć. Sprawdzono też przełączanie dwóch zdjęć. Przeszło 158 testów web, kontrola formatowania i build Docker. Zrzuty i wyniki w `.local/runs/2026-11-23-empty-listing-gallery/`.

## Wyciszenie nieaktualnych adresów Maxona (2026-11-23)

- [x] Sprawdzono dziennik importów i API. Panel wyświetlał 10 z 17 błędów `MAXON_LEGACY_URL`. W aktualnej mapie 1620 ofert nie ma żadnego z tych identyfikatorów, a stare adresy przekierowywały na listę.
- [x] Zmieniono kolejkę tak, by pomijała stary adres bez odpowiednika w mapie Maxona. Wykrycie nowego adresu dla tego samego ID wznawia import. Zapisane oferty i ich historia są zachowane.
- [x] Test regresji PostgreSQL sprawdza migrację, ponowienie, automatyczne odświeżanie i wznowienie po zmianie URL. Przeszło też 335 testów API i 158 web. Standardowy przebieg pominął 16 testów API, w tym regresję PostgreSQL uruchomioną osobno. Build Docker poprawny.
- [x] Po wdrożeniu lokalnym oba endpointy statusu zwracają 0 błędów Maxona i pustą listę ostatnich błędów. Ręczne ponowienie i przetwarzanie nie podjęły wpisów, a automat nie ma zaległych aktualizacji. Porównanie z bazą sprzed wdrożenia potwierdziło zgodność wszystkich 17 ogłoszeń, migawek i historii cen. Logi w `.local/runs/2026-11-23-clear-maxon-errors/`.

## Audyt 19 błędów Maxona (2026-11-23)

- [x] Sprawdzono dziennik importów, wszystkie wpisy kolejki i bieżącą mapę Maxona (1613 ofert). Dwa aktualne adresy zwracały 410 dla tych samych identyfikatorów. Pozostałe 17 starych adresów przekierowuje na listę mieszkań i nie ma odpowiedników po ID w mapie.
- [x] Maxon rozpoznaje HTTP 404/410 dla właściwego ogłoszenia i zachowuje jego migawkę. Rozbieżny adres albo lista wyników zachowują ścieżkę błędu. Testy: 14 ukierunkowanych, 335 API i 158 web poprawnych, 15 pominięć środowiskowych API. Build Docker poprawny.
- [x] Po wdrożeniu lokalnym ponowiono dwa wpisy z 410. Obie oferty zarchiwizowano z zachowaniem cen źródłowych i migawek. API zwraca 82 ukończone oraz 17 błędów typu MAXON_LEGACY_URL. Dla pozostałych wpisów aktualna mapa nie daje podstawy do powiązania z nowym adresem. Logi w `.local/runs/2026-11-22-maxon-queue/`.

## Diagnoza ceny z przekierowania Adresowo (2026-11-22)

- [x] Odtworzono błąd na bieżącej odpowiedzi HTTP. Adres niedostępnego ogłoszenia przekierowuje na wyniki dzielnicy z kodem 200. Parser oznacza je jako aktywne i zapisuje średnią cenę za m² jako cenę całkowitą. Synchronizacja wybiera tę wartość jako najniższą w grupie.
- [x] Zestawiono migawki portali i zdarzenia cenowe. Otodom oraz Domiporta potwierdzają aktualną kwotę. Zmiany pochodzące z przekierowania stanowią 47 błędnych wpisów w historii głównej oferty. Dokładny dzień realnej obniżki jest nieznany.
- [x] Kolektor rozpoznaje przekierowanie na wyniki i HTTP 404/410. Odczytuje cenę z danych konkretnego ogłoszenia i odrzuca przekierowanie do innej oferty. Regresja kolektora: 14 testów, odczyt aktualnej strony oferty i odpowiedzi przekierowania, build Docker. Pełny zestaw: 333 API i 158 web poprawnych, 15 testów API pominiętych środowiskowo.
- [x] Po kopii zapasowej naprawiono zgłoszoną grupę. Przywrócono cenę z dwóch aktualnych źródeł i usunięto 47 błędnych zdarzeń z każdej z trzech kopii. Historię odbudowano z migawek, a datę obniżki zapisano według pierwszej poprawnej obserwacji nowej ceny.
- [x] Ponowne pobranie starego adresu przez API zarchiwizowało kopię bez nowej migawki. Chromium na 1440 i 390 px potwierdził cenę 1 790 000 zł, historię obniżki z 1 820 000 zł i linki do dwóch aktywnych portali. Kopia zapasowa i logi w `.local/runs/2026-11-22-listing-price/`.

## Historia i pojedyncze decyzje o wcześniejszych ofertach (2026-11-22)

- [x] Ustalono, że połączone wcześniej ogłoszenie było zapisane, ale szczegóły pokazywały jedynie kopie bieżącej grupy. Zatwierdzenie wcześniejszej oferty usuwało propozycje całej grupy.
- [x] Dodano historię z ogłoszeniami wcześniejszych grup, wyszukiwanie propozycji dla otwartej oferty i osobne zatwierdzanie oraz rozłączanie par.
- [x] Podzielono duplikaty w szczegółach na aktywne i archiwalne. Wiersz „Portale” w „Przeglądzie” pokazuje aktywne linki.
- [x] Migracja po uruchomieniu Docker zachowała wcześniejsze powiązanie. Na wskazanej ofercie API pokazuje jedno powiązane wcześniejsze ogłoszenie, jego kopię z drugiego portalu i jedną nierozstrzygniętą propozycję.
- [x] PostgreSQL sprawdził odtworzenie propozycji z archiwum, dwa osobne potwierdzenia, zachowanie pozostałej propozycji po skanie i odrzucenie pojedynczej pary. Cztery testy ukierunkowane przeszły bez pominięć. Pełny zestaw: 330 API i 158 web, 15 pominięć środowiskowych API. Typecheck i build Docker poprawne.
- [x] Chromium 1440, 1280, 390 i 320 px potwierdził podział, filtr „Portale” i dwa osobne potwierdzenia. Zapis przechwycono w teście. Zakres wdrożony lokalnie i zakończony.

## Przegląd zakładki Duplikaty (2026-11-22)

- [x] Odczytowy przegląd Duplikatów i ponownych wystawień w Chromium (1440 i 390 px). Zmierzono ok. 31–32 s dla pierwszej strony 3279 propozycji z zakresu 60–79% i ok. 3 s dla 100 z 4938 połączonych grup. Na telefonie pierwsza karta grupy zaczyna się ok. 1300 px od góry. Wyszukiwanie grup sprawdza tytuły w pobranej paczce. Otwarcie i zamknięcie szczegółów zachowuje widok grup i propozycji. Odczyt potwierdził dołączenie obu archiwalnych kopii do zgłoszonej wcześniej aktywnej oferty.
- [x] Test PostgreSQL na tabelach tymczasowych potwierdził pomijanie mocnych par. Identyczna para z pełnymi danymi przekracza 100 punktów i znika z kolejki. Ta sama para z mniejszą liczbą zgodnych danych pojawia się z wynikiem 88.
- [x] Poprawiono punktację i kolejność propozycji. Dodano indeks par i przeniesiono wyszukiwanie po adresie, portalu i identyfikatorze oraz paginację grup do API.
- [x] Karty pokazują wyrównane dane, rozbieżności i status. Propozycje wskazują przewidywaną ofertę główną i rozmiar grupy po scaleniu.
- [x] Zmieniono nawigację i skrócono nagłówek kolejki. Automatyczny skan ma własny rozwijany panel. Dodano sortowanie po dacie wystawienia, podobieństwie i zmianach ceny w obu widokach ponownych wystawień.
- [x] Weryfikacja PostgreSQL bez pominięć (5 testów), typecheck i build Docker. Pełny zestaw testów: 330 API i 158 web poprawnych, 15 środowiskowych pominięć API. Ta sama kolejka 60–79% zwraca 3279 propozycji, czas spadł z 31–32 do około 12 s. Domyślny zakres pokazał pierwszą kartę po około 8 s w Chromium. Wyszukanie zgłoszonej grupy po ID zajęło poniżej sekundy, a pierwsza karta grup na ekranie 390 px zaczyna się ok. 660 px od góry.
- [x] Końcowe sprawdzenie w Chromium na 1440, 1280, 390 i 320 px. Nawigacja rozróżnia obie aktywne zakładki, przewijanie tabeli mieści się w karcie, wyszukiwanie zachowuje się po zamknięciu szczegółów, ponowny wybór filtra zostawia karty, a symulowane scalenie zachowuje sąsiednią kartę. Sortowanie ponownych wystawień działa przed paginacją i zachowuje osobny stan widoków. Build uruchomiony lokalnie. Zakres zakończony.

## Łączenie archiwalnej grupy z aktywną ofertą (2026-11-22)

- [x] Ustalono przyczynę blokady dla grupy dwóch archiwalnych ogłoszeń. Metraże 72,8 i 75,1 m² przekraczają próg 2%.
- [x] Dodano ręczne potwierdzenie różnicy metrażu w szczegółach oferty i kolejce duplikatów. API sprawdza status całych grup.
- [x] Regresja PostgreSQL na odizolowanych danych potwierdza wycofanie zapisu przed akceptacją, dołączenie obu archiwalnych kopii do aktywnej oferty i blokadę dla dwóch aktywnych grup. Cztery testy ukierunkowane przeszły bez pominięć.
- [x] Chromium na zgłoszonej ofercie przy szerokościach 1440, 1280 i 390 px potwierdza anulowanie i ponowienie po akceptacji. Zapis przechwycono w teście przeglądarkowym. Typecheck i build Docker poprawne, API i web uruchomione. Pełny zestaw testów: 330 API i 158 web poprawnych, 15 API pominiętych środowiskowo. Zakres zakończony.

## Odrzucanie par bez przeładowania listy (2026-11-16)

- [x] Diagnoza: „To nie duplikat” zwiększało rewizję zapytania, usuwało wszystkie karty na czas pobierania i pobierało kolejkę od nowa.
- [x] „To nie duplikat” usuwa wyłącznie odrzuconą parę z aktualnego stanu, także po decyzji w szczegółach. Nie pobiera ponownie kolejki, grup ani szczegółów. Pozostałe karty zachowują węzły DOM i zdjęcia. Następna strona przesuwa offset o liczbę pozostałych par, aby nie pomijać propozycji po odrzuceniu.
- [x] Propozycje ponownych wystawień aktualizują się miejscowo po decyzji. Połączone ponowne wystawienia mają „Potwierdź powiązanie” i „Rozłącz oferty”; potwierdzenie zmienia etykietę danej karty, rozłączenie usuwa tylko tę parę, bez pobierania listy.
- [x] API obsługuje decyzje także dla automatycznych relacji bez wcześniejszego wpisu w propozycjach/decyzjach. Regresja PostgreSQL: potwierdzanie i rozłączanie przez HTTP, zachowane oba ogłoszenia i ceny, brak odtworzenia odrzuconej pary po skanie; bez pominięcia.
- [x] 330 API i 158 web OK (15 testów API pominiętych środowiskowo), typecheck i końcowy build Docker OK. UI 1440/1280/390/320 na kontrolowanych danych: brak GET kolejki po odrzuceniu/potwierdzeniu/rozłączeniu, pozostałe karty mają te same elementy DOM, odrzucenie w szczegółach bez dodatkowego GET listy/szczegółów, błąd zapisu zachowuje kartę, następna strona nie pomija pary. Brak błędów JS i przepełnienia; zrzuty obejrzane. Artefakty: `.local/runs/2026-11-16-inline-rejection/`.
- [x] Przewodnik zaktualizowany; aplikacja uruchomiona lokalnie. Zakres zakończony; commit i push na `main`.

## Weryfikacja powiązań bez zmiany zakładki (2026-11-16)

- [x] Diagnoza: otwieranie i zamykanie szczegółów usuwało parametry wybranej zakładki z URL.
- [x] Zachowanie parametrów zakładki przy otwieraniu, zmianie i zamykaniu szczegółów; filtry i strona pozostają w komponencie. Propozycje duplikatów zachowują stronę także po decyzji i odświeżają się po decyzji w szczegółach. Opis grup wyjaśnia, że są już połączone.
- [x] Ponowne wystawienia: „Połączone oferty” i „Potencjalne powiązania”, automatyczny odczyt zapisanych wyników przy wejściu/odświeżeniu, po 20 par ze stabilną paginacją i pełnymi licznikami. Klikalne zdjęcia, decyzje i odświeżenie listy bez kolejnego skanu; „Sprawdź oferty” służy wyłącznie nowemu porównaniu.
- [x] Testy: 330 API + 158 web OK (15 środowiskowych pominiętych); osobna regresja PostgreSQL bez pominięcia obejmuje odczyt zapisanych propozycji, paginację poza zakresem, HTTP GET po ręcznej decyzji, odrzucenie, znikanie nieaktualnych archiwów i połączenie automatyczne. Typecheck, format i build Docker OK; API/web uruchomione lokalnie.
- [x] UI 1440/1280/390/320: zdjęcia i szczegóły z obu list ponownych wystawień oraz z kontrolowanej kolejki duplikatów z rzeczywistymi ofertami; zachowane URL, strona 2 i pozycja listy, brak przepełnienia i błędów JS. Potwierdzenie/odrzucenie/błąd zapisu sprawdzone na przechwyconych żądaniach bez zmiany danych użytkownika i bez wywołania skanu. Obejrzano zrzuty PC/telefonu. Rzeczywisty odczyt ponownych wystawień: 397 połączonych i 624 propozycje. Pełna dotychczasowa kolejka potencjalnych duplikatów przekroczyła limit oczekiwania testu; nawigację odizolowano od czasu tego zapytania. Artefakty: `.local/runs/2026-11-16-relation-review/`.
- [x] Przewodnik zaktualizowany. Zakres zakończony; commit i push na `main`.

## Procent zmiany ceny po ponownym wystawieniu (2026-11-11)

- [x] Diagnoza wskazanej oferty: ustalone ponowne wystawienie 1 370 000 → 1 320 000 zł, ale karta pokazywała 0%, bo korzystała wyłącznie ze zdarzeń ceny nowego ogłoszenia.
- [x] Karty/szczegóły i mapa korzystają ze zmiany ceny ustalonego ponownego wystawienia, jeśli brak późniejszej rzeczywistej zmiany ceny. Spójny filtr „Tylko zmiana ceny”; niepotwierdzone propozycje, brakujące/zerowe i jednakowe kwoty nie tworzą obniżki. Historia źródłowa pozostaje bez zmian.
- [x] Testy API: 330 zaliczonych, 15 zależnych od środowiska pominiętych, 0 błędów; osobne testy PostgreSQL 4/4. Typecheck i build Docker OK. Działające API: szczegóły, karta w filtrze zmian cen i mapa pokazują -3,6%; historia zachowuje jedno źródłowe zdarzenie. Commit i push na `main`. Artefakty: `.local/runs/2026-11-11-relisting-price/`.

## OLX: naprawa pobierania po 403 (2026-11-11)

- [x] Rozszerzona diagnoza: opóźnienie kolejki nie usuwa przyczyny. Dla tego samego linku uzyskano rzeczywisty HTML oferty przez curl na Windows, a klient Node i Chromium z kontenera otrzymały CloudFront 403. Kolejna próba curl także zwróciła 403 — pojedynczy sukces nie dowodzi stałej różnicy między klientami.
- [x] Użytkownik potwierdził działanie oferty bez logowania. Kontrolowany test obu silników Chromium: domyślny `HeadlessChrome` → 403, standardowy nagłówek Chrome z wersją zainstalowanej przeglądarki → 200 i HTML oferty. Poprawiono User-Agent kolektora; profil użytkownika zachowany, bez odczytu/przenoszenia cookies.
- [x] Weryfikacja wdrożonego kolektora: trzy rzeczywiste aktywne oferty z ceną/metrażem/zdjęciami oraz prawidłowe 410 dla wygasłej oferty. Ponowiona kolejka: 5/5 ukończone, 0 błędów i 0 odłożonych. Przerwa po faktycznej odmowie pozostaje zabezpieczeniem, nie zastępuje naprawy.
- [x] 14 testów OLX bez błędów; regresja nagłówka, zachowania rzeczywistego 403, kolejności odczytów i zamykania przeglądarki po awarii. Typecheck, build Docker i gotowość API/web OK. Dokumentacja zaktualizowana; commit/push na `main`. Artefakty: `.local/runs/2026-11-11-olx-access/`.

## Błędy importów i adresów (2026-11-11)

- [x] Diagnoza logów: Nieruchomosci-online odrzucał `force` w globalnej walidacji (400); OLX zwraca 403, Maxon ponawia stare URL i zgłasza brak ceny.
- [x] Poprawka walidacji `force` i test HTTP. Normalizacja oddziela dopiski o metrze od ulicy/numeru; katalog ulic ładowany z lokalnej bazy (6048 nazw), także po imporcie ulic.
- [x] Maxon: aktualne wyszukiwanie i linki `/oferta/…-ID`, JSON-LD z ceną/metrażem/zdjęciami, aktualny opis i czynsz; poprawiony prefiks województwa w adresie. Stare URL dopasowywane po ID do mapy strony; brak odpowiednika i lista ofert mają osobny komunikat oraz ponowienie po 24 h, bez archiwizacji i bez pobierania cen rekomendacji.
- [x] OLX: potwierdzona odmowa dostępu; po 403/429 pozostałe wpisy partii są odkładane, następne partie wstrzymane na 30 min. Test potwierdza brak kolejnych pobrań oraz brak oznaczania ofert jako usuniętych.
- [x] Weryfikacja działającego API: wskazana Głębocka bez dopisku i numeru 10; Nieruchomosci-online z `force: true` zwraca 200 (pusta kolejka); Maxon Zgoda zapisuje 1 245 000 zł i poprawną ulicę. Odkrywanie Maxona: 10 znalezionych / 3 nowe wpisy, próbna kolejka 2/2 udane. OLX: 2 wpisy odłożone po odmowie dostępu. Zewnętrzna blokada OLX pozostaje; starych ID Maxona bez potwierdzonego odpowiednika nie usuwamy ani nie zgadujemy adresów.
- [x] 328 testów API i 156 web OK (15 środowiskowych pominiętych); osobno 4 testy PostgreSQL bez pominięć, po końcowej korekcie adresu 4 testy Maxona OK. Typecheck i końcowy build Docker poprawne; API i web zdrowe, aplikacja uruchomiona lokalnie. Artefakty w `.local/runs/2026-11-11-import-errors/`. Commit i push na `main`.

## Proste łączenie duplikatów (2026-11-11)

- [x] Zakres: „Połącz duplikaty” / „To nie duplikat” zamiast wskazywania, którą ofertę zostawić; wybór głównej automatycznie: aktywna przed archiwalną, Otodom, następnie liczba ofert portalu w lokalnej bazie.
- [x] Wspólna reguła obejmuje wszystkich członków scalanych grup, także automatyczne łączenie. Po ręcznym połączeniu widok otwiera główną ofertę. Linki, zdjęcia i historia pozostają w grupie.
- [x] PostgreSQL: wybór aktywnej oferty, zachowanie Otodomu w istniejącej grupie mimo łączenia innych członków, wspólne zdjęcia i spójne ukrycie kopii; 4/4 testy bez pominięć. Regresja wyboru według liczby ogłoszeń i niezależności od kolejności pary.
- [x] Etykiety potwierdzone w wdrożonych modułach szczegółów i strony Duplikaty. Zachowany responsywny układ z zawijaniem oraz przyciskami min. 44 px w szczegółach (PC/laptop/mobile); bez nowych kontrolek i zmian CSS. Wizualny test przeglądarkowy niedostępny: narzędzie przerwało sterowanie z powodu niemożności ustalenia bieżącego URL. Typecheck, testy web i build OK; commit i push na `main`.

## Klikanie ofert na mapie (2026-10-18)

- [x] Doprecyzowanie zgłoszenia: miganie samej pinezki. Odtworzono w działającej aplikacji przy naciśnięciu myszy przez 150 ms: globalne `scale: 0.96` przesuwało znacznik o kilkadziesiąt pikseli przed `mouseup`, więc kliknięcie trafiało w mapę. Wyłączono animację skali dla znaczników Leaflet, także grup ofert i transportu.
- [x] Wyłączono również automatyczne przesuwanie mapy po fokusie pinezki/grupy, które przy krawędzi mogło przerysować warstwę przed zakończeniem kliknięcia.
- [x] Rozszerzenie: kliknięcie liczby ofert od razu pokazuje pełną listę grupy z wyborem ogłoszenia, bez wymuszania zoomu. Okno pozostaje otwarte po automatycznym dopasowaniu widoku; szerokość dopasowana do telefonu. Przewodnik zaktualizowany.
- [x] Weryfikacja w działającej aplikacji: przytrzymanie pinezki 220 ms, stabilna pozycja i załadowane rzeczywiste szczegóły przy 1440/1280/390/320 px w zwykłym i pełnym ekranie. Grupa czterech ofert we wspólnym punkcie pokazuje wszystkie cztery bez zoomowania, pozostaje po przesunięciu mapy i otwiera wybraną rzeczywistą ofertę; sprawdzone cztery szerokości, w tym mobilny pełny ekran. 156 testów web i build Docker (TypeScript/Vite) OK. Poprawka uruchomiona lokalnie; commit i push na `main`.
- [x] Zakres: otwieranie oferty z podglądu nad znacznikiem mapy.
- [x] Zdjęcie i tytuł w podglądzie są klikalnym przyciskiem. Podgląd pozostaje dostępny przy przejściu kursora ze znacznika i przeniesieniu fokusu; kliknięcia nie trafiają do mapy pod spodem.
- [x] Weryfikacja przeglądarkowa z rzeczywistym Leaflet: kliknięcie znacznika, podglądu i Enter przy 1440/1280/390/320 px; szerokość podglądu mieści się w ekranie. 156 testów web OK. Artefakty w `.local/runs/2026-10-18-map-click/`.
- [x] Końcowy build Docker (TypeScript/Vite) i ponownie 156 testów web OK; lokalny frontend przebudowany i uruchomiony. Zakres zakończony; commit i push na `main`.

## Audyt punktacji wymarzonego mieszkania (2026-10-13)

- [x] Druga runda: [uzgodnienia i reguły](dream-score-calibration-2026-10-13.md) wdrożone. Pokoje w jednym kryterium: 4 → 25, 3 → 18 albo 23 z sypialnią/pokojem dziecięcym ponad 12 m² (bez salonu). Piętro względem wysokości budynku, maks. 12. Architekt wnętrza 5, blat maks. 7, slogan standardu 1, podłoga drewniana 8, konkretna armatura 2. Dwie łazienki / WC / pralnia mają wspólne maksimum, bez sumowania.
- [x] Zakup i cena za m² mają płynne progi; limit zakupu dotyczy samego mieszkania. Rata ma edytowalny limit (domyślnie 7500 zł) i płynną karę. Ekspozycja premiuje dwustronność i S/W; dodanie kierunku nie obniża dobrej pary. Nieznany parking/winda/balkon dostają połowę kary za potwierdzony brak. Garaż i parking zewnętrzny mają wspólne maksimum 15. Test potwierdza osiągalność 100%.
- [x] Dojazd po drogach samochodem bez aktualnych korków, pełne +12 do 35 min, +8 przy 45, +4 przy 55, −5 od 70, płynnie. Tryb pracy przy każdym celu: zdalny wyłączony, jedna osoba dojeżdżająca → jej czas, kilka → średnia. Zapisano uzgodniony tryb użytkownika i drugiego domownika; adresy/finansowanie zachowane. Cache tras trwa 30 dni, uwzględnia oba końce, niepowodzenie 10 min; macierze OSRM w tle, postęp i odświeżanie listy co 15 s. Komunikacja publiczna pozostaje możliwym osobnym rozszerzeniem; użytkownik zaakceptował samochód na ten etap. Obniżki i świeżość zachowane zgodnie z odpowiedzią.
- [x] „Tylko zmiana ceny”: dwie dodatnie i różne kwoty zamiast samego typu zdarzenia. Ostatnia rzeczywista zmiana nie znika po ponownym wystawieniu; niewielka zmiana nie zaokrągla się do 0%. Lokalnie stary filtr przepuszczał 15 aktywnych ofert bez prawdziwej zmiany. Po wdrożeniu wszystkie 562 wyniki filtra w bieżącym zakresie pokazują niezerową zmianę, zgodną ze szczegółami; historii nie modyfikowano.
- [x] Druga runda weryfikacji: 156 testów web i 319 API OK (15 pominiętych środowiskowo); wymagane scenariusze archiwum/ponownego wystawienia i nowy filtr także na PostgreSQL: 5/5 bez pominięć. Typecheck i build Docker OK, aplikacja wdrożona lokalnie. Zmieniona dokumentacja użytkownika.
- [x] UI 1440/1280/390/320: zapis przechwyconego formularza zachowuje limit raty po zmianie wkładu, praca z domu nie wymaga adresu, dojazd punktuje tylko aktywny cel; wynik zgodny ze wspólnym algorytmem. Brak błędów JS i przepełnienia; zrzuty obejrzane. Ponownie sprawdzone karty Oceny, ulubione, oba motywy i reduced-motion.
- [x] Zakres: audyt punktacji, uzgodniona korekta parkingu, błąd formularzy łączenia archiwum, domyślne karty Oceny z pogrubionym warunkiem, wygląd ulubionych oraz usunięcie Następnych kroków z ekranu głównego.
- [x] [Raport](audit-scoring-2026-10-13.md): dominacja garażu/windy, fałszywe premie opisowe, nieosiągalne maksimum, ekspozycja, podwójne pokoje, progi i podstawy cen, piętra, dojazdy oraz sygnały ogłoszenia. Końcowe ustalenie: parking konieczny (garaż lub zewnętrzny), winda konieczna, garaż +15 bez drastycznego osłabienia kar.
- [x] Weryfikacja: lokalny skrypt na aktualnym kodzie przeszedł 11 asercji oraz odtworzył trzy fałszywe premie; analiza na profilu domyślnym, bez prywatnych danych i bez deklarowania pomiaru rzeczywistego rankingu.
- [x] Garaż +15; parking zewnętrzny +8 usuwa karę za brak garażu. Bez obu opcji nadal −36/−10 zależnie od preferencji. Winda i premia garażu z windą bez zmian. Etykieta preferencji uwzględnia obie formy parkingu.
- [x] Walidacja API przyjmuje `previousId` i `decision`; oba zarejestrowane w logach błędy 400 dotyczyły ponownych wystawień. Testy HTTP obu sposobów łączenia na izolowanym PostgreSQL: 3/3 bez pominięć; status aktywnej/archiwalnej oferty i historia zachowane.
- [x] Ocena: domyślnie karty, zastosowane widełki pogrubione, szczegóły w „Dane rozwinięte”. Ulubione: ramka 4 px, wyraźniejsze stałe pulsowanie z obsługą reduced-motion i złoty tytuł w obu motywach; procent +1 px od 901 px. Usunięto montowanie Następnych kroków i powiązany odczyt z ekranu głównego oraz komunikat o braku oglądań; zaplanowane wizyty nadal są widoczne.
- [x] Weryfikacja: 315 testów API i 148 web OK; 14 środowiskowych pominiętych w pełnym zestawie, wymagane scenariusze archiwum osobno na PostgreSQL (3/3 bez pominięć). Po końcowym usunięciu pustego komunikatu także 2/2 testy ekranu głównego. Typecheck i końcowy build Docker OK, aplikacja uruchomiona lokalnie.
- [x] Playwright 1440/1280/390 px: domyślne karty, wyróżnione widełki we wszystkich kategoriach, rozwijana tabela, ramka 4 px i pulsowanie, złote tytuły, +1 px tylko na większych ekranach, brak następnych kroków i odczytu przypomnień, brak pustego komunikatu wizyt. Ciemny motyw i reduced-motion OK; brak poziomego przepełnienia strony i błędów JS. Zrzuty obejrzane; artefakty w `.local/runs/2026-10-13-scoring-audit/`.
- [x] Wcześniejsze otwarte pytania audytu omówione w drugiej rundzie opisanej wyżej. Porównanie obejmuje 2988 rzeczywistych ofert; trasy dostępne dla 2987, jeden brak pozostaje jawnie niepełny. Dane i szczegóły rankingu tylko w `.local/runs/2026-10-13-scoring-audit/`. Nie ma pozostałych wymaganych zmian w uzgodnionym zakresie; komunikacja publiczna i dalsze strojenie na przykładach mogą być kolejną iteracją.

## Odległość od ruchliwej ulicy (2026-10-11)

- [x] Zakres: błędne oznaczenie „Mieszkanie jest usytuowane z dala od ruchliwej ulicy” jako wady.
- [x] Podświetlanie rozpoznaje całą frazę „z dala od” / „daleko od” ruchliwej ulicy jako zaletę, także w liczbie mnogiej i odwróconym szyku. Osobna wzmianka o pobliskiej ruchliwej ulicy nadal jest wadą. Bez migracji danych i zmian układu na PC/laptopie/telefonie.
- [x] Weryfikacja: 144 testy frontendu OK, w tym regresja zgłoszonego zdania, wariantów i dwóch przeciwnych stwierdzeń w jednym opisie.
- [x] Produkcyjny build (TypeScript/Vite) i uruchomienie lokalnego frontendu zakończone poprawnie. Brak pozostałych zmian funkcjonalnych.

## Archiwum i przegląd oferty (2026-10-08)

- [x] Opcja „Uwzględnij aktualne połączone z archiwalnymi” w archiwum: jeden wynik na grupę, wyszukiwanie także po starej treści, zachowanie statusu aktualnej oferty i pomijanie ręcznie odrzuconych kopii.
- [x] Telefony ręczne i z portali (także połączonych ofert) zamiast „Po rozmowie” w przeglądzie: deduplikacja, linki do połączenia i jawny brak numeru. Pełny przycisk „Ustalenia”; zakładka AI tylko przy istniejącej ocenie.
- [x] Weryfikacja: 457 testów OK, 14 środowiskowych pominiętych; osobny test PostgreSQL archiwum/wyszukiwania/rozłączenia OK bez pominięcia. Typecheck i build Docker OK, lokalna aplikacja przebudowana. Playwright 1440/1280/390 px, mobilny filtr, telefony, obecna/brakująca ocena AI; zrzuty i logi w `.local/runs/2026-10-08-offer-overview/`.
- [x] Przewodnik zaktualizowany. Zakres zakończony; bez migracji danych i bez dalszych zadań funkcjonalnych.

## Dwustronna ekspozycja (2026-10-06)

- [x] Zakres: wspólna interpretacja dwustronnej ekspozycji złożonej, np. południowo-zachodnia → S i W, także w filtrach i ocenie.
- [x] Poprawiono wszystkie cztery pary kierunków i typy myślników. Zachowano pojedynczy kierunek ukośny bez deklaracji dwustronności, dwie osobno podane przekątne i ręczne korekty.
- [x] Weryfikacja: 38 testów parsera/filtrów/punktacji/backendu i 142 testy web bez błędów; typecheck i build Docker poprawne. Audyt 3455 opisów wskazał 73 zmienione rozpoznania; bez migracji danych i naruszania ręcznych korekt.
- [x] Aplikacja uruchomiona lokalnie; Playwright potwierdził dwa znaczniki S i W na rzeczywistej ofercie przy 1440/1280/390 px, bez błędów JS. Commit i push na `main`.

## Adresy, wspólny okres i archiwalne duplikaty (2026-10-06)

- [x] Zakres: czyszczenie zdań w adresach, jeden wspólny wybór 7/30/60 dni, łączenie archiwalnych duplikatów i dostępność zdjęć.
- [x] Wspólny wybór okresu w wąskiej piątej komórce po prawej stronie podsumowania; na telefonie pasek obok siatki 2×2. Korekta parsera ulic.
- [x] Naprawiono 9 adresów z fragmentami zdań; lokalna kopia zmian zachowana. Wskazana Chęcińska była już poprawna w bazie. Parser obcina zdania reklamowe i normalizuje odmianę ulic.
- [x] Kandydaci obejmują archiwum i ten sam portal; bezpośrednie „Połącz duplikaty” na stronie Duplikaty, zachowanie aktywnej oferty głównej i czytelne błędy.
- [x] Podglądy wykorzystują zdjęcia już połączonej grupy z podpisem ich pochodzenia, zgodnie ze szczegółami oferty. Ponowne pobieranie obejmuje grupę i stosuje limit po sprawdzeniu brakujących plików. Zweryfikowano 3 rzeczywiste oferty bez własnych zdjęć.
- [x] Weryfikacja: 452 testy zaliczone, 13 środowiskowych pominiętych; osobno 22 testy z PostgreSQL bez pominięć (izolowane dane). Typecheck i build Docker poprawne; aplikacja uruchomiona lokalnie. Playwright 1440/1280/390 px: wspólny wybór okresu, brak przepełnień, zdjęcie rzeczywistej grupy, żądanie łączenia przechwycone bez zmiany ofert, brak błędów JS.
- [x] Doprecyzowany układ: wybór dni w piątej komórce, kontrola przeglądarki 1440/1280/390/320 px; brak dodatkowych odczytów podsumowania po zmianie okresu.
- [x] Commit i push zmian na bieżącą gałąź `main`.

## Sprzątanie `.local` i okres zmian cen (2026-10-05)

- [x] Zakres: usunąć zbędne artefakty, wydobyć wartościowe źródła i raporty, zachować profil OLX oraz możliwość obróbki PDF; dodatkowo przełącznik 7/30/180 dni w kafelku Zmiany cen na stronie głównej.
- [x] Usunięto 20 964 pliki z planu sprzątania i dwie odpowiedzi błędów HTML mylnie nazwane JSON. `fresh-start` nie miał aktywnego procesu ani unikalnego kodu poza historią Git; jego lokalne ustawienia i TODO zachowano. Usunięto stare logi, zrzuty, rendery, zbędne skrypty i bibliotekę walidacji skilli.
- [x] Zebrano 771 plików GIS do jednego pliku z 11 unikalnymi odpowiedziami. Zachowano cztery zweryfikowane archiwa ZIP: raporty napraw (21 plików), katalogi portali (5), próbki parserów (11), przydatne skrypty (34). Źródła map/PDF przeniesiono do `reference/`, bieżące wyniki do `runs/`; w głównym `.local` zostały dwie prywatne listy.
- [x] Sprawdzono SHA-256 wszystkich 988 chronionych plików, przenosin i wpisów ZIP. Skorygowano ścieżki narzędzi PDF i dokumentacji. Odtworzenie MSI z zachowanych źródeł dało identyczny JSON mapy (143 obszary). Zasady kolejnych sesji dodano do AGENTS i [przewodnika](guides/local-artifacts.md).
- [x] Rozszerzenie użytkownika: osobny przełącznik 7/30/180 dni w każdym z czterech kafelków. Nowe i zmiany cen liczą oferty z okresu; aktywne i średnia zachowują bieżącą wartość i zmieniają historyczny punkt porównania. Przełączanie bez dodatkowych odczytów API; dostępność, fokus i mobilne rozmiary przycisków.
- [x] Weryfikacja: 447 testów zaliczonych, 12 środowiskowych pominiętych; oba nowe testy PostgreSQL zaliczone osobno na tabelach tymczasowych (okresy, granice, unikalne oferty, filtry, historyczne ceny/ukrycia/usunięcia i brak historii). Typecheck i build Docker poprawne. Playwright: wszystkie cztery kafelki, niezależność zakresów, brak dodatkowych żądań po kliknięciu, klawiatura, 1440/1280/390 px i ciemny motyw; brak przepełnień i błędów JS. Zmiana uruchomiona lokalnie.
- [ ] Nadal pozostają wcześniejsze sprawy danych (357 pięter i konflikty historyczne); zachowano ich materiały. Nie wznawiano eksperymentu AI ani importów.

## Przegląd zawartości `.local` (2026-10-05)

- [x] Zakres: ustalić, co jest zbędnym materiałem roboczym, a co należy zachować; bez kasowania ani przenoszenia plików.
- [x] Pełny inwentarz: 21 987 plików / 570,5 MiB; 2294 pliki luzem. Same zależności starego `fresh-start` to 18 161 plików / 165,8 MiB.
- [x] Sprawdzono odwołania kodu, konfiguracji i dokumentacji; rozpoznano kopię testowego projektu, logi/zrzuty, biblioteki, profil OLX, źródła map, prywatne decyzje i eksperyment AI. `backups/` obecnie pusty.
- [x] Zapisano [podział i zasady porządkowania](guides/local-artifacts.md), w tym katalogi sesji, ręczną retencję zakończonych prac oraz wyjątki dla danych do zachowania.
- [x] Weryfikacja dokumentacji: liczniki zestawiono z inwentarzem, sprawdzono odnośnik, formatowanie Prettier i `git diff --check`. Bez zmian kodu aplikacji; testy aplikacji nie były potrzebne.
- [x] Dalsze sprzątanie wykonano po decyzji użytkownika — wynik i zachowane materiały opisano powyżej.

## Rozstrzygnięcia opisów użytkownika (2026-10-04)

- [x] Zakres: nadmiarowe „tys.”, dopłaty oddzielne i wspólne, pięć wariantów czynszu, najem garażu/komórki, konkretna możliwość zakupu i pobliski garaż.
- [x] Rozszerzenie użytkownika: parking miejski dla 1e060402; ręczne potwierdzanie i odrzucanie ponownych wystawień, automatyczne mocne dopasowania; niższe podobieństwo i sortowanie duplikatów po liczbie ofert; odporne miniatury i ponowienie pobrania zdjęć.
- [x] Wdrożono reguły i testy wszystkich przykładów. Najem: garaż −2 pkt, komórka −1 pkt; zachowano istniejące −5 za wiele wynajmowanych miejsc bez podwójnej kary. Poprawiono kwoty z nadmiarowym „tys.”, przypisanie dopłat, czynsz i parking miejski.
- [x] Ponowne wystawienia: automatycznie tylko mocne dopasowania ≥90% bez sprzeczności piętra/numeru budynku; ręczne potwierdzenie/odrzucenie utrzymuje się po skanie. Słabsze stare automatyczne powiązanie wraca do weryfikacji. Historia ofert pozostaje zachowana.
- [x] Duplikaty: osobna kolejka potencjalnych powiązań, zakres 60–79% / 80–100% / wszystkie, sortowanie zgodnością lub liczbą powiązań i paginacja; grupy sortowane globalnie po liczbie ofert. Miniatury próbują kolejnych zdjęć danej oferty; przy braku można ponowić pobranie.
- [x] Sprawdzono 16 rzeczywistych ofert i uzupełniono prywatny plik `.local/oferty-do-sprawdzenia-2026-10-04.md` z ID oraz decyzjami. Pełny zestaw: 447 testów OK, 10 środowiskowych pominiętych; dodatkowy test PostgreSQL OK. Typecheck/build OK, wdrożono lokalnie. UI 1440/1280/390 px: ręczne decyzje, błąd i ponowienie, zdjęcia, sortowanie oraz brak przepełnień.
- [x] Przyspieszono globalne wyszukiwanie duplikatów: lokalny pomiar około 55 → 7 s, identyczne pierwsze 500 par, ich kolejność, punktacja i uzasadnienia. Zaktualizowano przewodnik aplikacji; przygotowano zmiany do commitu i publikacji na `main`.

## Audyt analizy ogłoszeń i wygody aplikacji (2026-10-04)

- [x] Zakres: przypadki brzegowe opisów, negacje i opcje wyposażenia, koszty, piętra, spójność ocen/filtrów/wyróżnień; przegląd UI oraz porównanie rozwiązań Otodomu.
- [x] Porównano analizę tych samych 4094 opisów. Poprawiono negacje, plany i imitacje, parking na wynajem, brak danych, odczyt windy, koszty i piętra „3 z 5”. Niejednoznaczne dopłaty mają ostrzeżenie; naprawiono przeskakiwanie pustego pola czynszu w HTML Otodomu i ujednolicono odczyt czynszu ze statystykami.
- [x] Dodano nazwane wyszukiwania z filtrami/sortowaniem, usuwaniem i cofnięciem; poprawiono język, wyróżnienia opisów i brak danych w porównaniu. Sprawdzono dziewięć widoków na PC/laptop/mobile, zapis i odtworzenie filtrów oraz ostrzeżenie dopłaty na rzeczywistej ofercie.
- [x] Pełny zestaw: 439 testów OK, 10 pominiętych; końcowe doprecyzowania: 47 testów tematycznych OK. Typecheck i produkcyjne buildy OK; lokalne API/web/db healthy. Raport: [audyt](audit-2026-10-04.md); zaktualizowano przewodnik aplikacji.
- [x] Na prośbę użytkownika przygotowano prywatne pliki poza Git: `.local/oferty-do-sprawdzenia-2026-10-04.md` (15 przypadków z ID, fragmentem i miejscem na decyzję) oraz `.local/pietra-do-sprawdzenia-2026-10-04.md` (357 historycznych rekordów z ID). Nie zmieniano danych na podstawie domysłów.
- [ ] Przypadki opisów rozstrzygnięto i wdrożono powyżej; pozostaje 357 historycznych rekordów pięter z niepełnymi/sprzecznymi źródłami w prywatnym pliku. Opcjonalnie później synchronizacja zapisanych wyszukiwań i alerty. Ocena AI pozostaje wstrzymana.

## Czytelność ofert, duplikaty i historia cen (2026-10-04)

- [x] Zakres: uproszczenie operacji, zakładki duplikatów i ponownych wystawień, średnia historyczna na wykresie, ciaśniejszy opis, przegląd UI i języka oraz błąd piętra 713/13.
- [x] Operacje scalania i skanowania przeniesiono do zakładek Duplikaty / Oferty wystawione ponownie. Aktualizacja ma prostą sekcję Ulice i ceny transakcyjne. Poprawiono odstępy, filtr rozbieżności, komunikaty i etykiety.
- [x] Opis zachowuje źródłowe akapity, nie dzieli zdań ani skrótu „ul.”; zmniejszono interlinię do 1,4. Wykres zawiera średnią cen za m² aktywnych na koniec tygodnia, z historią cen i pustymi wartościami zamiast zera.
- [x] Parser Domiporty poprawnie odczytuje 7/13. Skrypt z raportem przed zmianą potwierdził w archiwalnym HTML/opisie i poprawił 1975 zapisów (1421 + 554); zgłoszona oferta ma 7/13. Pozostałe 357 podejrzanych rekordów ma niepełne/sprzeczne źródła i wymaga osobnej weryfikacji; nie zgadywano wartości.
- [x] Jawny brak przynależnego miejsca wygrywa z ogólnym tagiem garażu i wzmianką o przyszłym zakupie/wynajmie. Brak premii garażu i dopłaty za zakup; ręczna korekta zachowuje pierwszeństwo. Potwierdzono na rzeczywistej ofercie z cytowanym opisem przez API.
- [x] Testy aplikacji: 426 zaliczonych, 10 środowiskowych pominiętych; nowy test historycznej średniej wykonano dodatkowo na PostgreSQL (zaliczony, tabele tymczasowe). Typecheck i build Docker poprawne. Przegląd dziewięciu ekranów 1440/1280/390 px: brak przepełnień poziomych i błędów JS; osobno skan z kontrolowanym błędem/ponowieniem/wynikami, widok wykresu i opis. Zrzuty i logi lokalne poza Git.
- [x] Przewodniki aplikacji i naprawy danych zaktualizowane. Poprawki uruchomione lokalnie w Dockerze.
- [x] Końcowa kontrola formatowania/diff i ponowna weryfikacja układu Duplikatów 1440/1280/390 px poprawne; zmiany przygotowane do commitu i publikacji na `main`.

## Miejsce po próbie backupu (2026-09-30)

- [x] Ustalono przyczynę: docker_data.vhdx ma 80,3 GiB, system plików w środku zajmuje około 31 GiB. Usunięcie testowych wolumenów nie zmniejszyło pliku VHDX na Windows; około 49 GiB pozostaje pustą przestrzenią wewnątrz niego. Nie jest to pozostawiona aktywna kopia danych.
- [x] Usunięto także pozostały zrzut 0,52 GiB z wcześniejszej nieukończonej próby backupu. Oryginalne dane aplikacji zachowane. Cache buildów Docker ma około 25,25 GB; nie usuwano go ani istniejących obrazów.
- [x] Po zgodzie użytkownika: TRIM, zatrzymanie Docker/WSL, DiskPart compact vdisk z uprawnieniami administratora i ponowny start. VHDX zmniejszony z 86224404480 do 35413557248 bajtów (80,3 → 33,0 GiB), odzyskano 47,3 GiB. Na C: po restarcie 138,48 GiB wolnego.
- [x] API/web/db healthy; health oraz lista ofert HTTP 200. Bez usuwania działających danych, obrazów ani cache buildów. Przewodnik backupu opisuje zapotrzebowanie na miejsce i zachowanie VHDX. Sprawdzenie formatowania i diff zamiast ponownego uruchamiania testów aplikacji przy zmianie tylko dokumentacyjnej.

## Wiarygodność danych i wsparcie decyzji (2026-09-29)

- [x] Odtworzenie stanu po restarcie VS Code: kod funkcji i instrukcje pozostają lokalnie bez commitu; logi potwierdzają typecheck oraz UI 1440/1280/390 px bez błędów. Backup online ukończony (database.dump 562543931 B, storage.tar.gz 47531532390 B); brak verification.json, log próby kończy się na odtwarzaniu izolowanej bazy. Kontener restore-check nadal uruchomiony, API/web/db healthy. Pozostaje sprawdzić postęp odtwarzania, domknąć weryfikację i opublikować zmiany.

- [x] Uzgodniony zakres: weryfikacja rozbieżności, pełny backup i próba odtworzenia, pytania na oglądanie, następny kontakt, eksport porównania. Bez wznowienia Oceny AI.
- [x] Korekta po zgłoszeniu użytkownika: przerwano zbyt długi backup offline, przywrócono API i odświeżono połączenie nginx; health i lista ofert HTTP 200. Usunięto wyłącznie niedokończone archiwa z tej próby.
- [x] Dalsze wymagania użytkownika: backup przy działającej stronie, kompresja i mały rozmiar. Snapshot PostgreSQL wspólny dla zrzutu i liczników, strumieniowe gzip, pomijanie odtwarzalnego cache i starych kopii technicznych; oryginalne zdjęcia bez strat jakości. Dodano dynamiczne rozwiązywanie adresu API w nginx.
- [x] Próba backupu zakończona zgodnie ze zmianą zakresu użytkownika 2026-09-30: SHA-256 były poprawne, baza odtworzona z identycznymi licznikami tabel. Końcowe porównanie plików przerwano z powodu miejsca na dysku. Usunięto kontener testowy i oba jego wolumeny, a na wyraźne polecenie użytkownika także dzisiejszą kopię około 48 GB. Oryginalna baza i storage zachowane; API/web/db healthy. Pełne odtworzenie plików nie zostało zweryfikowane do końca. Nie wznawiać dużych prób ani tworzenia backupu bez nowego uzgodnienia miejsca.
- [x] Trwałe rozstrzygnięcia rozbieżności z datą i źródłem, bez automatycznej zmiany historycznych danych. Osobna tabela ustaleń, ochrona wersji przed nadpisaniem i dostęp z Duplikatów oraz szczegółów oferty.
- [x] Pytania na oglądanie z braków danych i zapis odpowiedzi; termin następnej czynności. Zakładka Ustalenia i lista Następne kroki, także dla ofert archiwalnych.
- [x] Eksport porównania do druku/PDF z kosztami, źródłami i niewiadomymi. Prywatne notatki opcjonalne, wszystkie cechy niezależnie od filtra różnic, bezpieczne linki i tekst.
- [x] Weryfikacja po wznowieniu 2026-09-30: 423 testy aplikacji zaliczone, 9 środowiskowych pominiętych; osobno 2 testy PostgreSQL ustaleń oraz 2 testy backupu zaliczone. Build monorepo poprawny po ponowieniu poza ograniczeniami sandboxa. Poprzedni test UI: zapis/odczyt/konflikt/ponowienie, terminy i wydruk na 1440/1280/390 px, bez przepełnień i błędów JS; obejrzano zrzuty formularza i wydruku.
- [x] Zmieniane pliki przechodzą Prettier i diff check. Pełny format:check nadal zgłasza wcześniejsze problemy w fixtures HTML kolektorów i routes/settings.ts; tych plików nie zmieniano. Instrukcje aplikacji, modelu danych i backupu uzupełnione; postęp odczytu dużych archiwów co 15 sekund.
- [x] Testy, kontrola PC/laptop/mobile i dokumentacja zakończone; zmiany przygotowane do commitu i push na main. Zewnętrzna kopia i pełna próba jej odtworzenia pozostają osobnym, niewznawianym automatycznie tematem.

## Aktualny przegląd i priorytety (2026-09-29)

- [x] Zakres: sprawdzenie pozostałych prac oraz propozycje brakujących funkcji; bez zmian aplikacji i danych.
- [x] Porównano starsze otwarte punkty z commitem `268b009`, raportem z 28 września i kodem kontaktów, oglądań oraz duplikatów. Starsze checkboxy poniżej są zapisem historycznym; aktualne pozostałości zebrano tutaj.
- [x] Domknięte wcześniej: trwałość i różnice porównania, pokrycie ocen, niezależne ładowanie, zbiorczy monitoring, uproszczenie Aktualizacji, opcjonalny RCN, fokus/Escape, przegląd wizualny w emulacji, poprawki transportu Node/TLS, role/proxy, regresje opisów i odtwarzanie MSI.
- [ ] Najwyższy priorytet danych: zweryfikować historyczne konflikty scaleń i historii. Poprzedni audyt wskazał 1739 grup z sygnałami rozbieżności i 218 podejrzanych historii; nie są to potwierdzone błędy ani nowy pomiar. Istnieją rozdzielanie i potwierdzanie grup; przyda się trwały status weryfikacji konkretnej rozbieżności oraz pochodzenie poprawnej wartości.
- [ ] Skrócić pierwszy ranking po unieważnieniu cache. Pomiar 6 grudnia dla
      3244 kandydatów dał 14,5 s przy pustym cache i 2,5–3,1 s po rozgrzaniu.
      Najwięcej czasu zajęły punktacja i odczyt danych ze snapshotów.
- [ ] Weryfikacja operacyjna: fizyczny telefon i długie partie importów. Potwierdzone ogrzewanie budynków i pokrycie sieci wymagają odpowiedniego źródła danych.
- [ ] Propozycja utrzymaniowa: pełna kopia bazy i plików oraz sprawdzone odtworzenie na osobnej bazie. Istniejące kopie wybranych danych przy migracjach nie zastępują tego procesu.
- [ ] Propozycja funkcjonalna: pytania na oglądanie na podstawie braków danych, z odpowiedzią, datą i źródłem; uzupełnia istniejące notatki i kalendarz.
- [ ] Propozycja funkcjonalna: termin następnego kontaktu i konkretna czynność przy ofercie; uzupełnia istniejącą historię rozmów.
- [ ] Propozycja funkcjonalna: eksport wybranych ofert/porównania do druku lub PDF, z ceną całkowitą, źródłami i niewiadomymi.
- Warunkowo, dopiero przy publikacji internetowej: konfiguracja logowania/HTTPS/APP_ORIGIN oraz izolacja sieci renderowanego Chromium. Obecny zakres pozostaje lokalny/domowe Wi-Fi. Ocena AI nadal wstrzymana.
- Weryfikacja przeglądu: odczyt dokumentacji i wskazanych przepływów kodu, czysty stan Git przed zmianą; kontrola formatowania dokumentu i `git diff --check`. Nie uruchamiano ponownie testów aplikacji ani importów przy zmianie wyłącznie dokumentacyjnej.

## Domknięcie zaległości i przegląd potrzeb użytkownika (2026-09-28)

- [x] Przyjęty zakres: wszystkie pozostałe tematy z podsumowania, czytelniejsze linie ciepłownicze, następnie przegląd braków i propozycji dla użytkownika. Ocena AI nadal wstrzymana.
- [x] Interfejs: grubsza warstwa ciepłownicza, obsługa fokusu/Escape szczegółów i potwierdzenia, prostsza Aktualizacja, mniej nakładek zdjęć i opcjonalny RCN ze statusem istniejących danych. Chromium 1440/1280/390 px: poprawne działanie i brak przepełnienia/JS errors; obejrzane zrzuty. Grubość sieci sprawdzona również na kontrolowanym, niepustym kaflu.
- [x] Dane: odczytowy audyt ID/duplikatów/historii; 5470 ID Otodomu poprawnych, 1739 grup i 218 historii z sygnałami rozbieżności. Raport lokalny, bez automatycznych zmian danych. Nowe automatyczne scalenia blokują konflikty pięter/pokoi; UI pokazuje konflikty jako pierwsze.
- [x] Regresje materiałów/klimatyzacji, ograniczona pamięć normalizacji i trwała pamięć ocen z kontrolą wejść oraz wersji kodu. Odtwarzanie MSI dało identyczny JSON 143 obszarów; usunięto nieużywane typy starego rankingu.
- [x] Bezpieczeństwo: publiczny DNS i przypięcie IP dla statycznych stron/mediów, kontrola przekierowań, TLS bez obejść, walidacja payloadów, role i jawnie zaufane proxy. TLS sprawdzony dla ośmiu portali. Użytkownik wybrał lokalnie/domowe Wi-Fi — konfiguracja kont i publikacji pozostaje bez zmian.
- [x] Przegląd potrzeb użytkownika zapisany w [raporcie](review-2026-09-28.md): weryfikacja konfliktów, pytania na oglądanie, następny kontakt, eksport dla rodziny i odtwarzanie kopii zapasowych.
- [x] Trwała pamięć ocen: 2972 oferty, niezależne procesy 8128 ms bez cache → 3380 ms z zapisem po poprzednim procesie; pierwsze 30 ID/ocen/cen identyczne. Zmiana kodu lub danych wymusza przeliczenie. Testy uszkodzonego pliku, braku zapisu i wersji kodu poprawne.
- [x] Weryfikacja: 420 testów zaliczonych, 8 środowiskowych pominiętych, 0 błędów; osobny test PostgreSQL scalania zaliczony. Typecheck monorepo, build Docker, rzeczywiste formularze i status RCN poprawne; aplikacja wdrożona lokalnie. Dokumentacja i diff sprawdzone; przygotowane do commitu/push na `main`.
- Pozostają ograniczenia zewnętrzne i następne tematy: potwierdzone źródło ogrzewania budynków/pokrycie sieci, fizyczny telefon, długie partie importu oraz ręczne rozstrzygnięcie historycznych konfliktów. Pełna izolacja sieci renderowanego Chromium wymagana przed ewentualną publikacją internetową; nie jest zapewniana przez ochronę transportu Node.

## Podsumowanie pozostałych prac (2026-09-28)

- [x] Zakres: przegląd otwartych zadań i porównanie z późniejszymi wpisami oraz raportem `docs/review-2026-09-24.md`; bez zmian aplikacji i danych.
- [x] Zakończone: porównanie i jego trwałość, pokrycie ocen, niezależne ładowanie, zbiorczy monitoring oraz zaległa kontrola wizualna. Starsze wpisy o oczekiwaniu na te prace są historyczne.
- [ ] Dalsza wydajność: skrócenie pierwszego rankingu (ostatni zapisany pomiar około 8 s; nie wykonywano nowego pomiaru w tym przeglądzie).
- [ ] Jakość danych: przykłady regresyjne opisów, historyczne kolizje ID i podejrzane duplikaty; zweryfikowane źródło ogrzewania budynków oraz szersze pokrycie sieci miejskich.
- [ ] Przed udostępnieniem: logowanie/HTTPS/APP_ORIGIN, SSRF/TLS/walidacja API, uprawnienia tylko do odczytu i zaufane proxy — otwarte według wcześniejszego audytu, do ponownej weryfikacji kodu przy realizacji.
- [ ] Dalszy UX i utrzymanie: uproszczenie Aktualizacji i oznaczeń zdjęć, opcjonalny import RCN, pełna obsługa fokusu/Escape, porządek w nieużywanym kodzie i odtwarzaniu MSI; sprawdzenie fizycznego telefonu i długich importów.
- Ocena AI nadal wstrzymana; wznowienie wyłącznie na nowe zlecenie użytkownika.
- Weryfikacja tego podsumowania: odczyt dokumentacji i stanu Git; kontrola diff. Bez ponawiania testów aplikacji przy zmianie wyłącznie dokumentacyjnej.

## Końcowy przegląd wizualny (2026-09-28)

- [x] Zakres: Oferty i archiwalne ulubione, porównanie, panel pokrycia oceny oraz Aktualizacja; PC 1440 px, laptop 1280 px, telefon 390 px, klawiatura, komunikaty i przepełnienia.
- [x] Sprawdzenie dostępu: lista aplikacji/przeglądarek pusta; bezpośrednie otwarcie IAB i Chrome zwraca „Browser is not available”.
- [x] Użytkownik zatwierdził osobny Chromium przez Playwright; przegląd uruchomiony, zrzuty pozostają lokalnie poza Git.
- [x] Obejrzano zrzuty Ofert, porównania, panelu Ocena i Aktualizacji przy 1440/1280/390 px. Brak poziomego przepełnienia strony i błędów JavaScript. Osobno sprawdzono rzeczywisty przełącznik ciemnego motywu.
- [x] Trzy oferty w porównaniu zachowane po odświeżeniu, „Tylko różnice”, otwieranie/zamykanie Oceny, 12 archiwalnych ulubionych i ich filtry po odświeżeniu, przełączanie ulubionych klawiaturą bez kasowania archiwum. Mobilny panel filtrów i przycisk „Ponów” dostępne.
- [x] Kontrolowane błędy kalendarza oraz częściowe/całkowite błędy statusu portali: lista nadal dostępna, komunikaty czytelne i zawijane; odzyskanie danych po ponowieniu. Bezczynny monitoring nie odpytuje ponownie po 6 s. Podczas przeglądu nie wykonywano zapisów API ani importów.
- [x] Poprawiono nieaktualną instrukcję dodawania do porównania (przycisk w szczegółach). Zmiany tylko dokumentacyjne; sprawdzenie formatowania i diff zamiast ponownego builda. Zaległy przegląd ostatnich iteracji zakończony; telefon sprawdzony w emulacji Chromium, nie na fizycznym urządzeniu.

## Sieci miejskie i ogrzewanie (2026-09-28)

- [x] Pierwszy zakres: opcjonalna warstwa ciepłownicza GESUT na mapie ofert i mieszkania, zbliżenie do sieci, ładowanie, błąd/ponowienie i opis ograniczeń pokrycia.
- [x] Informacja przy mieszkaniu: ogrzewanie miejskie, kotłownia, gazowe, elektryczne, pompa ciepła albo nieustalone/różne źródła. Ostrożny odczyt opisu z cytatem; zawsze „do potwierdzenia”, bez wnioskowania o przyłączu z bliskości rury.
- [x] Sprawdzono oficjalny opis GESUT i capabilities KIUT. Rzeczywiste kafle w Chromium: HTTP 200 image/png. Próbka warszawska pusta; GetFeatureInfo nie zwraca opisów obiektu. Nie potwierdzono kompletnego pokrycia Warszawy ani publicznego rejestru ogrzewania na poziomie adresu.
- [x] Weryfikacja: typecheck monorepo, 132 testy frontendu, build Docker; Chromium 1440/1280/390 px: przełączanie warstwy, brak żądań przed zbliżeniem, kontrolowany błąd i ponowienie, usunięcie kafli po wyłączeniu, panel ogrzewania, brak poziomego przepełnienia i błędów JS. Dokumentacja źródeł i obsługi poniżej.
- [ ] Dalszy zakres: zweryfikowane dane przyłączy/ogrzewania konkretnych budynków i szersze pokrycie Warszawy. Wymaga źródła adresowego/operatora; obecna warstwa poglądowa nie stanowi takiego potwierdzenia. Pozostałe sieci miejskie poza pierwszą iteracją ciepłownictwa.

## Zbiorczy status portali (2026-09-28)

- [x] Zakres: wspólny odczyt ośmiu kolejek, częściowe błędy i ostatni poprawny odczyt; adaptacyjne odświeżanie.
- [x] Wspólny endpoint zachowuje osobne wyniki i daty ostatniego sukcesu; timeout 8 s na portal i współdzielenie trwających odczytów. Frontend zachowuje stare liczniki z ostrzeżeniem; jeden harmonogram 3/5/30 s, powrót do widocznej karty odświeża dane.
- [x] 409 testów zaliczonych, 8 środowiskowych pominiętych, 0 błędów; testy API ponowione po doprecyzowaniu typu liczników. Typecheck i build API/web poprawne. Lokalny zbiorczy odczyt: HTTP 200, 8 dostępnych portali w jednym żądaniu, około 250 ms; health, trasa aktualizacji i stary endpoint Otodomu HTTP 200.
- [x] Instrukcja i raport uzupełnione; przygotowane do commitu i push na `main` wraz z archiwalnymi ulubionymi.
- [ ] Kontrola wizualna: brak przeglądarki/aplikacji w narzędziu. Komunikat korzysta z istniejącego zawijania tekstu na małych ekranach.

## Archiwalne ulubione (2026-09-28)

- [x] Dodatkowy zakres użytkownika: łączenie „Ulubione” i „Tylko archiwalne”. Oba filtry zachowują się nawzajem; ponowne kliknięcie „Ulubione” wyłącza tylko ten filtr. Nagłówek wskazuje „Archiwalne ulubione”.
- [x] Odczyt rzeczywistego API: 12 wyników, wszystkie archiwalne i oznaczone jako ulubione. 130 testów frontendu i typecheck poprawne. Instrukcja opisuje obie kolejności wyboru i wyłączenie filtra; układ PC/laptop/mobile pozostaje ten sam.
- [x] Końcowy build i uruchomienie web poprawne; dostarczany kod frontendu zawiera nowy nagłówek. Formatowanie i `git diff --check` poprawne; przygotowane do commitu/push razem z monitoringiem.

## Pokrycie kryteriów dopasowania (2026-09-27–28)

- [x] Zakres: pokrycie aktywnych kryteriów w panelu dopasowania i trzy najważniejsze niewiadome, bez zmiany punktacji.
- [x] Zachowanie rozróżnienia potwierdzonego braku garażu, windy i komórki od braku informacji; status danych przy każdym kryterium. Responsywny blok wyjaśnienia.
- [x] Weryfikacja: 402 testy zaliczone, 8 środowiskowych pominiętych, 0 błędów. Typecheck poprawny; build API/web w Dockerze zaliczony. Regresje: potwierdzony brak kontra brak danych, wyłączone kryteria, częściowe dane i ręczna korekta ekspozycji. Punktacja bez zmian.
- [x] API/web przebudowane i uruchomione lokalnie; health HTTP 200. Odczyt listy i szczegółów potwierdza nowe dane, kontrola 30 rzeczywistych ofert sprawdziła pokrycie i 58 wartości cech. Formatowanie i `git diff --check` poprawne.
- [x] Instrukcja i raport przeglądu uzupełnione; zmiany przygotowane do commitu i push na `main`.
- [ ] Kontrola wizualna PC/laptop/mobile: narzędzie zwróciło pustą listę przeglądarek i aplikacji. Blok danych zawija tekst; tabela zachowuje przewijanie wewnętrzne.
- Pozostałe punkty przeglądu: zbiorczy status portali i zaległa kontrola wizualna.

## Niezależne ładowanie stron (2026-09-25)

- [x] Zakres: start tylko z ustawieniami i regionem; osobne odczyty listy, podsumowania i kalendarza, lokalne błędy i ponawianie; usunięcie nieużywanego odczytu alertów.
- [x] Start wymaga dwóch odczytów; lista, podsumowanie i kalendarz mają niezależne stany i ponowienia. Odejście anuluje oczekujący odczyt; powrót odświeża dane. Operacje na innych stronach nie uruchamiają zbędnego rankingu. Nieudany pierwszy odczyt nie udaje pustych wyników.
- [x] 399 testów zaliczonych, 8 pominiętych, 0 błędów; testy renderowania ponowione po korekcie typów danych testowych. Typecheck poprawny, build w Dockerze zaliczony. Regresje: wolna sekcja, błąd kalendarza, ponowienie, stare odpowiedzi, anulowanie i prawidłowe puste stany.
- [x] Lokalne API/web/db healthy. Odczyt startu: 2 żądania, 50 ms (pomiar API, nie renderowania). Cztery trasy strony oraz health HTTP 200, podsumowanie i kalendarz HTTP 200. Instrukcja i raport zaktualizowane; gotowe do commitu i push na `main`.
- [ ] Kontrola wizualna PC/laptop/mobile: narzędzie nadal nie udostępnia przeglądarki. Komunikaty wykorzystują istniejący responsywny komponent z zawijaniem tekstu/przycisków.
- [ ] Następne punkty przeglądu: kompletność ocen, zbiorczy status portali.

## Rozbudowa porównania (2026-09-24)

- [x] Zakres: tylko różnice, ekspozycja, ustalenia po kontakcie i dojazdy do zapisanych celów; jawne braki danych, układ PC/laptop/mobile.
- [x] Przełącznik różnic, stałe nagłówki ofert, pełny widok przy jednej ofercie i pusty stan. Osobne braki danych garażu/parkingu; ekspozycja respektuje korekty, notatki i negocjacje pochodzą z aktualnych szczegółów. Wyróżnienie ceny niezależne od kolejności wierszy.
- [x] Dojazdy na żądanie przez osobny endpoint, do wszystkich zapisanych celów; czas samochodem bez korków, obsługa braku lokalizacji i częściowych błędów, ponowienie. Zmiana wyboru/lokalizacji/celów unieważnia poprzedni odczyt.
- [x] 392 testy zaliczone, 8 pominiętych, 0 błędów. Typecheck i build poprawne; API/web przebudowane lokalnie. Rzeczywiste API: 2 oferty, 23 wiersze, 2 cele, 4 dostępne trasy; brakująca oferta HTTP 404, porównanie i health HTTP 200. Bez zmian danych użytkownika.
- [x] Instrukcja i raport zaktualizowane; zmiany gotowe do commitu i push na `main`.
- [ ] Kontrola wizualna PC/laptop/mobile: narzędzie ponownie zwróciło pustą listę przeglądarek. CSS zachowuje przewijanie wewnątrz tabeli, zawijanie paska narzędzi i notatek oraz widoczny fokus.
- [ ] Pozostałe usprawnienia z przeglądu: kompletność ocen, niezależne ładowanie stron, zbiorczy status portali.

## Przyspieszenie rankingu ofert (2026-09-24)

- [x] Zakres: profil CPU i plan SQL rankingu, ograniczenie powtarzanych obliczeń i odczytów snapshotów przy zachowaniu punktacji, kolejności i aktualizacji danych.
- [x] Profil potwierdził wielokrotne rozpoznawanie tej samej lokalizacji oraz normalizację opisów. Plan SQL korzysta z indeksu snapshotów; duże payloady są odczytywane dla wszystkich kandydatów przy każdym rankingu.
- [x] Powtórne użycie rozpoznanej lokalizacji, przygotowanych wzorców i formaterów oraz znormalizowanego słownika osiedli. Pamięć payloadów snapshotów ograniczona do 5000 wpisów/32 MiB JSON, wersja `xmin` sprawdzana przy każdym odczycie; brak migracji.
- [x] Zamrożone 2905 ofert: całe podsumowania, oceny i pełna kolejność identyczne przed/po. PostgreSQL: edycja tego samego snapshotu i usunięcie w tabeli tymczasowej nie wykorzystują starego wyniku; dane użytkownika niezmienione.
- [x] Pomiary HTTP po wdrożeniu: 8,12 s pierwszy odczyt, 1,42 s kolejny i 1,53 s następna strona; przed zmianą 11,67 s i 3,13–3,33 s. Końcowa próbka 2911 ofert. Diagnostyka: kolejne odczyty payloadów 2–3 ms zamiast ponownego pobierania całości.
- [x] Pełne testy: 384 zaliczone, 8 pominiętych, 0 błędów; jeden z pomijanych testów PostgreSQL uruchomiony osobno i zaliczony. Typecheck i build poprawne. API/web/db healthy po lokalnym wdrożeniu, HTTP 200 i spójna paginacja. Instrukcja i raport zaktualizowane; przygotowane do commitu/push na `main`.
- [ ] Kolejne iteracje: dalsze zmniejszenie kosztu pierwszego rankingu; porównanie różnic, kompletność danych, niezależne ładowanie stron i zbiorczy status portali według raportu.

## Pierwsza iteracja po przeglądzie aplikacji (2026-09-24)

- [x] Zakres przyjęty do realizacji: poprawność odpowiedzi filtrów, osobne ustawienia formularza i wyników, komunikaty błędów listy/mapy, trwały wybór porównania z odczytem aktualnych danych oraz pomiar rankingu.
- [x] Dodano anulowanie i ochronę przed starszymi odpowiedziami, ponawianie odczytu, trwały zapis identyfikatorów porównania, informację o archiwum/brakujących ofertach i niedostępnym zapisie przeglądarki.
- [x] Weryfikacja: 378 testów zaliczonych, 7 pominiętych, 0 błędów; typecheck shared/web/API i build poprawne. Końcowe API/web/db healthy po lokalnej przebudowie. Odczyt aktualnych cen i odtworzenie dwóch ofert, brakujący rekord oraz trasy HTTP 200 sprawdzone z rzeczywistym API.
- [x] Osobna próba funkcji kontrolera: paginacja pomija niedokończony formularz, starsza odpowiedź nie nadpisuje nowszej, HTTP 500 zachowuje wyniki i parametry do ponowienia. Nowe testy obejmują anulowanie, błędy sieci, ponowienie, zapis/odczyt wyboru i blokadę storage.
- [x] Diagnostyka we właściwym kontenerze API: pierwsze liczenie ocen 8,62 s; kolejne 0,12–0,13 s. Zapytanie kandydatów 2,56–3,76 s. Skrypt i instrukcja pomiaru zapisane; ranking nie był jeszcze optymalizowany.
- [x] Instrukcje i raport uzupełnione, zmiany sprawdzone i przygotowane do commitu/push na `main`.
- [x] Optymalizacja zapytania kandydatów i pierwszego liczenia cech wykonana w kolejnej iteracji opisanej powyżej. Dalsze propozycje porównania, kompletności danych, startu stron i statusów portali pozostają w raporcie.
- Przegląd wizualny ograniczony: narzędzie nadal nie udostępnia przeglądarki. Nowe komunikaty mają zawijanie tekstu i przycisków na mniejszych ekranach; eksperyment Ocena AI pozostaje wstrzymany.

## Przegląd aplikacji (2026-09-24)

- [x] Zakres: przegląd kodu głównych przepływów, lokalnych odczytów API i testów; priorytety usprawnień, bez zmian logiki i danych użytkownika.
- [x] Zapisano [raport i kryteria weryfikacji](review-2026-09-24.md): kolejność odpowiedzi filtrów, błędy listy/mapy, szybkość rankingu, trwałość porównania, niezależne ładowanie stron, kompletność oceny i monitoring portali.
- [x] Potwierdzono izolowaną reprodukcją nadpisanie nowych filtrów przez starszą odpowiedź. Pomiar rankingu: pierwszy odczyt 11,67 s, kolejne 3,13–3,33 s; najnowsze oferty 0,17–0,19 s, 2945 ofert w wyniku.
- [x] Weryfikacja: 370 testów zaliczonych, 7 pominiętych, 0 błędów; typecheck shared/web/API poprawny. API dashboard/lista HTTP 200, kontenery healthy. Raport rozróżnia pomiary, ustalenia z kodu i propozycje.
- [x] Pierwsza iteracja: poprawność listy i komunikatów, trwałe porównanie oraz profilowanie rankingu wykonane; szczegóły powyżej.
- [ ] Przegląd wizualny PC/laptop/mobile i klawiatury: narzędzie nie udostępniło przeglądarki. Eksperyment Ocena AI pozostaje wstrzymany.

## Ocena AI — eksperyment wstrzymany przez użytkownika (2026-09-22)

- [x] Zakres: 10 najlepszych aktywnych ofert według „Wymarzone mieszkanie”, zakładka „Ocena AI” i wynik obok obecnego kółka na kartach ofert.
- [x] Uzgodniono delegowanie samej analizy do GPT-6 Luna; bez płatnego API. Wagi: lokalizacja 25%, cena 20%, stan 20%, układ 15%, budynek 10%, światło/przestrzeń zewnętrzna 10%.
- [x] Zapis 10 ocen, walidacja importu i jawne braki danych; Luna obejrzała 60 zdjęć/rzutów. Ponowny import nie nadpisuje wyników; odczyt API potwierdzony.
- [x] 370 testów zaliczonych, 7 pominiętych; typecheck/build poprawne. Kontrola UI 1440/1280/390/320 px: kółka, zakładka, pusty stan i brak przepełnienia. Ostatnia korekta przewijania ma poprawny build, bez ponownej kontroli wizualnej przed zatrzymaniem.
- [x] Użytkownik odrzucił jakość analizy: nadmierny wpływ opisu, zbyt powierzchowna ocena zdjęć, błędne podejrzenia wizualizacji. Przerwano dalszą analizę; istniejące dane i UI pozostają.
- [x] Zapisano [handoff i wnioski](ai-photo-review-handoff.md) oraz [skill](../skills/apartment-photo-review/SKILL.md). Nie wznawiać automatycznie.
- [x] Skill zainstalowany w globalnym katalogu Codex; walidator skill-creator zakończony poprawnie, zgodność kopii z repozytorium potwierdzona.
- [ ] Dopiero po nowym zleceniu: pilot oceny wyłącznie zdjęć, kalibracja jakości/modelu i ewentualna zmiana istniejących wyników.

## Ocena zdjęć mieszkań — rozpoznanie (2026-09-22)

- [x] Zakres: rozpoznanie możliwości oceny widocznego standardu i stanu mieszkania ze zdjęć przy ograniczonym zużyciu tokenów.
- [x] Zweryfikowano istniejący odczyt zdjęć (również ofert scalonych), oznaczenie rzutów, lokalne pliki i generowanie miniatur przez sharp. Obecna ocena wykończenia bazuje na opisie; brak konfiguracji dostawcy AI w API.
- [x] Propozycja: maksymalnie 4–6 zdjęć, osobna ocena standardu i widocznego stanu, możliwość braku oceny, krótkie uzasadnienie, zapis wyniku według zdjęć i wersji analizy; ręczny start oraz limit kosztu dla wariantu API.
- [x] Dalsza decyzja: pilot w Codex z GPT-6 Luna bez API modelu. Po próbie użytkownik wstrzymał eksperyment; aktualny stan i przyczyny zapisano powyżej.

## Maxon: Cybernetyki i miejsca dla gości (2026-09-20)

- [x] Zakres: adres z nagłówka h2 Maxona zamiast reklamowej końcówki tytułu; „cisza” odrzucona jako ulica.
- [x] „Dla gości przewidziano dodatkowo 7 miejsc postojowych” nie zwiększa liczby miejsc mieszkania ani premii za wiele miejsc. Zachowano osobne prywatne miejsca.
- [x] Regresje obu zgłoszeń i kolejności wzmianki o gościach; 366 testów zaliczonych, 7 środowiskowych pominiętych. Typecheck i build kontenerów poprawne; lokalna aplikacja przebudowana.
- [x] We właściwej bazie API zapisano „Cybernetyki, Mokotów, Warszawa” i ponownie ustalono współrzędne ulicy. Rzeczywisty opis drugiej oferty zwraca garaż bez liczby 7; premia za wiele miejsc jest wyłączona.
- [x] Prace zakończone; zmiany przygotowane do commitu i push na bieżącej gałęzi. Brak pozostałych prac implementacyjnych.

## Weryfikacja właściwej bazy aplikacji (2026-09-17)

- [x] Korekta wcześniejszej diagnozy: kontener `db` nie jest bazą używaną przez działające API. Przed diagnostyką danych należy sprawdzać je przez rzeczywiste `DATABASE_URL` procesu API, bez wypisywania danych dostępowych.
- [x] Wszystkie trzy zgłoszone identyfikatory znalezione. Maxon `791e7142-5d89-4ff0-876d-b819570f38b5` już archiwalny; odświeżenie Adresowo `d284e69d-c32c-4e59-b4a1-f52cd5c8c44d` zakończone poprawnie, ponowny odczyt obu statusów: `removed`.
- [x] Odczyt szczegółów `9bd5af51-e93e-4dfd-86ba-f43b02902fed` z właściwej bazy: cena 1 240 000 zł, dopłata 80 000 zł, suma 1 320 000 zł. Brak dalszych prac; korekta dokumentacji przygotowana do commitu i push.

## Usunięte Adresowo i nieaktualne Maxon (2026-09-17)

- [x] Zakres: wykrywanie podanych komunikatów portali podczas pełnego pobrania i odświeżania ceny; archiwizacja zamiast MISSING_PRICE lub nadpisania danych.
- [x] Wspólne rozpoznawanie komunikatów, zachowanie zapisanych danych, obsługa ofert wygasłych przed importem w kolejce; instrukcja uzupełniona.
- [x] Testy komunikatów HTML, cen rekomendacji, braku ceny, skryptów/komentarzy i niezaimportowanych ofert (10 zaliczonych).
- [x] Pełne testy: 364 zaliczone, 7 pominiętych, bez błędów; typecheck i build wszystkich pakietów poprawne. Dodatkowy test PostgreSQL zaliczony w tymczasowych tabelach: zachowanie danych, dopasowanie po URL starszego ID, izolacja źródeł i idempotencja. API wdrożone lokalnie, health HTTP 200.
- [x] Commit i push na main zakończone. Późniejsza kontrola przez połączenie API potwierdziła obecność obu ofert i status `removed`; wcześniejsze stwierdzenie o braku rekordów wynikało ze sprawdzenia niewłaściwej bazy.

## Cena pakietu mieszkanie + garaż + komórka (2026-09-17)

- [x] Zakres: wspólny parser dopłat dla wszystkich portali; cena całego pakietu nie może nadpisywać dopłat ani zwiększać ponownie podstawy raty.
- [x] Rozpoznawanie zapisu z plusem, spójnikami i ceną łączną; zachowanie jawnych dopłat niezależnie od kolejności; pomijanie ceny mieszkania i ceny za m² przy wzmiankach o dodatkach.
- [x] Regresje przesłanego opisu: 1 240 000 + 80 000 = 1 320 000 zł, różne formaty kwot, HTML, kolejność i osobne dopłaty. Instrukcja zaktualizowana.
- [x] Pełne testy: 356 zaliczonych, 6 pominiętych, 0 błędów; typecheck i build wszystkich pakietów poprawne. Lokalne API przebudowane; odczyt health HTTP 200 i wykonanie parsera w kontenerze potwierdzają dopłatę 80 000 zł i sumę 1 320 000 zł.
- [x] Commit i push na main zakończone. Odczyt rzeczywistych szczegółów oferty przez połączenie API potwierdził sumę 1 320 000 zł; wcześniejsze stwierdzenie o braku rekordu wynikało ze sprawdzenia niewłaściwej bazy.

## Propozycje wcześniejszych ofert w archiwum (2026-09-16)

- [x] Zakres: osobne potencjalne dopasowania aktywnych ofert do archiwalnych, obok dotychczasowych mocnych dopasowań; zapis propozycji i oznaczenie na kartach oraz szczegółach.
- [x] Porównanie cen, adresów, metrażu, pokoi, piętra i dat; uzasadnienie podobieństwa oraz otwieranie obu ofert. Propozycje nie są automatycznie potwierdzane ani łączone.
- [x] 11 testów algorytmu: zmienione opisy, częściowe podobieństwo, daty, metraż, piętra, różne numery budynków, etykiety dzielnic i limit kandydatów. Pełny zestaw API/web bez błędów (332 zaliczone, 6 pominiętych przed dodaniem dwóch końcowych regresji); wszystkie 11 testów algorytmu ponowione. Test PostgreSQL w izolowanym schemacie potwierdził zapis, idempotencję, odrzucenie archiwum i rozdzielenie mocnych dopasowań od propozycji.
- [x] Typecheck i build wszystkich pakietów poprawne. UI przy 1440/1280/390/320 px: stan pracy skanu, wyniki, otwieranie archiwum, ponowienie odczytu po błędzie, pusty wynik; brak przepełnienia. Zrzuty mobilnego wyniku i desktopowych szczegółów obejrzane.
- [x] Instrukcja uzupełniona; lokalne API/web/baza healthy. Rzeczywisty skan: 4298 aktywnych i 3147 archiwalnych, 283 mocne dopasowania i 228 propozycji; odczyt liczników i propozycji z API szczegółów potwierdzony dla trzech ofert.
- [x] Brak pozostałych prac; gotowe do commitu i push na `main`.

## Ulice z opisów i timeout skanowania OLX (2026-09-16)

- [x] Log nginx potwierdza timeout OLX; parser pomijał odmiany nazw dzielnic po ulicy.
- [x] Poprawa wspólnego parsera oraz zadania skanowania w tle z odczytem wyniku po identyfikatorze, dla wszystkich portali i wznowienia Otodomu.
- [x] Regresje obu zdań i zapisanych adresów, zachowanie nazw wielowyrazowych i numerów; testy natychmiastowego 202, konfliktu skanów, odczytu wyników, błędów i przejściowego 504. Pełny zestaw: 327 zaliczonych, 5 pominiętych, 0 błędów; typecheck i build wszystkich pakietów poprawne.
- [x] Wdrożenie lokalne: API/web/baza healthy. Naprawiono i ponownie odczytano 12 adresów, w tym oba zgłoszone; kopia poprzednich wartości w lokalnym storage, poza repozytorium. Pozostałe pola lokalizacji niezmieniane. Endpoint zadań sprawdzony przez nginx; health HTTP 200.
- [x] Instrukcja uzupełniona. Zmiana frontendu dotyczy komunikacji z API, zachowuje dotychczasowy układ PC/laptop/mobile. Bez pełnego skanowania zewnętrznych portali podczas weryfikacji.
- [x] Brak pozostałych prac implementacyjnych; przygotowane do commitu i push na `main`.

## Stała pula możliwych punktów oceny (2026-09-14)

- [x] Mianownik obejmuje maksima wszystkich aktywnych kryteriów i zależy tylko od preferencji. Ekspozycja zawsze 20; rok 14; piętro wraz z premią 17; stałe maksima wyposażenia, parkingu, raty i sprzedaży bezpośredniej. Odświeżenie/remont mają wspólne maksimum 4.
- [x] Uzupełnienie cechy zmienia tylko licznik. Testy porównują maksima każdego wiersza po dodaniu/usunięciu danych i po zmianie preferencji; aktualizacja wcześniejszego testu resetu ekspozycji.
- [x] 29 testów punktacji i typecheck wszystkich pakietów poprawne. Build API/web/shared oraz lokalne wdrożenie zakończone; dokumentacja i wyjaśnienie w Ocenie zaktualizowane. Komunikat używa zawijanego akapitu w istniejącym układzie PC/laptop/mobile.
- [x] Odczyt rzeczywistej oferty bez zmian w bazie: brak korekty 126/377 (33%), południe 130/377 (34%), zapisane cztery kierunki 146/377 (39%), północ 111/377 (29%). Mianownik identyczny.
- [x] Brak pozostałych prac; gotowe do commitu i push na main.

## Zamykanie zdjęcia kliknięciem tła (2026-09-14)

- [x] Kliknięcie/dotknięcie tła w warstwie gestów zamyka galerię; uwzględnione rozmiary, obrót i zoom zdjęcia. Przeciągnięcie i gest wielodotykowy nie są kliknięciem tła.
- [x] Test przeglądarkowy przy 1440/1280/390 px: kliknięcie zdjęcia, tła, dotyk i przeciągnięcie; zdjęcie obrócone. Typecheck i build web poprawne. Instrukcja uzupełniona.
- [x] Gotowe do commitu i push na main. Brak dalszych prac w tej poprawce.

## Reset punktacji kierunków — wskazana oferta (2026-09-14)

- [x] Odczyt zapisanych kierunków i opisu wskazanej oferty: cztery kierunki, brak jednoznacznej ekspozycji w opisie.
- [x] Potwierdzona przyczyna: cztery lub więcej kierunków pomijano w punktacji. Dodane 20/20 punktów za ten przypadek, wspólne dla API i frontendu, reguły i instrukcja zaktualizowane.
- [x] 28 testów poprawnych, w tym zestaw użytkownika, zmiana na północ i reset; typecheck i build wszystkich pakietów poprawne. Lokalne API i web przebudowane z poprawkami punktacji i galerii.
- [x] Odczyt rzeczywistej oferty: zapisany zestaw 49%, wariant bez korekty 46%, sama północ 38%. Warianty sprawdzone bez zmiany danych użytkownika. Brak pozostałych prac; gotowe do commitu i push na main.

## Przeliczanie oceny po wyborze kierunków (2026-09-14)

- [x] Zakładka Ocena przelicza podgląd z aktualnie wybranych kierunków w Notatkach, także po przywróceniu odczytu z opisu. Informacja o niezapisanym podglądzie wyjaśnia aktualizację listy ofert po zapisie.
- [x] Instrukcja uzupełniona. Zachowany układ responsywny; komunikat jest zwykłym, zawijanym akapitem.
- [x] 23 testy punktacji poprawne; typecheck wszystkich pakietów poprawny.
- [x] Build shared/web/API poprawny (web poza sandboxem; API sprawdzone również osobno). Brak pozostałych prac implementacyjnych; zmiany przygotowane do commitu i push na main.

## Licznik duplikatów w postępie skanowania (2026-09-13)

- [x] Przy każdym portalu dodano „Dodano do duplikatów”: nowe oferty z kolejki skanu automatycznie połączone po zatwierdzeniu zapisu. Odrębne liczniki portali, ochrona przed powtórnym naliczeniem, reset przy nowym skanie.
- [x] Wyjaśnienie opóźnionego wyniku pobierania w panelu i instrukcji. Zachowana responsywna siatka kart z zawijaniem tekstu na PC, laptopie i telefonie.
- [x] 3 testy liczników poprawne, typecheck i build wszystkich pakietów poprawne (build ponowiony poza sandboxem). Wdrożenie lokalne: API, web i baza healthy; układ zachowuje istniejącą responsywną siatkę. Nie uruchamiano pełnego importu portali.
- [x] Zmiany gotowe do commitu i push na bieżącą gałąź. Brak pozostałych prac; nowy licznik zbiera wyniki od kolejnego skanu.

## Sortowanie wyszukiwania Gratki (2026-09-13)

- [x] Dodane `sort=newest` do wszystkich generowanych adresów wyszukiwania Gratki, także dla dzielnic i kolejnych stron.
- [x] 6 testów wyszukiwania poprawnych: sortowanie, filtry, dzielnice i paginacja; typecheck i build poprawne. API wdrożone lokalnie, instrukcja uzupełniona. Brak pozostałych prac; gotowe do commitu i push na `main`.

## Adres LAN po uruchomieniu Compose (2026-09-12)

- [x] `npm run docker:up` uruchamia Compose w tle z budowaniem i oczekiwaniem na gotowość, następnie wypisuje lokalny URL i linki z IP komputera. `npm run docker:urls` pokazuje linki ponownie bez restartu.
- [x] Odczyt faktycznie opublikowanego portu z działającego kontenera, respektowanie bind/override, pomijanie typowych wirtualnych kart i duplikatów. Obsługiwany także port kontenera deweloperskiego.
- [x] 2 testy poprawne: własny port, wildcard IPv4/IPv6, filtrowanie kart, duplikaty, bind localhost i konkretny IP. Rzeczywisty odczyt linku LAN poprawny; prywatny adres pozostaje poza repozytorium. README i instrukcje uzupełnione.
- [x] Pełne `npm run docker:up` przebudowało obrazy, poczekało na healthy API/web/bazy i wypisało link lokalny oraz LAN. Sprawdzenie składni skryptów poprawne. Brak pozostałych prac; gotowe do commitu i push na `main`.

## Liczniki skanowania wszystkich portali (2026-09-12)

- [x] API udostępnia postęp ręcznych skanów ośmiu portali, także wznowienia Otodomu: sprawdzone strony, rzeczywisty limit skanu i dodane wpisy kolejki. Osobny kontekst każdego skanu, ochrona przed równoległym uruchomieniem tego samego portalu.
- [x] Panel w Aktualizacji odświeża liczniki podczas pracy co 2 sekundy; pokazuje zakończenie i błąd oraz ostrzeżenie o nieudanym odczycie. Limit grup dzielnic zsumowany; opis wyjaśnia wcześniejsze zakończenie i brak dokładnego czasu do końca. Liczniki w pamięci API zachowane do następnego skanu/restartu.
- [x] 9 testów postępu, skanowania Otodomu i grup lokalizacji poprawnych; typecheck i build poprawne; wdrożone lokalnie. Endpoint statusu HTTP 200. UI ze sterowanymi odpowiedziami dla 8 portali: aktualizacja liczb, zakończenie/błąd i brak przepełnienia przy 1440/1280/390/320 px; zrzut mobilny obejrzany. Bez uruchamiania pełnego importu podczas QA.
- [x] Potwierdzone: reset filtrów dashboardu zapisuje pusty zestaw w localStorage (test poprzedniego zadania).
- Pozostałe prace: brak; przygotowane do commitu i push na `main`.

## Trwałe filtry dashboardu (2026-09-12)

- [x] Tylko filtry dashboardu zapisywane w localStorage i odtwarzane po zamknięciu przeglądarki; sortowanie, strona i zakładka pozostają w dotychczasowej sesji. Dotychczasowe filtry sesji przechodzą do trwałego zapisu automatycznie.
- [x] Zapamiętywanie resetu, walidacja danych oraz bezpieczny powrót do sesji/domyślnych filtrów przy błędnym lub zablokowanym storage. Instrukcja uzupełniona.
- [x] 3 testy poprawne, typecheck i build poprawne; wdrożone lokalnie. Przeglądarka: zmiana ceny minimalnej na PC, zamknięcie kontekstu i otwarcie nowej sesji mobilnej z zachowanym localStorage — filtr odtworzony i użyty w zapytaniu API.
- Pozostałe prace: brak; gotowe do commitu i push na `main`.

## Adres Otodom bez dzielnic (2026-09-12)

- [x] Porównanie z linkiem użytkownika: główny URL całej Warszawy był zgodny, włącznie z rynkiem wtórnym, ceną 895000–2000000, metrażem 53+, pokojami 3+, limitem 36 i sortowaniem najnowsze. Kolejność parametrów nie ma znaczenia.
- [x] Usunięty zapasowy skrócony adres Warszawy, uruchamiany przy błędzie albo pustej stronie; zachowany osobny tryb wybranych dzielnic i paginacja.
- [x] 10 testów wyszukiwania i typecheck API poprawne: zgodność URL przy pustych/pominiętych dzielnicach, druga strona, brak przełączenia ścieżki po pustym wyniku/błędzie i dotychczasowe filtry dzielnic. Instrukcja uzupełniona.
- [x] Build i wdrożenie lokalne zakończone; sprawdzony stan usług. Zmiany przygotowane do commitu i push na `main`. Brak pozostałych prac; zgodność adresu zweryfikowana testami, bez uruchamiania pełnego importu.

## Długie tytuły i wyrównanie zakładek oferty (2026-09-12)

- [x] Łamanie tytułów bez spacji w szczegółach i kartach; nagłówek nie rozszerza kolumny, przyciski mieszczą się i zawijają tekst na telefonie.
- [x] Zakładki mają stałą kolumnę ikony 16 px i odstęp 8 px do podpisu; licznik duplikatów pozostaje częścią podpisu.
- [x] Typecheck i build frontendu poprawne; wdrożone lokalnie. Kontrola przeglądarkowa z tytułem użytkownika przy 1440/1280/390/320 px: brak przepełnienia, wszystkie przyciski w granicach nagłówka, odstępy ikon 8 px, działające przełączanie zakładek. Zrzut mobilny obejrzany.
- Pozostałe prace: brak; zmiany przygotowane do commitu i push na `main`.

## Błędy HTTP 5xx OLX (2026-09-12)

- [x] Sprawdzone ostatnie błędy importu: OLX 502/504; pobieranie nie miało próby przez Chromium dla błędów serwera.
- [x] Jedna zapasowa próba przez Chromium także przy HTTP 5xx, wspólna dla wyszukiwania i importu. Zachowane filtry, limit jednej przeglądarki oraz raportowanie błędu po nieudanej próbie.
- [x] 12 testów OLX poprawnych: odzyskanie wyszukiwania po 500/502/503/504, zachowanie filtrów i błędów bez archiwizacji ofert. Typecheck i build API poprawne; instrukcja uzupełniona.
- [x] Wdrożone lokalnie; API, web i baza healthy. Próba na żywo: wyszukiwanie z filtrem nadal HTTP 502, bez filtrów HTTP 504 ze stroną OLX „Ups! Coś poszło nie tak...”; strona główna HTTP 200. Zapasowe pobieranie nie usuwa aktualnej awarii wyszukiwania OLX.
- [x] Ponowiona próba tego samego wyszukiwania z filtrem ceny zakończona sukcesem: 19 adresów ofert. Błędy OLX są przejściowe; brak pozostałych prac. Kod i dokumentacja wysłane na `main`.

## Odstęp między miastem a tytułem karty (2026-09-12)

- [x] Zmniejszenie odstępu między wierszem miasta/zmiany ceny a tytułem z 8 do 4 px; pozostałe odstępy bez zmian.
- [x] Build poprawny; wdrożone lokalnie. Pomiar przeglądarkowy 1440/1280/390/320 potwierdza 8→4 px i brak przepełnienia. Gotowe do commitu/push `main`.

## Cache potencjalnych duplikatów (2026-09-12)

- [x] Cache sesji na 5 minut / 100 ofert, również pustych wyników; współdzielenie trwających zapytań przy powrocie do oferty, ochrona przed spóźnionymi odpowiedziami.
- [x] Unieważnianie po decyzji o duplikacie, rozłączeniu/zatwierdzeniu grupy, imporcie i pobraniu danych z portalu.
- [x] 3 testy cache: puste wyniki, współdzielenie, wygasanie, limit LRU, ponowienie po błędzie i odrzucenie spóźnionych odpowiedzi po unieważnieniu. Typecheck/build poprawne.
- [x] Przeglądarka 1440/390: powrót X→Y→X bez kolejnego zapytania/spinnera, powrót do trwającego wyszukiwania bez duplikacji, cache pustej listy i odświeżenie obu ofert po decyzji. Wdrożone lokalnie, instrukcja uzupełniona; gotowe do commitu/push `main`.

## Potencjalne duplikaty w Przeglądzie (2026-09-12)

- [x] Wspólny panel kandydatów także nad dojazdami do pracy w Przeglądzie; zachowane rozstrzyganie, ładowanie i błędy oraz panel w zakładce Duplikaty. Układ akcji dopasowany do wąskiej kolumny.
- [x] Typecheck/build poprawne; wdrożone lokalnie. UI 1440/1280/390/320: kandydaci nad dojazdami i w zakładce Duplikaty, akcja rozstrzygnięcia i błąd zapisu, brak przepełnienia. Zrzut telefonu obejrzany. Gotowe do commitu/push `main`.

## Nawigacja ofert tylko na laptopach i PC (2026-09-12)

- [x] Wyłączenie przycisków, licznika oraz skrótów przełączania ofert w mobilnym układzie (do 900 px), bez rezerwowania miejsca pod nawigację.
- [x] Typecheck/build poprawne; wdrożone lokalnie. Przeglądarka 320/390/844: brak nawigacji i skrótów, pełna wysokość. 1280/1440: nawigacja obecna. Zmiana szerokości w obie strony bez przepełnienia; zrzut telefonu obejrzany. Gotowe do commitu/push `main`.

## Prostsze notatki i nawigacja między ofertami (2026-09-12)

- Zakres: zostawić notatkę, kompas i korekty odczytu; działka/planowanie wyłącznie w Przeglądzie; przyciski i strzałki klawiatury do ofert z zachowaniem filtrów/kolejności oraz przejściem między stronami wyników.
- Kompas w Notatkach pokazuje również zaznaczenia automatycznie rozpoznane w opisie, z oznaczeniem „Z opisu”; ręczna korekta ma pierwszeństwo.
- [x] Formularz uproszczony do notatki, ekspozycji i korekt; wcześniejsze dane pozostałych pól zachowane. Działka/planowanie renderowana tylko w Przeglądzie.
- [x] Nawigacja po kolejności bieżących wyników: sąsiednie oferty, pierwsza kolejnej strony i ostatnia poprzedniej, licznik pozycji, wyłączone krańce. Filtry/sortowanie zachowane; błędy i anulowanie pobrania nie przełączają strony wyników.
- [x] Klawisze ←/→ z wyłączeniem pól tekstowych, mapy i zdjęć. Zmiany notatek zapisywane przed przejściem; zabezpieczenie przed ponownym otwarciem zamkniętej oferty po spóźnionym zapisie.
- [x] Typecheck/build i 94 testy frontendu poprawne. UI 1440/1280/390/320: granice stron, powrót, błąd/ponowienie, zapis notatki, klawiatura/pola/zdjęcia, zakres sekcji działki, brak przepełnienia. Kompas z opisu i reset korekty sprawdzone w UI 1440/390. Zrzuty PC/telefon obejrzane.
- [x] Dokumentacja zaktualizowana; wdrożone lokalnie i przygotowane do commitu/push `main`.

## Wyróżnienie ulubionych i reakcje na kliknięcie (2026-09-12)

- Zakres: wyraźniejsza złota ramka i animacja ulubionych, nagłówek „Ukryte oferty”, wspólne animacje naciskania kontrolek z obsługą ograniczonego ruchu.
- Dodatkowo: wspólne ciepłe akcenty kompasu w obu motywach; nowy wygląd duplikatów bez sekcji działki/planowania; ręczna ekspozycja w notatkach z pierwszeństwem w ocenie i statystykach.
- [x] Wyraźniejsza ramka ulubionych z dwoma cyklami złotej poświaty, wspólne reakcje na naciskanie i ograniczony ruch. Zgodnie z korektą użytkownika brak przycisków ulubionych na kartach: dodawanie/usuwanie tylko wewnątrz oferty.
- [x] Nagłówek „Ukryte oferty”; ciepłe zaznaczenia i identyczne kolory słońca kompasu w jasnym i ciemnym motywie.
- [x] Duplikaty: osobne karty z portalem, ceną/metrażem, szczegółami powodu i akcją rozłączenia; sekcja działki/planowania ukryta w tej zakładce.
- [x] Ręczne kierunki w Notatkach z trwałym zapisem w osobnej kolumnie korekt; pierwszeństwo w kompasie, punktacji i statystykach. Walidacja API, usuwanie korekty, zachowanie przy pominięciu pola, unieważnienie cache statystyk. Instrukcja zaktualizowana.
- [x] 208 testów API oraz 93 frontendu poprawnych (5 środowiskowych pominiętych). Typecheck/build poprawne. Przeglądarka: zapis/odczyt/reset/ocena kierunków i odrzucenie niepoprawnych danych (1440/390), duplikaty i rozłączanie (1440/1280/390/320); zrzuty obejrzane.
- [x] Końcowe UI 1440/1280/390/320: brak gwiazdek na kartach, zmiana ulubionych w szczegółach, złota ramka, reakcja na naciskanie, nagłówek ukrytych ofert i zgodność palety obu motywów. Wdrożone lokalnie; gotowe do commitu/push na `main`.

## Kompas: promienie i animacja światła (2026-09-12)

- Zakres: promienie odpowiadają wybranym kierunkom, stały rozmiar słońca, większe koło na telefonie, animacja światła z obsługą ograniczonego ruchu.
- [x] Osobne promienie N/NE/E/SE/S/SW/W/NW świecą zgodnie z wyborem. Stałe SVG słońca 48×48 px niezależne od licznika; zawężona reguła rozmiaru SVG. Mobilne koło 260 px z ograniczeniem do szerokości kontenera.
- [x] Animacja rysowania złotego promienia i ciepłego błysku sektora; wyłączona przy preferencji ograniczonego ruchu.
- [x] Typecheck/build poprawne, wdrożone lokalnie. Przeglądarka 1440/1280/390/320: stały rozmiar, zgodność promieni, zaznacz/odznacz wszystkie, ograniczony ruch, brak przepełnienia. Zrzuty PC/telefon obejrzane. Gotowe do commitu i push `main`.

## Duplikaty w szczegółach i bonus metra (2026-09-12)

- Zakres: zakładka Duplikaty z rozłączaniem i stanem operacji; maksymalna różnica metrażu 2% także dla identycznego początku opisu i całych grup; +3 pkt za metro bliższe niż 60% limitu.
- [x] Zakładka Duplikaty: lista połączonych źródeł, rozłączanie, stany błędu/pracy/powodzenia, kandydaci; odświeżenie bez zamykania zakładki. Rozłączenie przywraca cenę źródłową i blokuje automatyczne ponowne łączenie.
- [x] Limit 2% mniejszego metrażu na imporcie, skanowaniu i ręcznym łączeniu; kontrola całych grup oraz odrzuconych par. Automat wymaga dodatnich metraży. Skanowanie zapisuje atomowo pod wspólną blokadą.
- [x] Metro poniżej 60% limitu: +13 pkt zamiast +10, dokładnie 60% nadal +10; aktualizacja maksymalnej punktacji i wyjaśnienia.
- [x] Typecheck/build; 206 testów API i 92 frontendu poprawnych (5 środowiskowych pominiętych). Dodatkowy test PostgreSQL: granica 2%, brak metrażu, 50/60, całe grupy i odrzucone pary.
- [x] Przeglądarka 1440/1280/390/320 px bez przepełnienia; błąd rozłączania, sukces, rozpad ostatniej pary i przywrócenie cen sprawdzone na usuwanych danych testowych. Zrzuty PC/telefon obejrzane. Instrukcja zaktualizowana.
- [x] Końcowe API/web wdrożone lokalnie; ponowny test PostgreSQL i pełna kontrola zakładki na czterech szerokościach poprawne. Zmiany przygotowane do commitu i push na `main`; brak pozostałych prac implementacyjnych.

## Wesoła, Długa 80B i 2/2 (2026-09-11)

- [x] Jawny adres w opisie („znajduje się w Warszawie-Wesołej przy ul.”) ma pierwszeństwo przed błędną dzielnicą; wspólne wzorce w odczycie i SQL filtra. Samo sąsiedztwo stacji PKP nie wystarcza.
- [x] Nazwa Długiej → Długa, numer 80B i nowe linie zachowane/oczyszczone. Kontekst „piętro w N-kondygnacyjnym budynku” uzupełnia liczbę pięter, bez przypisywania liczby z pobliskiej szkoły.
- [x] Wspólny zapis portali koryguje punkt spoza jawnej dzielnicy lokalnym dopasowaniem ulicy. Wskazana oferta naprawiona: Długa 80B, Wesoła, 2/2, 2020; punkt w granicy Wesołej, przybliżony do ulicy.
- [x] 206 testów API poprawnych, 5 środowiskowych pominiętych; test zgodności SQL z regułą wykonany dodatkowo na PostgreSQL. Typecheck/build poprawne, API/web wdrożone.
- [x] UI 1440/390 potwierdza Długą 80B, Wesołą i 2/2, bez Śródmieścia w tabeli. Commit/push na `main`.

## Cena całkowita za m² w szczegółach (2026-09-11)

- [x] Powtórzona „Cena całkowita” zastąpiona „Cena całkowita / m²”. Obliczenie w API z ceny zakupu z dodatkami i liczbowego metrażu, bez parsowania zaokrąglonej etykiety. Brak/zerowy metraż daje kreskę.
- [x] Typecheck/build poprawne; API: 1 600 000 / 70 = 22 857,14 zł/m². UI 1440/1280/390/320: 22 857 zł/m², pojedyncza łączna cena zakupu, brak przepełnienia. Zrzuty PC/telefon obejrzane; wdrożone.
- [x] Commit/push wspólnie z poprawką Wesołej na `main`.

## Kompas: zgodność z dowolnym wybranym kierunkiem (2026-09-11)

- Zakres: wybór N obejmuje też N+S; wystarczy jeden pasujący kierunek. Brak wyboru i komplet nadal oznaczają całą pulę.
- [x] Wspólny predykat zmieniony z wszystkich na dowolny pasujący kierunek, zaktualizowane objaśnienie kompasu i instrukcja.
- [x] 5 testów regresji API/frontendu poprawnych; typecheck i build poprawne. Lokalnie wdrożone API/web. Rzeczywista oferta z kierunkami S+N potwierdzona w predykacie statystyk przy wyborze samego N.
- [x] Test przeglądarkowy 1440/1280/390/320: wybór kierunków, zapis/odświeżenie, reset, komplet, brak przepełnienia. Commit/push na `main`.

## Liczba miejsc postojowych i filtry ekspozycji statystyk (2026-09-11)

- Zakres: ceny za miejsce × liczba miejsc, dostępność „dwóch, odrębnych miejsc”, narożne mieszkania jako minimum dwustronne bez wymyślania kierunków. Statystyki: komórka/piwnica i kompas 8 kierunków.
- Aktualna reguła po doprecyzowaniu: wystarczy dowolny pasujący kierunek; brak wyboru i komplet 8 kierunków oznaczają wszystkie oferty, także bez ekspozycji.
- [x] Ceny jednostkowe i ilości (w tym „dwóch, odrębnych” i kwoty bez „zł”), rozpoznawanie dostępności, brak przypisywania nieznanego rodzaju parkingu do naziemnego. W ofercie 645c3224-daea-4c25-9c78-438aaf71bf68 potwierdzone 2 prywatne miejsca i 100 000 zł łącznie. W szczegółach widoczne mnożenie ilości przez cenę.
- [x] Narożne mieszkanie oznacza minimum 2 strony, bez przypisywania nieznanych kierunków. Parter bez windy: 0 pkt zamiast −20; piętro 0 lub rozpoznane z opisu, lokal usługowy na parterze nie zmienia punktacji mieszkania na górze. Winda nadal +21.
- [x] Komórka/piwnica z uwzględnieniem ręcznych korekt; zakres kompasu zastosowany wspólnie do agregatów, cache i porównania bazowego. Preferencje, reset, stan pusty/wszystkie i pomijanie nieznanej ekspozycji przy częściowym wyborze.
- [x] Realne statystyki (90 dni): bazowo 2947 aktywnych, S 91, SE/S/SW 224, z komórką/piwnicą 123. Pełny kompas identyczny z wynikiem bez filtra.
- [x] Automatyczny test przeglądarkowy 1440/1280/390/320: wybór, parametry API, zachowanie po odświeżeniu, wszystkie kierunki, czyszczenie; brak przepełnienia. Zrzuty 1440/390 obejrzane, wygląd dopasowany do kolorów aplikacji. Kompas dashboardu zachował wygląd.
- [x] 204 testy API poprawne, 5 środowiskowych pominiętych; 92 testy frontend poprawne. Typecheck/build poprawne; lokalne API i web wdrożone. Commit/push na `main`.

## Ulica, ostatnie piętro i przybliżony rok budowy (2026-09-11)

- Zakres: wspólne reguły wszystkich portali i odczytu istniejących ofert. Szaserów bez dopisku lokalizacji, ostatnie 4. piętro jako 4/4, budynek z ok. 2000 roku jako rok 2000.
- [x] Oczyszczanie dopisków lokalizacji także bez numeru domu, wspólna normalizacja pól importu, warianty ostatniego piętra oraz przybliżonego roku budowy z kontekstem budynku.
- [x] 42 testy regresji poprawne: warianty liczbowe/słowne, negacja, brak numeru ostatniego piętra, odległy opis suszarni, jawna sprzeczna wysokość, wielowyrazowe ulice, remonty i nieprawidłowe lata. Typecheck i build obrazu poprawne, lokalne API/web/DB healthy.
- [x] Uzupełniono 52 istniejące oferty wyłącznie w zakresie nowych reguł: 44 brakujące liczby pięter, 2 lata, 8 adresów (zakresy zachodzą). Zachowane istniejące wartości i kontrola konkurencyjnej zmiany w bazie.
- [x] Wskazana oferta: baza i API potwierdzają Szaserów, 4/4, rok 2000. Dane zapisane także dla filtrów, bez ponownego pobierania portalu.
- [x] Commit/push na `main`.

## OLX: rzeczywisty stan po odmowie HTTP (2026-09-11)

- Potwierdzone Chromium: `olx-18LG4K` i `olx-1cgdqW` to aktywne oferty (200), `olx-1bOUDU` zwraca 410 i `ad-inactive-msg`. Sam 403 nie dowodzi usunięcia.
- [x] Zamiast powtarzania tego samego HTTP: fallback Chromium po 403, ograniczony do jednej przeglądarki naraz, zamykany po odczycie. Zachowany rzeczywisty status i finalny URL; awaria przeglądarki pozostawia jawny błąd.
- [x] 17 testów OLX/archiwizacji poprawnych, w tym dokładny HTML użytkownika z HTTP 200, aktywne oferty, trwałe 403 i awaria przeglądarki. Typecheck i build obrazu poprawne; wdrożone API, kontenery healthy.
- [x] Ponowiono 10 wskazanych wpisów. W trakcie OLX zaczął zwracać 500/502/504 i w Chromium komunikat przeciążenia serwerów. Pozostałych 9 nie oznaczono jako usunięte; pozostają do automatycznego ponowienia po ustąpieniu awarii portalu.
- [x] `olx-1bOUDU` zarchiwizowane na podstawie potwierdzonego wcześniej w tej sesji HTTP 410 i widocznego `ad-inactive-msg`; kolejka `completed`, `last_error=null`, zapisane metadane potwierdzenia.
- [x] Commit/push na `main`.

## Cena mieszkania z garażem (2026-09-11)

- Zakres: cena pakietu mieszkanie + garaż nie jest dodatkowym kosztem garażu.
- [x] Potwierdzony opis i cena 1 680 000 PLN wskazanej oferty. Parser oznacza garaż/komórkę jako wliczone przy cenie całego mieszkania; zachowuje jawne dopłaty.
- [x] Weryfikacja rzeczywistej oferty po wdrożeniu: `garageIncluded=true`, dopłaty 0, suma zakupu 1 680 000 PLN. Regresje parsera poprawne.
- [x] Zmiany zapisane wspólnie z poprawką OLX na `main`.

## OLX: HTTP 403 w kolejce (2026-09-11)

- Diagnoza z kontenera API: CloudFront zwraca naprzemiennie 403 i 200 także dla identycznych linków. Pierwsze porównanie z/bez `search_reason` nie dowodzi, że sam parametr jest przyczyną blokady.
- [x] Wspólne oczyszczanie linków przy discovery i pobieraniu (także stare wpisy kolejki i ręczne pobieranie), zachowanie filtrów wyszukiwarki, timeout 30 s. Jedno ponowienie HTTP 403 po 1 s; trwała odmowa nadal jest błędem, 404/410 nie są ponawiane.
- [x] 35 testów OLX i kosztów poprawnych, typecheck poprawny. Build zweryfikowany poza sandboxem (lokalne ograniczenia blokowały Vite).
- [x] Końcowy obraz API zbudowany i wdrożony lokalnie. Odczyt wskazanej oferty potwierdza 1 680 000 PLN łącznie.
- Pozostaje zewnętrzna odmowa OLX: sprawdzenie 10 wskazanych linków po wdrożeniu daje 4 poprawne strony z cenami, 5 HTTP 403 mimo jednego ponowienia, 1 HTTP 410. Poprawka nie usuwa trwałej blokady portalu; błędy pozostają jawne, bez oznaczania ich jako udany import.
- [x] Commit i push zmian na `main`.

## Pozostawienie zakresu przepływu ofert (2026-09-10)

- Użytkownik wycofał prośbę o skrócenie osi czasu. Cofnięto rozpoczęte zmiany komponentu i instrukcji; zakres nadal wynika z wybranej liczby dni. Przywrócenie dotychczasowego frontendu lokalnie.

## Przyspieszenie statystyk (2026-09-10)

- Pomiar przed zmianą: 5,24 s dla 90 dni bez filtrów, 8,18 s dla windy i garażu. Pełne payloady przy filtrowaniu oraz analiza wszystkich cech opisów do samego wykończenia/czynszu były kosztowne; brak ponownego użycia wyniku.
- [x] Ograniczona projekcja danych źródłowych, analiza tylko potrzebnych pól dla segmentów czynszu/wykończenia. Cache 30 s rozdzielony według filtrów i ustawień wyszukiwania; wspólna obietnica dla równoczesnych zapytań, limit 12 wyników, błędy nie są cache'owane.
- [x] Po zmianie: 3,19 s bez filtrów i 5,75 s z windą/garażem przy pierwszym obliczeniu; odczyt cache 1–2 ms w serwisie. Pełny widok w dwóch pomiarach przeglądarki po wdrożeniu: 1,52 i 2,33 s (z nawigacją/ładowaniem aplikacji).
- [x] Porównanie 4820 ofert: identyczne pola wykończenia/czynszu używane do klasyfikacji. Porównanie pełnego i ograniczonego payloadu dla 150 ofert: identyczne udogodnienia. Osiem testów cache, próbek, segmentów i PostgreSQL poprawnych; typecheck/build poprawne.
- [x] Lokalna aplikacja wdrożona, API/web/DB healthy. Instrukcja opisuje 30-sekundowy cache; dane mogą pozostawać niezmienione do wygaśnięcia tego zapisu.

- Weryfikacja całego zestawu zmian 2026-09-10: 179 testów API poprawnych, 5 środowiskowych pominiętych (regresja dzielnic wykonana dodatkowo na PostgreSQL), 89 testów frontend poprawnych. Typecheck/build i lokalne wdrożenie poprawne.

## Klikanie numerów tramwajów (2026-09-10)

- Przyczyna: główna mapa miała przyciski linii, ale mapa szczegółów oferty wyświetlała numery jako zwykły tekst.
- [x] Wspólny popup przystanku z przyciskami i obsługą zdarzeń, większe pola dotykowe, trasa i kolor przystanków wybranej linii także w ofercie oraz reset wyboru.
- [x] Playwright: wybór numeru i reset na mapie głównej oraz oferty, myszą 1440 px i dotykiem 390 px; potwierdzona wybrana geometria trasy i widoczne sterowanie. Typecheck i build poprawne, kontenery healthy.

## Zaznaczenie obszaru z mapy statystyk (2026-09-10)

- [x] Kliknięcie/wybór klawiaturą obszaru MSI na mapie lub jej liście przekazuje wybór do tabeli. Właściwa karta poddzielnicy dostaje obramowanie i `aria-current`. Zmiana dzielnicy zeruje poprzedni wybór.
- [x] Playwright 1440/390: wybór Skoroszy na mapie, przeniesienie klawiaturą do Szamot, jedna obramowana karta z `aria-current`, reset po powrocie do całej Warszawy; widoki obejrzane.

## Dzielnice: zgodność filtra, Wesoła i pełny katalog (2026-09-10)

- Przyczyna: filtr czytał surową dzielnicę z bazy, widok nadpisywał ją lokalizacją z tytułu. Trzy wskazane oferty miały błędny Mokotów/Ochotę i współrzędne poza Wesołą. Katalog wyboru pomijał Targówek i Rembertów.
- [x] SQL filtra używa tej samej reguły pierwszeństwa lokalizacji tytułu i dokładnego dopasowania dzielnicy; katalog zawiera wszystkie 18 dzielnic.
- [x] Wzbogacanie ulic nie uśrednia już ulic o identycznej nazwie z różnych dzielnic. Uwzględnia dzielnicę i ulicę z tytułu; pomija niejednoznaczne dopasowania bez dzielnicy.
- [x] Trzy oferty skorygowane na Wesołą; środki właściwych ulic sprawdzone z granicą dzielnicy. Test PostgreSQL porównuje SQL z regułą tytułu. Rzeczywiste zapytanie użytkownika nie zwraca wskazanych ofert ani ofert oznaczonych Wesołą.
- [x] Pełny filtr dzielnic 1440/1280/390/320 px, bez przepełnienia; preferencje Ursusa i wszystkie pięć obszarów potwierdzone na PC i telefonie. Test katalogu porównuje wszystkie 143 pary dzielnica–MSI z danymi statystyk.
- [x] Po doprecyzowaniu zakresu zastąpiono skróconą listę osiedli pełnymi 143 obszarami MSI z mapy statystyk. Generator i test zgodności obejmują każdą dzielnicę/obszar; Ursus zawiera Czechowice, Gołąbki, Niedźwiadek, Skorosze i Szamoty.

## Dalsze warianty cen dodatków (2026-09-10)

- [x] Kwoty zakończone `,-`, ceny bez słów „dodatkowo płatne”, wielkie litery; sumowanie garażu i osobnego miejsca przed budynkiem. Piwnica to osobny koszt przechowywania, ogródek ma własny koszt. Powtórzenie tej samej ceny miejsca nie dubluje dopłaty.
- [x] 57 regresji parserów i cech poprawnych. Rzeczywista oferta `4d2ff767-f917-4889-9c36-2dbdf4b69f6c`: parking 80 tys., piwnica 20 tys., ogródek 50 tys., suma dopłat 150 tys. — potwierdzone w API i UI na PC/telefonie.

## Ceny garażu i komórki w szczegółach (2026-09-10)

- Zakres: wszystkie przykłady dopłat użytkownika, rozdzielne ceny, pakiet garaż + komórka liczony raz oraz oznaczenie „W cenie mieszkania”.
- [x] Osobny parser kosztów zamiast szukania kwoty za dowolnym słowem w odległym fragmencie. Wspólna cena pakietu ma osobne pole; ręczna cena 0 nie jest pomijana.
- [x] „Garaż / parking” pokazuje cenę lub wliczenie; pakiet ma etykietę „Garaż i komórka”, a osobna cena komórki własny wiersz. Suma zakupu uwzględnia pakiet jednokrotnie.
- [x] 52 testy parserów i cech ofert poprawne (14 kosztów: przykłady użytkownika, tysiące/kropki, zakup obligatoryjny, negacja wliczenia i wynajem). Typecheck i build poprawne.
- [x] Przegląd 150 istniejących opisów oraz API/UI dla osobnego garażu, pakietu, dwóch oddzielnych cen i wliczenia obu dodatków. Suma pakietu sprawdzona z ceną mieszkania. Playwright 1440/1280/390/320 bez przepełnienia; widoki obejrzane.
- [x] Instrukcja zaktualizowana; lokalne API/web/DB healthy. Dane są przeliczane przy odczycie, bez ponownego scrapowania i modyfikowania opisów w bazie.

## Miejsca pracy na świeżym koncie i wybór punktu (2026-09-10)

- Przyczyna: pusta lista miejsc pracy nie miała przycisku dodania; edycja adresu nie usuwała starych współrzędnych.
- [x] Dodawanie/usuwanie maksymalnie sześciu miejsc, instrukcja adresu, wyszukiwanie na żądanie z wyborem wyniku, mapa z korektą kliknięciem i edycja współrzędnych. Zmiana adresu usuwa stary punkt i unieważnia spóźnione wyniki.
- [x] Zapis wymaga adresu oraz prawidłowego punktu; API również to sprawdza. Wyszukiwanie korzysta z istniejącego Nominatim, wspólnego limitu, timeoutu i cache w bazie, bez podpowiedzi po każdym znaku.
- [x] Siedem testów ustawień poprawnych, typecheck i build poprawne. Test wyszukiwarki z lokalnym serwerem potwierdza odczyt odpowiedzi, cache PostgreSQL oraz walidację. Rzeczywisty przykładowy adres zwrócił HTTP 200 i 5 kandydatów.
- [x] Playwright 1440/1280/390/320: świeże konto, dodawanie, wybór wyniku, usunięcie starego punktu po zmianie adresu, kliknięcie mapy i zapis współrzędnych. Brak przepełnienia; mapy obejrzane na PC i telefonie. Test powtórzony z dostępem do sieci po blokadzie kafelków przez sandbox.
- [x] Wdrożenie lokalne: API/web/DB healthy. Instrukcja uzupełniona. Prywatne miejsca pracy nie zostały zmienione — zapisy UI podczas testów były przechwycone.

## Wznawianie przerwanego skanu Otodomu (2026-09-10)

- Zakres: trwały zapis pierwszej niepobranej strony i końca zakresu, osobny przycisk wznowienia tylko Otodomu, powiązanie zapisu z filtrami wyszukiwarki.
- [x] Zapis w bazie po każdej zakolejkowanej stronie; przy błędzie pozostaje strona do ponowienia, przy ukończeniu zapis jest usuwany. Wznowienie zachowuje pierwotny koniec zakresu; blokada równoległych skanów Otodomu.
- [x] Panel Aktualizacji odczytuje zapis po odświeżeniu, pokazuje datę oraz stronę i pozwala ręcznie wznowić. Osobno pozostaje sprawdzanie od początku. Układ zawija się na telefonach.
- [x] Sześć testów checkpoint/discovery/skanu poprawnych; PostgreSQL: zapis, odczyt, aktualizacja i usunięcie sprawdzone. Typecheck i build poprawne, trzy kontenery healthy.
- [x] Playwright 1440/1280/390/320 px: zapis po odświeżeniu, kliknięcie wysyła wyłącznie wznowienie Otodomu, komunikat ukończenia i usunięcie przycisku; brak przepełnienia. Widoki PC i telefonu sprawdzone wizualnie.
- [x] Odzyskano 53–600 z istniejącego logu po porównaniu parametrów wyszukiwania. Rzeczywiste API oraz przycisk w lokalnej aplikacji potwierdzają ten zapis. Nie wykonywano kolejnego skanu portalu.
- Ograniczenie: CAPTCHA może ponownie zatrzymać skan; zmiany kolejności ofert między uruchomieniami wymagają okresowego sprawdzenia od początku.

## CAPTCHA Otodomu na stronie 53 (2026-09-10)

- [x] Log potwierdza `x-amzn-waf-action: captcha` przy HTTP 405. Skan zachował 52 strony, 1847 znalezionych adresów i 1 nową pozycję dodaną do kolejki.
- [x] Jawne CAPTCHA daje krótki komunikat z numerem strony; po zapisaniu diagnostyki kolektor zatrzymuje się bez próbowania zapasowego adresu. Sam HTTP 405 bez tego nagłówka nadal nie jest uznawany za CAPTCHA.
- [x] Pięć testów discovery/skanu/diagnostyki poprawnych, w tym CAPTCHA z HTTP 405 i 202 oraz zwykły 405 z zachowaniem zapasowego adresu. Typecheck i build poprawne; lokalne kontenery API, web i DB healthy.
- Ograniczenie: zmiana nie usuwa zabezpieczenia po stronie Otodomu; nie ponawiamy pełnego skanu podczas blokady.

## Negacja platformy, Chodkiewicza i logi skanowania Otodom (2026-09-10)

- [x] Parser rozróżnia „nie na platformie” / „bez platformy” od rzeczywistej platformy. Zwykły garaż podziemny pozostaje garażem.
- [x] Geokoder dobiera lokalną ulicę według dzielnicy; nie bierze dowolnego pierwszego rekordu z dwóch dzielnic. Koryguje stare przybliżenia z cache. Oferta `da65caf7-c21a-4dc2-8872-b50e007e4198` przeniesiona na Mokotów na podstawie lokalnego katalogu ulic i sprawdzona z granicą dzielnicy.
- [x] Błędne odpowiedzi wyszukiwarki: pełny HTML w gzipie, status, dozwolone nagłówki diagnostyczne, URL wejściowy/końcowy, checksum, liczba bajtów, strona, wariant adresu, identyfikator skanowania i limit stron. Podsumowanie błędu zawiera liczbę stron/ofert już zapisanych. Pierwotny błąd nie jest nadpisywany błędem adresu zapasowego.
- [x] Skan 600 stron przechodzi stronami kolejno, zapisując każdą od razu; błąd dalszej strony nie traci wyników poprawnych stron paczki. Usunięty potwierdzony niedziałający skrót adresu wyszukiwarki.
- [x] Weryfikacja: 155 testów API i 87 frontend poprawnych, 4 środowiskowe pominięte; regresja dwóch ulic o identycznej nazwie wykonana osobno na PostgreSQL. Test gzip odtwarza pełną odpowiedź i nagłówki; test skanu z limitem 600 zachowuje 6 poprawnych stron po błędzie strony 7. Typecheck i build poprawne.
- [x] API potwierdza Mokotów i poprawione współrzędne wskazanej oferty. Trzy istniejące oferty z frazą „nie na platformie” zwracają zwykły garaż. Zaktualizowana instrukcja diagnostyki; lokalne dane i logi nie trafiają do Git.
- Pozostała praca funkcjonalna: brak. Nie odtwarzano pełnego 600-stronicowego pobierania z portalu; obsługa przerwania sprawdzona kontrolowanym testem.

## Diagnoza HTTP 405 wyszukiwarki Otodom (2026-09-10)

- [x] Sprawdzono `storage/logs/import-failures.ndjson`, kod pobierania i wyszukiwania. Żądanie używa GET; błąd powstał przy wyszukiwaniu nowych adresów ofert. Log błędów importu nie zawiera treści tej odpowiedzi wyszukiwarki, więc przyczyna historycznego 405 pozostaje niepotwierdzona.
- [x] Aktualna próba z hosta i kontenera API: główny adres Warszawy zwraca HTTP 200 oraz 36 adresów ofert. Drugi wariant adresu też działa z hosta; najkrótszy zapasowy adres zwraca 404. Discovery pokazuje ostatni napotkany błąd, który może zasłaniać problem pierwszego adresu.
- Wynik: błąd obecnie nie odtwarza się; zapisane oferty pozostają zachowane. Nie uruchamiano pełnego importu ani nie zmieniano kolektora w ramach diagnozy.

## Wiele dzielnic w filtrze ofert (2026-09-10)

- Zakres: lista dzielnic z checkboxami, wybór wielu naraz (lub wszystkich), filtrowanie wyników ofert, zachowanie wyboru w sesji i zgodność ze starszym filtrem jednej dzielnicy.
- [x] Frontend i API obsługują listę dzielnic; zapytanie łączy dzielnice przez OR, a pozostałe kryteria przez AND. „Bez dzielnicy” można łączyć z nazwanymi dzielnicami.
- [x] Testy: 151 API i 87 frontend poprawne, 3 środowiskowe pominięte; typecheck i build Docker poprawne. API: Bemowo 197 + Ursus 120 = 317 ofert; sprawdzone łączenie z „Bez dzielnicy” i zgodność starego parametru.
- [x] Playwright 1440/1280/390/320 px: zaznaczanie i odznaczanie, zastosowanie wyników, zachowanie po przeładowaniu, czyszczenie wyboru i Escape. Bez poziomego przepełnienia; widoki sprawdzone wizualnie.
- Pozostała praca funkcjonalna: brak. Instrukcja zaktualizowana, aplikacja wdrożona lokalnie.

## Naprawa rzutów i częściowych danych okolicy (2026-09-10)

- [x] Rozpoznana przyczyna: rzeczywiste dane Otodomu mają osobne `ad.floorPlans`, bez HTML galerii i bez flagi w zwykłych zdjęciach. Parser obsługuje to pole; rzuty duplikatów są dostępne także przy głównym portalu innym niż Otodom.
- [x] Przygotowany idempotentny skrypt naprawy mediów z nowych manifestów i starszych archiwów. Próba bez zapisu: 4580 odczytanych ofert, 2662 z rzutami, 3041 rzutów; 4 oferty bez archiwum.
- [x] Okolica: zachowanie znanych odległości/liczników przy błędzie lub odświeżaniu; odfiltrowanie pustych zer zastępczych, jeden komunikat o częściowych danych, ponowienie pobrania braków.
- [x] Uzupełniono 3041 rzutów w 2662 istniejących ofertach i pobrano 686 brakujących plików, bez błędów. Pozostałe obrazy już były w cache. Ponowne wykonanie skryptu zachowuje te same zdjęcia. Bieżący import rozpoznaje również rzuty nowych ofert.
- [x] Testy: 151 API i 86 frontend poprawne, 3 testy środowiskowe pominięte; typecheck i build Docker poprawne. Sprawdzone rzeczywiste dane grupy z Gratką jako ofertą główną i rzutem Otodomu.
- [x] Playwright 1440/1280/390/320 px: rzeczywisty rzut otwiera właściwy lokalny plik i poprawnie dekoduje obraz; brak przepełnienia. Częściowa odpowiedź podana przez użytkownika zachowuje Metro Bemowo i dojazdy, ukrywa nieznane zera i utrzymuje wyniki podczas odświeżania. Zrzuty sprawdzone wizualnie.
- Pozostała praca funkcjonalna: brak. Cztery oferty bez lokalnego archiwum wymagają pełnego odświeżenia, jeżeli portal udostępnia dla nich rzut.

## Widoczność przycisku „Rzut” — diagnoza (2026-09-10)

- [x] Sprawdzono warunek renderowania i bazę: przycisk znajduje się w lewym górnym rogu galerii szczegółów, ale pojawia się tylko dla zdjęcia z podpisem `Rzut`. Obecnie 0 z 199 951 zapisanych zdjęć ma takie oznaczenie, więc przycisk nie jest widoczny.
- [x] Rozwiązane w zadaniu powyżej: uzupełnione archiwa i test rzeczywistego rzutu z lokalnego cache.

## Ceny duplikatów, piętro, rzuty i ciaśniejszy interfejs (2026-09-10)

- Zakres: wspólna najniższa cena grupy z historią obniżki i portalem; błędny parter oferty `3ef5c045-4e87-4375-81c0-42a16ac4c35d`; usunięcie powtórzonych portali, zwinięte umawianie oglądania, złota ramka ulubionych, mniejsze odstępy kredytu/statystyk/analizy historii.
- [x] Osobna cena źródłowa portalu i wspólne minimum grupy; atomowe przeliczenie przy pobieraniu, łączeniu, rozłączaniu i archiwizacji. Historia zawiera datę wykrycia i portal. Migracja przelicza istniejące grupy bez powielania zdarzeń.
- [x] Dane strukturalne piętra mają pierwszeństwo przed opisem komórki na parterze. Wskazana oferta: piętro 3, cena grupy 1 394 000 zł; obniżka z 1 440 000 zł pochodzi z Adresowo.
- [x] Usunięty dodatkowy blok portali; zwinięte „Umów oglądanie mieszkania”; złota ramka ulubionych; mniejsze odstępy kart, sekcji kredytu, statystyk i historii rynku.
- [x] Otodom: rozpoznawanie zdjęcia rzutu po semantycznych oznaczeniach galerii lub danych zdjęcia, wybór dużej wersji, zapis podpisu i pobieranie przez istniejący cache mediów. Przycisk „Rzut” otwiera właściwe zdjęcie w pełnym ekranie. Starsze oferty uzupełnią oznaczenie po pełnym odświeżeniu danych.
- [x] Pełne testy: 150 API i 85 frontend poprawne, 3 testy środowiskowe pominięte. Osobno wykonana regresja PostgreSQL z rzeczywistym typem enum: wspólna cena, źródło obniżki, idempotencja, zmiana tańszego portalu, archiwizacja i przywrócenie ceny własnej. Regresje piętra, procentu w szczegółach i parsera rzutów poprawne. Typecheck, build i wdrożenie Docker poprawne.
- [x] Playwright: 1440, 1280, 390 i 320 px, bez poziomego przepełnienia; ulubione, zwijanie formularza, kredyt i statystyki. Przycisk rzutu sprawdzony na kontrolowanej odpowiedzi API bez zmieniania danych użytkownika.
- [x] Końcowy przegląd: ręczne łączenie używa jednej transakcji i tej samej blokady co kolektor. Ponowny start nie powiela obniżki; wszystkie cztery duplikaty wskazanej oferty mają wspólną cenę i −3,2%.
- Pozostała praca funkcjonalna: brak. Zmiany przygotowane do publikacji na bieżącym `main`.

## Spójne segmenty, wykończenie i czynsz (2026-09-10)

- Zakres: usunięcie dolnej „Próby”, połączenie nazwy, paska i cen we wspólnym bloku; nowe przekroje wykończenia oraz miesięcznego czynszu.
- [x] Jedna ramka na grupę, pojedynczy licznik ofert u góry; szczegóły liczby ofert z ceną w dymku licznika. Dodano grupy stanu i czynszu z osobnymi brakami danych, wspólnym zakresem dat i filtrami.
- [x] Nowe przekroje korzystają z pól portali i opisów, rozdzielają brak danych od deklarowanego 0 zł, nie interpretują zakresów ani opłat rocznych/za m² jako kwoty miesięcznej. Mediany i kwartyle nadal opisują ceny zakupu za m²; wyjaśniono to w UI i instrukcji.
- [x] Testy klasyfikacji, granic czynszu, braków, interpolacji kwartylów i małych prób poprawne. Pełny typecheck i testy: 148 API + 85 frontend, 2 testy środowiskowe pominięte; build i wdrożenie Docker poprawne.
- [x] Rzeczywiste dane: obydwa przekroje obejmują 4821 ofert dla 90 dni i 439 po zmianie na 30 dni oraz 80–100 m², zgodnie z pozostałymi segmentami. Całe zapytanie statystyk 6,2 s przy pierwszym odczycie i 1,1 s przy kolejnym filtrowanym.
- [x] Chromium 1440/1280/390/320 px: 7 kart, 32 wspólne bloki, brak dolnej „Próby”, overflow i błędów JS. Obejrzano desktop/mobile oraz całą kartę czynszu w ciemnym motywie.
- Pozostałe prace funkcjonalne: brak; publikacja na bieżącej gałęzi.

## Przedziały metrażu i podsumowanie segmentów (2026-09-10)

- Zakres: wyjaśnienie granic metrażu i poprawa wyglądu mediany, kwartylów oraz liczby ofert.
- [x] Potwierdzono warunki SQL `< 40`, `< 60`, `< 80`, `< 100`: 59,4 i 59,9 należą do grupy od 40 do poniżej 60, bez zaokrągleń i luk.
- [x] Podsumowanie segmentów ma wyróżnioną medianę, osobny zakres środkowych 50% oraz oddzieloną próbę; semantyczne etykiety i responsywne zawijanie.
- [x] Etykiety `40–<60`, `60–<80`, `80–<100 m²` i wyjaśnienie granic w UI oraz instrukcji. Faktyczny fragment SQL sprawdzony w PostgreSQL na 11 wartościach, w tym 59,4/59,5/59,99/60 oraz null; wszystkie poprawne, bez zmiany danych.
- [x] Build i wdrożenie Docker poprawne. Chromium 1440/1280/390/320 px: 23 podsumowania bez overflow i błędów JS; etykiety poprawne. Obejrzano desktop, mobile i ciemny motyw.
- Pozostałe prace funkcjonalne: brak; zmiana przygotowana do commita i push na bieżący branch.

## Czytelny wzrost ceny (2026-09-10)

- Zakres: znak plus przed procentem podwyżki i wyraźnie czerwone oznaczenie.
- [x] Dodatnie zmiany ceny pokazują `+X%` w czerwonym znaczniku; „Nowa cena” przy podwyżce ma mocniejszą czerwień. Procent nie zawija się na małych ekranach.
- [x] Build i wdrożenie Docker poprawne; Chromium 1440/1280/390 px potwierdza `+5.2%`, `-3.1%` i `0%`, czerwony kolor wzrostu, brak zawijania procentu, overflow i błędów JS. Obejrzano widok mobilny. Dane testowe podstawione tylko w odpowiedzi przeglądarki, bez zmian bazy.
- Pozostałe prace funkcjonalne: brak; zmiana przygotowana do commita i push na bieżący branch.

## Automatyczny commit i push po poprawkach (2026-09-10)

- Zakres: stała zasada publikowania ukończonych zmian na bieżącej gałęzi oraz publikacja ostatniej poprawki przystanków.
- [x] Dodano do `AGENTS.md` obowiązek weryfikacji, commita i push przed zgłoszeniem zakończenia, bez osobnej prośby użytkownika. Prywatne i lokalne dane pozostają poza commitem.
- [x] Zakres publikacji obejmuje zasadę, mniejsze kropki, kolorowanie przystanków wybranej trasy i dokumentację. Build i kontrola UI przystanków opisane poniżej.
- Pozostałe prace funkcjonalne: brak; publikacja na bieżącej gałęzi `main`.

## Kropki przystanków tramwajowych (2026-09-10)

- Zakres: mniejsze przystanki i kolor wybranej linii także na jej przystankach.
- [x] Wspólny promień 4 px na mapie głównej i mapie oferty; przystanki wybranego numeru mają ten sam różowy kolor co trasa, pozostałe pozostają niebieskie. Powrót do wszystkich tras przywraca kolor.
- [x] Obszar trafienia Canvas powiększony o 6 px, aby mniejsze kropki nadal można było wygodnie wybierać na telefonie.
- [x] Build frontendu i wdrożenie Docker poprawne. Chromium 1440/1280/390 px: promień 4 px, kliknięcie 7 px od środka otwiera przystanek, wybór linii 1 koloruje wszystkie jej 94 przystanki tak jak trasę, reset przywraca niebieski. Bez błędów JS i overflow; obejrzano desktop/mobile.
- Pozostała praca: brak. Zmiana wdrożona lokalnie.

## Publikacja zmian na GitHub (2026-09-10)

- Zakres: autoryzowany commit i push na `origin/main` — aktualizacja README, lokalne dane transportu i naprawa detekcji archiwizacji OLX.
- [x] Sprawdzono zakres plików; wyniki testów, builda i kontroli UI opisano poniżej. Dane użytkownika, `.env`, `storage/` i `.local/` pozostają poza commitem.
- Pozostałe prace funkcjonalne: brak; publikacja przygotowana na bieżącej gałęzi `main`.

## Lokalny transport na mapie i wskazana oferta OLX (2026-09-10)

- Zakres: mapa bez oczekiwania na pobranie tramwajów, lokalna geometria torów i przystanki kolei, diagnoza oferty OLX `olx-1cgiQn`.
- [x] Diagnoza: tramwaje czekają na odnowienie cache po 6 godzinach; kolej odpytuje Overpass przy każdym otwarciu, a fallback łączy stacje prostymi poza torami.
- [x] Dołączono wspólny zestaw OSM: 1297 odcinków torów tras pasażerskich, 150 stacji, 26 numerów tramwajów i 599 przystanków. Obie mapy działają bez zapytań transportu; kolej to jedna warstwa torów bez schematycznych prostych. Generator i opis źródeł w repozytorium.
- [x] OLX: status „completed” ukrywał pominięcie `unavailableBeforeImport`; wskazany link nie był zapisany. Przyczyna: komunikat archiwizacji w słowniku tłumaczeń JavaScript aktywnej strony. Detekcja pomija skrypty, style, komentarze i atrybuty; OLX raportuje HTTP 403/429/5xx jako błędy.
- [x] Rzeczywista strona OLX: HTTP 200, aktywna oferta, 85 m², 4 pokoje, 1 499 000 zł, 8 zdjęć. Znaleziono 30 pominiętych pozycji do ponownego sprawdzenia.
- [x] Typecheck poprawny; 145 testów API i 85 frontendu przechodzą, 2 testy środowiskowe API pominięte. Regresje słownika OLX, prawdziwej archiwizacji i transportu bez sieci.
- [x] Końcowy zestaw pasażerski przeszedł test offline; build i wdrożenie Docker zakończone. Chromium 1440/1280/390 px: gotowa mapa w 1,2–1,3 s, filtry 54/49/30 ms, zero zapytań transportu, działa przesuwanie, brak błędów JS i overflow. Obejrzano mapę na podkładzie OSM oraz mapę oferty na 390 px.
- [x] Ponownie sprawdzono 30 pominiętych i 121 starszych zarchiwizowanych pozycji OLX. Wszystkie 151 zadań zakończone bez błędów: 77 aktywnych ofert przywróconych/pobranych, 73 rzeczywiście usunięte, jedna niedostępna przed importem. Wskazana oferta aktywna, niescalona i nieukryta; HTTP 200 szczegółów, 8 zdjęć i widoczność w UI potwierdzone.
- [x] Dokumentacja użytkowa i źródła danych zaktualizowane; formatowanie oraz `git diff --check` poprawne.
- Pozostała praca w tym zakresie: brak. Kafelki podkładu nadal pobierane z OSM; lokalne są warstwy transportu.

## Aktualizacja instrukcji uruchamiania (2026-09-10)

- Zakres: README zgodne z obecnym uruchamianiem aplikacji przez Docker.
- [x] Docker Desktop, start w tle i port 8080 jako główna ścieżka; aktualizacja, zatrzymanie, logi, trwałość danych i lokalny override.
- [x] Opisano tryb `docker:dev`; start bez kontenerów na 5173 pozostaje alternatywą. Uporządkowano sekcję alternatywną w instrukcji startu i doprecyzowano restart kontenerów.
- [x] Polecenia i zachowanie porównano z package.json, skryptami startowymi, Dockerfile i plikami Compose.
- [x] Prettier i `git diff --check` poprawne; lokalne odnośniki prowadzą do istniejących plików, nowe kotwice odpowiadają nagłówkom instrukcji.
- Pozostała praca: brak. Zmiana dokumentacji; bez uruchamiania aplikacji ani modyfikacji danych.

## Wydajność mapy i transport (2026-09-09)

- Zakres: przyspieszenie mapy przy wielu ofertach, lżejsze podglądy, naprawa tramwajów i przełącznika filtrów; korekta nowych stacji M2 oraz przebiegów M4/M5 według źródeł internetowych.
- [x] Diagnoza: wszystkie warstwy są przebudowywane przy zmianie filtrów ofert; tramwajowy Overpass pobiera tylko przystanki, bez relacji i geometrii tras; CSS filtrów nadpisuje stan zamknięty.
- [x] Oddzielono warstwę ofert od transportu, dodano grupowanie według widoku mapy, podglądy tworzone przy najechaniu, miniatury WebP 384×240 z cache i listę po 50 ofert. Naprawiono przełącznik filtrów na desktopie/mobile.
- [x] Tramwaje: zapytanie o relacje i geometrię, zapasowy serwer, cache dyskowy i współdzielenie pobrania, komunikat błędu/ponowienie. Wspólne odcinki torów są rysowane tylko raz. Potwierdzono pełną odpowiedź zapasowego Overpass (5,6 MB); główny serwer miał timeout połączenia.
- [x] Współrzędne trzech budowanych stacji M2 z obiektów OSM; orientacyjne punkty kolejnych trzech stacji M2, 23 stacji M4 i 20 M5 na podstawie plansz. Dane dołączone do repozytorium, wspólne dla mapy głównej i oferty; źródła oraz oznaczenie niepewności w dymkach i dokumentacji. M1/M3 zachowane.
- [x] Wstępne testy: 141 API + 80 frontend, typecheck; Chromium 1440/390 px: przełącznik działa, brak błędów JS i overflow, zamiast tysięcy znaczników 270/203 łącznie z transportem.
- [x] Dane metra M1/M2/M3 i 28 stacji WKD z odgałęzieniem do Milanówka są częścią aplikacji, niezależnie od bazy ofert. WKD ma zweryfikowane współrzędne OSM i nie znika przy częściowej odpowiedzi warstwy kolejowej.
- [x] Końcowe sprawdzenie: typecheck i build Docker poprawne; 142 testy API oraz 85 frontendu przechodzą (2 testy API pominięte). Chromium 1440/1280/390 px, 3038 ofert: 280/271/110 grup, filtr 45/47/34 ms, brak błędów JS i przepełnienia. Przełącznik filtrów i dymki źródeł metra działają; miniatura WebP 384×240 ma 7920 B w sprawdzonym przykładzie. Endpoint tramwajów: 64 relacje tras, 662 przystanki, cache 50 ms. Obejrzano zrzuty desktop/mobile.
- [x] Wdrożono API i frontend w lokalnym Dockerze. Zakres gotowy do commita i autoryzowanego push na main.

## Sortowanie za m² i wyrównanie filtrów (2026-09-09)

- [x] Dodano cenę za m² rosnąco/malejąco w formularzu, zapisie sesji, walidacji API i sortowaniu całego zbioru przed paginacją. Obliczenie z aktualnej ceny i metrażu, braki na końcu, stabilne rozstrzyganie remisów.
- [x] Usunięto desktopowe przesunięcie panelu filtrów `top: 82px`; dodano 32 px marginesu i paddingu na dole oraz ograniczenie wysokości pozostawiające miejsce pod panelem.
- [x] Wszystkie 12 dropdownów korzysta ze wspólnego komponentu Select: filtry, kredyt, ustawienia, mapa, duplikaty i szczegóły ofert. Wspólne menu, klawiatura, pozycjonowanie na małych ekranach oraz obsługa pól/opcji nieaktywnych.
- [x] Typecheck, build Docker i testy bez błędów: 138 API + 78 frontend, 2 testy zależne od środowiska pominięte. API: po 60 ofert na dwóch stronach dla obu kierunków ceny/m², prawidłowa kolejność i brak powtórzeń.
- [x] Chromium 1440/1280/390 px: różnica górnych krawędzi paneli 0 px, margines/padding filtra po 32 px, oba sortowania w menu. Dropdowny kredytu i ustawień działają z klawiaturą i mieszczą się w ekranie; dodatkowo mapa, duplikaty oraz notatki oferty na mobile. Obejrzano zrzuty scenariusza banku i ciemnego menu szczegółów. Brak natywnych selectów i błędów JS w sprawdzonych widokach.
- [x] Wdrożono lokalnie na 8080; końcowe zmiany przygotowane do publikacji na main.

### Różnica liczników ofert i statystyk

- [x] Potwierdzono różne zakresy: statystyki wymagają dolnego limitu ceny i minimalnej liczby pokoi, dashboard zachowuje tańsze oraz niepełne oferty. Bieżący odczyt: 2935 ofert w statystykach, dodatkowo 104 poniżej minimum ceny i 4 bez liczby pokoi. Dane zmienia automat.
- [x] Doprecyzowano podpis KPI statystyk, bez zmiany zakresu lub usuwania ofert.

## Dostępność przycisku Filtruj (2026-09-09)

- [x] Usunięto pole miasta z filtrów ofert i przywracanie starego miasta z zapisanych filtrów. Miasto nadal pochodzi z preferencji pobierania.
- [x] Dodano dolny odstęp pod przyciskami: desktop 24 px, mobilnie 28 px plus bezpieczny obszar ekranu; usunięto ujemne przesunięcie mobilnej stopki.
- [x] Build Docker i 78 testów frontendu poprawne, wdrożono na 8080. Chromium 1440×900, 1280×720, 390×844 i 320×568: brak pola miasta, przycisk klikalny, zapas 43–45 px pod przyciskiem. Obejrzano zrzut mobilny; kod przygotowany do publikacji na main.

## Brak ofert po obniżeniu metrażu do 53 m² (2026-09-09)

- [x] Sprawdzono import-failures.ndjson, zapisane kryteria i kolejki. Zakres pobierania ma 53 m², automat działa; próba jednej strony ośmiu portali dała odpowiedzi HTTP 200 i dwie nowe pozycje kolejki.
- [x] Przyczyna ukrywania: stały limit 56 m² w liście, mapie i licznikach. W bazie 112 aktywnych niescalonych ofert 53–56 m² spełnia pozostałe warunki widoczności.
- [x] Lista, mapa i liczniki korzystają z zapisanego miasta, minimalnego metrażu oraz maksymalnej ceny. Usunięto dawne stałe 56 m² i 2,2 mln zł. Zapis preferencji odświeża też aktywną mapę.
- [x] Poprawiono stałe kryteria w adresach portali (metraż, cena, pokoje), normalizację minimum 0 oraz zgłaszanie HTTP błędów zamiast pozornego zera wyników. Gratka nie otrzymuje błędnego `page=1`; próba wszystkich 8 portali po poprawce dała m.in. 14 nowych pozycji kolejki Gratki.
- [x] Wielokrotny wybór dzielnic Warszawy i zapis w ustawieniach. Otodom/Adresowo/Domiporta/Maxon zbiorczo, Morizon/Gratka po 3, OLX/Nieruchomości-online po jednej, osobna paginacja grup, deduplikacja kolejki i kontynuacja po błędzie grupy.
- [x] Zweryfikowano na portalach katalogi Morizon, OLX, Nieruchomości-online i Adresowo. Otodom wymaga podwójnego myślnika w nazwach obu Prag. Domiporta obsługuje Id i pełne Name, Ochota ma Id 70026.
- [x] 139 testów API i 78 frontendu, typecheck i build Docker poprawne. Formularz: 320/390/1280/1440 px, 18 opcji, zapis 4 dzielnic przechwycony testowo bez zmiany preferencji użytkownika, brak przepełnienia i błędów JS. Obejrzano zrzuty desktop/mobile.
- [x] Lokalna aplikacja: zakres 53–55,99 m² zwraca HTTP 200 i 117 ofert przy zapisanym maksimum 2 mln zł. Ustawienia nadal: minimum 53 m², cena 895 tys.–2 mln zł, 3 pokoje, brak wybranych dzielnic.
- [x] Sprawdzono rzeczywiste wygenerowane adresy: 6 portali HTTP 200 w końcowej kontroli; Otodom i OLX blokowały klienta Playwright HTTP 403, wcześniejsze odczyty właściwymi fetcherami potwierdziły działanie lokalizacji. Te błędy są raportowane, nie zamieniane na zero ofert.
- [x] Naprawiono również format paginacji Nieruchomości-online oraz użycie dedykowanego statycznego fetchera Gratki (obsługa jej błędów TLS na Windows).
- [x] Końcowy kod przygotowany do publikacji na `main`; build Docker uruchomiony lokalnie na 8080, kontrola zmian bez błędów whitespace.
- Ograniczenia opisane w instrukcji: Adresowo nie udostępnia Wesołej w katalogu Warszawy; lokalne przedziały ceny/pokoi portali mogą być szersze niż zadane minimum. Istniejące oferty nie są usuwane po wyborze dzielnic.

## Wygląd podsumowania kredytu (2026-09-09)

- Zakres: dopasowanie sekcji „Kredyt i efekt nadpłat” do pozostałych paneli, bez zmiany obliczeń.
- [x] Nagłówek i kompaktowe dane wejściowe, tabela z wyróżnioną kolumną po nadpłatach i łączną spłatą, wspólny panel oszczędności oraz dyskretna stopka.
- [x] Build Docker poprawny, wdrożono na 8080. Chromium 1440/1280/390/320 px w jasnym i ciemnym motywie: bez przepełnienia strony i komórek kwot, wartości zachowane, pojedyncze podsumowanie oszczędności. Obejrzano zrzuty desktop/mobile.
- Pozostała praca w tym zakresie: brak. Zmiana wyłącznie prezentacji; obliczenia bez zmian.

## Mobilne zamykanie oferty i układ Kredytu (2026-09-09)

- Zakres: usunięcie szerokiego tła przy X i kolizji z zakładkami, formularz kredytu na górze w poziomie, domyślne zwolnienie PCC, jedno podsumowanie spłaty i usunięcie opłaty konta/karty.
- [x] X ma przezroczystą otoczkę 44 px; zakładki rezerwują miejsce po prawej. Formularz kredytu przeniesiono nad koszty, z poziomymi polami na desktopie i siatką mobilną. Jedno porównanie spłaty zastąpiło powtarzające się podsumowania; usunięto opłatę konta/karty również z obliczeń.
- [x] Zwolnienie PCC domyślnie aktywne dla nowych ustawień, zapisane decyzje zachowane. Instrukcja obsługi zaktualizowana.
- [x] Testy frontendu i kompilacja poprawne. Chromium 1440/1280/390: formularz na górze, domyślne PCC i zmiana jego wartości, zapamiętanie decyzji, brak przepełnienia; X i cztery zakładki klikalne bez nakładania. Obejrzane zrzuty desktop/mobile.

## Brakujący moduł po wdrożeniu (2026-09-09)

- [x] Zidentyfikowano fallback Nginx zwracający index.html dla brakujących plików assets. Dodano 404 dla brakujących zasobów i rewalidację cache.
- [x] Globalna obsługa błędów renderowania: przy błędzie modułu jedna automatyczna próba odświeżenia z blokadą pętli przez 60 sekund. Przy braku sieci, blokadzie storage lub kolejnym błędzie widoczny przycisk ponowienia zamiast pustego widoku.
- [x] 78 testów frontendu, w tym regresje błędów importu Chromium/WebKit, limitu odświeżeń, offline i niedostępnego storage.
- [x] Docker wdrożony na 8080. Chromium: celowo zwrócony HTML za moduł SettingsDialog powoduje jedno odświeżenie; ponowna awaria pokazuje przycisk bez pętli; ręczne ponowienie po przywróceniu modułu otwiera ustawienia. Brakujący asset zwraca 404, HTML ma no-cache. Obejrzano widok błędu na telefonie.
- [x] Końcowa kontrola kalkulatora i przycisku X na 640/390 px: domyślne PCC, zapis wyboru, komplet klikalnych zakładek i brak przepełnienia.
- Zakres synchronizacji z GitHub: komplet powyższych zmian oraz wcześniejsza regresja tarasu; bez plików lokalnych i danych użytkownika.
- Pozostała praca funkcjonalna w tym zakresie: brak. Stare karty sprzed wdrożenia ochrony wymagają jednego ręcznego odświeżenia, aby pobrać tę poprawkę.

## Podświetlanie „mieszkanie posiada taras” (2026-09-09)

- [x] Przyczyna: wzorzec negacji dopasowywał końcówkę „nie” w słowie „mieszkanie”, tworząc fragment „nie posiada taras”. Dodano granicę słowa do negacji udogodnień i miejsc postojowych.
- [x] Dodano regresje dla tarasu, balkonu, garażu i miejsca postojowego oraz prawdziwych negacji, wielkich liter i zachowania pełnego tekstu.
- [x] 76 testów frontendu przeszło, build Docker i wdrożenie na 8080 poprawne. Chromium 1440/1280/390 z kontrolowanym opisem: taras pozytywny, prawdziwe „nie posiada garażu” negatywne, brak przepełnienia. Bez zmian danych ofert.
- Pozostała praca w tym zakresie: brak.

## Synchronizacja kodu z GitHub (2026-09-09)

- Zakres: commit i push bieżących poprawek na `origin/main`.
- [x] Zweryfikowano zakres: interfejs Aktualizacji, przywracanie przewinięcia, reguła duplikatów, regresja PostgreSQL oraz dokumentacja i zasady pracy.
- [x] Weryfikacja funkcjonalna opisana poniżej: testy API/frontendu, PostgreSQL, build i kontrola UI. Pliki lokalne, konfiguracja prywatna i dane nie są częścią commita.
- Pozostałe prace funkcjonalne: wyłącznie wskazana poniżej obserwacja Safari.

## Wyjaśnienie trwałości rozłączenia duplikatów (2026-09-09)

- [x] Sprawdzono rozłączanie i oba automaty łączenia: rozłączenie zapisuje `different_listing` względem wszystkich pozostałych członków grupy; import i skan pomijają odrzucone pary, również przy progu 25 słów.
- Weryfikacja: odczyt implementacji, bez zmian danych. Wykluczenie dotyczy konkretnych identyfikatorów ofert; nowy rekord ogłoszenia nie dziedziczy go automatycznie. Pozostała praca w zakresie odpowiedzi: brak.

## Aktualizacja, powrót do karty i duplikaty (2026-09-09)

- Zakres: ciaśniejszy ekran Aktualizacji, weryfikacja utraty ogłoszenia/przewinięcia po powrocie do Safari, wskazana para duplikatów i próg 25 słów.
- [x] Dodano do AGENTS zasadę krótkich, celowanych odczytów i ograniczania logów narzędzi.
- [x] Aktualizacja: status portali w automatycznym odświeżaniu, usunięte odziedziczone marginesy paneli 32 px, odstępy między sekcjami 10 px, ciaśniejsze kroki i nagłówek kolejki na desktopie i telefonie.
- [x] Odtworzono utratę przewinięcia po przeładowaniu karty (1800 → 0). Przywracanie czeka na dane i lazy widok; fokus okna ładowania nie przewija strony. Po poprawce 1800 → 1800.
- [x] Chromium: powrót z innej karty i przeładowanie z otwartą ofertą na drugiej stronie zachowują ofertę, stronę i przewinięcie. Nie potwierdzono samoczynnego zamknięcia ogłoszenia; fizyczny iPhone/Safari niedostępny.
- [x] Para 3755419e-b80f-4fae-84be-7ac9bf8b3ff3 / 8d807881-8f0d-4665-972a-4a3896a81577: wspólne 65 słów, oba Otodom. Przyczyną była blokada jednego portalu. Połączono transakcyjnie wskazaną parę; usunięto blokadę dla reguły prefiksu w imporcie i skanowaniu, próg 25 słów. Odrzucone pary nadal pomijane.
- [x] Weryfikacja: 130 testów API i 75 frontendu, typecheck/build; dodatkowa regresja PostgreSQL na tabelach tymczasowych: 24 słowa nie łączą, 25 łączy ten sam portal, ponowienie nie dubluje grupy.
- [x] Chromium 1440/1280/390: odstępy przed i po krokach 10 px, status we wspólnej sekcji, brak przepełnienia i błędów JS; obejrzane zrzuty desktop/mobile. Wdrożono Docker na 8080, istniejąca baza zachowana.
- Pozostałe: potwierdzenie zgłoszonego zamykania ogłoszenia na fizycznym Safari; nie odtworzono w dostępnej przeglądarce. Nie uruchamiano masowego łączenia całej bazy.

## Uproszczenie szczegółów i wyszukiwania (2026-09-09)

- [x] Szczegóły oferty: poprawna etykieta, działka na dole, telefon w notatkach, bez celu negocjacji w przeglądzie i bez sekcji przygotowania do rozmowy.
- [x] Mapa pod opisem na telefonie, mniejsze odstępy opisu, bez powtórzenia raty w opisie oceny.
- [x] Wyszukiwanie po ulicy i jej odmianach; estetyczne dropdowny filtrów/sortowania; usunięty powtórzony checkbox ulubionych.
- [x] Gabinet usunięty z punktacji i zasad, z regresją dla synonimów.
- [x] Punktacja: zakup do 7% ponad limit −5, ponad 7% −15; cena/m² przy limicie +10, proporcjonalnie do +20 przy 25% obniżce, przekroczenia −5/−10. Drugie piętro +2; nieznany stan wykończenia 0. Jasny opis prowizji.
- [x] Metro powyżej 150% limitu −3, metraż ponad 5 m² poza zakresem −3, dojazd ponad 18 km lub bez danych −5 (stałe maksimum 12). Południe jednostronne +4; E/W dwustronne premia +10, łącznie 20. Parking +8 i osobna kara za brak garażu zachowane zgodnie z potwierdzeniem użytkownika.
- [x] Tabela oceny: trzy kolumny, punkty z maksimum w nawiasie, krótkie powody, wiek w dniach, przedział dojazdu i raty. Bez słowa „dalej” w zasadach.
- [x] Podświetlanie piętra: „Liczba pokoi: 3 Piętro: 1/7” zaznacza właściwe piętro, bez przechwytywania liczby pokoi. Regresje z dwukropkiem, bez niego i w dwóch liniach.
- [x] Typecheck poprawny; 130 testów API, 75 testów frontendu oraz osobno integracja PostgreSQL na tabelach tymczasowych (wyszukiwanie ulic/odmian, statystyki, duplikaty). Standardowy zestaw pomija integrację bez TEST_DATABASE_URL.
- [x] Chromium 1440/1280/390: szczegóły, notatki, trzy kolumny oceny, mapa pod opisem na telefonie, działka na dole, dropdowny/klawiatura i filtr ulicy. Zero błędów JS/HTTP 500 i przepełnienia panelu. Obejrzane zrzuty tabeli mobilnej i dropdownu desktopowego.
- [x] Końcowy build i wdrożenie obejmują poprawkę podświetlania. API zdrowe, obecna baza zachowana; ponowna kontrola UI na 1440/1280/390 bez błędów. Zmiany przygotowane do synchronizacji z repozytorium.

## Kafelki i widoczność filtrów (2026-09-09)

- [x] Parter jako 0 / liczba pięter, metraż dzielony z rokiem budowy; brak roku oznaczony kreską.
- [x] Wyraźniejsze przyciski Ulubione / Wszystkie / Tylko ukryte: ikony, wspólna ramka, wypełnienie aktywnego wyboru, aria-pressed, focus i kontrast w obu motywach.
- [x] Typecheck i build Docker poprawne, wdrożenie na 8080. Chromium 1440/1280/390: sprawdzone kafelki i wszystkie trzy przełączniki, zero błędów JS/przepełnienia; obejrzane zrzuty jasnego i ciemnego motywu. Baza zachowana.

## Jakość danych i statystyki — P1 (2026-09-08)

- [x] Adres: odcięcie narracji i normalizacja odmiany ulicy bez utraty numeru; zgłoszona oferta poprawiona w bazie i sprawdzona w API/UI. Kopia przed zmianą.
- [x] Braki z potwierdzonych duplikatów uzupełniane także po późniejszej zmianie danych źródłowych. Sprzeczne liczby nie są dziedziczone; współrzędne tylko jako jedna zgodna para. Przeliczenie PLN/m² po odzyskaniu metrażu; brak pustych zapisów.
- [x] Gratka: poprawiona granica głównej treści (CSS nie kończy oferty), tabela, wyróżnione parametry i galeria; warianty piętro 3/7, parter/5, parter z 4. Każdy oparty na zanonimizowanym fragmencie archiwum i regresji.
- [x] OLX: parametry bieżącego `ad.ad`, oddzielna cena ofertowa i PLN/m², piętro, mapa, status; odtworzone 121 archiwalnych ofert: 121 cen/metraży/pokoi/lokalizacji/galerii, 115 pięter. Brak aktywnej próbki OLX — weryfikacja dotyczy archiwum.
- [x] Domiporta/Nieruchomości-online: współrzędne z JSON-LD, mikroformatów z przecinkami i własnej mapy portalu; brak łączenia niepełnych par lub pobierania punktów rekomendacji. Regresje na rzeczywistych fragmentach.
- [x] Statystyki: dzielnice i poddzielnice normalizowane przed agregacją, również w sygnałach obniżek; 19 unikalnych grup. Frontend nie uśrednia median aliasów. Segmenty mają liczebność, próg 10 ofert z ceną, medianę i kwartyle 25–75%; małe próby nie uczestniczą w porównaniu/rankingu cen dzielnic.
- [x] Kafelek Pokoje podzielony z Piętrem. „Porównaj” usunięte z kart dashboardu i pozostawione w szczegółach; usunięte nieużywane style przycisku.
- [x] Naprawa istniejących danych bez pobierania z internetu: 697 uzupełnień z archiwum (536 Gratka, 98 Domiporta, 63 Nieruchomości-online) i 156 uzupełnień rekordów z grup duplikatów w kolejnych transakcjach, w tym 14 brakujących lat budowy. Kopie pól przed zapisami w ignorowanym storage.
- [x] Kontrola bazy po naprawie: 0 brakujących pięter w 1473 aktywnych rekordach Gratki; 0 niespójnych cen za m². Pozostałe współrzędne: 1 Domiporta i 2 Nieruchomości-online — archiwum nie zawiera punktu właściwej oferty (w dwóch są tylko inne oferty rekomendowane).
- [x] Testy jednostkowe API/frontendu, dodatkowy test PostgreSQL na tabelach tymczasowych (mediany/kwartyle po scaleniu aliasów, parter, konflikty duplikatów, ceny), typecheck i build. Nowe warianty Gratki sprawdzone osobną regresją po pełnym zestawie.
- [x] Chromium 1440/1280/390: brak przycisku porównania na kartach, dodanie ze szczegółów działa, poprawny adres i kafelek piętra, segmenty z kwartylami; zero błędów JS/HTTP 500 i przepełnienia statystyk. Obejrzane zrzuty telefonu i desktopu.
- [x] Końcowe wdrożenie po ostatnim wariancie Gratki: API zdrowe, istniejąca baza zachowana. Powtórzona kontrola UI na 1440/1280/390, zero błędów i przepełnienia. Kod gotowy do synchronizacji z repozytorium.
- Instrukcje: [naprawa danych i regresje](guides/data-repair.md), [obsługa aplikacji](guides/application.md).

## Pełny audyt i usprawnienia (2026-09-08)

- [x] Audyt ośmiu widoków, aktualizacji, map/porównania/statystyk i responsywności; [raport z priorytetami](audit-2026-09-08.md).
- [x] Przegląd konfiguracji, bieżących Markdownów, zależności, żądań i pozostałości kodu; poprawione instrukcje Docker/LAN/logowania i odwołania do lokalnych artefaktów. 18 Markdownów, brak zepsutych lokalnych linków.
- [x] Audyt kompletności 8436 aktywnych rekordów z siedmiu portali, bez aktywnej próbki OLX. Otodom `ground_floor` poprawione w parserze i odczycie istniejących snapshotów. Pozostałe braki opisane per portal.
- [x] Naprawa globalnej niespójności PLN/m²: zapis `price_only` i odczyt. Backup + transakcja poprawiły 1057 pochodnych wartości, bez zmiany ceny, metrażu i historii.
- [x] Aktualna cena po rozmowie z oznaczeniem „Cena po negocjacjach”, zachowaną ceną portalową, filtrami/sortowaniem, finansowaniem, mapą i porównaniem. Cel negocjacji jest osobną planowaną kwotą. Sukces/błąd zapisu widoczny w UI.
- [x] Blat: granit 8, konglomerat/spiek 7, drewno/naturalny dąb 5; najwyższa premia raz. Synonimy mebli na wymiar i kabin prysznicowych, negacje i imitacje w testach.
- [x] Fraza „BEZPOŚREDNIO OD WŁAŚCICIELI – BRAK PROWIZJI” oraz warianty zero/0 %/zerowa prowizja nie uruchamiają przeciwnej etykiety ani kary. Testy regresji.
- [x] Ochrona ścieżek mediów, asynchroniczne wyszukiwanie zdjęć, mniej pobrań galerii i zbędnych żądań startowych; kompaktowy pierwszy ekran, działające przewijanie i przyciski porównania.
- [x] Opcjonalne lokalne logowanie email/hasło, sesje, cookies, limit prób, kontrola Origin i walidacja URL importu. Domyślnie wyłączone; współdzielona baza, bez zewnętrznych integracji.
- [x] Docker Watch z zachowaniem lokalnego override; sprawdzona synchronizacja Vite i API z restartem serwisu na osobnej pustej bazie/porcie. Poprawione uprawnienia katalogu tymczasowego Vite. PostgreSQL nie jest restartowany przy zmianie kodu.
- [x] 117 testów API i 70 frontendu, build monorepo. Npm audit: 0 podatności zależności npm. Próba ceny po rozmowie na rzeczywistym PostgreSQL (szczegóły, filtry ceny i PLN/m², mapa), wszystkie próbne zapisy wycofane.
- [x] Chromium: osiem widoków 1440/1280/390 px, zero błędów JS i przepełnienia, wybór porównania zachowany po następnej stronie. Login/błędne hasło/logout, ochrona API, HttpOnly/SameSite i link do oferty sprawdzone na 1440/390 px; konta testowe tylko w pamięci.
- [x] Końcowe wdrożenie na 8080 zachowuje dotychczasową bazę/storage. Powtórzony przegląd 8 tras na 3 rozmiarach; zgłoszone oferty mają poprawne ceny i prowizję. Końcowa naprawa uzupełniła 119 wartości powstałych przed wdrożeniem, z osobnym backupem: 0 niespójnych PLN/m² w 12 321 rekordach.
- [x] Końcowe sprawdzenie działających zabezpieczeń: błędny URL importu odrzucony, ścieżki spoza mediów nie ujawniają plików; logowanie i wylogowanie na finalnym buildzie, ciemny motyw 390 px. Formatowanie i `git diff --check` poprawne.

### Kolejna iteracja — plan po audycie

- [ ] P0 przed publikacją: włączyć logowanie i HTTPS, ustawić APP_ORIGIN; konto obecnie daje pełną edycję wspólnej bazy.
- [ ] P1 bezpieczeństwo: pełna ochrona przed SSRF dla przekierowań/DNS/zdjęć; naprawa łańcucha certyfikatów i usunięcie obejść weryfikacji TLS; walidacja wszystkich payloadów API.
- [ ] P1 udostępnianie: rola tylko do odczytu dla rodziny i jawnie zaufane proxy dla limitów logowania.
- [ ] P1 wydajność: profil SQL/tekstu/mediów dla `dream_desc`, jeden zbiorczy status portali, wolniejsze odpytywanie pustej kolejki.
- [x] P1 dane: piętro Gratki na archiwalnym HTML, pokrycie parsera OLX, brakujące współrzędne Domiporta/Nieruchomości-online. Szczegóły i pozostałe braki w sekcji P1 powyżej.
- [x] P1 statystyki: normalizacja dzielnic przed agregacją; usunięte uśrednianie median aliasów w frontendzie. Minimalne próby i kwartyle dla segmentów.
- [ ] P2 UX: mniej oznaczeń na zdjęciach, krótsza Aktualizacja, RCN w opcjonalnym imporcie, utrwalanie porównania po odświeżeniu, trzy stany cech (tak/nie/brak danych).
- [ ] P2 dostępność: Escape po pełnym otwarciu szczegółów (obecnie obsługiwany przy ładowaniu i w galerii), focus trap i powrót fokusu; sprawdzić współpracę z pełnym ekranem mapy/zdjęć.
- [ ] P2 porządek: usunąć martwe stany kontrolera importów i pozostałe typy wycofanego rankingu/RCN dopiero po kontroli zależności; utrzymywane odtwarzanie granic MSI zamiast lokalnego skryptu.
- [ ] P2 jakość analizy: zbiór pozytywnych i negatywnych przykładów opisów; fornir/laminat/lite drewno, zamontowane vs przygotowane instalacje, status prawny parkingu.

## HTTP 500 dashboard po podłączeniu istniejącej bazy do Dockera (2026-09-08)

- [x] Logi potwierdzają wyczerpanie puli połączeń przy równoległym pobieraniu RCN dla dashboardu i listy; błędy także w statusie kolejki.
- [x] Zgodnie z doprecyzowaniem użytkownika usunięto automatyczne porównania RCN z dashboardu, listy i szczegółów ofert, zamiast ograniczać ich równoległość. Usunięto zapytania benchmarku i pobliskich transakcji oraz sekcję w szczegółach. Zapisane dane/import RCN pozostają.
- [x] 110 testów API i build monorepo przechodzą. Rozszerzona regresja na 3000 ofertach potwierdza zero zapytań RCN także podczas pobierania dashboardu i szczegółów.
- [x] Kontenery przebudowane i uruchomione. Równoległe dashboard/lista/ustawienia/alerty/region: HTTP 200. Szczegóły: HTTP 200, 10 zdjęć, brak porównania RCN. Pełne otwarcie strony w Chromium 1440/1280/390: 30 kart ofert, zero HTTP 500, błędów JS i przepełnienia; obejrzany zrzut laptopa.
- Pozostały temat wydajności: pierwszy odczyt `dream_desc` w tej konfiguracji trwał około 24 s, dashboard około 8,7 s przy równoległym obciążeniu. Nie jest to już oczekiwanie na RCN. Naprawa zgłoszonego HTTP 500 zakończona.

## Przywrócenie dostępu do dotychczasowych danych (2026-09-08)

- [x] Zakres: wyjaśnienie pustego localhost po uruchomieniu osobnej kopii Docker i przywrócenie aplikacji z lokalnymi danymi.
- [x] Odczyt PostgreSQL na localhost:5432: baza `mieszkania` zawiera 12 319 rekordów ofert. Porty 5173/3001 nie działały; 8080 odpowiadał z osobną bazą Docker.
- [x] Na wyraźną prośbę użytkownika podłączono aplikację Docker na 8080 do istniejącego PostgreSQL Windows przez `host.docker.internal` i istniejącego katalogu `storage`. Lokalny `compose.override.yaml` jest ignorowany przez Git i automatycznie używany przy zwykłym `docker compose up`.
- [x] Zatrzymano dodatkowy proces `npm run dev`, aby nie działały dwie automatyzacje. Bez kopiowania, kasowania ani migracji dotychczasowej bazy.
- [x] HTTP 200 z `/api/listings`: 3077 ofert w bieżącym domyślnym zakresie, 30 na pierwszej stronie. Sprawdzono zdjęcie i odczyt ustawień przez port 8080. Brak dalszych prac w zakresie przywrócenia danych.

## Kontrola po restarcie i push (2026-09-08)

- [x] Zakres: sprawdzenie gotowości Dockera po restarcie oraz publikacja bieżących zmian kodu na prośbę użytkownika.
- [x] WSL 2 i docker-desktop działają; Docker Engine 29.7.2 odpowiada, Compose 5.5.1 dostępny. `docker compose config --quiet` przechodzi. Rozszerzenia VS Code nie są wymagane.
- [x] Poprawiono błędne separatory poleceń w Dockerfile; dodano instrukcję Compose i poprawiono README.
- [x] Poprawiono brak `tsconfig.base.json` w obrazie, niepełne dane testu, regresję parteru po wzmiance o garażu oraz przekazywanie indeksu `map` jako funkcji zapytania Overpass.
- [x] Weryfikacja: 110 testów API i 67 frontendu; build całego monorepo wewnątrz obrazu Linux. Trzy kontenery healthy, HTTP 200 dla strony/API, świeża baza bez ofert i adresów pracy.
- [x] Osobny projekt `mieszkania-check`, port 18080, automatyczne importy wyłączone. Znaczniki w PostgreSQL i storage przetrwały `--force-recreate`. Lokalna baza Windows i lokalne storage nie są podpięte do Compose.
- [x] Chromium 1440/1280/390 px: bez błędów JS i przepełnienia strony; obejrzany mobilny zrzut. Aktualizacja instrukcji startu i punktacji; przygotowany zakres commitu obejmuje bieżące zmiany aplikacji i Docker, bez danych lokalnych.
- Dalszy temat: dostęp taty przez internet. Wyjaśniono darmowy Quick Tunnel bez domeny; aplikacja nie ma logowania, przed publikacją potrzebna ochrona dostępu. Tunelu nie uruchamiano.
- [x] Na prośbę użytkownika dodano dostęp Compose po lokalnym IP (port 8080, konfigurowalny adres nasłuchu) i instrukcję działania w tle; uruchomienie używa osobnej bazy, bez migracji lokalnych ofert.

## Diagnostyka startu Dockera (2026-09-08)

- [x] Sprawdzono status poza sandboxem: WSL nie jest zainstalowany, HypervisorPresent=False. Użytkownik potwierdza włączoną wirtualizację w Menedżerze zadań.
- [x] Przekazano instrukcję instalacji WSL bez dodatkowej dystrybucji i restartu; bez zmian BIOS ani konfiguracji systemowej przez agenta.
- [x] Po restarcie uruchomiono Compose na osobnej bazie i wolumenach; wyniki w sekcji powyżej.

## Kategorie zasad punktacji i publikacja zmian (2026-09-08)

- [x] Panel zasad podzielony na Koszty, Lokalizację, Układ, Budynek i Wykończenie; przełączniki z ikonami, karty kryteriów i oznaczenia punktów bieżącej oferty. Panel umieszczony nad tabelą.
- [x] Playwright: wszystkie kategorie zawierają dokładnie raz każde kryterium; przełączanie i brak przepełnienia na 1440/1280/390 px. Obejrzane zrzuty laptop/telefon.
- [x] Pełne testy: 108 API + 64 frontend, bez błędów. Build przechodzi. Przygotowany zakres commitu: całość zmian punktacji z tej sesji, odczyt pól Otodom, usunięcie weights i zakładka Ocena. Wysyłka do origin/main zgodnie z poleceniem użytkownika; bez storage, .env i .local.

## Wynajem co najmniej dwóch miejsc parkingowych (2026-09-08)

- [x] Zakres i implementacja: dodatkowe −5 pkt za wynajem/dzierżawę lub miesięczny koszt co najmniej dwóch miejsc; zachowane +5 za liczbę miejsc.
- [x] Osobny wiersz i zasada w zakładce Ocena; dokumentacja oraz test cytatu użytkownika, odmian, negacji i ceny zakupu. Układ tabeli pozostaje responsywny.
- [x] Weryfikacja: 13 testów punktacji, pełny zestaw API/frontend, build i formatowanie poprawne.

## Zakładka Ocena, finansowanie i dane Otodom (2026-09-08)

- [x] Usunięte nieużywane weights/maxWeightTotal z typu, domyślnych ustawień i walidacji; migracja starych zapisów przy odczycie zachowuje pozostałe preferencje.
- [x] Nowe punkty: brak balkonu −8 przy włączonej preferencji, brak roku −3, prysznic +3, brak kwoty czynszu −2, najwyższe piętro dodatkowe +3.
- [x] Rata uwzględnia zapisany wkład, całkowitą cenę nabycia oraz założenia podglądu 5,8%/360 rat. Ponad 7500 zł −10; poniżej liniowe 0–10 pkt. Cache uwzględnia finansowanie.
- [x] Wspólne obliczenia zwracają pełne rozbicie z zasadami; czwarta zakładka Ocena i przycisk zasad, tabela przewijana lokalnie na telefonie.
- [x] Otodom: odczyt stanu wykończenia i czynszu z siatki pól; strukturalne cechy dostępne przed globalnym sortowaniem i w szczegółach. Naprawiony odczyt metrażu z kropką dziesiętną.
- [x] Testy nowych reguł, sumy tabeli, zależności od wkładu, migracji ustawień i pól Otodom. Pełny zestaw testów przeszedł; końcowa weryfikacja zachowanych testów ustawień i typów poniżej.
- [x] Playwright: zakładka, rozwijanie zasad i brak przepełnienia dla 1440/1280/390 px; usunięte 4 px przepełnienia starego mobilnego paska zamknięcia. Obejrzane zrzuty laptop/telefon.
- [x] Końcowy build przechodzi; zachowane wcześniejsze testy ustawień i nowy test migracji (5/5). Playwright ponownie przechodzi dla 1440/1280/390 px po ustawieniu mobilnych zakładek 2×2.
- [x] Lokalna baza/API i kopia family-settings nie zawierają już weights/maxWeightTotal. Ranking HTTP 200 i zgodność wyników API ze wspólnym algorytmem (pierwszy odczyt około 7,1 s). Kontrola diff bez błędów. Brak pozostałych prac w tym zakresie.

## Materiały, stolarka, parking i stan deweloperski (2026-09-08)

- [x] Zakres: blaty ze spieku/granitu/konglomeratu +8, deska dębowa w premii drewnianej podłogi +6, co najmniej dwa miejsca parkingowe +5, stolarka na wymiar +5.
- [x] Wspólne rozpoznawanie odmian w opisach, deduplikacja premii i sprawdzenia negacji/imitacji; progi cenowe zastępują −10 za stan do wykończenia.
- [x] Dokumentacja progów i granic. Zmiana dotyczy obliczeń, bez zmian układu PC/laptop/mobile.
- [x] Weryfikacja: 11 testów punktacji i sortowania przechodzi, w tym nowe odmiany, negacje/imitacje i wszystkie granice progów; pełny build z kontrolą typów, Prettier i git diff --check poprawne. Brak dalszych prac w tym zakresie.

## Wyjaśnienie punktacji wymarzonego mieszkania (2026-09-08)

- [x] Zakres: odczyt i wyjaśnienie aktualnych wag, progów, premii i kar bez zmiany algorytmu.
- [x] Weryfikacja: porównano obliczenia API (`listing-repository.ts`) i frontendu (`dream-profile.ts`); testów nie uruchamiano, ponieważ zadanie dotyczy wyjaśnienia kodu.
- [x] Ustalono, że wagi są zapisane w kodzie, a wynik normalizowany przez zmienną sumę punktów; osobne ustawienia `weights` nie sterują tym wynikiem.
- [x] Poprawiono rozbieżność API/frontend, tolerancję metrażu, respektowanie minimum pokoi, nakładające się premie tekstowe i ograniczenie wyniku do 100%.

## Zmiana punktacji wymarzonego mieszkania (2026-09-08)

- [x] Nowe punkty za komórkę, klimatyzację, podłogę, garderobę, ofertę prywatną i prowizję; 3 pokoje od 75 m² +4 pkt, 4 pokoje pozostają ideałem.
- [x] Nowe przedziały obniżek i wieku oferty; wspólny algorytm w shared, historia cen dostępna przed sortowaniem i stronicowaniem, cache zależny od zdarzenia cenowego i przedziału wieku.
- [x] Przewodnik z progami i zasadami. Zmiana frontendu dotyczy wyłącznie obliczeń; układ PC/laptop/mobile bez zmian.
- [x] Weryfikacja: pełne `npm.cmd test` bez błędów (58 testów frontendu, w tym 7 nowych); regresja API obejmuje zmianę kolejności po obniżce i zgodność ze wspólnym wynikiem. `npm.cmd run build` przechodzi; poprawiono błędną wartość stanu wykończenia w nowym teście wykrytą przez TypeScript.
- [x] Pozostała kontrola: formatowanie zmienionych plików i `git diff --check`; brak dalszych prac w tym zakresie.

## Reorganizacja aplikacji

- [x] Wydzielone komponenty, funkcje pomocnicze, strony i kontroler importów; usunięte martwe widoki i funkcje.
- [x] Routing zakładek, wstecz/dalej, bezpośrednie linki i lazy loading widoków.
- [x] API podzielone na trasy, kolektory, zadania w tle oraz domeny usług.
- [x] Usunięty Docker i martwy kod seedów/ocen; przygotowanie lokalnej konfiguracji, pakietu i bazy.
- [x] Przepisane README i dokumentacja: guides, architecture, reference, archive.
- [x] Końcowe porządki, testy, formatowanie, kontrola startu z czystej kopii i przegląd UI.
- [x] Style podzielone na 20 nazwanych modułów z zachowaną kolejnością kaskady; przygotowanie Chromium dla kolektorów.

## Weryfikacja bieżąca

- `npm test`: 97 testów API i 39 frontendu, wszystkie przeszły.
- `npm run build`: cały monorepo przechodzi kompilację i kontrolę typów.
- `npm run format:check`: poprawny format; `git diff --check`: bez błędów.
- `npm audit`: 0 podatności po zgodnych aktualizacjach Fastify, fast-uri i nanoid.
- Czysta kopia bez `.env`, `storage`, buildów i `node_modules`: `npm install --prefer-offline --no-audit` oraz `npm run dev` działają; inicjalizacja osobnej pustej bazy, proxy API 200, zero ofert i zero adresów pracy. Chromium dostępne z lokalnego cache.
- Playwright: 8 tras na obu instalacjach, szerokości 1440/1280/390 px, bez poziomego przepełnienia i błędów JavaScript; odświeżenie tras, 404, wstecz/dalej, szczegóły oferty, galeria i ustawienia.
- API zachowuje 100 tras; usunięty wyłącznie nieużywany `/api/roadmap`.
- Główny pakiet JS około 305 kB (96 kB gzip); mapy, wykresy i widoki są osobnymi pakietami ładowanymi na żądanie. To pomiar rozmiaru, nie obietnica określonego czasu ładowania.
- Środowisko nadal wymaga lokalnego PostgreSQL; npm przygotowuje bazę i Chromium, ale nie instaluje serwera bazy.

## Dalsze tematy

- Zbadać potencjalnie wymieszaną historię dawnych kolizji ID; bieżące identyfikatory są naprawione.
- Zweryfikować historyczne podejrzane dopasowania duplikatów przed zmianą grup.
- Sprawdzić mapy i galerie na fizycznym telefonie oraz obserwować długie partie importu.

Poprzednie ustalenia i wyniki: [archiwum sesji](archive/sessions-through-2026-09-07.md).
Nie powtarzać wykonanych migracji tylko w celu testowania.

## Porównanie, import startowy i instrukcje

- [x] Porównanie jako tabela ze zdjęciami i równymi wierszami; przyciski wyboru na kartach, zachowanie wyboru po paginacji i filtrach.
- [x] Powrót z importu, pobranie/odświeżenie ulic, stan pustego/gotowego katalogu oraz komunikaty powodzenia i błędu.
- [x] AGENTS uzupełniony o aktualny układ plików, dokumentację i reguły UI. Instrukcje startu, obsługi i LAN zgodne z widokami; AGENTS pozostaje w root dla automatycznego wykrywania.

- [x] Użytkownik doprecyzował IP, nie ID. Znaleziono żądania do localhost:3001 przy wejściu przez LAN; dodano wybór proxy i testy regresji.

### Weryfikacja porównania, importu i LAN

- 97 testów API i 43 frontendu przeszły; build całego monorepo poprawny.
- Playwright 1440/1280/390 px: pięć ofert, usuwanie, jasny/ciemny motyw, brak przepełnienia strony; ręczna kontrola zrzutów ekranu.
- Pięć wybranych ofert zachowane po przejściu na następną stronę listy. Przejście między zakładkami przewija na początek widoku.
- Import ulic: rzeczywisty odczyt statusu z lokalnej bazy; stany pusty/gotowy, sukces, błąd i ponowienie sprawdzone z kontrolowanymi odpowiedziami API. Bez uruchamiania masowego importu danych użytkownika.
- LAN: start i status ulic działają przy zablokowanych żądaniach do localhost; zero żądań do loopback z adresu LAN. Sprawdzone także kopiowanie linku przez HTTP i komunikat brakującej oferty.
- Lokalna baza, ustawienia i adresy użytkownika nie są częścią zmian w Git.

## Opisy ofert, otwieranie i preferencje

- [x] Wspólna interpretacja pięter dla importu i istniejących ofert; parter po wzmiance o garażu nie znika. Odmowa współpracy z pośrednikami oznacza sprzedaż bezpośrednią.
- [x] Pytania wynikające z konkretnego opisu, z cytatem i uzasadnieniem; brak pytań o najemców na podstawie komórki lokatorskiej.
- [x] Zamknięcie podczas ładowania anuluje żądania, także analizy i duplikatów; brak spóźnionego otwarcia. Obsługa szybkiego Wstecz/Dalej.
- [x] „Głośność: umiarkowanie ciche” i głośniki nie są oznaczane jako hałas; negacja ma granicę słowa.
- [x] Wkład własny w preferencjach wspólny dla kart, szczegółów i kalkulatora; pozostałe parametry symulacji zapamiętane w przeglądarce.
- [x] Osiem portali korzysta z miasta zapisanego w zakresie ofert; zmiana przez preferencje.
- [x] Ciemne tło otoczek pól w preferencjach zamiast półprzezroczystej bieli.
- [x] 102 testy API i 48 frontendu przeszły. Build monorepo poprawny.
- [x] Playwright: preferencje 1440/1280/390 px, zapis wkładu i miasto w ośmiu żądaniach (mock API, bez zmiany osobistych ustawień); parametry kalkulatora po odświeżeniu. Kontrola ciemnego motywu i braku przepełnienia.
- [x] Testy szybkiego otwierania/zamykania i anulowania żądań na 1440/390 px; rzeczywista oferta przez LAN pokazuje Parter / 3, Wstecz/Dalej działa.
- Pozostała praca w tym zakresie: brak.

## HTTP 500 podczas ładowania mieszkań

- [x] Odtworzono błąd `dream_desc` na 2978 ofertach: timeout puli PostgreSQL w `getRcnBenchmark` przy tysiącach równoległych zapytań.
- [x] Dopasowanie liczone dla wszystkich kandydatów, a RCN, zdjęcia i pozostałe dane pobierane dopiero dla wybranej strony.
- [x] Wszystkie siedem sortowań zwraca HTTP 200; `dream_desc` na lokalnych 2978 ofertach około 4,6 s zamiast HTTP 500 po około 24 s.
- [x] Playwright przez LAN: start z zapisanym `dream_desc`, dwie strony po 30 ofert, stabilna kolejność i brak powtórzeń. Zero żądań importu/aktualizacji; RCN jest wyłącznie odczytywane z lokalnej bazy.
- [x] 103 testy API i build API poprawne; regresja na 3000 ofertach potwierdza odczyt zdjęć i RCN wyłącznie dla wybranej strony.
- Pozostała praca w tym zakresie: brak.

## Filtry statystyk, gesty i dopasowanie — 2026-09-08

- [x] Wpisane i zastosowane filtry statystyk oraz okres zapisane w localStorage; przywracane po odświeżeniu i ponownym otwarciu.
- [x] Scroll oraz pinch na mapie szczegółów; pełny ekran mobilny przez stabilny portal, bez utraty gestów i instancji mapy. Poprawione warstwy przycisków.
- [x] Zdjęcia: pinch 1–5×, przesuwanie powiększonego zdjęcia, dwuklik reset/zoom, przewijanie zdjęć przy skali 1; dopasowanie po obrocie ekranu. Kompas w szczegółach mobilnych mniejszy o 30%.
- [x] Skróty ekspozycji NE/NW/SE/SW rozpoznawane z kontekstu niezależnie od wielkości liter; NE oznacza północny wschód. Opcja wykończenia pod klucz oznacza stan do wykończenia/deweloperski, także przy obliczaniu dopasowania.
- [x] Pamięć wyników analizy dopasowania z ograniczeniem do 5000 ofert. Zmiana treści oferty, preferencji lub roku unieważnia dany wynik. Baza, zdjęcia i RCN nadal odczytywane na bieżąco.
- [x] Ponowny odczyt `dream_desc` na 2978 ofertach około 0,51 s zamiast 5,44 s pierwszego przeliczenia.
- [x] Playwright: zapis filtrów zastosowanych i roboczych po odświeżeniu; gesty CDP powiększania/pomniejszania zdjęć, obrót 390×844 → 844×390, zamykanie; pinch mapy i scroll desktop; pomiar rozmiaru kompasu. Kontrola zrzutów ekranu.
- [x] Testy: 106 API i 51 frontendu, build monorepo. Regresja pamięci dopasowania potwierdza reakcję na zmianę opisu.
- Pozostała praca w tym zakresie: brak. Fizyczny telefon nie był dostępny; gesty i obrót sprawdzone w emulacji Chromium.

### Znaki HTML i błędna ulica

- [x] Dekodowanie popularnych encji HTML, polskich liter, odwołań liczbowych i podwójnego kodowania w tekście ofert. Import i odczyt istniejących ofert; tekst pozostaje tekstem w React.
- [x] Frazy o PCC, VAT i prowizji odrzucane jako kandydaci ulic. Oferta `ec1c9812-60a0-466a-b79f-c89650c3741f` pokazuje `Błonia Wilanowskie, Warszawa`, bez ulicy `bez Pcc`; opis zawiera poprawne `osób` i `Wilanów`.
- [x] Potwierdzono rzeczywistą odpowiedź lokalnego API. Korekta przy odczycie, bez masowego przepisywania bazy ani uruchamiania importów.

## Wyjaśnienie uruchamiania — 2026-09-09

- [x] Zakres: ustalenie komendy codziennego startu i roli Docker Desktop.
- [x] Sprawdzono skrypty npm, pliki Compose i instrukcję startu. Lokalny override korzysta z PostgreSQL Windows i istniejącego storage.
- [x] Przygotowano instrukcję startu w tle oraz wariant obserwowania zmian kodu; bez uruchamiania usług i zmiany konfiguracji.
- Weryfikacja: odczyt konfiguracji; testy nie dotyczą tej odpowiedzi. Pozostała praca: brak.

## Cena pakietu, piekarnia i akapity (2026-10-07)

- [x] Zakres: oferta 3b458ce0 — garaż i komórka w cenie, neutralna nazwa Piekarnia Grzybki, zachowanie akapitów źródłowych.
- [x] Cena z podsumowania po dodatkach „w cenie” nie jest dopłatą. Ostrzeżenie o grzybie nie dopasowuje Grzybków ani Grzybowskiej.
- [x] Wspólne zachowanie akapitów i list w opisach Otodom, OLX, Gratka, Morizon, Adresowo i Maxon; frontend zachowuje nowe wiersze i odstępy z zawijaniem na małych ekranach.
- [x] Narzędzie odtwarzania formatowania z ostatniego snapshotu, wyłącznie przy zgodności treści; domyślnie dry run.
- [x] Weryfikacja: 457 testów zaliczonych, 13 środowiskowych pominiętych; typecheck i build Docker poprawne. Po doprecyzowaniu ceny ponownie 52 testy kosztów bez błędów.
- [x] Przywrócono formatowanie 8852 opisów zgodnych ze źródłem. Wskazana oferta: 27 akapitów, garaż i komórka w cenie, suma dopłat 0 zł. Playwright 1440/1280/390 px: brak przepełnień, brak fałszywego wyróżnienia Grzybków i błędów JS. Aplikacja uruchomiona lokalnie.
- [x] Commit i push na bieżącą gałąź `main`.

- [x] Historia ponownych wystawień w statystykach oferty i etykietach osi czasu. Zweryfikowano build API i WWW oraz odpowiedź lokalnego API dla zgłoszonej pary: początek 27 lipca, zmiana ceny −7,19%, pokrycie 100%. Brak dalszych prac dla zgłoszenia.

- [x] Audyt 400 najnowszych publikacji z sześciu portali. Skorygowano potwierdzone przesunięcie przecinka w metrażu Otodom i cenę za m² w lokalnym rekordzie. Trzy konflikty roku budowy wymagają niezależnego potwierdzenia. Testy parsera 9/9. Karta rzeczywistych przecen zachowuje kwotę mediany do grosza.

- [x] Mediana ostatniej rzeczywistej przeceny obejmuje potwierdzone tańsze wznowienia i pomija synchronizację cen duplikatów. Test PostgreSQL przeszedł. Lokalny odczyt 180 dni po przebudowie API i WWW: 50 000 zł, 378 z 3194 ofert, w tym 132 ostatnie przeceny przy powrocie. Sprawdzono również 30/60/90 dni.

- [x] Audyt liczenia przecen od migawki do kart ofert, dashboardu i statystyk. Usunięto rozbieżne liczniki, odtworzono zmiany w historii potwierdzonego poprzednika i między migawkami. Po zatwierdzeniu powiązania cache statystyk jest unieważniany. Brak mediany nowych ofert nie generuje spadku o 100%. Sprawdzono 30/60/90/180 dni, licznik dashboardu względem listy 7/30/60 dni, mapę, szczegóły przykładowej oferty, build i testy. Ograniczenie: wskaźniki presji oparte na rekonstrukcji publikacji mają odrębną metodologię.

- [x] Automatyczny zoom po dotknięciu filtra na iOS. Mobilne pola i kontrolki wyboru mają minimum 16 px również w poziomie. Sprawdzono na uruchomionym frontendzie w mobilnej emulacji Chromium: oferty i statystyki, 390×844 i 844×390, minimum 16 px i skala 1 po fokusie. Fizyczny iPhone nie był dostępny.

- [x] Archiwalne ogłoszenie z tarasem: naprawiono metraż i cenę za m² w rekordzie oraz migawce po potwierdzeniu w opisie. Parser rozpoznaje powierzchnię mieszkania podaną w nawiasie i zagnieżdżony floorSize. Komunikat scalania wyjaśnia, że zakres obejmuje też istniejące grupy. Zweryfikowano grupy 5+3 (77–78 m²) i 16 testów parserów i scalania z PostgreSQL.
