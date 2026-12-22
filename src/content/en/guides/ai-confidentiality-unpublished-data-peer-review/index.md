---
title: 'What Not to Paste Into AI: Unpublished Data, Peer Review and Partner Projects'
seoTitle: 'Can I Paste Unpublished Data or Reviews Into ChatGPT?'
slug: 'ai-confidentiality-unpublished-data-peer-review'
description: 'Can unpublished data, manuscripts under review, proposals or industry project files go into ChatGPT, Claude or Gemini? Rules from ACS, RSC, Elsevier, Science and NSF, the training settings of each AI service, and ways to get help without revealing the content.'
keywords: ['unpublished data ChatGPT', 'peer review AI policy', 'AI confidentiality research', 'turn off AI training data', 'can reviewers use ChatGPT', 'research data privacy AI', 'grant review generative AI', 'industry collaboration AI NDA', 'Claude privacy settings research']
author: 'Jerry Hu'
date: 2026-12-23
updated: 2026-12-23
cover: './cover.png'
category: 'guides'
tags: ['AI', 'Research Integrity', 'Research Methods', 'Submission']
locale: 'en'
draft: false
---

> **Quick answer:** **Never paste what other people entrusted to you**, including manuscripts under review, proposals and partner data. For **your own unpublished data**, check three things first: whether the account trains on your content, whether your institution and contracts allow it, and whether you plan to file a patent. Most of the time you do not need the real content at all. Column names, made-up rows or an abstract description get you the same help.

It is late, the review is due, and you drop the PDF into a chat window: "list the weaknesses of this paper". It takes ten seconds, and under most publishers' rules you have just broken confidentiality.

All rules below were checked on **23 December 2026**.

## Sort it into three groups first

| Group | Examples | Can you paste it? |
|---|---|---|
| Public | Data from published papers, open databases, textbook equations | Usually yes; check the licence for PDFs |
| Your own or your lab's, not public | Unpublished data, drafts, lab notes, patent ideas | Check account settings and institutional rules, and ask your advisor first |
| Entrusted by others | Manuscripts and proposals under review, referee reports, a company's formulation, participant data, student grades | No, unless the owner explicitly allows it and names the tool |

One question sorts most cases: **if this leaked, would it hurt only me, or someone else?** If it affects someone else, the decision is not yours alone.

## Peer review: what each publisher says

| Organisation | May you upload the manuscript? | May you use AI to polish your own report? |
|---|---|---|
| [ACS](https://researcher-resources.acs.org/publish/aipolicy) | No, except in tools ACS has authorised and built into its review system | **No.** Generative AI may not generate, draft or revise reports |
| [RSC](https://www.rsc.org/publishing/journals/processes-and-policies/reviewer-responsibilities) | No, and that includes supplementary information | Language only, in a tool that does not save or train on inputs, and you must tell the editor |
| [Elsevier](https://www.elsevier.com/about/policies-and-standards/generative-ai-policies-for-journals) | No, not any part of it | Yes, in a "private" tool that does not retain or learn from inputs, with a statement |
| [Wiley](https://authors.wiley.com/ethics-guidelines/index.html) | No, including figures and tables | Yes, to improve clarity, and you must tell the handling editor |
| [Science](https://www.science.org/content/page/science-journals-editorial-policies) | No, not any part of it | Yes, for your own writing, in a tool that does not save or train on inputs, declared in the review |
| [Springer Nature](https://www.springernature.com/gp/policies/editorial-policies/using-ai-in-peer-review) | Not in public or unsecured tools; limited use may be acceptable in secure, institutionally approved ones | Yes, and describe the use |

ACS is stricter than the rest: you may not even have generative AI revise a report you wrote yourself. If you review for several publishers, the simplest approach is to follow the strictest rule and keep AI closed while you review.

Proposal review works the same way. The US [NSF](https://www.nsf.gov/news/notice-to-the-research-community-on-ai) prohibits reviewers from uploading proposal content to non-approved generative AI tools. In Taiwan, [National Taiwan University's guidelines](https://ori.ntu.edu.tw/ethics/download/fileSn/25) say that people reviewing papers, theses or proposals should in principle not enter them into open generative AI tools, and [National Cheng Kung University](https://hsm.ncku.edu.tw/var/file/199/1199/img/434977937.pdf) says generative AI should be avoided in research activities that require confidentiality.

### "I only pasted the abstract" or "I removed the names"

That does not help. The Elsevier and Science rules cover any part of the manuscript. The [EU guidelines on generative AI in research](https://research-and-innovation.ec.europa.eu/document/2b6cf7e5-36ac-41cb-aab5-0d32050143dc_en) (fourth version, October 2026) specifically warn against disclosing unpublished manuscripts or key ideas through excerpts or prompts. With the authors' names gone, the idea is still there.

### What you can still do while reviewing

You can ask general questions that contain nothing from the manuscript:

- "Which parameters should a thermogravimetric analysis report so that others can reproduce it?"
- "What is the problem with running repeated t-tests to compare more than two means?"

Neither says anything about the paper on your desk. If the topic is so narrow that the question itself gives it away, do not ask. For ACS journals, remember that the answer cannot be pasted into the report either.

## Your own unpublished data: check the account

A personal account and a university account can look identical and run under completely different terms. This is what the companies say:

| Service | Does it train on personal accounts? | How to turn it off | Watch out for |
|---|---|---|---|
| [ChatGPT](https://openai.com/policies/how-your-data-is-used-to-improve-model-performance/) | It may, unless you opt out | "Improve the model for everyone" under [Data controls](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance), or use Temporary Chat | If you click thumbs up or down, the whole conversation may be used for training even after you opt out |
| [Claude](https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training) | If you allow it; chats flagged for safety review may also be used | "Model Improvement" in privacy settings, or use an Incognito chat | Thumbs up or down stores the whole conversation for up to 5 years |
| [Gemini](https://support.google.com/gemini/answer/13594961?hl=en) | Yes, when the setting is on | Gemini History settings, or use a Temporary chat | Some chats are read by human reviewers and kept for up to three years; Google asks users not to enter confidential information |

Business and education plans have different terms. OpenAI says it does not train on business products, including Enterprise and the API, by default. Anthropic [says the same](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training) of its commercial products. Microsoft's [enterprise data protection for 365 Copilot](https://learn.microsoft.com/en-us/copilot/microsoft-365/enterprise-data-protection) states that prompts and responses are not used to train foundation models. The Gemini API [treats its two tiers in opposite ways](https://ai.google.dev/gemini-api/terms): content from the free service is used to improve products, and content from the paid service is not.

Keep two distinctions in mind:

- **"Not used for training" does not mean "not stored".** The content still goes to the provider's servers and stays there for some time.
- **The provider's promise does not give you permission.** Even if a tool stored nothing, your non-disclosure agreement and your duty as a reviewer would still apply.

If your university or company provides an account, use that one, and ask IT which classes of data may go into it.

## Patents and partner projects

- **If you may file a patent**, talk to your technology transfer office before using any external service. The answer depends on how each country defines disclosure, and no web article (this one included) can settle it for you.
- **For industry projects**, read the confidentiality clause. Many contracts restrict passing data to third parties, and a cloud AI service is usually a third party. If the contract is unclear, ask your partner in writing and keep the reply.
- **For participant or patient data**, follow what your ethics approval covers. National Taiwan University, for example, requires projects that process personal data with generative AI to explain the need, method, data flow and safeguards in the ethics application.

## Get help without the real content

Most of the time AI needs the shape of the problem, not your data.

**1. Data processing: give the format, not the values**

```text
I have a CSV with columns sample_id, temp_C, time_h, value_MPa.
These three rows are invented, only to show the format:
S01, 100, 1, 50
S02, 100, 2, 55
S03, 120, 1, 61
Write Python that groups by temp_C, calculates the mean and
standard deviation, and prints the number of samples per group.
I will run it on the real data on my own computer.
```

Check the column names too. A column called `Zr_dopant_ratio` gives the topic away, and `x1` works just as well. Test the code before you rely on it: see [testing AI-written code on data with a known answer](/en/guides/validate-ai-written-analysis-code/).

**2. Mechanisms: describe the type, not the system**

"An oxide ceramic is doped with a larger cation, and hardness first rises and then falls. What explanations are common in the literature, and which experiment would separate them?" This reveals no composition, ratio or value, and the suggested experiments are just as useful.

**3. English editing: swap out the key facts**

Replace material names with "Material A" and numbers with "XX", then put them back afterwards. For a single paragraph this costs about two extra minutes.

**4. Sensitive content: run a model on your own computer**

With an open model running locally, the content never leaves your machine. It is usually less capable than the large cloud models, but good enough for polishing text and tidying formats. Check where the software comes from, and make sure cloud sync and remote features are off.

## Three leaks people overlook

- **Meeting recorders and automatic summaries.** AI assistants in online meetings send the discussion to an external service. The EU guidelines raise this specifically. Ask everyone present first, and switch it off when unpublished results come up.
- **AI agents that read folders.** Give access to one project folder only. Your whole cloud drive may contain the manuscript you are reviewing.
- **Browser extensions and AI built into document software.** Some can read the page or file you have open. Use a browser profile without extensions for reviewing.

## If you have already pasted it

1. Stop using that conversation, and do not click thumbs up or down.
2. Delete the chat and turn off training. Note the time, tool, account type and what was pasted. Deletion times differ between companies, and content already reviewed by people or used in training may not be recoverable.
3. If it belongs to someone else, tell the person responsible soon: the editor for a review, your advisor and the project contact for a partner project.
4. Add the case to your lab's rules so the next person does not repeat it.

Owning up is awkward, but it leaves more room to fix things than being found out later.

## A one-page rule for your lab

Copy this and adapt it:

```text
1. Manuscripts, proposals and referee reports under review:
   never enter them into any AI tool.
2. Partner and participant data: never without written consent.
3. Unpublished data: only in ___ (approved account), after asking ___.
4. Anything we may patent: ask the technology transfer office first.
5. Default: give AI invented rows and column formats;
   run the real data locally.
6. Personal accounts: training off, and no thumbs up or down
   on research content.
7. Pasted something by mistake? Tell ___ the same day.
   Nobody is blamed for reporting it.
```

Rule 7 matters most. People who fear being blamed say nothing, and the problem grows until it cannot be fixed.

## FAQ

### Can I use ChatGPT when I review a paper?

You may not upload any part of the manuscript. ACS, RSC, Elsevier, Wiley and Science all say so explicitly. Some publishers let you polish your own comments in a tool that does not store content, with disclosure. ACS does not allow generative AI to revise the report at all.

### If I turn off training, can I paste unpublished data?

The risk is lower, but the content still goes to the provider and is stored for some time. Whether you may do it also depends on institutional rules, contracts and your advisor. If invented rows or an abstract description would work, use those.

### Does polishing my draft with AI affect novelty or count as plagiarism?

Journals generally allow authors to polish their own text with AI and disclose it where required. Check first that the account does not train on your content. If the draft contains patentable material, ask your technology transfer office, since countries define disclosure differently.

### Is a university Copilot or ChatGPT account safe?

Business and education plans usually do not train on your content, so they are a better choice than a personal account. Your university may still limit which data can go in, and your duties in peer review and partner projects do not change with the account.
