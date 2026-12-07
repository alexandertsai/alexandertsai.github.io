I've been thinking a lot about swarms lately. It's clear that the frontier labs are attempting incredibly difficult problems in mathematics #link("https://openai.com/index/navier-stokes-solution/")[\[1\]] and science with swarms #link("https://arxiv.org/abs/2609.35719")[\[2\]]. It is, however, still kind of unclear exactly how the large labs coordinate them!

The basic premise is that agents scale well with test-time compute. More tokens = better answer. However, we don't want to wait for insanely long times to get answers. Agent swarms can help speed this process up.

The relationship between swarm size and speedup seems to be sublinear #link("https://www.dwarkesh.com/p/noam-brown")[\[3\]]. Task time speedup is proportional to approximately $n^0.5$, where $n$ is the number of agents #link("https://www.tobyord.com/writing/swarm-scaling")[\[4\]] #link("https://www.vals.ai/benchmarks/swarm_speed")[\[5\]]. With the surging interest in swarm research, I want to highlight the main principles that really, really work. My objective here is to avoid cherry-picked results. 

== 1. Swarms don't always help
The reality is that there are a lot of tasks where swarms aren't worth the extra effort or cost #link("https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/")[\[6\]] #link("https://www.paradigm3.org/research/swarms")[\[7\]]. The real benefit usually stems from extremely #strong[parallelisable] tasks, such as:
- Literature-review-style research. Different agents can each explore a subset of the problem space.
- Cybersecurity. Each agent can search its own portion of the codebase and look for exploits.

Swarms do not work well on sequential tasks such as:
- Writing an essay or writing a book.
- Sequential planning: tasks that require you to form one coherent thought after another and devise a plan.

Even if multiple agents do achieve marginally better results, the instances where such a speedup is truly worth the additional cost may be few. 

== 2. Use message boards instead of peer-to-peer systems
It's generally somewhat accepted #link("https://www.paradigm3.org/research/swarms")[\[7\]] that message boards work better than systems where agents message one another. The prevailing hypothesis is that agent messaging completely floods the context whereas message boards allow agents to operate on a need-to-know basis. There has been tremendous interest in Slack-like threads #link("https://huggingfaceswarms-scaling-swarms.hf.space/")[\[8\]] for agents.

== 3. Agents should have a common goal
It's incredibly useful to give agents a shared common understanding of the big picture. For example, "we are trying to prove the Riemann Hypothesis". This can be done in a system prompt style.

== 4. Swarms tend to get stuck
There's this notion of idea basins (agent swarms getting stuck on certain ideas instead of thinking afresh) #link("https://arxiv.org/abs/2610.07447")[\[9\]]. There's also research that shows homogeneous swarms (same models e.g. all Fable) tend to converge and agree #link("https://arxiv.org/abs/2602.03794")[\[10\]]. A few ways to prevent this are introducing other agents at later times #link("https://huggingfaceswarms-scaling-swarms.hf.space/")[\[8\]] or refreshing the agent's context #link("https://arxiv.org/abs/2610.07447")[\[9\]].

== Current directions
The current research seems to allude to the fact that it may be beneficial to have a single "coordinator" that does not do any work, but rather simply understands agent A is doing xyz, and agent B is doing zyx. This way, the coordinator agent is able to keep everyone on track for incredibly long tasks. 

There also exist differences between autonomous swarms and human-in-the-loop swarms. For the latter, it would seem sensible that there is one central point of communication between the agent and human. 

Ultimately, there are a lot of ways to get faster responses. Better optimised kernels, custom hardware (Cerebras), or better harnesses. One metric OpenAI has repeatedly shown in its Astra releases is that Astra needs fewer output tokens than other models to complete a task #link("https://openai.com/index/gpt-6-astra/")[\[11\]]. Intuitively, this would lead me to believe these models should also be able to complete tasks more quickly, ceteris paribus. For people (like myself) who aren't in a position to afford any of these premiums, perhaps we need to do optimisations on the interaction level instead (prompt better) to increase task completion speed.

== Citations

#link("https://openai.com/index/navier-stokes-solution/")[\[1\] OpenAI. On the Navier–Stokes Millennium Prize Problem].
#linebreak()
#link("https://arxiv.org/abs/2609.35719")[\[2\] Sergey Gusev and David E. Bernal Neira. AI Agent Swarms as Researchers: Progress, Challenges, and Open Questions].
#linebreak()
#link("https://www.dwarkesh.com/p/noam-brown")[\[3\] Dwarkesh Patel. Noam Brown – Agent swarms, alignment, & recursive self-improvement].
#linebreak()
#link("https://www.tobyord.com/writing/swarm-scaling")[\[4\] Toby Ord. Swarm Scaling].
#linebreak()
#link("https://www.vals.ai/benchmarks/swarm_speed")[\[5\] Vals AI. Vals Swarm Speed].
#linebreak()
#link("https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/")[\[6\] Google Research. Towards a science of scaling agent systems: When and why agent systems work].
#linebreak()
#link("https://www.paradigm3.org/research/swarms")[\[7\] Niccolò Zanichelli and Gavin Leech. Swarms do not yet raise the roof].
#linebreak()
#link("https://huggingfaceswarms-scaling-swarms.hf.space/")[\[8\] Carlos Miguel Patiño, Lewis Tunstall, Ben Burtenshaw, and Leandro von Werra. Scaling Swarms to Thousands of Agents].
#linebreak()
#link("https://arxiv.org/abs/2610.07447")[\[9\] Ziyang Cai et al. Fork-and-Flush: Escaping Idea Basins in Autoresearch Agents].
#linebreak()
#link("https://arxiv.org/abs/2602.03794")[\[10\] Yingxuan Yang et al. Understanding Agent Scaling in LLM-Based Multi-Agent Systems via Diversity].
#linebreak()
#link("https://openai.com/index/gpt-6-astra/")[\[11\] OpenAI. GPT-6 Astra: A new generation of intelligence].
