https://huggingfaceswarms-scaling-swarms.hf.space/
https://mcinerney.ai/writings/agent-swarms-what-the-research-says/
https://www.raindrop.ai/blog/agent-swarm-leadership/
https://www.kimi.com/en/help/agent/agent-swarm
https://www.paradigm3.org/research/swarms
https://www.vals.ai/benchmarks/swarm_speed
https://www.alphaxiv.org/abs/2611.08483

I've been thinking a lot about swarms lately. It's clear that the frontier labs are attempting incredibly difficult problems  [cite openai2026navierstokes] in mathematics and science. It is however, still kind of unclear exactly how the large labs coordinate them!

With the surging interest in swarm research, I want to highlight the main principles that really, really work. My objective here is to avoid (what's this phenomenon called) - specifically where research performed for a specific task or domain doesn't apply #strong[generally].

=== 1. Swarms don't always help
The reality is that there are a lot of tasks where swarms aren't worth the extra effort or cost [cite]. The real benefit usually stems from extremely #strong[parallelisable] tasks, such as
- Literature-review-style research. Different agents can each explore a subset of the problem space.
- Cybersecurity. Each agent can search it's own portion of the codebase and look for exploits.
It does not work well on sequential tasks such as:
insert sequential tasks here
=== 2. Use message boards instead of peer-to-peer systems
It's generally somewhat accepted [cite, cite, cite] that message boards work better than systems where agents message one another. The prevailing hypothesis is that agent messaging completely floods the context whereas message boards allow agents to operate on a need-to-know basis. There has tremendous interest in slack-like threads [cite the huggingface] for agents.

=== 3. Agents should have a common goal
It's incredibly useful to give agents a shared common understanding of the big picture. For example, "we are trying to prove the Riemann Hypothesis". This can be done in a system prompt style.

=== 4.  So I think the issue here is that 
