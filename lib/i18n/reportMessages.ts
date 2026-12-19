/** Shared with backend PDF/JSON exports by scripts/export-pdr-translations.mjs. */
const rows = `
Nearby mapped water|Obližnja evidentirana voda|近くの地図上の水域
Nearby mapped water (current lookup)|Obližnja evidentirana voda (trenutna pretraga)|近くの地図上の水域（現在の検索結果）
Save a new version to include this result in the plan.|Sačuvaj novu verziju da uključiš ovaj rezultat u plan.|この結果を計画に含めるには、新しい版を保存してください。
{0} m straight-line distance|{0} m zračne udaljenosti|直線距離 {0} m
Firefighting access and water availability are unverified.|Pristup za gašenje požara i dostupnost vode nisu potvrđeni.|消防隊の進入可否と取水の可否は未確認です。
Plan snapshot saved|Verzija plana je sačuvana|計画版を保存しました
Response plan|Plan odgovora|対応計画
Saved plan versions|Sačuvane verzije plana|保存済みの計画版
Unable to open the selected plan version.|Odabranu verziju plana nije moguće otvoriti.|選択した計画版を開けませんでした。
Download PDF|Preuzmi PDF|PDFをダウンロード
Saved at|Vrijeme čuvanja|保存日時
Reviewed at|Vrijeme pregleda|確認日時
Review note|Napomena pregleda|確認メモ
Warnings|Upozorenja|警告
This version has already been reviewed.|Ova verzija je već pregledana.|この版はすでに確認済みです。
Operator review is required. This plan does not dispatch resources or replace incident command.|Potreban je pregled operatera. Plan ne aktivira resurse niti zamjenjuje komandu incidenta.|担当者による確認が必要です。この計画は出動を指示したり、現場指揮に代わったりするものではありません。
No verified firefighter station coordinates are available for this event.|Za ovaj događaj nema potvrđenih koordinata vatrogasnih stanica.|この事案で確認済みの消防署の座標はありません。
No eligible mapped access road is available.|Nema odgovarajućeg evidentiranog pristupnog puta.|利用条件を満たす地図上の進入路はありません。
No mapped water source is available.|Nema evidentiranog izvora vode.|地図上に水源がありません。
Preliminary exposure screening has not completed.|Preliminarna procjena izloženosti još nije završena.|予備的な曝露評価はまだ完了していません。
Station distances are straight-line screening estimates, not routable travel times.|Udaljenosti do stanica su okvirne procjene po pravoj liniji, bez vremena putovanja cestom.|消防署までの距離は概算の直線距離であり、道路での所要時間ではありません。
Not checked for road access, ownership, terrain, smoke, live fire position, or field safety.|Nisu provjereni pristup cestom, vlasništvo, teren, dim, trenutni položaj požara ni sigurnost na terenu.|道路からの進入、所有権、地形、煙、火災の現位置、現場の安全性は未確認です。
Approximately upwind using reported wind-from direction {0}°.|Približno uz vjetar prema prijavljenom smjeru iz kojeg vjetar puše ({0}°).|報告された風向（{0}°）に基づくおおよその風上地点です。
Plan version {0} saved as a draft. Add a review note, then approve or reject it.|Verzija {0} plana sačuvana je kao nacrt. Dodaj napomenu, pa odobri ili odbij plan.|計画の第{0}版を下書きとして保存しました。レビューコメントを入力し、承認または却下してください。
Plan version {0} approved.|Verzija {0} plana je odobrena.|計画の第{0}版を承認しました。
Plan version {0} rejected.|Verzija {0} plana je odbijena.|計画の第{0}版を却下しました。
The plan change could not be saved.|Izmjenu plana nije bilo moguće sačuvati.|計画の変更を保存できませんでした。
History|Historija|履歴
Latest FWI|Posljednji FWI|最新のFWI
Maximum FWI|Najveći FWI|最大FWI
Average FWI|Prosječni FWI|平均FWI
Date from|Datum od|開始日
Date to|Datum do|終了日
Select a range of up to 366 days.|Odaberi raspon do 366 dana.|366日以内の期間を選択してください。
Latest available value|Posljednja dostupna vrijednost|最新の利用可能な値
Some days in the selected range have no results.|Za neke dane u odabranom rasponu nema rezultata.|選択した期間には結果がない日があります。
Point calculation from weather inputs for the selected date range and location. Results may differ from the saved raster.|Proračun za tačku koristi meteorološke podatke za odabrani raspon datuma i lokaciju. Rezultat se može razlikovati od sačuvanog rastera.|選択した期間と地点の気象データから計算します。結果は保存済みラスターと異なる場合があります。
No daily Canadian FWI observations are available for the selected location and date range.|Za odabranu lokaciju i raspon datuma nema dnevnih opažanja za kanadski FWI.|選択した地点と期間にはカナダ式FWIの日別観測データがありません。
No index results are available for the selected location and date range.|Za odabranu lokaciju i raspon datuma nema rezultata indeksa.|選択した地点と期間には指数の結果がありません。
Point calculation from weather inputs for the selected date and location. Results may differ from the saved raster.|Proračun za tačku koristi meteorološke podatke za odabrani datum i lokaciju. Rezultat se može razlikovati od sačuvanog rastera.|選択した日付と地点の気象データから計算します。結果は保存済みラスターと異なる場合があります。
Unable to load index calculations.|Učitavanje proračuna indeksa nije uspjelo.|指数の計算結果を読み込めませんでした。
Index inputs and intermediate values|Ulazni podaci i međuvrijednosti indeksa|指数の入力値と中間値
The selected location and date have incomplete inputs for this index.|Za odabranu lokaciju i datum nedostaju ulazni podaci za ovaj indeks.|選択した地点と日付では、この指数の入力データが不足しています。
KBDI (mm)|KBDI (mm)|KBDI（mm）
Minimum zoom|Minimalni nivo zumiranja|最小ズームレベル
Stroke pattern|Uzorak obruba|輪郭線のパターン
Solid stroke|Puna linija|実線
Dashed stroke|Isprekidana linija|破線
Dotted stroke|Tačkasta linija|点線
Forest stands|Šumske sastojine|林分
Forest management boundaries|Granice gazdovanja šumama|森林管理区域の境界
Forest roads|Šumski putevi|林道
Ownership & encroachment|Vlasništvo i uzurpacija|所有権と不法占有
Soils & site typology|Tla i tipologija staništa|土壌と立地類型
Fire protection|Zaštita od požara|防火
Water protection zones|Zone zaštite voda|水源保護区域
Map labels|Oznake na karti|地図ラベル
Map sheets & frames|Listovi i okviri karte|図郭と地図シート
Power lines|Dalekovodi|送電線
Mine areas|Minirana područja|地雷区域
Erosion|Erozija|侵食
Rain|Kiša|雨
Open-Meteo model weather|Open-Meteo modelski vremenski podaci|Open-Meteoモデル気象データ
Loading map|Učitavanje karte|地図を読み込み中
Loading damage reports|Učitavanje izvještaja o šteti|被害報告を読み込み中
Loading users|Učitavanje korisnika|ユーザーを読み込み中
Loading fire operations|Učitavanje požarnih operacija|火災対応情報を読み込み中
Renderer|Način iscrtavanja|描画方式
Color ramp|Gradijent boja|カラーランプ
Fill opacity|Prozirnost ispune|塗りつぶしの不透明度
Line weight|Debljina linije|線幅
Stroke|Obrub|輪郭線
Layer|Sloj|レイヤー
Feature ID|ID objekta|地物ID
Fields|Polja|フィールド
Name|Naziv|名前
Layer kind|Vrsta sloja|レイヤー種別
Acquired|Snimljeno|取得日
Resolution|Rezolucija|解像度
Meaning|Značenje|意味
Latest scene|Posljednji snimak|最新のシーン
Nearest-road search|Pretraga najbliže ceste|最寄り道路の検索
Layer ID|ID sloja|レイヤーID
Map resolution|Rezolucija karte|地図の解像度
Family|Porodica|分類群
Type|Vrsta|種類
West|Zapad|西
South|Jug|南
East|Istok|東
North|Sjever|北
Storage|Skladište|保存先
Driver|Upravljački program|ドライバー
Schema|Shema|スキーマ
Table|Tabela|テーブル
Fill|Ispuna|塗りつぶし
Marker|Oznaka|マーカー
Point outline|Obrub tačke|点の輪郭線
Opacity|Prozirnost|不透明度
Weight|Debljina|太さ
Point radius|Poluprečnik tačke|点の半径
Active FireWatch events|Aktivni FireWatch događaji|有効なFireWatch事象
High-priority events|Događaji visokog prioriteta|優先度の高い事象
Fire Weather Index (FWI)|Meteorološki indeks požarne opasnosti (FWI)|火災気象指数 (FWI)
Grassland fire danger (GFDI)|Opasnost od požara trave (GFDI)|草地火災危険度 (GFDI)
Keetch–Byram drought index (KBDI)|Keetch–Byram indeks suše (KBDI)|Keetch–Byram干ばつ指数 (KBDI)
Keetch-Byram drought index (KBDI)|Keetch–Byram indeks suše (KBDI)|Keetch–Byram干ばつ指数 (KBDI)
Grid coverage: {0}%|Pokrivenost mreže: {0}%|グリッドのカバー率：{0}%
FWI from stations and model|FWI – stanice + model|観測所とモデルによるFWI
Station observations and Open-Meteo model|Stanična opažanja i Open-Meteo model|観測所の観測値とOpen-Meteoモデル
FWI from weather stations (AWS)|FWI iz meteoroloških stanica (AWS)|気象観測所によるFWI (AWS)
Vegetation dryness (VDM)|Suhoća vegetacije (VDM)|植生乾燥度 (VDM)
NDVI vegetation greenness|NDVI zelenilo vegetacije|NDVI植生緑度
NDII vegetation moisture|NDII vlažnost vegetacije|NDII植生水分
Satellite hotspot detections|Satelitske detekcije žarišta|衛星ホットスポット検知
Additional incident details (optional)|Dodatni podaci o incidentu (opcionalno)|インシデントの追加情報（任意）
Estimated affected area (ha)|Procijenjena pogođena površina (ha)|推定被災面積 (ha)
Satellite fire events are shown separately from incident reports; linked reports are not added to these counts.|Satelitski požarni događaji prikazani su odvojeno od prijava incidenata; povezane prijave ne dodaju se ovom broju.|衛星火災事象はインシデント報告と別に表示され、関連する報告はこの件数に加算されません。
Highest current FRP (MW)|Najveći trenutni FRP (MW)|現在の最大FRP (MW)
Bosnian NFFIS FWI (original)|Bosanski NFFIS FWI (originalni)|ボスニア方式NFFIS FWI（元の計算式）
Canadian FWI COG (EFFIS scale)|Kanadski FWI COG (EFFIS skala)|カナダ方式FWI COG（EFFISスケール）
API usage|API potrošnja|API使用量
At least {0}|Najmanje {0}|少なくとも{0}
Mapped buildings ≤ {0}|Kartirani objekti ≤ {0}|登録済み建物 ≤ {0}
No approved {0} raster is saved for the selected date.|Nema sačuvanog odobrenog rastera {0} za odabrani datum.|選択した日付には承認済みの{0}ラスターは保存されていません。
Mapbox requires VITE_MAPBOX_ACCESS_TOKEN with a valid public pk.* token.|Mapbox zahtijeva VITE_MAPBOX_ACCESS_TOKEN s važećim javnim pk.* tokenom.|Mapboxには有効な公開pk.*トークンを持つVITE_MAPBOX_ACCESS_TOKENが必要です。
Unable to load weather data for the selected location.|Nije moguće učitati vremenske podatke za odabranu lokaciju.|選択した地点の気象データを読み込めません。
Road: {0}|Cesta: {0}|道路：{0}
Building: {0}|Objekt: {0}|建物：{0}
Protected-area ecological value|Ekološka vrijednost zaštićenog područja|保護区域の生態学的価値
Not covered by data|Nije pokriveno podacima|データの対象外
Fire|Požar|火災
Flood|Poplava|洪水
Σ land-cover ha × rate(CLC code or EU group) + Σ road km × rate(class) + Σ buildings × rate(type) + protected ha × ecological rate|Σ površina pokrova (ha) × stopa(CLC šifra ili EU grupa) + Σ ceste (km) × stopa(klasa) + Σ objekti × stopa(vrsta) + zaštićena površina (ha) × ekološka stopa|Σ 土地被覆面積 (ha) × 単価(CLCコードまたはEU区分) + Σ 道路延長 (km) × 単価(分類) + Σ 建物数 × 単価(種類) + 保護区域面積 (ha) × 生態系単価
Unit|Jedinica|単位
No coefficient set has been approved by the methodological team.|Metodološki tim nije odobrio nijedan set koeficijenata.|方法論チームが承認した係数セットはありません。
WorldCover classification requires a separately approved methodology; CLC coefficients are not applied automatically.|WorldCover klasifikacija zahtijeva zasebno odobrenu metodologiju; CLC koeficijenti se ne primjenjuju automatski.|WorldCover分類には別途承認された方法論が必要です。CLC係数は自動適用されません。
NFFIS Incident Report|NFFIS izvještaj o incidentu|NFFISインシデント報告書
Generated by the NFFIS system|Generisano u NFFIS sistemu|NFFISシステムによる自動生成
Report|Izvještaj|報告書
Incident type not specified|Vrsta incidenta nije navedena|インシデント種別未指定
Reported|Prijavljeno|報告済み
Reported by|Prijavio|報告者
Situation report|Opis situacije|状況報告
Incident attributes|Atributi incidenta|インシデント属性
Affected area|Pogođena površina|被災面積
Personnel / vehicles|Osoblje / vozila|人員・車両
Fatalities / injured / evacuated|Smrtno stradali / povrijeđeni / evakuisani|死者・負傷者・避難者
Latitude|Geografska širina|緯度
Longitude|Geografska dužina|経度
Timezone|Vremenska zona|タイムゾーン
Environmental conditions|Vremenski uslovi|環境条件
Current conditions|Trenutni uslovi|現在の状況
Temperature / feels like|Temperatura / subjektivni osjećaj|気温・体感温度
Wind / direction / gusts|Vjetar / smjer / udari|風速・風向・突風
Humidity / cloud cover|Vlažnost / oblačnost|湿度・雲量
Pressure / precipitation|Pritisak / padavine|気圧・降水量
This document was automatically generated from data recorded in the NFFIS system.|Ovaj dokument je automatski generisan iz podataka unesenih u NFFIS sistem.|この文書はNFFISシステムに記録されたデータから自動生成されました。
Federation of Bosnia and Herzegovina|Federacija Bosne i Hercegovine|ボスニア・ヘルツェゴビナ連邦
Based on information recorded in the NFFIS system, the following automatically generated report is submitted:|Na osnovu podataka evidentiranih u NFFIS sistemu dostavlja se sljedeći automatski generisani izvještaj:|NFFISシステムに記録された情報に基づき、以下の自動生成報告書を提出します。
DAILY REPORT ON WEATHER AND OTHER INCIDENTS|DNEVNI IZVJEŠTAJ O VREMENSKIM I DRUGIM INCIDENTIMA|気象およびその他のインシデントの日次報告書
SUMMARY|SAŽETAK|概要
WEATHER CONDITIONS|VREMENSKI USLOVI|気象状況
FIREWATCH SATELLITE ALERTS|FIREWATCH SATELITSKA UPOZORENJA|FIREWATCH衛星警報
Incident reports recorded in the reporting period:|Broj prijavljenih incidenata u izvještajnom periodu:|報告期間内に記録されたインシデント報告数：
This report was compiled automatically from information entered in NFFIS, including available location and weather data.|Izvještaj je automatski sastavljen iz podataka unesenih u NFFIS, uključujući dostupne lokacije i vremenske podatke.|この報告書は、利用可能な位置情報と気象データを含むNFFISの登録情報から自動作成されました。
Satellite fire events or thermal anomalies recorded in the reporting period:|Broj satelitskih požarnih događaja ili toplotnih anomalija u izvještajnom periodu:|報告期間内に衛星から記録された火災事象または熱異常の数：
Active alert|Aktivno upozorenje|有効な警報
No longer active|Više nije aktivno|終了した警報
Last observed|Posljednje opažanje|最終観測
Peak FRP|Najveći FRP|最大FRP
No FireWatch satellite alerts were recorded for the selected date.|Za odabrani datum nisu evidentirana FireWatch satelitska upozorenja.|選択した日付にはFireWatch衛星警報は記録されていません。
A satellite thermal anomaly does not confirm a forest fire. Alerts must be verified in the field.|Satelitska toplotna anomalija ne potvrđuje šumski požar. Upozorenja se moraju provjeriti na terenu.|衛星の熱異常は森林火災の確認を意味しません。警報は現地で確認する必要があります。
Other|Ostalo|その他
Location not specified|Lokacija nije navedena|場所未指定
No incident description provided.|Opis incidenta nije unesen.|インシデントの説明はありません。
No incident reports were recorded for the selected date and area.|Za odabrani datum i područje nisu evidentirani incidenti.|選択した日付と地域にはインシデント報告はありません。
Automatically generated report|Automatski generisani izvještaj|自動生成報告書
No weather data accompanied the reported incidents during this reporting period.|Za izvještajni period nisu zaprimljeni meteorološki podaci uz prijavljene incidente.|この報告期間のインシデント報告に気象データは添付されていません。
Weather conditions recorded with the reports: {0}.|Vremenski uslovi zabilježeni uz prijave: {0}.|報告に記録された気象状況：{0}。
The average reported temperature was {0} °C.|Prosječna prijavljena temperatura iznosi {0} °C.|報告された平均気温は{0} °Cでした。
Total reported precipitation was {0} mm.|Ukupno prijavljena količina padavina iznosi {0} mm.|報告された総降水量は{0} mmでした。
Under review|U provjeri|確認中
Confirmed|Potvrđen|確認済み
Contained|Lokaliziran|鎮圧
Extinguished|Ugašen|消火済み
False alarm|Lažna dojava|誤報
High confidence|Visoka pouzdanost|高信頼度
Nominal confidence|Nominalna pouzdanost|通常信頼度
Low confidence|Niska pouzdanost|低信頼度
Preliminary Fire Damage Report|Preliminarni izvještaj o šteti od požara|森林火災被害予備報告書
National forest fire information system|Nacionalni informacioni sistem za šumske požare|全国森林火災情報システム
Automatically generated|Automatski generisano|自動生成
Verified by|Verifikovao|確認者
Jurisdiction|Nadležnost|管轄
Burnt area|Opožarena površina|焼失面積
Estimated damage|Procijenjena šteta|推定被害額
Buildings affected|Pogođeni objekti|被災建物
Population exposed (est.)|Ugroženo stanovništvo (procjena)|影響を受ける推定人口
Hazard|Vrsta opasnosti|災害種別
Forest fire|Šumski požar|森林火災
Bosnia and Herzegovina|Bosna i Hercegovina|ボスニア・ヘルツェゴビナ
Start · Detected · Contained|Početak · Otkriven · Lokaliziran|発生・検知・鎮圧
Local time|Lokalno vrijeme|現地時刻
Probable cause|Vjerovatni uzrok|推定原因
Situation|Opis situacije|状況
Map of the affected area|Karta opožarenog područja|被災地域の地図
Perimeter|Perimetar|外周
No perimeter recorded.|Perimetar nije unesen.|外周が登録されていません。
Burnt area by land cover|Opožarena površina po zemljišnom pokrovu|土地被覆別焼失面積
Class|Klasa|分類
Not calculated.|Proračun nije izvršen.|未計算です。
Infrastructure, population and protected areas|Infrastruktura, stanovništvo i zaštićena područja|インフラ・人口・保護区域
Roads inside · buffer|Ceste u perimetru · tampon zoni|外周内・緩衝区域内の道路
Buildings inside · buffer|Objekti u perimetru · tampon zoni|外周内・緩衝区域内の建物
Residents inside · buffer (est.)|Procijenjeni stanovnici u perimetru · tampon zoni|外周内・緩衝区域内の推定住民数
Evacuated · Fatalities · Injured|Evakuisani · Smrtno stradali · Povrijeđeni|避難者・死者・負傷者
Burnt protected area|Opožareno zaštićeno područje|保護区域内の焼失面積
of site|lokaliteta|区域全体に対する割合
Estimated economic damage|Procijenjena ekonomska šteta|推定経済被害
Item|Stavka|項目
Quantity|Količina|数量
Rate|Stopa|単価
Amount|Iznos|金額
TOTAL|UKUPNO|合計
Formula|Formula|計算式
Coefficient set|Set koeficijenata|係数セット
Approved by|Odobrio|承認者
Not available|Nije dostupno|利用不可
Response and assistance requested|Intervencija i potrebna pomoć|対応および要請する支援
Personnel · Vehicles · Aerial assets|Osoblje · Vozila · Zračna sredstva|人員・車両・航空機
Intervention|Detalji intervencije|対応内容
Assistance required|Potrebna pomoć|必要な支援
Contact point|Kontakt|連絡先
Data sources used in the calculation|Izvori podataka korišteni u proračunu|計算に使用したデータソース
Dataset|Skup podataka|データセット
Scale|Nivo|縮尺
Features|Objekti|地物数
Verification note|Napomena verifikacije|確認注記
Building|Objekat|建物
Brčko District|Brčko distrikt|ブルチコ行政区
National / shared|Državni nivo / zajedničko|全国・共通
Continuous urban fabric|Kontinuirana urbana struktura|連続市街地
Discontinuous urban fabric|Diskontinuirana urbana struktura|不連続市街地
Industrial or commercial units|Industrijske i komercijalne zone|工業・商業施設
Road and rail networks and associated land|Cestovna i željeznička mreža s pripadajućim zemljištem|道路・鉄道網および付随用地
Port areas|Lučka područja|港湾区域
Airports|Aerodromi|空港
Mineral extraction sites|Mjesta eksploatacije mineralnih sirovina|鉱物採掘地
Dump sites|Odlagališta otpada|廃棄物処分場
Construction sites|Gradilišta|建設用地
Green urban areas|Urbane zelene površine|都市緑地
Sport and leisure facilities|Sportski i rekreacijski objekti|スポーツ・レジャー施設
Non-irrigated arable land|Nenavodnjavano obradivo zemljište|非灌漑耕地
Permanently irrigated land|Stalno navodnjavano zemljište|常時灌漑耕地
Rice fields|Rižina polja|水田
Vineyards|Vinogradi|ブドウ畑
Fruit trees and berry plantations|Voćnjaci i plantaže bobičastog voća|果樹園・ベリー農園
Olive groves|Maslinici|オリーブ園
Pastures|Pašnjaci|牧草地
Annual crops associated with permanent crops|Jednogodišnji usjevi s trajnim nasadima|一年生作物と永年作物の混作地
Complex cultivation patterns|Mozaik poljoprivrednih površina|複合耕作地
Agriculture with significant natural vegetation|Poljoprivreda sa značajnim udjelom prirodne vegetacije|自然植生を多く含む農地
Agro-forestry areas|Agrošumske površine|混農林地
Broad-leaved forest|Bjelogorična šuma|広葉樹林
Coniferous forest|Crnogorična šuma|針葉樹林
Mixed forest|Mješovita šuma|混交林
Natural grasslands|Prirodni travnjaci|自然草地
Moors and heathland|Vrištine i grmlje|荒地・ヒース地
Sclerophyllous vegetation|Sklerofilna vegetacija|硬葉植生
Transitional woodland-shrub|Prijelazno područje šuma i grmlja|移行期の森林・低木地
Beaches, dunes, sands|Plaže, dine i pijesak|砂浜・砂丘・砂地
Bare rocks|Gole stijene|裸岩
Sparsely vegetated areas|Područja s oskudnom vegetacijom|植生のまばらな地域
Burnt areas|Opožarena područja|焼失地域
Glaciers and perpetual snow|Ledenjaci i vječni snijeg|氷河・万年雪
Inland marshes|Kopnene močvare|内陸湿地
Peat bogs|Tresetišta|泥炭地
Salt marshes|Slane močvare|塩性湿地
Salines|Solane|塩田
Intertidal flats|Područja plime i oseke|干潟
Water courses|Vodotoci|河川
Water bodies|Vodene površine|水域
Coastal lagoons|Obalne lagune|沿岸ラグーン
Estuaries|Estuariji|河口域
Sea and ocean|More i ocean|海洋
Commercial forest|Privredne šume|生産林
Agricultural land|Poljoprivredno zemljište|農地
Low vegetation|Niska vegetacija|低層植生
Bare, rock and burnt land|Golo, kamenito i opožareno zemljište|裸地・岩地・焼失地
Artificial surfaces|Umjetne površine|人工地表
Wetlands and water|Močvare i vode|湿地・水域
Not covered by land-cover data|Nije pokriveno podacima o pokrovu|土地被覆データの対象外
Tree cover|Pokrov drveća|樹木被覆
Shrubland|Grmlje|低木地
Grassland|Travnjaci|草地
Cropland|Obradivo zemljište|耕地
Built-up|Izgrađeno zemljište|建造物
Bare / sparse vegetation|Golo tlo / oskudna vegetacija|裸地・疎植生
Snow and ice|Snijeg i led|雪氷
Permanent water bodies|Stalne vodene površine|恒久水域
Herbaceous wetland|Zeljaste močvare|草本湿地
Mangroves|Mangrove|マングローブ
Moss and lichen|Mahovina i lišajevi|コケ・地衣類
Residential buildings|Stambeni objekti|住宅
Other buildings|Ostali objekti|その他の建物
Roads|Ceste|道路
Railways|Željeznice|鉄道
No approved coefficient set is available.|Nema odobrenog seta koeficijenata.|承認済みの係数セットがありません。
Interception (mm)|Zadržane padavine (mm)|遮断降水量 (mm)
Replayed days|Obrađeni dani|再計算日数
Calculation time|Vrijeme proračuna|計算時刻
Saved value|Sačuvana vrijednost|保存値
Fine Fuel Moisture Code|Kod vlažnosti sitnog goriva|微細燃料水分指数
Duff Moisture Code|Kod vlažnosti stelje|腐植層水分指数
Drought Code|Kod suše|干ばつ指数
Initial Spread Index|Indeks početnog širenja|初期拡散指数
Build Up Index|Indeks raspoloživog goriva|蓄積指数
Fire Weather Index|Meteorološki indeks požarne opasnosti|火災気象指数
Initial spread B|Početno širenje B|初期拡散B
`;
export const reportMessages: Record<string, readonly [string, string]> = Object.fromEntries(rows.trim().split('\n').map(row => {
  const [key, bs, ja] = row.split('|');
  if (!key || !bs || !ja) throw new Error(`Invalid report translation: ${row}`);
  return [key, [bs, ja]];
}));
