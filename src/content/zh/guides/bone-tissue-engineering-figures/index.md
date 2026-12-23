---
title: '骨組織工程論文的示意圖怎麼畫：骨細胞、骨元、骨折癒合與 micro-CT 標示，一次畫對'
seoTitle: '骨組織工程示意圖怎麼畫：骨細胞與骨材論文圖教學'
slug: 'bone-tissue-engineering-figures'
description: '骨材、骨再生論文的示意圖與圖形摘要實用指南：蝕骨細胞、成骨細胞、骨細胞的正確畫法，長骨、骨元、生長板、骨折癒合的常見錯誤，RANKL/RANK/OPG 怎麼表示，micro-CT 與組織形態計量的標準縮寫，以及臨界尺寸缺損模型。'
keywords: ['骨組織工程 示意圖', '骨材 論文 圖形摘要', '蝕骨細胞 示意圖', '成骨細胞 骨細胞 差別', 'RANKL RANK OPG 示意圖', '骨元 哈氏系統 圖', '骨折癒合 四個階段', 'micro-CT BV/TV Tb.Th', '臨界尺寸缺損 大鼠顱骨', '骨支架 孔徑']
author: 'Jerry Hu'
date: 2026-10-24
cover: './cover.png'
category: 'guides'
tags: ['論文配圖', '論文寫作', '投稿', '生醫材料']
locale: 'zh'
draft: false
---

> **快速回答：** 骨科和骨材領域的審稿人一眼就會看出示意圖畫錯，最常見的錯誤有這些：
> - **蝕骨細胞**只畫一個細胞核，或皺褶緣沒有朝向骨面。
> - **成骨細胞**和骨之間少了類骨質。
> - **長骨**的骨髓腔一路延伸到骨骺。
> - **生長板**的分區順序顛倒。
> - **OPG** 畫成膜上的受體。它其實是分泌到細胞外的誘餌受體。
>
> 這篇整理每一種結構的正確畫法，以及 micro-CT（BV/TV、Tb.Th 等）和組織形態計量的標準縮寫，引用的都是領域內的經典文獻。另外附[三個免費圖示](/downloads/bone-illustration-sample.zip)，可以直接拿來試。

## 為什麼骨材論文的示意圖特別容易出錯

材料背景的研究者做骨再生，常常卡在「生物那一半」的圖。支架、製程、表徵都很熟，但圖形摘要右半邊要畫細胞和骨組織時，只能從網路上東拼西湊。結果常見兩種狀況：

- **風格不一致**：細胞是一種畫風，骨頭是另一種，支架又是第三種，整張圖看起來像拼貼。
- **科學細節錯誤**：細胞的形態、結構的方向、事件的順序畫錯。審稿人裡一定有做骨生物學的，這種錯誤會直接讓人懷疑作者對生物機制的理解。

下面依照論文最常畫的結構，一個一個說明「要畫出哪些特徵」。

## 1. 三種骨細胞：形態要分得出來

![成骨細胞、骨細胞、蝕骨細胞三張示意圖，各自列出必須畫出的特徵。](./bone-cells.png)

*三種骨細胞的關鍵特徵。圖示取自 Bone & Biomaterials Illustration Kit。*

**成骨細胞（osteoblast）**
- 畫成立方形、一排貼在骨表面。
- 細胞和已礦化的骨之間，要有一層**類骨質（osteoid）**，也就是還沒礦化的膠原基質。這是它「正在造骨」的視覺證據。
- 來源是**間葉幹細胞（MSC）**。分化路徑是 MSC → 骨前驅細胞 → 前成骨細胞 → 成骨細胞。之後有三種去向：被包埋成為骨細胞、變扁成為骨襯細胞，或凋亡。

**骨細胞（osteocyte）**
- 包埋在礦化基質的<strong>骨陷窩（lacuna）</strong>裡。
- 有很多樹枝狀突起，走在<strong>骨小管（canaliculi）</strong>裡，和其他骨細胞及骨表面連成網路。
- 骨細胞不是被動的「填充物」：Bonewald 在 *JBMR* 的經典回顧指出，骨細胞佔骨內細胞的 90–95%，會調控成骨細胞與蝕骨細胞的活性，還有內分泌功能 [3]。在機制圖裡把它畫成訊號來源是合理的。

**蝕骨細胞（osteoclast）**：最常畫錯的細胞。Teitelbaum 在 *Science* 的回顧描述了它的關鍵構造 [1]：
- **多核**：由單核前驅細胞融合而成，畫 3 個以上的細胞核。只畫一個核，就是畫錯了。
- **封閉區（sealing zone）**：細胞用一圈肌動蛋白環貼住骨面，把底下的空間封起來。
- **皺褶緣（ruffled border）**：在封閉區內、**朝向骨面**的那一側，細胞膜皺摺成很多指狀突起，從這裡分泌酸和蛋白酶。
- **吸收凹陷（Howship's lacuna）**：細胞底下被挖出來的凹坑。

還有一個常見的概念錯誤：**蝕骨細胞不是從間葉幹細胞來的**。它屬於造血系，由單核球／巨噬細胞系的前驅細胞分化而來 [1, 2]。分化路徑圖如果畫成「MSC → 蝕骨細胞」，審稿人一定會指出來。

## 2. RANKL / RANK / OPG：誰在膜上、誰是游離的

骨重塑耦合的機制圖幾乎都會畫這三個分子。Boyle、Simonet、Lacey 在 *Nature* 的回顧整理了它們的關係 [2]：

| 分子 | 在哪裡 | 作用 |
|---|---|---|
| **RANKL** | 成骨系細胞、骨細胞、基質細胞的**細胞膜上**（也有可溶型） | 結合 RANK，啟動蝕骨細胞分化與活化 |
| **RANK** | 蝕骨細胞前驅細胞的**細胞膜上** | RANKL 的受體 |
| **OPG** | 由成骨系細胞**分泌到細胞外**，是游離的 | **誘餌受體**：搶先結合 RANKL，讓它無法結合 RANK |

OPG 是 Simonet 等人 1997 年在 *Cell* 發表的：過度表現 OPG 的小鼠，骨密度明顯增加 [6]。

畫圖時的重點：
- **OPG 不要畫在膜上**。它是游離蛋白，要畫成夾住 RANKL 的獨立分子。
- **抑制用 T 字形符號**（⊣），活化用箭頭。
- 在圖說裡寫出 RANKL/OPG 比例決定骨吸收的方向。

![骨重塑耦合的圖形摘要版型：左邊是骨重塑單位（蝕骨細胞在前方吸收、成骨細胞在後方形成類骨質），右邊是 RANKL/RANK/OPG：左側 RANKL 結合 RANK 並活化，右側 OPG 夾住 RANKL 而阻斷。](./osteoblast-osteoclast-coupling.png)

*骨重塑耦合的版型。左邊是骨重塑單位，蝕骨細胞在前方，成骨細胞在後方；右邊是 RANKL/RANK/OPG。*

## 3. 長骨、骨元、生長板：結構的位置和順序

![長骨剖面、骨元、生長板三張示意圖，各自列出必須畫出的特徵。](./bone-anatomy.png)

**長骨剖面**
- **骨髓腔只在骨幹（diaphysis）**。骨骺和幹骺端裡面是**海綿骨（骨小樑）**，外面是薄薄一層皮質骨。很多示意圖把骨髓腔畫成兩頭膨大、一路延伸到關節面，這是錯的。
- 骨幹的**皮質骨很厚**，關節面蓋著**關節軟骨**，外表有**骨膜**。
- 成年骨的生長板已經閉合，只剩一條**骨骺線**。

**骨元（osteon，又稱哈氏系統）**
- **同心圓的骨板**，圍著中央的**哈氏管**，管裡有動脈、靜脈和神經。
- 骨細胞的骨陷窩排在骨板之間，骨小管呈放射狀。
- <strong>福克曼管（Volkmann's canal）</strong>大致垂直或斜向，連接相鄰的哈氏管和骨膜、骨內膜。

**生長板**：從骨骺往幹骺端，順序是：
1. **靜止區**：小而散布的軟骨細胞。
2. **增殖區**：扁平的軟骨細胞疊成縱向柱狀。
3. **肥大區**：軟骨細胞明顯變大。
4. **鈣化／骨化區**：血管侵入，形成初級海綿骨。

Kronenberg 在 *Nature* 的回顧詳細說明了這個過程，以及 PTHrP 和 Ihh 的調控迴路 [4]。順序畫反，或增殖區沒有柱狀排列，都是明顯錯誤。

## 4. 骨折癒合：四個階段的順序

![骨折癒合的四個階段：血腫期、軟骨痂、硬骨痂、重塑期，各自標示主要事件和時間尺度。](./fracture-healing.png)

Einhorn 與 Gerstenfeld 在 *Nature Reviews Rheumatology* 整理了骨折癒合的機制，並指出約 10% 的骨折無法正常癒合，這也是骨再生材料研究的主要動機之一 [5]。示意圖要畫出四個階段：

1. **血腫與發炎**：血塊填滿斷端間隙，發炎細胞進入。
2. **軟骨痂**：纖維軟骨把斷端橋接起來。
3. **硬骨痂**：軟骨被編織骨取代（軟骨內骨化），骨膜下也同時有膜內骨化。
4. **重塑**：編織骨被改建成板狀骨，皮質骨和骨髓腔恢復。

時間尺度會隨物種、部位和固定方式改變。圖上建議只標**順序**，具體天數寫在內文，並附上文獻。

## 5. 骨的階層結構：材料人最愛的那張圖

Weiner 與 Wagner 在 *Annual Review of Materials Science* 把骨描述成從奈米到公分的多層級結構 [7]：
- 膠原分子和氫氧基磷灰石晶體
- 礦化膠原纖維
- 纖維排列成骨板
- 骨元和骨小樑
- 整根骨頭

做仿生材料或複合支架的論文，常用這張「從大到小放大」的圖當開場。

![骨的階層結構版型：整根骨頭、骨元、礦化膠原纖維、膠原與氫氧基磷灰石，四格依序放大，各自標示尺度。](./hierarchical-structure.png)

畫這張圖的重點：
- **每一層都要標尺度**，例如公分、約 100 µm、約 100 nm、1–100 nm。
- 放大框要從上一層的**明確位置**拉出來，不要憑空出現。
- 礦化膠原纖維要畫出**磷灰石片晶沿著纖維排列**。這是骨韌性的來源，也是很多仿生材料想模仿的重點。

## 6. 支架與缺損模型：示意圖要和實驗設計一致

**支架孔徑**
- Karageorgiou 與 Kaplan 在 *Biomaterials* 的經典回顧指出：考量細胞大小、遷移和物質傳輸，孔徑的最低要求約 100 µm；**大於 300 µm** 較有利於新骨和微血管生成 [8]。
- 如果你的示意圖強調「大孔連通結構」，記得在內文用 SEM 或 micro-CT 量到的孔徑支持它。

**臨界尺寸缺損（critical-size defect）**
- 定義：在研究期間**不會自行癒合**的最小缺損，由 Schmitz 與 Hollinger 提出 [9]。
- 大鼠顱骨最常用 **8 mm** 的圓形缺損。Spicer 等人在 *Nature Protocols* 有完整的手術與評估流程 [10]。
- 示意圖上的缺損位置、形狀、固定方式要和實驗一致。顱骨缺損通常不需要固定；股骨節段缺損一定要畫出骨板或骨釘。

![從 3D 列印支架、植入缺損、骨再生到 micro-CT 結果的四步驟圖形摘要版型。](./scaffold-to-bone.png)

*最常見的骨材論文圖形摘要：支架 → 植入 → 骨再生 → micro-CT 定量。*

## 7. micro-CT 和組織切片的標準縮寫

圖形摘要和結果圖裡的定量指標，要用標準縮寫和單位，不要自創。

**micro-CT**：依 Bouxsein 等人在 *JBMR* 發表的齧齒類 micro-CT 指引 [11]：

| 縮寫 | 意義 | 單位 |
|---|---|---|
| BV/TV | 骨體積分率 | % |
| Tb.Th | 骨小樑厚度 | mm 或 µm |
| Tb.N | 骨小樑數目 | 1/mm |
| Tb.Sp | 骨小樑間距 | mm 或 µm |
| Ct.Th | 皮質骨厚度 | mm 或 µm |
| BMD / TMD | 骨礦物密度／組織礦物密度 | mg HA/cm³ |

同一份指引也要求在方法中寫出：
- 體素大小（voxel size）
- X 光管電壓
- 閾值的設定方式
- 分析區域（VOI）的位置和大小

骨材論文常見的做法，是把缺損區設成圓柱形 VOI，再計算新生骨的 BV/TV。

**組織形態計量**：依 ASBMR 命名委員會 2012 年的更新版 [12]，例如：

| 縮寫 | 意義 |
|---|---|
| N.Oc/B.Pm | 每單位骨周長的蝕骨細胞數 |
| Oc.S/BS | 蝕骨細胞覆蓋的骨表面比例 |
| OV/BV | 類骨質體積比例 |
| MAR | 礦化沉積速率（雙標記） |

圖上和圖說的縮寫，都要和這套命名一致。

## 8. 讓整張圖看起來專業的細節

- **同一種細胞，在整篇論文用同一個顏色和形狀。** 例如成骨細胞一律藍紫色、蝕骨細胞一律洋紅色、間葉幹細胞一律藍綠色。圖形摘要、機制圖和補充資料都一樣。
- **加一句「schematic, not to scale」**：示意圖裡的細胞和支架孔洞不可能按比例畫，在圖說說清楚就好。
- **箭頭只用兩種意思**：實線箭頭表示「變成」或「促進」，T 字形表示「抑制」。不要同一張圖裡有三種不同意義的箭頭。
- **真實影像要有比例尺**：組織切片、SEM、micro-CT 重建圖都要有，示意圖則不需要。
- **尺寸要符合期刊規定**：圖形摘要的尺寸和輸出方式，請看[材料論文的圖形摘要怎麼做](/zh/guides/materials-graphical-abstract/)。

## 投稿前檢查清單

- 蝕骨細胞：多核、封閉區、皺褶緣朝向骨面、吸收凹陷；來自單核球／巨噬細胞系。
- 成骨細胞：在骨表面，底下有類骨質；來自間葉幹細胞。
- 骨細胞：在骨陷窩裡，有突起和骨小管。
- OPG 畫成游離的誘餌受體，不在膜上；抑制用 T 字形符號。
- 長骨：骨髓腔只在骨幹，兩端是海綿骨。
- 生長板順序：靜止 → 增殖（柱狀）→ 肥大 → 鈣化／骨化。
- 骨折癒合順序：血腫 → 軟骨痂 → 硬骨痂 → 重塑。
- 缺損模型和固定方式和實驗一致，尺寸寫在內文。
- micro-CT 和組織形態計量用標準縮寫和單位。
- 同一種細胞全篇同一個顏色；圖說註明 schematic, not to scale。

延伸閱讀：[材料論文的圖形摘要怎麼做](/zh/guides/materials-graphical-abstract/)、[論文圖的顏色怎麼選](/zh/guides/scientific-figure-colours/)、[誤差線與長條圖](/zh/guides/error-bars-bar-charts/)。

## 參考文獻

1. S. L. Teitelbaum, "Bone resorption by osteoclasts," *Science* **289**, 1504–1508 (2000). [doi:10.1126/science.289.5484.1504](https://doi.org/10.1126/science.289.5484.1504)
2. W. J. Boyle, W. S. Simonet, D. L. Lacey, "Osteoclast differentiation and activation," *Nature* **423**, 337–342 (2003). [doi:10.1038/nature01658](https://doi.org/10.1038/nature01658)
3. L. F. Bonewald, "The amazing osteocyte," *Journal of Bone and Mineral Research* **26**(2), 229–238 (2011). [doi:10.1002/jbmr.320](https://doi.org/10.1002/jbmr.320)
4. H. M. Kronenberg, "Developmental regulation of the growth plate," *Nature* **423**, 332–336 (2003). [doi:10.1038/nature01657](https://doi.org/10.1038/nature01657)
5. T. A. Einhorn, L. C. Gerstenfeld, "Fracture healing: mechanisms and interventions," *Nature Reviews Rheumatology* **11**, 45–54 (2015). [doi:10.1038/nrrheum.2014.164](https://doi.org/10.1038/nrrheum.2014.164)
6. W. S. Simonet *et al.*, "Osteoprotegerin: a novel secreted protein involved in the regulation of bone density," *Cell* **89**, 309–319 (1997). [doi:10.1016/S0092-8674(00)80209-3](https://doi.org/10.1016/S0092-8674(00)80209-3)
7. S. Weiner, H. D. Wagner, "The material bone: structure–mechanical function relations," *Annual Review of Materials Science* **28**, 271–298 (1998). [doi:10.1146/annurev.matsci.28.1.271](https://doi.org/10.1146/annurev.matsci.28.1.271)
8. V. Karageorgiou, D. Kaplan, "Porosity of 3D biomaterial scaffolds and osteogenesis," *Biomaterials* **26**, 5474–5491 (2005). [doi:10.1016/j.biomaterials.2005.02.002](https://doi.org/10.1016/j.biomaterials.2005.02.002)
9. J. P. Schmitz, J. O. Hollinger, "The critical size defect as an experimental model for craniomandibulofacial nonunions," *Clinical Orthopaedics and Related Research* **205**, 299–308 (1986). [doi:10.1097/00003086-198604000-00036](https://doi.org/10.1097/00003086-198604000-00036)
10. P. P. Spicer *et al.*, "Evaluation of bone regeneration using the rat critical size calvarial defect," *Nature Protocols* **7**, 1918–1929 (2012). [doi:10.1038/nprot.2012.113](https://doi.org/10.1038/nprot.2012.113)
11. M. L. Bouxsein *et al.*, "Guidelines for assessment of bone microstructure in rodents using micro-computed tomography," *Journal of Bone and Mineral Research* **25**(7), 1468–1486 (2010). [doi:10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)
12. D. W. Dempster *et al.*, "Standardized nomenclature, symbols, and units for bone histomorphometry: a 2012 update of the report of the ASBMR Histomorphometry Nomenclature Committee," *Journal of Bone and Mineral Research* **28**(1), 2–17 (2013). [doi:10.1002/jbmr.1805](https://doi.org/10.1002/jbmr.1805)

---

**不用從零開始畫：** [Bone & Biomaterials Illustration Kit](/zh/shop/) 有 110 個骨科與骨材原創圖示（SVG + PNG），柔和漸層風格，細胞、組織、骨材、植入物、動物模型的畫風都一致：
- 這篇提到的每個重點都已經畫對：多核蝕骨細胞、類骨質、骨元、生長板、骨折癒合四階段、RANKL/RANK/OPG；
- **10 種骨科圖形摘要版型**，每種都有 Elsevier、ACS、RSC 和 16:9 四種尺寸；
- 附骨生物學參考頁的使用指南。

售價 $14.99 起。如果也需要材料科學的圖示，可以選 MatSci Schematic Kit 和 Bone Kit 的組合包。

- **免費試用**：[下載三個圖示](/downloads/bone-illustration-sample.zip)（間葉幹細胞、骨小樑塊、3D 列印支架），SVG 和 PNG 都有。
