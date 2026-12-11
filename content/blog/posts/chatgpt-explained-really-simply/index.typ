(how to add prereqs?)
ChatGPT operates on what we call a Large Language Model (LLM). The word large refers to the sheer size of these models. They consist of many numbers we call #emph[weights]. Just storing all these weights can take hundreds or thousands of gigabytes on your computer. The "language model" part I trust is clear. It's also important to distinguish between the two: ChatGPT is just an interface for a great user experience. The app on your phone is ChatGPT. The actual underlying model producing the response is what we call an LLM!


[insert simple html: user asks what's the capital of Singapore, LLM simple response]
caption: These LLMs are able to take in text and output a response. We ask questions and the LLMs respond.

I've realised that the mechanisms behind these models are still pretty unclear to a lot of people! I wanted to spend a bit of time today to write an introductory post breaking things down. 

LLMs are models that predict the next word[link to note 1]. If I input: "The answer to the great question, of life, the universe and everything is", the LLM should answer "42"! You can think of it as a really powerful sentence-completor. Today's LLMs are really good and usually don't operate within single sentences. If you say "write an essay on the history of US presidents", LLMs are able to perform that task pretty well, even if your sentence wasn't incomplete. However, we are still doing the same thing: next-word prediction.

LLMs generate text one word at a time. After it generates the first word, we start afresh and pass the entire thing back into the model to generate the next word. We take the original question and new response and pass it back into a fresh model again. I understand this seems incredibly inefficient. Luckily, we have really clever ways of saving the model's responses so we don't have to recompute too many things.

[insert simple HTML showcasing one word at a time generation using the capital of singapore is singapore Step 1: Generate the first word. 
Step 1: The input is "What is the capital of Singapore?". Then, first generate "The".
Step 2: The input is "What is the capital of Singapore? The capital".
Step 3: The capital of Singapore is "What is the capital of Singapore? The capital of...".
Step [number]: The capital of Singapore is this... showing sequential generation]

The success of ChatGPT was largely due to the usage of the *transformer architecture*. This was a special way of building models discovered by Google Brain back in 2018, but whose significance was only realized sometime later. The key innovation was getting rid of recurrence, and focusing on attention only.

1. We actually generate text one token at a time, not one word at a time. You can think of tokens as words or part of words. "Hello" might be one token. "misinterpret" might become two tokens "mis" and "interpret". Generally, 4 tokens represent approximately 3 words.




