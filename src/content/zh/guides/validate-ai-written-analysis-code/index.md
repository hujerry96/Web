---
title: 'AI 寫的分析程式能不能信？用已知答案的數據測試它'
seoTitle: 'AI 寫的 Python 分析程式怎麼驗證：已知答案測試法'
slug: 'validate-ai-written-analysis-code'
description: 'AI 寫的 Python 分析程式跑得動、圖也漂亮，數字卻可能差兩倍以上。用活化能擬合示範四種驗證：已知答案的合成數據、加雜訊、檢查被丟掉的資料列、手算一筆，並附可以直接改用的測試程式與提示詞。'
keywords: ['AI 寫程式 數據分析', 'ChatGPT Python 數據處理', 'AI 程式 驗證', '合成數據 測試', 'Arrhenius 活化能 Python', '研究數據 可重現', 'pandas 資料遺失', '研究生 Python', '科學計算 測試']
author: 'Jerry Hu'
date: 2026-12-23
updated: 2026-12-23
cover: './cover.png'
category: 'guides'
tags: ['AI', 'Python', '數據分析', '研究方法']
locale: 'zh'
draft: false
---

> **快速回答：** 程式沒有報錯，只代表語法正確。要知道結果對不對，先**造一組你已經知道答案的數據**，看程式能不能算回同一個答案；再**加上雜訊**看誤差多大；接著**比對輸入與實際使用的資料筆數**；最後**挑一筆手算**。四項加起來大約半小時，能抓到大部分單位、對數、溫標和漏資料的錯誤。

請 AI 寫一段程式，從不同溫度的反應速率算活化能。它給你 20 行 Python，執行成功，圖上五個點排成一條直線，R² 是 1.0000，活化能是 34.7 kJ/mol。

正確答案是 80.0 kJ/mol。

程式把 `np.log` 寫成了 `np.log10`，少了 2.303 這個係數。圖還是一條完美的直線，34.7 也是合理的活化能，單看結果沒有任何地方會提醒你出錯。

## 用已知答案的數據測試

自己的實驗數據沒有標準答案，所以沒辦法用來判斷程式對不對。解法是反過來：先選定答案，用公式產生數據，再讓程式去算。

這裡設定活化能 80 kJ/mol、頻率因子 10⁹ s⁻¹，產生五個溫度的速率常數：

```python
import numpy as np

R = 8.314  # J/(mol K)

def activation_energy(T_celsius, k):
    """Return Ea in kJ/mol from ln k versus 1/T."""
    T = np.asarray(T_celsius) + 273.15
    slope, intercept = np.polyfit(1 / T, np.log(k), 1)
    return -slope * R / 1000

# Synthetic data with a known answer: Ea = 80 kJ/mol, A = 1e9 1/s
T_c = np.array([40, 50, 60, 70, 80])
k = 1e9 * np.exp(-80_000 / (R * (T_c + 273.15)))
print('recovered:', round(activation_energy(T_c, k), 2))
```

```text
recovered: 80.0
```

算回 80.0，這個函式的公式和單位就沒有問題。同一組數據丟進三個常見的錯誤版本：

| 錯誤 | 算出的 Ea（kJ/mol） | R² | 看得出來嗎 |
|---|---|---|---|
| 正確版本 | 80.0 | 1.0000 | — |
| 用 `log10` 當 `ln` | 34.7 | 1.0000 | 圖完全正常 |
| R 用 1.987（cal）卻標 kJ | 19.1 | 1.0000 | 圖完全正常 |
| 忘記把 °C 換成 K | 2.3 | 0.9720 | 點略有彎曲 |

![同一組合成數據的三種 Arrhenius 圖。左：正確，Ea 為 80.0 kJ/mol；中：把 log10 當成 ln，直線一樣完美但 Ea 只有 34.7；右：溫度沒有換成 K，R² 仍有 0.972，Ea 只有 2.3。](./arrhenius-errors.png)

四個版本裡有三個 R² 是 1.0000，最差的也有 0.972。R² 只說明點和直線有多接近，沒辦法告訴你縱軸或單位放錯了。

### 合成數據要由你決定

如果程式和測試數據都請同一個 AI 寫，它可能在兩邊犯同樣的錯，例如產生數據時也用 `log10`，測試就會通過。公式請對照課本或論文自己寫一次，至少親自確認產生數據的那一行。

## 加上雜訊，看結果有多不穩

真實數據有誤差。給每個速率常數加上約 5% 的隨機誤差，重複 2,000 次：

```python
rng = np.random.default_rng(0)
est = [activation_energy(T_c, k * np.exp(rng.normal(0, 0.05, k.size)))
       for _ in range(2000)]
print('mean %.1f, SD %.1f' % (np.mean(est), np.std(est, ddof=1)))
```

```text
mean 80.0, SD 1.5
```

平均值還是 80.0，表示這個方法沒有系統性偏差；標準差 1.5，表示在這種誤差下，單次實驗的活化能大約有 ±1.5 kJ/mol 的不確定度。只用前三個溫度的話，標準差會變成 3.0。

所以 AI 如果幫你寫「活化能由 80.2 上升至 81.4 kJ/mol，顯示……」，你馬上就知道這個差距落在誤差範圍內。誤差線該放哪一種，見[材料論文的誤差線與長條圖](/zh/guides/error-bars-bar-charts/)。

## 檢查有沒有資料被悄悄丟掉

AI 很喜歡在讀檔時加上 `errors='coerce'` 和 `dropna()`，因為這樣程式不會報錯。代價是格式不對的資料會無聲消失。下面這個例子，六筆強度數據裡有一筆寫了千分位逗號、一筆低於偵測極限、一筆空白：

```python
import io, pandas as pd

raw = io.StringIO('''sample,strength_MPa
A1,412
A2,398
A3,"1,020"
A4,405
A5,<10
A6,
''')
df = pd.read_csv(raw)
clean = df.assign(strength_MPa=pd.to_numeric(df['strength_MPa'], errors='coerce')).dropna()
print('rows in:', len(df), ' rows used:', len(clean))
print('dropped:', df.loc[~df.index.isin(clean.index)].values.tolist())
```

```text
rows in: 6  rows used: 3
dropped: [['A3', '1,020'], ['A5', '<10'], ['A6', nan]]
```

被丟掉的正好是最大值和最小值。剩下三筆平均 405 MPa、標準差很小，看起來是一批很穩定的樣品。真正的狀況是有一片強度異常高、一片幾乎沒有強度，而論文裡會寫 n = 6。

規則很簡單：**任何讀檔或清理步驟，都要印出輸入幾筆、使用幾筆、丟掉哪幾筆。**要不要排除由你決定，也要寫進實驗方法。

## 手算一筆，再和舊方法比一次

- **手算一筆。**從原始檔挑一列，用計算機或試算表從頭算到最後，和程式的中間結果逐步比對。重點是中間值：扣完背景是多少、換算後的單位是什麼。
- **和已發表或舊的結果比。**實驗室以前用 Origin 或 Excel 處理過的數據，拿來重跑。差 0.1% 可能是四捨五入，差 5% 就要找出原因。
- **丟極端的輸入。**空檔案、只有一個點、全部相同的值、順序顛倒的溫度。好的程式會報錯或警告，不該默默回傳一個數字。

## 給 AI 的提示詞：先說清楚，再要程式

很多錯誤來自你沒有說、模型自己猜。把會被猜的東西先寫出來：

```text
請寫一個 Python 函式。先不要寫程式，先回答：
1. 你會用哪一條公式？每個符號的單位是什麼？
2. 你做了哪些我沒有提到的假設？

輸入：CSV，欄位 temp_C（°C）、k（1/s）
輸出：Ea（kJ/mol）和標準誤差
規則：
- 遇到無法解析的資料列要報錯並列出列號，不要略過
- 不要自動移除離群值、不要平滑、不要內插
- 常數寫成具名變數並註明單位
- 不要加我沒有要求的步驟
```

確認公式和假設之後，再請它寫程式。寫完追問：

```text
假設這段程式有一個錯誤，會讓結果偏掉但不會報錯。
列出最可能的五個位置，並為每一個寫一個會失敗的測試。
```

這樣問比「這段程式對嗎」有用，後者通常只會得到一句「看起來沒問題」。它列出的位置仍然要由你用數據去測。

## 把測試存下來

AI 改程式時，常會順手動到沒請它改的地方。把已知答案的測試存成檔案，每次修改後都跑一次：

```python
# test_arrhenius.py  (run with: pytest)
import numpy as np
from arrhenius import activation_energy, R

def test_recovers_known_activation_energy():
    T_c = np.array([40, 50, 60, 70, 80])
    k = 1e9 * np.exp(-80_000 / (R * (T_c + 273.15)))
    assert abs(activation_energy(T_c, k) - 80.0) < 0.01
```

同時留下：最終版程式、Python 與套件版本、原始數據（唯讀）、AI 工具名稱與版本。半年後審稿人請你重算一張圖時，你會需要它們。

## 論文裡怎麼寫

AI 協助寫程式要不要揭露、寫在哪裡，各出版社不同。以 [Elsevier](https://www.elsevier.com/about/policies-and-standards/generative-ai-policies-for-journals) 來說，AI 若是研究方法的一部分，要在 Methods 以可重現的方式說明，包含工具名稱與版本（2026-12-23 查閱）。寫法和其他出版社的規定，整理在[期刊的 AI 揭露規定](/zh/guides/ai-disclosure-journal-policies/)。Methods 裡可以加上驗證方法，例如：

> Analysis scripts were drafted with the assistance of [tool, version] and checked by the authors. The fitting routine recovered the activation energy of synthetic data (80 kJ/mol) to within 0.01 kJ/mol.

這句話讓審稿人知道你查過，也比「作者已確認程式正確」具體。前提當然是你真的做過這項測試。

## 使用前檢查清單

- [ ] 我說得出程式用的公式和每個輸入的單位
- [ ] 合成數據的答案由我決定，程式能算回來
- [ ] 加上合理雜訊後，平均值沒有偏移，也知道標準差多大
- [ ] 輸入筆數、使用筆數、排除筆數都印出來了
- [ ] 手算過至少一筆，中間值相符
- [ ] 沒有我沒要求的平滑、去離群值或內插
- [ ] 測試檔、程式版本、原始數據都存好了
- [ ] 我能向指導教授逐行說明關鍵的部分

最後一項做不到的話，先別用這段程式的結果。怎麼用 AI 學會它，而不只是拿到它，可以看[用 AI 做研究，怎麼保住自己的判斷](/zh/guides/use-ai-without-losing-research-judgment/)。

## 常見問題

### 不太會寫程式，要怎麼檢查 AI 寫的程式？

你不必逐行讀懂也能測試結果。造一組已知答案的數據丟進去，看能不能算回來；再挑一筆用計算機手算。這兩件事都不需要會寫程式，卻能抓到單位、對數和溫標這類最常見的錯。

### R² 很高，是不是就代表分析正確？

不是。R² 只表示數據和擬合線的接近程度。單位、對數底數或常數用錯時，R² 仍然可以是 1.0000，因為這些錯誤只會等比例改變斜率。

### 可以請 AI 檢查 AI 寫的程式嗎？

可以當成第一輪，請它指出可能出錯的位置並寫出測試。最後要靠測試的結果判斷，因為同一個模型可能重複同樣的錯誤，也可能對正確的程式提出不存在的問題。

### 把實驗數據貼給 AI 分析，安全嗎？

要看帳號設定、合作合約和學校規定。最保險的做法是只給欄位名稱和幾列假數據，請 AI 寫程式，再在自己的電腦上用真實數據執行。
