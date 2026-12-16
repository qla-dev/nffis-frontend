/** Japanese counterparts for the application's existing BS/EN catalogues. */
const rows = `
Create accounts, assign institutional roles and disable access. Only a super-admin can grant the super-admin role.|アカウントの作成、機関の役割の割り当て、アクセスの無効化を行います。スーパー管理者の役割はスーパー管理者のみが付与できます。
Search name, username or e-mail|氏名・ユーザー名・メールで検索
All roles|すべての役割
All accounts|すべてのアカウント
Active|有効
Disabled|無効
New user|新しいユーザー
Full name|氏名
Username|ユーザー名
E-mail|メール
Role|役割
Initial password (min. 12, letters and numbers)|初期パスワード（英数字12文字以上）
Create account|アカウントを作成
Cancel|キャンセル
Disable|無効にする
Enable|有効にする
Created|作成日
Saved|保存済み
No users match the filters.|条件に一致するユーザーはいません。
Very likely|可能性が非常に高い
Favourable|発生しやすい
Unfavourable|発生しにくい
Unlikely|可能性が低い
Grass fire index (GFDI)|草地火災指数（GFDI）
Keetch–Byram drought index|Keetch–Byram干ばつ指数
Moist soil|湿潤な土壌
Litter drying|落葉層の乾燥
Active litter|燃焼しやすい落葉層
Severe drought|深刻な干ばつ
Damage reports (PDR)|被害報告（PDR）
PDR|PDR
Preliminary fire-damage assessment · ERCC / UCPM|火災被害の予備評価・ERCC / UCPM
New report|新しい報告
Coefficient matrix|係数表
AOI statistics|対象地域の統計
All statuses|すべての状態
All entities|すべての管轄
Search title or reference|件名・参照番号で検索
No preliminary damage reports yet.|予備被害報告はまだありません。
No reports match the selected filters.|条件に一致する報告はありません。
Draft|下書き
Awaiting verification|検証待ち
Approved|承認済み
Rejected|却下
FBiH|ボスニア・ヘルツェゴビナ連邦
Republika Srpska|スルプスカ共和国
Brčko District|ブルチコ行政区
National / shared|全国・共通
Reference|参照番号
Title|件名
Burnt area|焼失面積
Updated|更新日
Open|開く
Back to reports|報告一覧に戻る
Incident|インシデント
Perimeter|外周
Metadata|付加情報
Validation|検証
Calculation|計算
Report|報告
Continue|続行
Back|戻る
Save|保存
Saving…|保存中…
Incident name|インシデント名
e.g. Trebević forest fire, August 2026|例：2026年8月のトレベヴィチ森林火災
Responsible entity|管轄機関
Linked satellite fire event ID (optional)|関連する衛星火災事象ID（任意）
Create draft report|報告の下書きを作成
Upload the burnt-area polygon as a zipped Shapefile, KML/KMZ or GeoJSON, or draw it on the map.|焼失区域のポリゴンをZIP形式のShapefile、KML/KMZ、GeoJSONでアップロードするか、地図に描画してください。
Upload file|ファイルをアップロード
Draw on map|地図に描画
Source EPSG code (only for projected Shapefiles, e.g. 3908)|元のEPSGコード（投影座標系のShapefileのみ。例：3908）
Click on the map to add vertices. At least three are needed.|地図をクリックして頂点を追加してください。3点以上必要です。
Undo vertex|頂点を元に戻す
Clear|消去
Validate perimeter|外周を検証
Save perimeter|外周を保存
Perimeter saved|外周を保存しました
vertices|頂点
Warnings|警告
Fire started|出火日時
Detected|検知日時
Contained|封じ込め日時
Region / entity|地域・管轄
Canton / region|県・地域
Locality|地区
Probable cause|推定原因
Situation description|状況説明
Intervention details|対応の詳細
Personnel deployed|投入人員
Aerial assets|航空戦力
Fatalities|死者
Injured|負傷者
Evacuated persons|避難者
Dangerous substances|危険物
Assistance required|必要な支援
Contact person|連絡担当者
Contact phone|連絡先電話番号
Timing and location|日時と場所
Response|対応
Casualties and hazards|人的被害と危険
Contact|連絡先
Geometry is valid and inside Bosnia and Herzegovina.|形状は有効で、ボスニア・ヘルツェゴビナ国内にあります。
Run damage calculation|被害計算を実行
Recalculate|再計算
Calculating…|計算中…
Calculated in|計算時間
The damage calculation has not been run yet.|被害計算はまだ実行されていません。
Submit for methodological verification|手法の検証に提出
Submitted for verification|検証に提出済み
Summary|概要
Burnt area by land cover (CLC 2018)|土地被覆別焼失面積（CLC 2018）
EU reporting groups|EU報告区分
Land-cover class|土地被覆区分
Share|割合
Infrastructure exposure|インフラの曝露
Roads inside perimeter|外周内の道路
Roads in buffer|緩衝域内の道路
Buildings inside perimeter|外周内の建物
Buildings in buffer|緩衝域内の建物
Burnt protected area|焼失した保護区
Population exposure|人口の曝露
Estimated residents inside|区域内の推定住民数
Estimated residents in buffer|緩衝域内の推定住民数
Estimated economic damage|推定経済被害
Economic damage is not available|経済被害を算出できません
Coefficient set|係数セット
Item|項目
Incidents|インシデント
No incident reports.|インシデント報告はありません。
Affected area (ha)|被害面積 (ha)
Confirmed|確認済み
Extinguished|鎮火
False alarm|誤報
History|履歴
Inspect historized fire-danger rasters, vegetation rasters and satellite hotspot detections for any available date.|利用可能な日付の火災危険度ラスター、植生ラスター、衛星ホットスポット検知を確認します。
Fire danger indices|火災危険度指数
Vegetation|植生
Detections|検知
Date|日付
Timeline|時系列
detections|件の検知
BiH mean|BiH平均
No archived dates for this layer yet.|このレイヤーの保存日付はまだありません。
Drafts|下書き
Approved burnt area (this year)|承認済み焼失面積（今年）
Approved damage (this year)|承認済み被害額（今年）
sync failures in 24 h|過去24時間の同期失敗
Data synchronisation|データ同期
Every scheduled retrieval of external datasets (satellite hotspots, land cover, infrastructure) is logged with its outcome.|外部データ（衛星ホットスポット、土地被覆、インフラ）の定期取得は、結果とともに記録されます。
Last success|最終成功
failures|失敗
No synchronisation runs recorded yet.|同期の実行記録はまだありません。
Started|開始
Duration|所要時間
Fetched|取得件数
Stored|保存件数
Details|詳細
ERCC report (PDF)|ERCC報告（PDF）
ERCC data (JSON)|ERCCデータ（JSON）
ha|ha
km|km
buildings|棟
Quantity|数量
Rate|単価
Amount|金額
Formula|計算式
Data sources used|使用したデータ源
Data as of|データ基準日
features|地物
buffer|緩衝域
Methodological verification|手法の検証
Verification note (required)|検証メモ（必須）
Approve report|報告を承認
Reject and return|却下して差し戻し
Reviewed by|確認者
This report is read-only.|この報告は読み取り専用です。
Burnt perimeter|焼失区域の外周
Draw an area of interest to get land-cover, infrastructure, protected-area and damage statistics without creating a report.|対象区域を描画すると、報告を作成せずに土地被覆、インフラ、保護区、被害の統計を取得できます。
Calculate statistics|統計を計算
Rates in the coefficient matrix are defined and approved by the methodological team (Role 3). Only the approved version is used in calculations.|係数表の単価は手法チーム（役割3）が設定・承認します。計算には承認済みの版のみを使用します。
New draft version|新しい下書き版
Approve this version|この版を承認
Version|版
per ha|ha当たり
per km|km当たり
per building|棟当たり
inherits default|既定値を継承
CLC class overrides|CLC区分別設定
Roads|道路
Buildings|建物
Protected-area ecological value|保護区の生態的価値
Notes|備考
Something went wrong|エラーが発生しました
Delete draft|下書きを削除
You do not have access to the PDR module.|PDRモジュールへのアクセス権がありません。
BH FWI|BiH FWI
Automatic Stations|自動観測所
Agrometeo|農業気象
Meteorological|気象
`;
export const japanese: Record<string, string> = Object.fromEntries(rows.trim().split('\n').map(row => row.split('|')));
