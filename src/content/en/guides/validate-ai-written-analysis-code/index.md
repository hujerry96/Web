---
title: 'Can You Trust Analysis Code Written by AI? Test It on Data With a Known Answer'
seoTitle: 'How to Validate AI-Written Python Analysis Code'
slug: 'validate-ai-written-analysis-code'
description: 'AI-written Python can run cleanly, plot well and still be wrong by more than a factor of two. An activation-energy fit shows four checks: synthetic data with a known answer, added noise, counting dropped rows and one hand calculation. Includes a reusable test and prompts.'
keywords: ['validate AI generated code', 'ChatGPT data analysis Python', 'AI code scientific data', 'synthetic data test', 'Arrhenius activation energy Python', 'reproducible research code', 'pandas dropna silent data loss', 'test scientific code pytest', 'AI for data analysis research']
author: 'Jerry Hu'
date: 2026-12-23
updated: 2026-12-23
cover: './cover.png'
category: 'guides'
tags: ['AI', 'Python', 'Data Analysis', 'Research Methods']
locale: 'en'
draft: false
---

> **Quick answer:** Code that runs without errors is only syntactically correct. To find out whether the result is right, **make a dataset whose answer you already know** and see whether the code recovers it. Then **add noise** to see how large the uncertainty is, **compare rows read with rows used**, and **work one case by hand**. The four checks take about half an hour and catch most errors in units, logarithms, temperature scales and missing data.

You ask AI for code that calculates an activation energy from reaction rates at several temperatures. It gives you 20 lines of Python. They run. Five points fall on a straight line, R² is 1.0000 and the activation energy is 34.7 kJ/mol.

The correct answer is 80.0 kJ/mol.

The code used `np.log10` where it needed `np.log`, so the result is missing a factor of 2.303. The plot is still a perfect line and 34.7 is a believable activation energy. Nothing in the output warns you.

## Test it on data with a known answer

Your own measurements have no answer key, so they cannot tell you whether the code is right. Work backwards: choose the answer, generate data from the equation, and let the code analyse it.

Here the activation energy is set to 80 kJ/mol and the pre-exponential factor to 10⁹ s⁻¹, which gives rate constants at five temperatures:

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

It returns 80.0, so the equation and units in this function are fine. The same data run through three common mistakes give:

| Mistake | Ea (kJ/mol) | R² | Would you notice? |
|---|---|---|---|
| Correct version | 80.0 | 1.0000 | n/a |
| `log10` used as `ln` | 34.7 | 1.0000 | Plot looks normal |
| R = 1.987 (cal) labelled as kJ | 19.1 | 1.0000 | Plot looks normal |
| °C never converted to K | 2.3 | 0.9720 | Slight curvature |

![Three Arrhenius plots of the same synthetic data. Left: correct, Ea is 80.0 kJ/mol. Middle: log10 used as ln, an equally perfect line but Ea is only 34.7. Right: temperature left in Celsius, R squared is still 0.972 and Ea is only 2.3.](./arrhenius-errors.png)

Three of the four versions have an R² of 1.0000, and the worst still reaches 0.972. R² says how close the points are to a line. It cannot tell you that the axis or the units are wrong.

### You choose the synthetic data

If one AI writes both the code and the test data, it can make the same mistake on both sides, for example by generating the data with `log10` too. The test then passes. Write the equation yourself from a textbook or paper, or at least check the line that generates the data.

## Add noise and see how stable the result is

Real data have errors. Give each rate constant a random error of about 5% and repeat 2,000 times:

```python
rng = np.random.default_rng(0)
est = [activation_energy(T_c, k * np.exp(rng.normal(0, 0.05, k.size)))
       for _ in range(2000)]
print('mean %.1f, SD %.1f' % (np.mean(est), np.std(est, ddof=1)))
```

```text
mean 80.0, SD 1.5
```

The mean is still 80.0, so the method has no systematic bias. The standard deviation is 1.5, so with this level of error a single experiment has an uncertainty of roughly ±1.5 kJ/mol. With only the first three temperatures it grows to 3.0.

Now if AI drafts "the activation energy rose from 80.2 to 81.4 kJ/mol, indicating…", you know at once that the difference is within the noise. For which error bar to report, see [error bars and bar charts in materials papers](/en/guides/error-bars-bar-charts/).

## Check for data that quietly disappeared

AI likes to add `errors='coerce'` and `dropna()` when reading files, because then nothing crashes. The cost is that badly formatted rows vanish without a word. In this example, one of six strength values has a thousands comma, one is below the detection limit and one is blank:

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

The dropped rows include the highest and the lowest value. The remaining three average 405 MPa with a small standard deviation, so the batch looks very consistent. In fact one specimen was unusually strong, one had almost no strength, and the paper would say n = 6.

The rule is short: **every step that reads or cleans data prints how many rows came in, how many were used and which were dropped.** Whether to exclude them is your decision, and it belongs in the methods section.

## Work one case by hand, then compare with an old result

- **One case by hand.** Take one row from the raw file and carry it through with a calculator or spreadsheet, comparing each intermediate value with the code. The intermediate values matter most: what is left after background subtraction, and what unit it has after conversion.
- **An old result.** Rerun data your lab already processed in Origin or Excel. A 0.1% difference may be rounding. A 5% difference needs an explanation.
- **Extreme inputs.** Try an empty file, a single point, identical values, temperatures in reverse order. Good code raises an error or a warning. It should not silently return a number.

## Prompts: agree on the method before asking for code

Many errors come from something you did not specify and the model guessed. Write down the things it would otherwise guess:

```text
I need a Python function. Before writing any code, answer:
1. Which equation will you use, and what is the unit of each symbol?
2. What assumptions are you making that I did not mention?

Input: CSV with columns temp_C (°C) and k (1/s)
Output: Ea (kJ/mol) and its standard error
Rules:
- If a row cannot be parsed, raise an error with the row number.
  Do not skip it.
- Do not remove outliers, smooth or interpolate.
- Put constants in named variables with units.
- Do not add steps I did not ask for.
```

Once you have checked the equation and the assumptions, ask for the code. Then ask:

```text
Assume this code contains one mistake that shifts the result
without raising an error. List the five most likely places,
and for each one write a test that would fail.
```

This works better than "is this code correct?", which usually gets you "looks good". You still have to run the tests on data yourself.

## Save the test

When AI edits code, it often changes things you did not ask about. Keep the known-answer test in a file and run it after every edit:

```python
# test_arrhenius.py  (run with: pytest)
import numpy as np
from arrhenius import activation_energy, R

def test_recovers_known_activation_energy():
    T_c = np.array([40, 50, 60, 70, 80])
    k = 1e9 * np.exp(-80_000 / (R * (T_c + 273.15)))
    assert abs(activation_energy(T_c, k) - 80.0) < 0.01
```

Keep the final code, the Python and package versions, the raw data (read-only), and the name and version of the AI tool. You will need them when a reviewer asks for one figure to be recalculated six months later.

## What to write in the paper

Whether and where to disclose AI help with code depends on the publisher. [Elsevier](https://www.elsevier.com/about/policies-and-standards/generative-ai-policies-for-journals), for example, wants AI that forms part of the research methods described reproducibly in the Methods, with the tool name and version (checked 23 December 2026). The guide to [AI disclosure rules](/en/guides/ai-disclosure-journal-policies/) covers other publishers and wording. You can add the validation to your Methods:

> Analysis scripts were drafted with the assistance of [tool, version] and checked by the authors. The fitting routine recovered the activation energy of synthetic data (80 kJ/mol) to within 0.01 kJ/mol.

That tells a reviewer much more than "the code was verified by the authors". Only write it if you ran the test, of course.

## Checklist before you use the result

- [ ] I can state the equation and the unit of every input
- [ ] I chose the answer for the synthetic data, and the code recovers it
- [ ] With realistic noise the mean does not shift, and I know the standard deviation
- [ ] Rows read, used and excluded are all printed
- [ ] I worked at least one case by hand and the intermediate values agree
- [ ] There is no smoothing, outlier removal or interpolation I did not ask for
- [ ] The test file, code version and raw data are saved
- [ ] I can explain the key lines to my advisor

If you cannot tick the last box, do not use the result yet. [How to use AI without losing your own judgement](/en/guides/use-ai-without-losing-research-judgment/) covers how to learn from the code as well as run it.

## FAQ

### How can I check AI code if I do not program much?

You can test the result without reading every line. Make data with a known answer and see whether the code recovers it, then work one case with a calculator. Neither needs programming skill, and together they catch the most common errors in units, logarithms and temperature scales.

### Does a high R² mean the analysis is correct?

No. R² only measures how close the data are to the fitted line. With the wrong unit, logarithm base or constant it can still be 1.0000, because those mistakes simply scale the slope.

### Can I ask AI to check code that AI wrote?

Yes, as a first pass. Ask it to name likely failure points and write tests. Then judge by the test results, because the same model can repeat its own mistake or report problems that do not exist.

### Is it safe to paste experimental data into an AI tool?

That depends on your account settings, collaboration agreements and institutional rules. The safest route is to give the AI only column names and a few made-up rows, then run the code on the real data on your own computer.
