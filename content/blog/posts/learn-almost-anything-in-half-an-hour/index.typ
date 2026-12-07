There's more knowledge now than ever. As LLMs drastically accelerate the pace of research, it would seem that we've got to learn something new every day to stay relevant. Naturally, learning things takes time. How do we take *less* time?

Today I will cover two case studies (GELU and GEPA), showing how we can adopt a structured framework to learn almost anything in 30 minutes. We'll be talking about learning in the context of reading papers, but this would extend to learning from blog posts too or other organised content. I must preface:

1. Almost anything excludes domains that are too far out of reach. If you have to Google a word every two sentences, this topic/paper is too hard right now.
2. Content is also important to consider. If you need to finish an entire book, this technique may not be applicable (unless you just need a summary).
3. We are not looking for mastery, especially if the topic is broad. You may not be able to derive every equation or recite definitions verbatim.

A neural network trains by making a prediction on something and using its error to refine its knowledge. We'll do something similar! Here's the basic idea:

1. Read through the paper/material once. You *must read the abstract* carefully. Read every heading and one or two sentences below those headings.
2. Give your half-baked understanding to an LLM. Process its response. For whichever part that doesn't make sense, read through the relevant sections in the paper thoroughly.
3. Repeat step 2 till understanding is achieved. As you progress, also attempt to explain more than before. Besides just correcting your earlier explanation, also expand upon it. For example, besides how the method worked, what were the datasets we evaluated this method on?
== GELU Case Study
Note that before starting I knew nothing about GELU besides the fact that it was an activation function and it had some sort of gated mechanism.

#align(center, block(above: 13pt, below: 13pt)[*— Time start —*])

I read through the GELU paper. I read the abstract carefully and read every heading + one or two sentences below it. I then give Neon my understanding.
#html("gelu-first-explanation.html")

#align(center, block(above: 13pt, below: 13pt)[*— 7m 19s —*])

I read through Neon's response and find the relevant sections in the paper. I don't quite understand some of what Neon is saying, so I read through section 2 carefully. I Google the term "zoneout". Then, I give it my new understanding.
#html("gelu-cumulative-probability.html")

#align(center, block(above: 13pt, below: 13pt)[*— 13m 55s —*])

I read through Gemini Neon's response and realised I should probably look at the graphs of how GELU varies from $x = -inf$ to $x=inf$. I observed its curvy structure and gave my updated understanding to Neon. 
#html("gelu-mask-and-expectation.html")

#align(center, block(above: 13pt, below: 13pt)[*— 18m 51s —*])

I felt that I understood enough of the paper should I need to use or apply GELU in the future. I did not really dig into every element, but this level will suffice for my current needs. My current understanding of GELU is that it's a powerful activation function inspired by ReLU, dropout, and zoneout. It takes in an input $x$ and returns $x P(X<=x)$, where $X ~ N(0,1) $. This results in a curve where very large negative values are essentially zero, and very large positive values are essentially untouched. However, smaller negative values (e.g. $x = - 0.5$) end up following an interesting distribution where as their inputs (starting from 0) grow more negative, they start increasing in magnitude. At a certain point, it hits a minimum point, and gradually starts moving back towards zero.

== GEPA Case Study
Here, I demonstrate the exact timestamps and steps I took to read and understand the GEPA paper. Note that before this, I had a very vague understanding that GEPA was some sort of prompt optimizer and it could outperform GRPO on certain tasks, prompting me to look more into it. I knew nothing else.

#align(center, block(above: 13pt, below: 13pt)[*— Time start —*])

Half of my screen is the paper's PDF. The other half is the Gemini app. I've told Neon to read the GEPA paper and be prepared for questions. I read the *abstract carefully* and skim through every heading, stopping occasionally to read full examples or glance at charts. I barely read any of the paper's text. I read the *conclusion carefully* too.

#align(center, block(above: 13pt, below: 13pt)[*— 3m 54s —*])

I give Neon my current understanding of the paper, asking if I'm right. It corrects me. I *spend time* to understand its response. Some terms in its response don't make much sense. I command + F and search for those terms in the paper to see where they pop up. I read 3-4 sentences from those sections to grasp the general meaning.
#html("gepa-first-explanation.html")

#align(center, block(above: 13pt, below: 13pt)[*— 8m 34s —*])

I give Neon my new understanding. It corrects me again. It mentions the Pareto technique, but I don't quite understand that. So I search for the Pareto section in the paper and read the first two paragraphs. Once I feel like I understand it, I go back and reread Gemini's response.
#html("gepa-pareto-selection.html")

#align(center, block(above: 13pt, below: 13pt)[*— 14m 53s —*])

I copy and paste my previous answer. I edit certain parts and give Neon my new understanding again. It corrects me again. I search through the paper again for parts I don't understand, reading until I feel somewhat comfortable.
#html("gepa-merging-candidates.html")

#align(center, block(above: 13pt, below: 13pt)[*— 20m 54s —*])

Repeat.
#html("gepa-benchmark-results.html")

#align(center, block(above: 13pt, below: 13pt)[*— 25m 36s —*])

I give one last explanation to the LLM and round off my learning. Importantly, I note down which parts still feel slightly muddy but also which parts I think I understand decently enough. I read through the last LLM response and stop here.

#align(center, block(above: 13pt, below: 13pt)[*— 31m 22s —*])

I stopped here because we hit 30 minutes. My final understanding of GEPA is that it's a prompt optimizer for compound AI systems e.g. harnesses. It starts from a simple seed prompt, and gradually iterates and improves upon the various components within the AI system by maintaining a Pareto frontier and sampling from it. GEPA improves systems by either passing in the complete log (tool calls, errors) into a reflective model, where that model then thinks about how to improve one component of the system, or by merging different GEPA-optimised systems. I'm pretty satisfied with this level of understanding!
