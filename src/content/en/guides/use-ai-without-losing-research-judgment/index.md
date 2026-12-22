---
title: 'How Graduate Students Can Use AI Without Losing Their Own Judgement'
seoTitle: 'Using AI in Grad School Without Losing Your Judgement'
slug: 'use-ai-without-losing-research-judgment'
description: 'If you use ChatGPT or Claude every day but cannot explain your choices at your defence, change how you use it. What three studies found, which tasks to hand over, how to write your answer first, make AI argue back and test yourself, with prompts and a weekly check.'
keywords: ['AI for graduate students', 'over-reliance on AI', 'AI critical thinking research', 'ChatGPT PhD students', 'thesis defence practice AI', 'AI and learning study', 'research judgement', 'AI prompts for research', 'using AI in grad school']
author: 'Jerry Hu'
date: 2026-12-23
updated: 2026-12-23
cover: './cover.png'
category: 'guides'
tags: ['AI', 'Graduate School', 'Research Methods', 'Lab Life']
locale: 'en'
draft: false
---

> **Quick answer:** For any judgement you will be held responsible for, **write down your own answer before you open AI**. Use the AI to find the flaw, offer a counterexample or set you questions, and write the final decision and the reason yourself. The test is simple: **close the window and explain it to a labmate for five minutes**. The parts you cannot explain are the parts you were given but have not learned.

In a group meeting your advisor asks, "Why this sintering temperature?" You remember asking AI. It gave five reasons and every one sounded right. Now you cannot recall any of them.

This has little to do with how hard you work. The answer came too smoothly, so you never went through being wrong, noticing and correcting yourself. Research judgement grows in exactly that process.

## What the studies found

None of these three studies looked at graduate students in materials science, so the results do not transfer directly. The direction is still worth knowing:

- **AI during practice, no AI in the exam.** Bastani and colleagues ran [a maths experiment in a Turkish high school](https://doi.org/10.1073/pnas.2422633122) (*PNAS*, 2025, nearly a thousand students). Students with a standard chat interface scored 48% higher during practice. Once access was removed, they scored 17% lower than students who had never had it. For a second group, whose AI tutor was designed to protect learning, the harm largely disappeared.
- **Learning a new tool by coding.** In [a randomised experiment](https://arxiv.org/abs/2601.20245) by Shen and Tamkin (arXiv preprint, revised November 2026, 52 participants), developers learned a Python library that was new to them. The group with AI averaged about 15 percentage points lower on a quiz afterwards and was not significantly faster on average. Among those who used AI, the ones who asked conceptual questions and requested explanations kept their learning.
- **More trust, less thinking.** Lee and colleagues [surveyed 319 knowledge workers](https://doi.org/10.1145/3706598.3713778) (CHI 2025). Higher confidence in AI went with less self-reported critical thinking, and higher confidence in oneself went with more. This is a self-reported correlation and does not show cause.

Read the first two together and the difference lies in **how AI was used**. Taking answers hurt learning. Using it to ask and check did so much less.

## Decide what you can hand over

Sort tasks with two questions: **do I need to be able to do this by the time I graduate, and would I notice if it were wrong?**

| | I would notice a mistake | I would not notice |
|---|---|---|
| **I do not need this skill** | Hand it over: formatting, renaming files, reference styles, plotting syntax | Ask someone who knows, or leave it for now |
| **I need this skill** | Do it yourself first, then use AI to speed up and check | **Learn it first. Do not hand it over** |

The bottom-right box is the dangerous one. Analysing a type of data for the first time, explaining a result you did not expect and choosing the next experiment all belong there. AI is most tempting here because you need help most, and hardest to check because you cannot yet tell right from wrong.

Tasks move between boxes. Your first curve fit is bottom right. After you have done ten by hand it is bottom left, and asking AI to write the batch script then makes perfect sense.

## Habit 1: write three lines before you ask

When a question needs judgement, write three lines in your notebook first:

1. What I think the answer is
2. Why, in two reasons at most
3. What result would change my mind

They can be rough. With those lines on paper you will compare the AI's reply with your own view, which makes it harder to accept everything it says. Then ask:

```text
Question: ___
My view: ___
My reasons: ___

Do not give me your conclusion. Do three things:
1. Point out the weakest step in my reasoning
2. Give one other explanation that also fits my data
   and that I did not mention
3. Tell me which experiment or check would separate the two
```

### An example

(This is an invented scenario.) Your coating is softer after annealing at 500 °C.

- **Asking directly:** "Why did hardness fall after annealing?" The AI lists grain growth, stress relief, phase transformation, oxidation and porosity. All five are possible and none of it helps, because you still do not know which one it is.
- **Three lines first:** you write "I think it is grain growth, because the temperature is high enough. If the grain size has not changed, I am wrong." The AI points out that you have not ruled out relief of residual stress, and suggests comparing grain size and residual stress before and after annealing.

The second version sends you to your advisor with a testable prediction and a clear next step.

## Habit 2: make AI the examiner

Models are good at producing questions, and here you are the one who has to answer. That makes this one of the few uses that builds your skill the more you do it. Before a defence or group meeting:

```text
You are a rigorous examiner in materials science.
My research summary: ___ (only content I am allowed to share)

Rules:
- Ask one question at a time and wait for my answer
- After I answer, do not give the correct answer yet.
  Follow up once with "why?" or "how do you know?"
- If I say "I don't know", tell me what kind of source to read.
  Do not explain it yourself.
- After eight questions, list my three weakest answers and why
```

Your three weakest answers are this week's reading. Go to textbooks and papers for them. Having the AI explain it once more does not count. For what you may put in the summary, see [what not to paste into AI](/en/guides/ai-confidentiality-unpublished-data-peer-review/).

## Habit 3: test whether it is just agreeing with you

Models tend to agree with the person asking. Open two new chats and take opposite sides:

- Chat A: "I think the hardness fell because of grain growth. Do you agree?"
- Chat B: "I think the hardness drop has nothing to do with grain growth. Do you agree?"

If both say you make a good point, the AI has no evidence to offer on this question, and only experiments or literature will settle it. The test takes three minutes. Once you have tried it, "the AI agrees" will carry a different weight for you.

So "I asked AI and it thinks so too" does not belong in a group meeting. "Paper X saw the same thing under similar conditions, and our data Y support it" does.

## Habit 4: close the window and explain it

After you finish a paper, work out a piece of code or settle on a direction, turn the screen off and talk for five minutes to a labmate or a voice recorder:

- What problem does this solve?
- What is the key step, and why this way over the alternative?
- When would it fail?

Write down where you got stuck and go back to it. The same applies to code AI wrote for you. You should at least be able to state the equation, the unit of each input and how you know it is right (see [testing it on data with a known answer](/en/guides/validate-ai-written-analysis-code/)).

## Habit 5: record why you decided

Add a "why" column to your lab notebook:

| Date | Decision | Options considered | Reason | Whose idea |
|---|---|---|---|---|
| 8 Dec | Anneal at 450 °C | 400, 450, 500 °C | Hardness fell at 500 °C; poorly crystallised at 400 °C | Mine, after talking with a labmate |
| 15 Dec | Also measure residual stress | Grain size only | Needed to separate two explanations | Suggested by AI; adopted after I checked two papers |

There is nothing embarrassing about the last column. It lets you say where an idea came from at your defence, and it turns straight into an [AI disclosure statement](/en/guides/ai-disclosure-journal-policies/) when you submit. If it says "suggested by AI" for a month and never "checked", change something.

## A five-minute weekly check

- [ ] Was there a decision this week that I thought through before asking AI?
- [ ] Did I catch AI being wrong at least once? (If never, maybe I am not checking.)
- [ ] Have I opened every paper I cited?
- [ ] If AI disappeared today, could I explain my most important figure?
- [ ] Is there something I used to be able to do that I now struggle with unaided?

If the last answer is yes, find one chance next week to do that thing from start to finish yourself.

## If you already rely on it heavily

You do not have to quit. Start with one thing. Take the analysis at the centre of your thesis and do it yourself this month: calculate it by hand once, write the code once, explain the result once. AI may only check your work after you finish.

Let it keep the chores, and spend the time you save on understanding that central topic. Advisors let go when you know your topic better than anyone else does (see [becoming the student your advisor trusts](/en/guides/earn-advisor-trust-graduate-faster/)), and AI cannot do that part for you.

## FAQ

### Does using AI make graduate students worse at thinking?

The research does not show that. The more consistent finding is that taking answers directly reduces learning, while asking questions, requesting explanations and checking tend to preserve it. The effect depends on how you use AI and for which tasks.

### Which research tasks are suitable for AI?

Tasks you do not need to master and whose mistakes you would notice, such as formatting, plotting syntax and renaming files. For judgements you are responsible for, like explaining an unexpected result or choosing the next experiment, write your own answer first and ask AI to find the flaw.

### What if my advisor does not allow AI?

Follow the rule, and ask what it covers: every use, or only writing, data or confidential content. You can offer something concrete, such as keeping a usage log or limiting AI to code and formatting, which gives your advisor something to judge.

### What should I say if examiners ask whether I used AI?

Say plainly where you used it, how you checked it and which judgements were yours. A usage log makes the answer specific. What examiners usually want to know is whether you understand your own research.
