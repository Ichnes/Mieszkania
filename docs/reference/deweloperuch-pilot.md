# Deweloperuch — pilotaż statystyk dla Warszawy

Odczyt 1 grudnia 2026 przez publicznego klienta Deweloperuch 0.2.0. Najprostszy
punkt odniesienia dla obu rynków dają średnie kwartalne NBP. Wartości dotyczą
całej Warszawy. Odpowiedź zawiera okresy i ceny, bez liczebności prób. Cztery
ostatnie okresy sprawdzono również w tabeli serwisu.
[Warszawa — dane NBP w Deweloperuchu](https://deweloperuch.pl/statystyki/warszawa/dane-rzadowe#nbp)

## Podgląd sekcji „Pierwotny i wtórny”

**Warszawa · średnie ceny mieszkań w zł/m² · NBP**

| Kwartał  | Pierwotny · ofertowa | Pierwotny · transakcyjna | Wtórny · ofertowa | Wtórny · transakcyjna |
| -------- | -------------------: | -----------------------: | ----------------: | --------------------: |
| III 2026 |               18 839 |                   16 755 |            19 212 |                17 089 |
| II 2026  |               18 488 |                   16 781 |            19 060 |                16 776 |
| I 2026   |               18 056 |                   16 471 |            18 916 |                16 647 |
| IV 2025  |               17 743 |                   16 591 |            18 894 |                16 774 |

W II kwartale średnie ceny transakcyjne dzieliło 5 zł/m². W III kwartale wtórny
był droższy o 334 zł/m². Cena transakcyjna była o 11,1% niższa od ofertowej na obu
rynkach po zaokrągleniu do jednego miejsca. To różnica średnich z dwóch serii.
[Warszawa — dane NBP w Deweloperuchu](https://deweloperuch.pl/statystyki/warszawa/dane-rzadowe#nbp)

## Co dają pozostałe odczyty

- **Deweloperuch RCN.** Odczyt kwartalny zwrócił medianę 16 628 zł/m² z 2215
  transakcji za II kwartał 2026, bez oznaczenia typu rynku. III kwartał był
  oznaczony jako niepełny (39 transakcji). Odczyt miesięczny obejmuje wtórny.
  Najnowszy miesiąc ze zwykłą liczebnością w odpowiedzi to maj 2026, z medianą
  16 572 zł/m² i 748 transakcjami.
  [Warszawa — statystyki RCN w Deweloperuchu](https://deweloperuch.pl/statystyki/warszawa/transakcje)
- **Miejski RCN w aplikacji.** Odczyt zbiorczy potwierdził obecność obu typów
  rynku w rekordach mieszkalnych. Mediany można liczyć według daty aktu, typu
  rynku i obszaru, z podaniem liczby transakcji użytych w obliczeniu. Przed
  porównywaniem okresów trzeba ujednolicić wartości `property_type`
  (`lokal mieszkalny` i `mieszkalna`) oraz uwzględnić opóźnienie źródła.
- **Bieżące ogłoszenia.** Aplikacja zwraca mediany i liczebności obu rynków po
  zastosowaniu własnych filtrów. Deweloperuch zwrócił dodatkowy agregat dla
  nowych mieszkań z przedziału metrażu i cen, z datą odczytu, liczebnością,
  medianą i kwartylami. To drugie źródło sprawdza cenniki deweloperskie i ma inne
  pokrycie niż nasz zestaw portali.
  [Dokumentacja klienta Deweloperuch](https://github.com/MBratkowski/deweloperuch-mcp#tools)

## Zakres integracji

W **Statystykach** jako pierwszy etap wystarczy widok czterech serii NBP, z
ostatnim kwartałem i przejściem do historii. Dane miasta mają własny kwartał
i podpis źródła. Punkt odniesienia z lokalnego RCN może pokazać medianę oraz
liczebność dla wybranego rodzaju rynku i obszaru. Najświeższy okres z małą
próbą otrzymuje oznaczenie niepełnych danych.

Klient CLI nadaje się do ręcznej próby odczytu. Przed automatyzacją trzeba ustalić
kanał aktualizacji serii, zaczynając od publikacji NBP. Autor klienta prosi o
wąskie zapytania i ogranicza ruch do jednego żądania na sekundę. Licencja MIT
dotyczy kodu. Przy publikowaniu statystyk trzeba wskazać ich źródło.
[Publikacje NBP](https://nbp.pl/publikacje/cykliczne-materialy-analityczne-nbp/rynek-nieruchomosci/informacja-kwartalna/) ·
[Zasady klienta](https://github.com/MBratkowski/deweloperuch-mcp#deweloperuch-mcp) ·
[Informacja o źródłach danych](https://github.com/MBratkowski/deweloperuch-mcp/blob/main/NOTICE)

Polecenia odtwarzające odczyty NBP i RCN używają klienta w wersji 0.2.0.

```sh
deweloperuch stats government warszawa nbp_prices --periods 4 --json
deweloperuch stats transactions warszawa --granularity quarter --periods 4 --json
deweloperuch stats transactions warszawa --granularity month --periods 4 --json
```

## Sprawdzenie pełnych plików RCN i wdrożenie lokalne

Publiczny plik Warszawy z repozytorium Deweloperucha zawierał 13 201 rekordów
lokali oznaczonych jako pierwotne. Po tych samych filtrach co przy imporcie
miejskim uzyskano 13 135 transakcji, z najnowszym aktem 11 sierpnia 2025.
Po uzupełnieniu historii z oficjalnych plików Warszawy za lata 2024–2026
znaleziono 13 133 z tych samych par transakcja–lokal w bazie. Dwie różnice
identyfikatorów dotyczą IV kwartału 2023. Miejski materiał ma oba typy rynku i
sięga 14 sierpnia 2026. Plik za 2026 zawiera 45
zakwalifikowanych mieszkań z III kwartału, licząc oba rynki.
[Archiwum Deweloperucha, CC0](https://github.com/deweloperuch/rejestr-cen-nieruchomosci/tree/42e31fca8cb08d74e820f5288da9cc880b1fac21/data/warszawa) ·
[Pliki m.st. Warszawy](https://architektura.um.warszawa.pl/udostepniane-dane-rcn1)

Dashboard korzysta z transakcji z ulicy lub wybranego promienia, z tego samego
typu rynku. W szczegółach widać też liczbę transakcji o podobnym metrażu.
W Statystykach średnie NBP i RCN mają wspólne kwartały.
Wdrożenie zawiera odczyt NBP z 1 grudnia 2026.

## Zastosowanie przy ocenie ofert

- **Value Score** mierzy dziś pozycję ceny wśród aktualnych ogłoszeń. Drugi
  odczyt może pokazać pozycję względem transakcji w budynku lub na ulicy, z
  liczebnością, kwartylami i datą ostatniego aktu. Przed włączeniem do punktacji
  trzeba sprawdzić, przy jakiej liczebności i świeżości wynik jest stabilny.
- **Negotiation Score** opisuje zachowanie sprzedającego: wiek ogłoszenia,
  obniżki i ponowne wystawienie. Różnica względem RCN może zasilać propozycję
  argumentu cenowego. Wysoka cena przy świeżo wystawionej ofercie daje inny
  kontekst niż ta sama różnica po kilku obniżkach.
- **Buyer Power Index** opisuje segment rynku. Kwartalna dynamika i liczebność
  transakcji w RCN mogą później potwierdzać trendy mierzone na portalach.
  Porównywalność okresów zależy od opóźnienia rejestracji aktów w RCN.
