/** English source | Bosnian | Japanese. Scientific symbols and acronyms stay unchanged. */
const rows = `
Your session has expired. Reload the page and try again.|Vaša sesija je istekla. Osvježite stranicu i pokušajte ponovo.|セッションの有効期限が切れました。ページを再読み込みして、もう一度お試しください。
Too many requests in a short time. Wait a minute and try again.|Previše zahtjeva u kratkom vremenu. Sačekajte minutu i pokušajte ponovo.|短時間にリクエストが多すぎます。1 分待ってから、もう一度お試しください。
The NFFIS server is temporarily unavailable (HTTP {0}). Try again in a few minutes.|NFFIS server je privremeno nedostupan (HTTP {0}). Pokušajte ponovo za nekoliko minuta.|NFFIS サーバーは一時的に利用できません (HTTP {0})。数分後にもう一度お試しください。
The NFFIS server could not complete the request (HTTP {0}). Try again; if it keeps failing, report the time and the action to the administrator.|NFFIS server nije mogao završiti zahtjev (HTTP {0}). Pokušajte ponovo; ako se greška ponavlja, javite administratoru vrijeme i radnju.|NFFIS サーバーはリクエストを完了できませんでした (HTTP {0})。もう一度お試しください。失敗が続く場合は、日時と操作内容を管理者に報告してください。
The NFFIS server could not be reached. Check the internet connection and try again.|NFFIS server nije dostupan. Provjerite internet vezu i pokušajte ponovo.|NFFIS サーバーに接続できませんでした。インターネット接続を確認して、もう一度お試しください。
The perimeter is not valid GeoJSON. Check that the pasted text is complete, including every closing bracket.|Perimetar nije ispravan GeoJSON. Provjerite da je zalijepljeni tekst potpun, uključujući sve zatvorene zagrade.|境界線は有効な GeoJSON ではありません。閉じ括弧を含め、貼り付けたテキストが完全か確認してください。
Paste one perimeter at a time: the FeatureCollection must contain exactly one polygon.|Zalijepite jedan po jedan perimetar: FeatureCollection mora sadržavati tačno jedan poligon.|境界線は 1 つずつ貼り付けてください。FeatureCollection にはポリゴンが 1 つだけ必要です。
The perimeter must be a GeoJSON Polygon or MultiPolygon.|Perimetar mora biti GeoJSON Polygon ili MultiPolygon.|境界線は GeoJSON の Polygon または MultiPolygon である必要があります。
The data provider refused access (HTTP {0}). Check the account or API key for this source.|Pružalac podataka je odbio pristup (HTTP {0}). Provjerite račun ili API ključ za ovaj izvor.|データ提供元がアクセスを拒否しました (HTTP {0})。このソースのアカウントまたは API キーを確認してください。
The data provider was busy or unavailable (HTTP {0}). The existing data was kept and the next scheduled run will try again.|Pružalac podataka je bio zauzet ili nedostupan (HTTP {0}). Postojeći podaci su zadržani, a sljedeće zakazano pokretanje će pokušati ponovo.|データ提供元が混雑しているか利用できませんでした (HTTP {0})。既存のデータは保持され、次回の定期実行で再試行します。
The data provider did not answer in time. The existing data was kept and the next scheduled run will try again.|Pružalac podataka nije odgovorio na vrijeme. Postojeći podaci su zadržani, a sljedeće zakazano pokretanje će pokušati ponovo.|データ提供元が時間内に応答しませんでした。既存のデータは保持され、次回の定期実行で再試行します。
The data provider rejected the request (HTTP {0}). The existing data was kept.|Pružalac podataka je odbio zahtjev (HTTP {0}). Postojeći podaci su zadržani.|データ提供元がリクエストを拒否しました (HTTP {0})。既存のデータは保持されました。
The data provider could not be reached. The existing data was kept and the next scheduled run will try again.|Pružalac podataka nije dostupan. Postojeći podaci su zadržani, a sljedeće zakazano pokretanje će pokušati ponovo.|データ提供元に接続できませんでした。既存のデータは保持され、次回の定期実行で再試行します。
The processing script failed. The existing data was kept; the server log has the details.|Skripta za obradu nije uspjela. Postojeći podaci su zadržani; detalji su u logu servera.|処理スクリプトが失敗しました。既存のデータは保持されました。詳細はサーバーログにあります。
The update failed. The existing data was kept.|Ažuriranje nije uspjelo. Postojeći podaci su zadržani.|更新に失敗しました。既存のデータは保持されました。
Accepted {0}|Prihvaćeno {0}|採用 {0}
duplicates {0}|duplikata {0}|重複 {0}
outside BiH {0}|izvan BiH {0}|BiH 外 {0}
Area {0}–{1}° E, {2}–{3}° N|Područje {0}–{1}° E, {2}–{3}° N|範囲 {0}–{1}° E、{2}–{3}° N
Building data coverage is not verified for this perimeter. Import the OSM buildings layer for this area before interpreting a zero count.|Pokrivenost podacima o zgradama nije potvrđena za ovaj perimetar. Uvezite OSM sloj zgrada za ovo područje prije tumačenja nultog broja.|この境界では建物データの範囲が確認されていません。件数ゼロを解釈する前に、この地域のOSM建物レイヤーをインポートしてください。
Road network dataset coverage is not verified for this perimeter. Import the OSM roads layer for this area before interpreting a zero length.|Pokrivenost podacima o cestovnoj mreži nije potvrđena za ovaj perimetar. Uvezite OSM sloj cesta za ovo područje prije tumačenja nulte dužine.|この境界では道路網データの範囲が確認されていません。延長ゼロを解釈する前に、この地域のOSM道路レイヤーをインポートしてください。
National Park|Nacionalni park|国立公園
Nature Park|Park prirode|自然公園
Nature Monument|Spomenik prirode|天然記念物
Protected Landscape|Zaštićeni pejzaž|保護景観
Ramsar Site|Ramsarsko područje|ラムサール条約登録湿地
CLC is still not available for this perimeter; the local land-cover estimate was kept.|CLC još uvijek nije dostupan za ovaj perimetar; zadržana je lokalna procjena pokrivača zemljišta.|この境界ではCLCはまだ利用できないため、ローカルの土地被覆推定を維持しました。
Bosnian NFFIS FWI uses the original ISI and BUI estimates from temperature, humidity, wind and dry days. Canadian FWI is a separate COG layer.|Bosanski NFFIS FWI koristi originalne procjene ISI i BUI iz temperature, vlažnosti, vjetra i suhih dana. Kanadski FWI je zaseban COG sloj.|ボスニア方式NFFIS FWIは気温・湿度・風速・乾燥日数から元のISIとBUI推定値を使用します。カナダ方式FWIは別のCOGレイヤーです。
No saved daily products yet ({0}).|Još nema sačuvanih dnevnih proizvoda ({0}).|保存済みの日次プロダクトはまだありません（{0}）。
Forest type: 100 m overview when zoomed out; 20 m detail when zoomed in. Green = broad-leaved, blue = coniferous; the 100 m layer also includes mixed forest.|Tip šume: pregled na 100 m pri udaljavanju, detalj na 20 m pri približavanju. Zeleno = listopadna, plavo = četinarska; sloj od 100 m uključuje i mješovitu šumu.|森林種別：縮小時は100 mの概要、拡大時は20 mの詳細です。緑＝広葉樹林、青＝針葉樹林。100 mレイヤーには混交林も含まれます。
{0} providers exceed the configured 70% warning threshold.|Broj pružalaca iznad zadanog praga upozorenja od 70%: {0}.|設定された70%の警告しきい値を超えたプロバイダー数：{0}。
Surface moisture|Površinska vlažnost|表層水分
Deep drought|Duboka suša|深層の乾燥
Dry days = count of daily precipitation totals < 2 mm in the displayed window|Suhi dani = broj dana s ukupnim padavinama < 2 mm u prikazanom periodu|乾燥日数 = 表示期間内の日降水量が2 mm未満の日数
ISI = wind × 0.12 × (1 + max(0, 30 − humidity) / 60) × (max(0, temperature) / 15)|ISI = vjetar × 0.12 × (1 + max(0, 30 − vlaga) / 60) × (max(0, temperatura) / 15)|ISI = 風速 × 0.12 × (1 + max(0, 30 − 湿度) / 60) × (max(0, 気温) / 15)
BUI = dry days × 6 + max(0, temperature) / 8|BUI = suhi dani × 6 + max(0, temperatura) / 8|BUI = 乾燥日数 × 6 + max(0, 気温) / 8
fD = 0.626 × BUI^0.809 + 2 (BUI ≤ 80); otherwise 1000 / (25 + 108.64 × exp(−0.023 × BUI))|fD = 0.626 × BUI^0.809 + 2 (BUI ≤ 80); inače 1000 / (25 + 108.64 × exp(−0.023 × BUI))|fD = 0.626 × BUI^0.809 + 2 (BUI ≤ 80)、それ以外は 1000 / (25 + 108.64 × exp(−0.023 × BUI))
FWI = exp(2.72 × (0.434 × ln(B))^0.647) when B > 1; otherwise max(0, B)|FWI = exp(2.72 × (0.434 × ln(B))^0.647) kada je B > 1; inače max(0, B)|FWI = B > 1 の場合 exp(2.72 × (0.434 × ln(B))^0.647)、それ以外は max(0, B)
No saved {0} product for {1}.|Nema sačuvanog proizvoda {0} za {1}.|{1}の保存済み{0}プロダクトはありません。
Automatic stations|Automatske Stanice|自動観測所
Broad-leaved trees|Bjelogorica|広葉樹
Historical FWI raster date|Datum historijskog FWI rastera|過去のFWIラスターの日付
Date displayed on the map|Datum prikazan na mapi|地図の表示日付
FWI end date|FWI do datuma|FWI終了日
FWI start date|FWI od datuma|FWI開始日
Historical {0}|Historijski {0}|過去の{0}
INPUT PARAMETERS|INPUT PARAMETRI|入力パラメーター
Unclassified sensors|Neklasifikovani senzori|未分類センサー
Select another location|Odaberi drugu lokaciju|別の地点を選択
Select a location|Odaberi lokaciju|地点を選択
Response time 12–15 days|Odziv 12-15 dana|応答時間12～15日
Response time < 1h|Odziv na promjene < 1h|変化への応答時間1時間未満
Precipitation station|Padavinska|降水観測所
Previous FWI date|Prethodni FWI datum|前のFWI日付
Click on the map for analysis|Pritisnite na mapu za analizu|地図をクリックして分析
FORMULA STRUCTURE|STRUKTURA FORMULE|計算式の構造
Middle layer|Srednji sloj|中間層
VEGETATION FACTOR|VEGETACIJSKI FAKTOR|植生係数
Wind|Vjetar|風
Humidity|Vlaga|湿度
Never|nikad|なし
Unable to initialize the secure session.|Nije moguće pokrenuti sigurnu sesiju.|安全なセッションを開始できません。
Unauthenticated.|Niste prijavljeni.|ログインしていません。
This action is unauthorized.|Nemate dozvolu za ovu radnju.|この操作は許可されていません。
The weather service has reached its request limit (429). Try again later.|Vremenski servis je dostigao ograničenje zahtjeva (429). Pokušajte kasnije.|気象サービスのリクエスト上限（429）に達しました。後ほどお試しください。
Weather data is unavailable right now. Please try again.|Vremenski podaci trenutno nisu dostupni. Pokušajte ponovo.|現在、気象データを取得できません。もう一度お試しください。
API request failed with {0}.|API zahtjev nije uspio (status {0}).|APIリクエストに失敗しました（状態{0}）。
Calculations|Proračuni|計算
Formula comparison|Poređenje formula|計算式の比較
Selected location|Odabrana lokacija|選択地点
National overview|Državni pregled|全国概要
FWI calculations|FWI proračuni|FWI計算
FWI calculation details|Detalji FWI proračuna|FWI計算の詳細
FWI calculator sections|Sekcije FWI kalkulatora|FWI計算のタブ
Close FWI calculations|Zatvori FWI proračune|FWI計算を閉じる
Superadmin · Bosnian and Canadian|Superadmin · bosanski i kanadski|スーパー管理者・ボスニア方式とカナダ方式
Calculation date|Datum proračuna|計算日
FWI calculation date|Datum FWI proračuna|FWI計算日
Today|Danas|今日
Current weather - refreshes every 15 minutes|Trenutno vrijeme - osvježava se svakih 15 minuta|現在の気象・15分ごとに更新
Historical weather|Historijski vremenski podaci|過去の気象
 - fetched {0}| - preuzeto {0}|・取得時刻 {0}
Refresh weather|Osvježi vremenske podatke|気象を更新
Saved Canadian map dates (archive)|Datumi sačuvanih kanadskih mapa (arhiva)|保存済みカナダ方式地図の日付（アーカイブ）
Saved Canadian FWI date|Datum sačuvanog kanadskog FWI-ja|保存済みカナダ方式FWIの日付
Choose a saved date|Odaberi sačuvani datum|保存日を選択
Saved map archive ends on|Arhiva sačuvanih mapa završava|保存地図の最終日
. Choose Today for the current-weather calculation; it does not require a saved map.|. Odaberite Danas za proračun s trenutnim vremenom; sačuvana mapa nije potrebna.|。現在の気象で計算するには「今日」を選択します。保存地図は不要です。
Select a location to inspect its FWI.|Odaberite lokaciju za pregled FWI-ja.|FWIを確認する地点を選択してください。
Select location on map|Odaberi lokaciju na mapi|地図上で地点を選択
Bosnian: arithmetic mean of|Bosanski: aritmetička sredina za|ボスニア方式：算術平均の対象は
map sampling locations, not an area-weighted national index. The parameter comparison below uses the selected individual sample for both formulas. The saved Canadian raster mean is a separate reference.|uzorkovanih lokacija na mapi, a ne državni indeks ponderisan površinom. Poređenje parametara koristi isti odabrani uzorak za obje formule. Sredina sačuvanog kanadskog rastera je zasebna referenca.|か所の地図上の標本地点であり、面積加重の全国指数ではありません。以下の比較では両方式に同じ標本を使用します。保存済みカナダ方式ラスターの平均値は別の参考値です。
Loading calculation inputs…|Učitavanje ulaznih podataka…|計算入力を読み込み中…
Inspect an individual sample|Pregledaj pojedinačni uzorak|個別の標本を確認
FWI sample location|Lokacija FWI uzorka|FWI標本地点
Bosnian NFFIS FWI · original formula|Bosanski NFFIS FWI · izvorna formula|ボスニア方式NFFIS FWI・元の計算式
Inputs and intermediate values|Ulazi i međurezultati|入力値と中間値
Temperature (°C)|Temperatura (°C)|気温 (°C)
Humidity (%)|Vlažnost (%)|湿度 (%)
Wind (km/h)|Vjetar (km/h)|風速 (km/h)
Dry days (< 2 mm)|Suhi dani (< 2 mm)|乾燥日数 (< 2 mm)
ISI estimate|Procjena ISI|ISI推定値
BUI estimate|Procjena BUI|BUI推定値
Drought function fD|Funkcija suše fD|干ばつ関数 fD
Daily precipitation and dry-day count|Dnevne padavine i broj suhih dana|日降水量と乾燥日数
. Current-day calculations retain the original window, including forecast days; historical calculations use only dates through the selected day.|. Današnji proračuni zadržavaju izvorni period, uključujući prognozu; historijski proračuni koriste datume do odabranog dana.|。当日の計算は予報日を含む元の期間を使用し、過去の計算は選択日までのデータを使用します。
Original formula|Izvorna formula|元の計算式
The original NFFIS estimates of ISI and BUI are distinct from the stateful Canadian moisture codes.|Izvorne NFFIS procjene ISI-ja i BUI-ja razlikuju se od kanadskih kodova vlažnosti koji zavise od prethodnog stanja.|元のNFFISのISI・BUI推定値は、前日から状態を引き継ぐカナダ方式の水分コードとは異なります。
Daily Angström, GFDI and KBDI|Dnevni Angström, GFDI i KBDI|日次Angström・GFDI・KBDI
13:00 Angström, noon GFDI and daily KBDI for this location. KBDI replays|Za ovu lokaciju: Angström u 13:00, podnevni GFDI i dnevni KBDI. KBDI koristi|この地点の13時のAngström、正午のGFDI、日次KBDI。KBDIの再計算日数：
available days; saved raster values can differ. Open Formula comparison to inspect or edit these inputs.|dostupnih dana; sačuvani raster može se razlikovati. Otvorite Poređenje formula za pregled ili izmjenu ulaza.|日分のデータを使用します。保存ラスターとは異なる場合があります。「計算式の比較」で入力を確認・編集できます。
Canadian FWI -|Kanadski FWI -|カナダ方式FWI -
Canadian FWI - current weather|Kanadski FWI – trenutno vrijeme|カナダ方式FWI・現在の気象
. Previous moisture codes come from the available daily replay. This calculation uses the displayed weather hour.|. Prethodni kodovi vlažnosti potiču iz dostupnih dnevnih podataka. Proračun koristi prikazani sat vremenskih podataka.|。前回の水分コードは利用可能な日次データから再計算します。この計算には表示された時刻の気象を使用します。
Canadian inputs and intermediate values|Kanadski ulazi i međurezultati|カナダ方式の入力値と中間値
Saved Canadian map (optional reference)|Sačuvana kanadska mapa (opcionalna referenca)|保存済みカナダ方式地図（参考）
Canadian FWI COG · saved product|Kanadski FWI COG · sačuvani proizvod|カナダ方式FWI COG・保存済みプロダクト
Checking saved map dates...|Provjera datuma sačuvanih mapa...|保存地図の日付を確認中...
No Canadian COG is saved for|Kanadski COG nije sačuvan za|カナダ方式COGが保存されていない日付：
This refers only to the saved map archive. The Formula comparison tab calculates Canadian FWI directly and does not require a saved raster.|Ovo se odnosi samo na arhivu mapa. Poređenje formula računa kanadski FWI direktno i ne zahtijeva sačuvani raster.|これは保存地図のアーカイブに関する情報です。「計算式の比較」では保存ラスターなしでカナダ方式FWIを直接計算できます。
Saved grid mean; detailed inputs below are for the grid point nearest the selected Bosnian sample|Sredina sačuvane mreže; detaljni ulazi su za tačku najbližu odabranom bosanskom uzorku|保存グリッドの平均値。以下の入力は選択したボスニア方式標本に最も近いグリッド地点の値です
Nearest saved grid point: {0}, {1}|Najbliža sačuvana tačka: {0}, {1}|最寄りの保存グリッド地点：{0}, {1}
Exact input records are unavailable for this older Canadian product.|Tačni ulazni zapisi nisu dostupni za ovaj stariji kanadski proizvod.|この古いカナダ方式プロダクトには正確な入力記録がありません。
New products retain weather inputs, previous moisture codes and all intermediate indices.|Novi proizvodi čuvaju vremenske ulaze, prethodne kodove vlažnosti i sve međuindekse.|新しいプロダクトでは気象入力、前回の水分コード、全中間指数を保存します。
Loading saved product…|Učitavanje sačuvanog proizvoda…|保存プロダクトを読み込み中…
Canadian current-weather calculation requires a complete 24-hour rainfall window. Use the Formula comparison tab to enter the missing parameter.|Kanadski proračun zahtijeva potpune 24-satne padavine. Unesite nedostajući parametar u Poređenju formula.|カナダ方式の計算には完全な24時間降水量が必要です。「計算式の比較」で不足する値を入力してください。
Canadian point recalculation ·|Kanadski proračun tačke ·|カナダ方式の地点再計算・
daily updates. FFMC → DMC → DC → ISI → BUI → FWI.|dnevnih koraka. FFMC → DMC → DC → ISI → BUI → FWI.|回の日次更新。FFMC → DMC → DC → ISI → BUI → FWI。
Compare formulas · same weather inputs|Poredi formule · isti vremenski ulazi|計算式の比較・同一の気象入力
FWI parameter comparison|Poređenje FWI parametara|FWIパラメータの比較
Both formulas use the temperature, humidity and wind below. Bosnian FWI uses the dry-day count; Canadian FWI uses 24-hour rain and previous moisture codes. Edit parameters to compare their response.|Obje formule koriste temperaturu, vlažnost i vjetar ispod. Bosanski FWI koristi broj suhih dana; kanadski FWI koristi 24-satnu kišu i prethodne kodove vlažnosti. Izmijenite parametre radi poređenja.|両方式は以下の気温・湿度・風速を使用します。ボスニア方式は乾燥日数、カナダ方式は24時間降水量と前回の水分コードを使用します。パラメータを編集して変化を比較してください。
Reset to loaded inputs|Vrati učitane ulaze|読み込んだ入力に戻す
Previous codes come from the available daily replay before the selected day, starting at FFMC 85, DMC 6, DC 15. Without earlier observations these defaults are used. This scenario applies one update at the displayed hour; the saved map and daily noon replay may differ.|Prethodni kodovi računaju se iz dostupnih dana prije odabranog datuma, počevši od FFMC 85, DMC 6, DC 15. Bez ranijih opažanja koriste se te početne vrijednosti. Scenarij primjenjuje jedan korak u prikazanom satu; sačuvana mapa i podnevni proračun mogu se razlikovati.|前回のコードは選択日前の利用可能な日次データからFFMC 85、DMC 6、DC 15を初期値として計算します。以前の観測がなければ初期値を使用します。このシナリオは表示時刻で1回更新するため、保存地図や正午の日次再計算とは異なる場合があります。
A complete 24-hour rain window is unavailable. Enter a rain total to calculate the Canadian result.|Potpuni 24-satni podaci o kiši nisu dostupni. Unesite zbir padavina za kanadski proračun.|完全な24時間降水量がありません。カナダ方式の計算には合計降水量を入力してください。
Enter valid values for every parameter; month and dry days must be whole numbers.|Unesite ispravne vrijednosti za sve parametre; mjesec i suhi dani moraju biti cijeli brojevi.|すべてのパラメータに有効な値を入力してください。月と乾燥日数は整数です。
- = not used by this formula or unavailable. Bosnian ISI and BUI are estimates.|- = formula ne koristi vrijednost ili ona nije dostupna. Bosanski ISI i BUI su procjene。|- = この方式では未使用、または利用不可。ボスニア方式のISIとBUIは推定値です。
Bosnian and Canadian FWI comparison|Poređenje bosanskog i kanadskog FWI-ja|ボスニア方式とカナダ方式のFWI比較
Parameter|Parametar|パラメータ
Bosnian|Bosanski|ボスニア方式
Canadian|Kanadski|カナダ方式
Canadian − Bosnian:|Kanadski − bosanski:|カナダ方式 − ボスニア方式：
FWI difference|FWI razlika|FWIの差
Rain, previous 24 h (mm)|Kiša, prethodna 24 h (mm)|過去24時間の降水量 (mm)
Month|Mjesec|月
Previous FFMC|Prethodni FFMC|前回のFFMC
Previous DMC|Prethodni DMC|前回のDMC
Previous DC|Prethodni DC|前回のDC
Updated FFMC|Ažurirani FFMC|更新後のFFMC
Updated DMC|Ažurirani DMC|更新後のDMC
Updated DC|Ažurirani DC|更新後のDC
Fine-fuel moisture m|Vlažnost sitnog goriva m|微細燃料の含水率 m
Wind function fW|Funkcija vjetra fW|風関数 fW
Fuel function fF|Funkcija goriva fF|燃料関数 fF
Point FWI|FWI tačke|地点FWI
Observation|Opažanje|観測
Observations|Opažanja|観測記録
No observations are available for this incident.|Za ovaj incident nema opažanja.|このインシデントの観測記録はありません。
What does {0} stand for?|Šta znači {0}?|{0}とは何ですか？
Fine Fuel Moisture Code: describes moisture in surface litter and small dead fuels. Higher values indicate drier fine fuels.|Kod vlažnosti sitnog goriva: opisuje vlažnost površinske prostirke i sitnog mrtvog goriva. Više vrijednosti znače suhlje gorivo.|微細燃料水分コード：地表の落葉や細かい枯死燃料の水分を示します。値が大きいほど乾燥しています。
Duff Moisture Code: describes moisture in loosely compacted organic material below the surface and medium-sized woody fuels. Higher values indicate drier fuels.|Kod vlažnosti humusa: opisuje vlažnost rastresitog organskog materijala ispod površine i srednje krupnog drvnog goriva. Više vrijednosti znače suhlje gorivo.|腐植水分コード：地表下の緩く堆積した有機物と中程度の木質燃料の水分を示します。値が大きいほど乾燥しています。
Drought Code: describes moisture in deep, compact organic layers. It tracks longer-term drying; higher values indicate drier deep fuels.|Kod suše: opisuje vlažnost dubokih, zbijenih organskih slojeva. Prati dugotrajno isušivanje; više vrijednosti znače suhlje duboko gorivo.|干ばつコード：深部の密な有機層の水分を示します。長期的な乾燥を追跡し、値が大きいほど深部燃料が乾燥しています。
13:00 temperature (°C)|Temperatura u 13:00 (°C)|13時の気温 (°C)
13:00 humidity (%)|Vlažnost u 13:00 (%)|13時の湿度 (%)
Noon temperature (°C)|Podnevna temperatura (°C)|正午の気温 (°C)
Noon humidity (%)|Podnevna vlažnost (%)|正午の湿度 (%)
Noon wind (km/h)|Podnevni vjetar (km/h)|正午の風速 (km/h)
Noon-to-noon rainfall (mm)|Padavine od podneva do podneva (mm)|正午から正午までの降水量 (mm)
Daily maximum temperature (°C)|Najviša dnevna temperatura (°C)|日最高気温 (°C)
Grass curing (%)|Osušenost trave (%)|草の枯死率 (%)
Previous KBDI (mm)|Prethodni KBDI (mm)|前回のKBDI (mm)
Remaining interception allowance (mm)|Preostalo zadržavanje kiše (mm)|残りの遮断雨量 (mm)
Mean annual rainfall (mm)|Prosječne godišnje padavine (mm)|平均年降水量 (mm)
Daily supplementary index results|Rezultati dnevnih dodatnih indeksa|日次補助指数の結果
Supplementary index formula comparison|Poređenje formula dodatnih indeksa|補助指数の計算式比較
Angström, GFDI and KBDI calculations|Proračuni Angströma, GFDI-ja i KBDI-ja|Angström・GFDI・KBDIの計算
Custom scenario|Prilagođeni scenarij|カスタムシナリオ
Loaded daily weather|Učitani dnevni vremenski podaci|読み込み済み日次気象
. Angström uses 13:00; GFDI uses noon; KBDI uses the daily maximum and complete noon-to-noon rainfall. These daily inputs differ from the current-hour FWI scenario above.|. Angström koristi 13:00; GFDI podne; KBDI dnevni maksimum i potpune padavine od podneva do podneva. Ovi dnevni ulazi razlikuju se od gornjeg FWI scenarija za trenutni sat.|。Angströmは13時、GFDIは正午、KBDIは日最高気温と正午間の完全な降水量を使用します。上の現在時刻のFWIシナリオとは入力が異なります。
Supplementary {0}|Dodatni indeks: {0}|補助指数：{0}
Reset supplementary inputs|Vrati ulaze dodatnih indeksa|補助指数の入力を戻す
Grass curing and annual rainfall are configured assumptions. Previous KBDI replays|Osušenost trave i godišnje padavine su podešene pretpostavke. Prethodni KBDI koristi|草の枯死率と年降水量は設定された仮定値です。前回KBDIの再計算日数：
available days from the configured initial state. This independent point calculation can differ from the saved grid's longer warm-up. Missing inputs remain blank.|dostupnih dana od početnog stanja. Nezavisni proračun tačke može se razlikovati od sačuvane mreže s dužim početnim periodom. Nedostajući ulazi ostaju prazni.|日分を初期状態から再計算します。保存グリッドはより長い初期期間を使うため、この独立した地点計算と異なる場合があります。不足する入力は空欄のままです。
Angström formula and terms|Angströmova formula i članovi|Angströmの計算式と各項
Humidity term:|Član vlažnosti:|湿度項：
; temperature term:|; temperaturni član:|；気温項：
. Lower values mean greater danger.|. Niže vrijednosti znače veću opasnost.|。低い値ほど危険です。
GFDI formula and assumptions|GFDI formula i pretpostavke|GFDIの計算式と仮定
T in °C, RH and curing C in %, wind V in km/h. C = 0 produces zero. This is McArthur Mark 3, not a measured grass moisture value.|T u °C, RH i osušenost C u %, vjetar V u km/h. C = 0 daje nulu. Ovo je McArthur Mark 3, a ne izmjerena vlažnost trave.|Tは°C、RHと枯死率Cは%、風速Vはkm/hです。C = 0の結果は0です。McArthur Mark 3であり、実測の草水分ではありません。
KBDI water balance and drying|KBDI vodni bilans i sušenje|KBDIの水収支と乾燥
Q = max(0, previous KBDI − effective rain)|Q = max(0, prethodni KBDI − efektivna kiša)|Q = max(0, 前回のKBDI − 有効降雨)
Today = clamp(Q + D, 0, 203.2) mm. R is mean annual rainfall in mm. The first 5.08 mm of each rain spell is intercepted; unused allowance carries into consecutive wet days and resets after a dry day.|Danas = clamp(Q + D, 0, 203.2) mm. R su prosječne godišnje padavine u mm. Prvih 5,08 mm svakog kišnog perioda se zadržava; neiskorišteni dio prenosi se kroz uzastopne kišne dane i resetuje nakon suhog dana.|当日値 = clamp(Q + D, 0, 203.2) mm。Rは平均年降水量（mm）です。各降雨期間の最初の5.08 mmを遮断し、未使用分は連続する降雨日に繰り越され、乾燥日の後にリセットされます。
KBDI calculation steps|Koraci KBDI proračuna|KBDIの計算手順
Intercepted rain (mm)|Zadržana kiša (mm)|遮断降雨量 (mm)
Effective rain (mm)|Efektivna kiša (mm)|有効降雨量 (mm)
Deficit after rain (mm)|Deficit nakon kiše (mm)|降雨後の不足量 (mm)
Drying increment (mm)|Povećanje zbog sušenja (mm)|乾燥増分 (mm)
Next interception allowance (mm)|Sljedeće zadržavanje (mm)|次回の遮断雨量 (mm)
Saved Angström, GFDI and KBDI maps|Sačuvane mape Angströma, GFDI-ja i KBDI-ja|保存済みAngström・GFDI・KBDI地図
Saved index|Sačuvani indeks|保存済み指数
Saved supplementary index|Sačuvani dodatni indeks|保存済み補助指数
Select a location first.|Prvo odaberite lokaciju.|先に地点を選択してください。
Loading saved index…|Učitavanje sačuvanog indeksa…|保存指数を読み込み中…
Saved national grid mean|Sačuvana državna sredina mreže|保存済み全国グリッド平均
Nearest saved grid point|Najbliža sačuvana tačka mreže|最寄りの保存グリッド地点
Saved supplementary value|Sačuvana vrijednost dodatnog indeksa|保存済み補助指数値
Audit point:|Tačka zapisa proračuna:|計算記録の地点：
Detailed inputs below belong to this individual grid point, not to the national mean.|Detaljni ulazi ispod odnose se na pojedinačnu tačku, a ne na državni prosjek.|以下の入力はこの個別グリッド地点の値であり、全国平均ではありません。
Saved supplementary calculation inputs|Sačuvani ulazi dodatnog proračuna|保存済み補助指数の計算入力
Exact inputs are unavailable for this older product. The saved raster value is retained; it is not replaced with a new calculation.|Tačni ulazi nisu dostupni za ovaj stariji proizvod. Sačuvana vrijednost rastera ostaje i ne zamjenjuje se novim proračunom.|この古いプロダクトには正確な入力がありません。保存ラスター値を保持し、新しい計算には置き換えません。
Canadian archive is unavailable.|Kanadska arhiva nije dostupna.|カナダ方式のアーカイブを利用できません。
Very low|Vrlo niska|非常に低い
Very Low|Vrlo niska|非常に低い
Low|Niska|低い
Moderate|Umjerena|中程度
High|Visoka|高い
Very high|Vrlo visoka|非常に高い
Very High|Vrlo visoka|非常に高い
Extreme|Ekstremna|極めて高い
Very extreme|Vrlo ekstremna|最大級
No data|Nema podataka|データなし
Angström index|Angströmov indeks|Angström指数
McArthur GFDI|McArthur GFDI|McArthur GFDI
KBDI drought index|KBDI indeks suše|KBDI干ばつ指数
Active events|Aktivni događaji|活動中の事象
Fire monitoring|Praćenje požara|火災監視
Fires|Požari|火災
Upload AWS data|Učitaj AWS podatke|AWSデータをアップロード
Daily AWS upload history|Dnevna historija učitavanja AWS podataka|AWSアップロードの日別履歴
Daily AWS station readings|Dnevna očitanja AWS stanica|AWS観測所の日別観測値
AWS station|AWS stanica|AWS観測所
Observation date|Datum mjerenja|観測日
Observation time|Vrijeme mjerenja|観測時刻
Previous day with readings|Prethodni dan s očitanjima|観測値のある前の日
Next day with readings|Sljedeći dan s očitanjima|観測値のある次の日
No AWS stations with saved readings.|Nema AWS stanica sa sačuvanim očitanjima.|観測値が保存されているAWS観測所はありません。
No station readings for this date.|Nema očitanja stanice za ovaj datum.|この日付の観測値はありません。
Unable to load AWS station readings.|Učitavanje očitanja AWS stanice nije uspjelo.|AWS観測所の観測値を読み込めませんでした。
Sensor data|Senzorski podaci|センサーデータ
Temperature|Temperatura|気温
Wind speed|Brzina vjetra|風速
Wind direction|Smjer vjetra|風向
Precipitation (mm)|Padavine (mm)|降水量 (mm)
Pressure (hPa)|Pritisak (hPa)|気圧 (hPa)
Wind speed (m/s)|Brzina vjetra (m/s)|風速 (m/s)
AWS upload date|Datum učitavanja AWS podataka|AWSアップロード日
Unable to load AWS upload history.|Učitavanje historije AWS datoteka nije uspjelo.|AWSアップロード履歴を読み込めませんでした。
No AWS files were uploaded on this date.|Na ovaj datum nije učitana nijedna AWS datoteka.|この日付にアップロードされたAWSファイルはありません。
AWS file|AWS datoteka|AWSファイル
Upload time|Vrijeme učitavanja|アップロード時刻
Previous page|Prethodna stranica|前のページ
Next page|Sljedeća stranica|次のページ
Archived {0} as AWS file #{1}.|Datoteka {0} arhivirana je kao AWS datoteka br. {1}.|{0}をAWSファイル番号{1}として保存しました。
Unable to inspect the AWS file. Check the file format and try again.|Pregled AWS datoteke nije uspio. Provjerite format i pokušajte ponovo.|AWSファイルを確認できませんでした。形式を確認してもう一度お試しください。
AWS upload failed. Please try again.|Učitavanje AWS datoteke nije uspjelo. Pokušajte ponovo.|AWSファイルをアップロードできませんでした。もう一度お試しください。
Sign out|Odjava|ログアウト
User administration|Administracija korisnika|ユーザー管理
New in 1 hour|Novo u 1 satu|過去1時間の新規
New in 24 hours|Novo u 24 sata|過去24時間の新規
High priority|Visok prioritet|優先度高
Extinguished (24h)|Ugašeno (24 h)|鎮火（24時間）
Highest current FRP|Najveći trenutni FRP|現在の最大FRP
Event|Događaj|事象
Location|Lokacija|場所
Source|Izvor|情報源
Reports|Prijave|報告
Suggested response|Preporučeni odgovor|推奨対応
Last seen / reported|Zadnje viđeno / prijavljeno|最終検知・報告
Operational status|Operativni status|運用状況
Loading fire monitoring...|Učitavanje praćenja požara...|火災監視を読み込み中...
Fire monitoring unavailable.|Praćenje požara nije dostupno.|火災監視を利用できません。
Interpretation:|Tumačenje:|解釈：
Fuel class help|Pomoć za klase goriva|燃料区分のヘルプ
Close fuel-class help|Zatvori pomoć za klase goriva|燃料区分のヘルプを閉じる
BiH fuel-class catalogue|Katalog klasa goriva BiH|BiH燃料区分一覧
FireWatch events and incident reports|FireWatch događaji i prijave incidenata|FireWatch事象とインシデント報告
Reported fire|Prijavljen požar|報告された火災
Reported location|Prijavljena lokacija|報告された場所
Incident reports|Prijave incidenata|インシデント報告
Satellite|Satelit|衛星
Verify first|Prvo provjeriti|要確認
No fire alerts.|Nema upozorenja o požarima.|火災警報はありません。
Review note:|Napomena pregleda:|確認メモ：
Alerts|Upozorenja|警報
satellite detections and public incident reports are grouped when they are within 3.5 km and 8 hours. They are not automatically confirmed fires.|satelitske detekcije i prijave građana grupišu se kad su unutar 3,5 km i 8 sati. To nisu automatski potvrđeni požari.|衛星検知と市民報告は3.5 km・8時間以内の場合にまとめられます。確認済み火災とは限りません。
blocking gaps|blokirajućih nedostataka|処理を妨げる不足項目
Missing:|Nedostaje:|不足：
Day|Dan|日
Pyretechnics-compatible proxy classes derived from ESA WorldCover. These descriptions support review; they are not local institutional approval.|Proxy klase kompatibilne s Pyretechnics, izvedene iz ESA WorldCover. Opisi služe za pregled i nisu lokalno institucionalno odobrenje.|ESA WorldCover由来のPyretechnics互換の代理区分です。これらは確認用の説明であり、地域機関の承認ではありません。
Response readiness|Spremnost za odgovor|対応準備状況
Response station|Vatrogasna stanica za odgovor|対応する消防署
Nearest stations|Najbliže stanice|最寄りの消防署
Other stations|Ostale stanice|その他の消防署
Choose a station|Odaberite vatrogasnu stanicu|消防署を選択
The selected station is unavailable.|Odabrana stanica nije dostupna.|選択した消防署は利用できません。
Building response-readiness preview...|Priprema pregleda spremnosti za odgovor...|対応準備状況のプレビューを作成中...
Live preview · not saved|Pregled uživo · nije sačuvano|ライブプレビュー・未保存
Mapped road|Kartirana cesta|地図上の道路
Water source|Izvor vode|水源
Unavailable|Nedostupno|利用不可
Ranked stations|Rangirane stanice|拠点の順位
No verified station coordinates available.|Nema provjerenih koordinata stanica.|確認済みの拠点座標がありません。
Staging screening point|Tačka za okupljanje (provjera)|集結候補地点
Save new plan snapshot|Sačuvaj novu verziju plana|計画の新しい版を保存
Required review evidence or operational note|Obavezan dokaz pregleda ili operativna napomena|確認証拠または運用メモ（必須）
Approve|Odobri|承認
Reject|Odbij|却下
Plan history|Historija plana|計画の履歴
Loading plan history...|Učitavanje historije plana...|計画の履歴を読み込み中...
Unable to load plan history: {0}|Nije moguće učitati historiju plana: {0}|計画の履歴を読み込めません：{0}
No saved plan versions yet.|Još nema sačuvanih verzija plana.|保存済みの計画版はまだありません。
Version {0}|Verzija {0}|版{0}
Saved by {0}|Sačuvao/la: {0}|保存者：{0}
Reviewed by {0} · {1}|Pregledao/la: {0} · {1}|確認者：{0}・{1}
Unknown user|Nepoznat korisnik|不明なユーザー
View|Prikaži|表示
Shown|Prikazano|表示中
Viewing saved version {0}|Prikazana sačuvana verzija {0}|保存済みの版{0}を表示中
Back to latest|Nazad na najnoviju|最新に戻る
Draft|Nacrt|下書き
Approved|Odobreno|承認済み
Rejected|Odbijeno|却下
National coverage · advisory|Državna pokrivenost · savjetodavno|全国対象・参考情報
Bosnia and Herzegovina Fire Intelligence|Analitika požara Bosne i Hercegovine|ボスニア・ヘルツェゴビナ火災分析
Inputs ready|Ulazni podaci spremni|入力準備完了
Loading BiH intelligence...|Učitavanje analitike za BiH...|BiH分析を読み込み中...
No product|Nema proizvoda|プロダクトなし
EFFIS Europe scale|EFFIS evropska skala|EFFIS欧州スケール
Build provisional BiH fuel model|Izradi privremeni model goriva BiH|BiHの暫定燃料モデルを作成
All entries begin as|Svi unosi počinju kao|すべての項目の初期状態：
Awaiting institutional review|Čeka institucionalni pregled|機関による審査待ち
Approve entries and sign|Odobri unose i potpiši|項目を承認して署名
Evidence/reviewer note required|Obavezna napomena / dokaz recenzenta|証拠・審査メモ（必須）
Final approval requires separate Forestry Service and Civil Protection sign-offs.|Konačno odobrenje traži odvojene potpise šumarske službe i civilne zaštite.|最終承認には森林局と市民保護機関それぞれの署名が必要です。
Approved BiH FWI COG · today|Odobreni FWI COG za BiH · danas|承認済みBiH FWI COG・本日
Download COG|Preuzmi COG|COGをダウンロード
Download PNG|Preuzmi PNG|PNGをダウンロード
The preview and PNG use the EFFIS Europe colour scale. The COG contains the original grid values.|Pregled i PNG koriste evropsku skalu boja EFFIS. COG sadrži izvorne vrijednosti mreže.|プレビューとPNGには欧州EFFISのカラースケールを使用しています。COGには元の格子値が含まれています。
FWI history|Historija FWI indeksa|FWI履歴
Mine-affected areas|Minirana područja|地雷汚染地域
Estimates based on local ESA WorldCover data may differ from estimates based on CLC.|Procjene zasnovane na lokalnim podacima ESA WorldCover mogu odstupati od procjena zasnovanih na CLC-u.|ローカルのESA WorldCoverデータに基づく推計値は、CLCに基づく推計値と異なる場合があります。
FireWatch events by canton|FireWatch događaji po kantonu|カントン別のFireWatchイベント
FireWatch events by source|FireWatch događaji po izvoru|データソース別のFireWatchイベント
Unable to download the COG. Please try again.|Preuzimanje COG datoteke nije uspjelo. Pokušajte ponovo.|COGをダウンロードできませんでした。もう一度お試しください。
No evidence note|Nema napomene o dokazu|証拠メモなし
Fire incident details|Detalji požara|火災インシデントの詳細
Close|Zatvori|閉じる
Map settings|Postavke karte|地図設定
Map renderer|Prikaz karte|地図描画エンジン
Mapbox requires a configured public access token.|Mapbox zahtijeva konfigurisan javni pristupni token.|Mapboxを使用するには公開アクセストークンの設定が必要です。
Loading event...|Učitavanje događaja...|事象を読み込み中...
Loading...|Učitavanje...|読み込み中...
Status|Status|状態
Priority|Prioritet|優先度
Coordinates|Koordinate|座標
Confidence|Pouzdanost|信頼度
Peak / latest FRP|Najveći / zadnji FRP|最大・最新FRP
Sources|Izvori|情報源
Nearest road|Najbliža cesta|最寄りの道路
Forest / protected area|Šuma / zaštićeno područje|森林・保護区
Forest composition|Sastav šume|森林構成
Land cover|Zemljišni pokrov|土地被覆
Protected areas|Zaštićena područja|保護区
Potential exposure|Potencijalna izloženost|潜在的な曝露
Potentially exposed|Potencijalno izloženo|曝露の可能性
Operational case|Operativni slučaj|運用案件
Response workflow|Tok odgovora|対応手順
Assign to me|Dodijeli meni|自分に割り当て
Operational note|Operativna napomena|運用メモ
Verification, resources, access or command note|Napomena o provjeri, resursima, pristupu ili komandi|確認・資源・アクセス・指令メモ
Save update|Sačuvaj izmjenu|変更を保存
Operations|Operacije|運用
Operational audit|Operativni zapis|運用監査
Satellite lifecycle|Satelitski životni ciklus|衛星検知の経過
No activity recorded.|Nema zabilježenih aktivnosti.|活動の記録はありません。
Unassigned|Nije dodijeljeno|未割り当て
Unknown|Nepoznato|不明
Unresolved|Neriješeno|未解決
Reporter|Prijavio|報告者
System|Sistem|システム
Field report|Terenska prijava|現地報告
Fire Intelligence|Analitika požara|火災分析
Advisory intelligence.|Savjetodavna analitika.|参考分析。
These products never change incident status, dispatch resources, or issue public warnings.|Ovi proizvodi nikad ne mijenjaju status incidenta, ne upućuju resurse i ne izdaju javna upozorenja.|これらのプロダクトは、インシデント状態の変更、資源派遣、一般向け警報の発令を行いません。
Fire Intelligence is available only within Bosnia and Herzegovina.|Analitika požara dostupna je samo unutar Bosne i Hercegovine.|火災分析はボスニア・ヘルツェゴビナ国内のみ利用できます。
Verified perimeter and version history|Provjereni perimetar i historija verzija|確認済み外周と版履歴
Paste GeoJSON Polygon or MultiPolygon|Zalijepite GeoJSON Polygon ili MultiPolygon|GeoJSON PolygonまたはMultiPolygonを貼り付け
Add perimeter version|Dodaj verziju perimetra|外周の版を追加
No perimeter versions.|Nema verzija perimetra.|外周の版はありません。
Perimeter saved for review.|Perimetar sačuvan za pregled.|確認用に外周を保存しました。
Perimeter approved.|Perimetar odobren.|外周を承認しました。
Perimeter rejected.|Perimetar odbijen.|外周を却下しました。
Sentinel-2 burn severity|Sentinel-2 intenzitet opožarenosti|Sentinel-2焼損度
Run severity assessment|Pokreni procjenu intenziteta|焼損度評価を実行
Severity assessment queued.|Procjena intenziteta je u redu čekanja.|焼損度評価を待ち行列に追加しました。
No assessments.|Nema procjena.|評価はありません。
Assessment approved.|Procjena odobrena.|評価を承認しました。
Assessment rejected.|Procjena odbijena.|評価を却下しました。
Assessment pending. Run the fire GIS enrichment backfill for older events.|Procjena na čekanju. Za starije događaje pokrenite GIS dopunu podataka.|評価待ちです。古い事象には火災GIS補完処理を実行してください。
Impact records|Zapisi o uticaju|影響の記録
Recovery observations|Opažanja oporavka|回復の観測
Pyretechnics spread scenarios|Pyretechnics scenariji širenja|Pyretechnics延焼シナリオ
Run Pyretechnics test scenario|Pokreni Pyretechnics testni scenarij|Pyretechnicsテストシナリオを実行
No Pyretechnics scenarios yet.|Još nema Pyretechnics scenarija.|Pyretechnicsシナリオはまだありません。
Arrival-time COG|COG vremena dolaska|到達時刻COG
Perimeters GeoJSON|Perimetri GeoJSON|外周GeoJSON
Responding station|Stanica koja interveniše|対応する消防署
Load {0} layers in controlled batches?|Učitati {0} slojeva u kontrolisanim serijama?|{0}件のレイヤーを段階的に読み込みますか？
Estimated map cost: {0} units; {1} vector-tile and {2} raster layers. The map will remain usable while the layers are added. You can use Clear view to cancel.|Procijenjeno opterećenje mape: {0} jedinica; {1} vektorskih i {2} rasterskih slojeva. Mapa ostaje upotrebljiva dok se slojevi dodaju. Učitavanje možete prekinuti dugmetom Očisti prikaz.|地図の推定負荷：{0}単位（ベクタータイル{1}件、ラスター{2}件）。レイヤーの追加中も地図は使用できます。「表示をクリア」で中止できます。
Load layers|Učitaj slojeve|レイヤーを読み込む
Try again with CLC|Pokušaj ponovo sa CLC|CLCで再試行
Only Bosnia and Herzegovina|Samo Bosna i Hercegovina|ボスニア・ヘルツェゴビナのみ
The perimeter must lie inside Bosnia and Herzegovina.|Perimetar mora biti unutar Bosne i Hercegovine.|外周はボスニア・ヘルツェゴビナ国内にある必要があります。
The file cannot be used|Fajl se ne može koristiti|このファイルは使用できません
Upload the burnt-area polygon as a GeoJSON file, or draw it on the map.|Učitajte poligon izgorjele površine kao GeoJSON fajl ili ga nacrtajte na mapi.|焼失区域のポリゴンをGeoJSONファイルでアップロードするか、地図上に描画してください。
Download example|Preuzmi primjer|サンプルをダウンロード
No file chosen. GeoJSON (.geojson or .json), WGS 84, up to 5 MB.|Fajl nije odabran. GeoJSON (.geojson ili .json), WGS 84, do 5 MB.|ファイルが選択されていません。GeoJSON（.geojsonまたは.json）、WGS 84、5 MBまで。
No data for this period.|Nema podataka za ovaj period.|この期間のデータはありません。
Count|Broj|件数
Fire danger trend|Trend opasnosti od požara|火災危険度の推移
The fire-danger archive is currently unavailable.|Arhiva opasnosti od požara trenutno nije dostupna.|火災危険度アーカイブは現在利用できません。
Daily BiH mean of the saved index maps, last 12 months|Dnevni prosjek za BiH iz sačuvanih mapa indeksa, posljednjih 12 mjeseci|保存済み指数マップのBiH日平均（過去12か月）
Fire danger 2025 vs 2026|Opasnost od požara 2025. i 2026.|火災危険度 2025年と2026年
Monthly mean of the daily BiH means|Mjesečni prosjek dnevnih prosjeka za BiH|BiH日平均の月平均
The archive has no 2025 days yet; only 2026 is shown.|Arhiva još nema dana iz 2025; prikazana je samo 2026.|アーカイブには2025年のデータがまだないため、2026年のみ表示しています。
Satellite detections by month|Satelitske detekcije po mjesecima|月別の衛星検知
2025 compared with 2026|2025. u poređenju sa 2026.|2025年と2026年の比較
Hotspot detections in 2026|Detekcije žarišta u 2026.|2026年のホットスポット検知
Active FireWatch events|Aktivni FireWatch događaji|アクティブなFireWatchイベント
High-priority events|Događaji visokog prioriteta|高優先度イベント
Highest current FRP (MW)|Najveći trenutni FRP (MW)|現在の最大FRP（MW）
Satellite fire events are shown separately from incident reports; linked reports are not added to these counts.|Satelitski požarni događaji prikazani su odvojeno od prijava incidenata; povezane prijave nisu uračunate u ove brojeve.|衛星火災イベントはインシデント報告とは別に表示され、関連する報告はこれらの件数に含まれません。
Only GeoJSON files (.geojson or .json) can be uploaded.|Mogu se učitati samo GeoJSON fajlovi (.geojson ili .json).|アップロードできるのはGeoJSONファイル（.geojsonまたは.json）のみです。
The file is larger than 5 MB.|Fajl je veći od 5 MB.|ファイルが5 MBを超えています。
The file is empty.|Fajl je prazan.|ファイルが空です。
The file is not valid JSON.|Fajl nije ispravan JSON.|ファイルが有効なJSONではありません。
The file is not GeoJSON: expected a FeatureCollection, Feature, Polygon or MultiPolygon.|Fajl nije GeoJSON: očekuje se FeatureCollection, Feature, Polygon ili MultiPolygon.|GeoJSONではありません。FeatureCollection、Feature、PolygonまたはMultiPolygonが必要です。
The file contains no polygon. The burnt area must be a Polygon or MultiPolygon.|Fajl ne sadrži poligon. Izgorjela površina mora biti Polygon ili MultiPolygon.|ポリゴンが含まれていません。焼失区域はPolygonまたはMultiPolygonである必要があります。
A polygon ring is not closed or has fewer than four positions.|Prsten poligona nije zatvoren ili ima manje od četiri tačke.|ポリゴンのリングが閉じていないか、頂点が4つ未満です。
Coordinates must be longitude and latitude in degrees (WGS 84). Enter the source SRID for projected coordinates.|Koordinate moraju biti geografska dužina i širina u stepenima (WGS 84). Za projektovane koordinate unesite izvorni SRID.|座標は経度・緯度（度、WGS 84）である必要があります。投影座標の場合は元のSRIDを入力してください。
CLC is not available; land cover is estimated from local municipal values.|CLC nije dostupan; pokrov se procjenjuje iz lokalnih vrijednosti općina.|CLCは利用できません。土地被覆は自治体のローカル値から推定しています。
CLC is not available; local land cover (ESA WorldCover) is used.|CLC nije dostupan; koristi se lokalni pokrov (ESA WorldCover).|CLCは利用できません。ローカルの土地被覆（ESA WorldCover）を使用しています。
Road length is estimated from local municipal values.|Dužina cesta procijenjena je iz lokalnih vrijednosti općina.|道路延長は自治体のローカル値から推定しています。
Building counts are estimated from local municipal values.|Broj objekata procijenjen je iz lokalnih vrijednosti općina.|建物数は自治体のローカル値から推定しています。
Estimated from the land-cover shares of the municipalities the perimeter overlaps. Values may differ from CLC and from the actual burnt area.|Procjena prema udjelima pokrova općina koje perimetar obuhvata. Vrijednosti se mogu razlikovati od CLC-a i od stvarne izgorjele površine.|外周が重なる自治体の土地被覆割合から推定しています。CLCや実際の焼失区域とは異なる場合があります。
OK|U redu|OK
Confirm|Potvrdi|確認
Error|Greška|エラー
Warning|Upozorenje|警告
Done|Gotovo|完了
Municipal land-cover shares|Udjeli pokrova po općinama|自治体別の土地被覆割合
Municipal road density|Gustina cesta po općinama|自治体別の道路密度
Municipal building density|Gustina objekata po općinama|自治体別の建物密度
A super admin must approve the polygon before it appears on the layer.|Superadmin mora odobriti poligon prije nego što se pojavi na sloju.|レイヤーに表示される前に、スーパー管理者がポリゴンを承認する必要があります。
Approvals|Odobravanja|承認
Approve this polygon?|Odobriti ovaj poligon?|このポリゴンを承認しますか？
Change of {0} polygons|Izmjena {0} poligona|{0}件のポリゴンの変更
Choose a polygon layer|Odaberite sloj poligona|ポリゴンレイヤーを選択
Click on the map to add points.|Kliknite na mapu da dodate tačke.|地図をクリックして点を追加します。
Create|Kreiraj|作成
Drawing map|Mapa za crtanje|描画用の地図
Existing polygons are reshaped on the main map: choose a layer and open it in the map editor. Changes from users other than a super admin also wait for approval.|Postojeći poligoni se mijenjaju na glavnoj mapi: odaberite sloj i otvorite ga u editoru mape. Izmjene korisnika koji nisu superadmin također čekaju odobrenje.|既存のポリゴンはメイン地図で編集します。レイヤーを選択して地図エディターで開いてください。スーパー管理者以外の変更も承認待ちになります。
Geoeditor|Geoeditor|ジオエディター
Geometry change|Izmjena geometrije|ジオメトリの変更
It will be written to the layer {0}.|Biće upisan u sloj {0}.|レイヤー{0}に書き込まれます。
My submissions|Moji prijedlozi|自分の申請
New polygon|Novi poligon|新しいポリゴン
New polygons are sent to a super admin for approval before they appear on the layer.|Novi poligoni se šalju superadminu na odobrenje prije nego što se pojave na sloju.|新しいポリゴンは、レイヤーに表示される前にスーパー管理者の承認に送られます。
No submissions.|Nema prijedloga.|申請はありません。
Note|Napomena|メモ
Open in map editor|Otvori u editoru mape|地図エディターで開く
Polygon|Poligon|ポリゴン
Polygon approved|Poligon odobren|ポリゴンを承認しました
Polygon rejected|Poligon odbijen|ポリゴンを却下しました
Polygon saved|Poligon sačuvan|ポリゴンを保存しました
Reason for rejection|Razlog odbijanja|却下の理由
Reject this polygon?|Odbiti ovaj poligon?|このポリゴンを却下しますか？
Reviewed by {0}|Pregledao/la {0}|{0}が確認
Save polygon|Sačuvaj poligon|ポリゴンを保存
Send for approval|Pošalji na odobrenje|承認に送信
Sent for approval|Poslano na odobrenje|承認に送信しました
Submitted by|Poslao/la|申請者
Submitted polygon|Poslani poligon|申請されたポリゴン
The author sees the note.|Autor vidi napomenu.|作成者はこのメモを確認できます。
The decision was not saved|Odluka nije sačuvana|判断は保存されませんでした
The polygon must lie inside Bosnia and Herzegovina.|Poligon mora biti unutar Bosne i Hercegovine.|ポリゴンはボスニア・ヘルツェゴビナ国内にある必要があります。
The polygon was added to the layer.|Poligon je dodan na sloj.|ポリゴンをレイヤーに追加しました。
The polygon was not saved|Poligon nije sačuvan|ポリゴンは保存されませんでした
e.g. Burnt area Trebević|npr. Izgorjela površina Trebević|例：トレベヴィチの焼失区域
Pending|Na čekanju|保留中
All|Sve|すべて
Edit|Uredi|編集
Layer|Sloj|レイヤー
Undo|Poništi|元に戻す
Enter a note.|Unesite napomenu.|メモを入力してください。
Only a super admin can approve or reject drawn polygons.|Samo superadmin može odobriti ili odbiti nacrtane poligone.|描画されたポリゴンを承認・却下できるのはスーパー管理者のみです。
This submission has already been reviewed.|Ovaj prijedlog je već pregledan.|この申請はすでに確認済みです。
Loading|Učitavanje|読み込み中
Unable to load submissions.|Nije moguće učitati prijedloge.|申請を読み込めません。
`;

export const messages: Record<string, readonly [string, string]> = Object.fromEntries(
  rows.trim().split('\n').map(line => {
    const [en, bs, ja] = line.split('|');
    if (!en || !bs || !ja) throw new Error(`Invalid translation row: ${line}`);
    return [en, [bs, ja]];
  }),
);
