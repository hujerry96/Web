---
title: 'How to Disclose AI Use in a Paper: ACS, RSC, Elsevier, Wiley and Other Publisher Rules'
seoTitle: 'AI Disclosure in Papers: Publisher Rules and Examples'
slug: 'ai-disclosure-journal-policies'
description: 'What ACS, RSC, Elsevier, Wiley, Springer Nature, Science and MDPI ask of authors who use AI: when to disclose, where the statement goes and whether AI images are allowed. Includes official links with check dates, sample statements and a usage log.'
keywords: ['AI disclosure statement', 'declaration of generative AI example', 'Elsevier AI policy', 'ACS AI policy', 'RSC AI policy', 'Wiley AI guidelines', 'journal policy ChatGPT', 'AI use in manuscript', 'AI graphical abstract policy', 'AI acknowledgement example']
author: 'Jerry Hu'
date: 2026-12-23
updated: 2026-12-23
cover: './cover.png'
category: 'guides'
tags: ['AI', 'Paper Writing', 'Submission', 'Research Integrity']
locale: 'en'
draft: false
---

> **Quick answer:** All seven publishers covered here let authors use AI to help with writing, and none accepts AI as an author. They differ on **where the statement goes** (acknowledgements, methods, cover letter or its own section), **whether grammar correction counts**, and **whether AI may touch your images**. The safest habit is to log the tool, version and purpose from day one, then turn the log into a statement in your target journal's format.

All rules below were checked on **23 December 2026**. These policies change quickly: Elsevier's page says it was updated in December 2026, and ACS's on 6 November 2026. Open the official link again on the day you submit, and read the journal's own author guidelines, which can be stricter than the publisher's.

## Publisher rules side by side

| Publisher | Where the statement goes | Grammar and spelling only | Official page |
|---|---|---|---|
| ACS | Brief statement in Acknowledgments; extensive use in Methods or another suitable section; AI images also in the caption | Tools that only check spelling, grammar or formatting and create no new content are not counted as generative AI | [AI Policy](https://researcher-resources.acs.org/publish/aipolicy) |
| RSC | Declared in the cover letter; how it was used in Experimental, **including prompts**; tool name and version in Acknowledgements | "AI assisted copy editing" need not be declared | [Author responsibilities](https://www.rsc.org/publishing/journals/processes-and-policies/author-responsibilities) |
| Elsevier | A separate declaration before the references; use in the research itself goes in Methods | Basic grammar, spelling and punctuation exempt; substantive changes to sentence structure or organisation are not | [Generative AI policies](https://www.elsevier.com/about/policies-and-standards/generative-ai-policies-for-journals) |
| Wiley | Writing and translation in Acknowledgments; methodology, analysis and literature review in Methods; visuals in captions | Simple grammar correction and word choice typically exempt | [AI guidelines](https://www.wiley.com/en-us/publish/article/ai-guidelines/) |
| Springer Nature | An AI Declaration in the manuscript; visuals also in the caption | Low-risk "green" use, but authors are still asked to describe it | [AI in manuscript preparation](https://www.springernature.com/gp/policies/editorial-policies/ai-manuscript-preparation) |
| Science (AAAS) | Cover letter, plus Methods or Acknowledgments | No exemption listed on the editorial policies page | [Editorial policies](https://www.science.org/content/page/science-journals-editorial-policies) |
| MDPI | Cover letter, Methods and Acknowledgments | Grammar, structure, spelling, punctuation and formatting need not be declared | [Publication ethics](https://www.mdpi.com/ethics) |

Two points catch people out:

1. **Translation usually needs disclosure.** RSC and Wiley both list it as a use to declare. Writing in your first language and having AI translate it does not count as grammar correction at either publisher.
2. **RSC wants prompts.** It is the most detailed requirement in the table, and hard to meet at submission if you kept no record.

## Images have stricter rules

Polishing text with AI is widely accepted. Images are another matter:

- **Do not generate or alter images that show research results.** ACS prohibits generative AI from creating, altering or enhancing any image that represents research results. RSC does not allow AI tools to add, remove, move or obscure features. Elsevier bars AI from primary research images such as micrographs and gels. Adjust brightness and contrast with ordinary image software, and apply the change to the whole image.
- **Be careful with TOC graphics and graphical abstracts.** ACS states that AI-generated images **cannot be used in ToC graphics**. Elsevier says general-purpose generative AI image tools should not be used for graphical abstracts and points authors to dedicated scientific illustration tools.
- **Explanatory diagrams have some room.** Elsevier allows AI support for flow charts, timelines and workflow diagrams if you disclose it in the caption and the declaration. RSC also allows purely illustrative graphics under conditions, including a tool trained on licensed datasets and output cleared for commercial reuse.
- **The Science journals do not accept AI-generated images** without explicit permission from the editors.

If you are drawing the graphical abstract yourself, see [how to make a graphical abstract](/en/guides/materials-graphical-abstract/) for sizes and layouts.

## What the statement should say

Taken together, the policies ask four questions: **which tool and version, which part of the work, for what purpose, and how did the authors check it?**

Replace the brackets below with what you actually did. Keep a checking step in the text only if you carried it out.

### Elsevier: a separate section

The heading and sentences follow Elsevier's suggested format:

```text
Declaration of generative AI and AI-assisted technologies in the
manuscript preparation process

During the preparation of this work, the author(s) used [tool, version]
in order to [improve the readability of the Introduction and Discussion].
After using this tool/service, the author(s) reviewed and edited the
content as needed and take(s) full responsibility for the content of the
published article.
```

### ACS: in the Acknowledgments

```text
[Tool, version] was used to improve the language of the Introduction and
to translate an earlier draft of the Discussion from Chinese. The authors
reviewed and edited all AI-assisted text and take full responsibility for
the content.
```

### RSC: in three places

```text
Cover letter:
Generative AI was used in preparing this manuscript, as described in the
Experimental section and the Acknowledgements.

Experimental:
A Python script for baseline subtraction was drafted with a large language
model (details in the Acknowledgements) using the prompt: "[your prompt]".
The authors tested the script on synthetic data with a known baseline
before applying it to the measured data.

Acknowledgements:
The authors used [tool, model/version] for code drafting, as described in
the Experimental section.
```

### Code or data analysis: in Methods

```text
The fitting script was drafted with [tool, version] on [month year] and
reviewed line by line by [initials]. It was validated against synthetic
data with known parameters (Table S2). The script is available at [DOI].
```

To be able to write that paragraph, see [how to test AI-written code on data with a known answer](/en/guides/validate-ai-written-analysis-code/).

### What not to write

> AI tools were used in this study.

It names no tool, no purpose and no check. Expect the editor to write back.

## Keep a log as you go

Three months later you will not remember what you used. Keep a page in your lab notebook or a spreadsheet, and add a line for each substantive use:

| Date | Tool and version | Used for | Prompt or link | How I checked it, what I changed |
|---|---|---|---|---|
| 2026-12-02 | ___ | Translating Introduction, para. 2 | prompts/2026-12-02.txt | Compared with the original line by line; restored two technical terms |
| 2026-12-10 | ___ | First draft of fitting script | prompts/2026-12-10.txt | Passed the synthetic-data test |

Elsevier warns authors that editors may ask for documentation of AI use and the original, unprocessed images. The log also turns directly into your statement.

## Theses follow your university's rules

Journal policies do not cover a thesis. Your university and department do. Two examples from Taiwan:

- **National Taiwan University** issued [guidelines on generative AI and research integrity](https://ori.ntu.edu.tw/ethics/download/fileSn/25) in June 2026 (in Chinese). They ask for the tool's name, version, date, purpose, how it was used and how much it contributed, and for researchers to keep important prompts, outputs and manual corrections where possible.
- **National Cheng Kung University's** [academic integrity guidelines](https://hsm.ncku.edu.tw/var/file/199/1199/img/434977937.pdf) (bilingual, dated January 2025 in the file) ask for the tool's name, version, date and method of use.

Elsewhere, look for announcements from your graduate school, research office and department, then ask your advisor. Examiners may come from other universities, and it is easier to explain in writing beforehand than on the spot.

## Five minutes before you submit

1. Open the target journal's author guidelines and search for "AI", "artificial intelligence" and "generative".
2. Confirm which section the statement goes in, and whether the cover letter needs one too.
3. Go through every figure. Did any step use generative AI? That includes AI fill features in image editors.
4. Compare with your log and make sure every use is covered.
5. Ask all co-authors to confirm. They may have used a tool while revising that you do not know about.

If you are unsure whether to include something, include it. Disclosing a use that was exempt costs one line. RSC states that if undisclosed AI use is suspected and concerns are not resolved, a manuscript may be withdrawn, rejected or retracted.

## FAQ

### Do I need to declare Grammarly or AI grammar correction?

It depends on the journal. Elsevier, Wiley, RSC and MDPI exempt simple grammar or copy editing, and ACS does not count tools that only check spelling and grammar as generative AI. If the tool rewrote sentences or reorganised paragraphs, treat it as a use to disclose.

### Do I need to disclose AI translation?

It is safest to disclose it every time. RSC and Wiley both list translation as a use to declare. Give the tool, the version, which sections were translated and how the authors checked the result.

### Can AI be a co-author?

No. ACS, RSC, Wiley, Science, MDPI and Springer Nature all rule it out explicitly, and Elsevier says authorship carries responsibilities that only a person can hold. AI cannot answer for the work or consent to publication.

### Will disclosing AI use hurt my chances?

Publisher policies allow assisted use that is disclosed. Nobody can promise how an individual reviewer will react. A clear statement of purpose and checks reduces misunderstanding, and being found to have hidden it is far worse.

### Do I need to disclose AI used for literature searching?

Wiley asks for AI use in literature review to be described in Methods, and RSC lists compiling references as a use to declare. Check the details for other publishers, and add a sentence if you are unsure.
