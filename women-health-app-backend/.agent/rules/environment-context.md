---
trigger: always_on
---

# Project Environment Setup

## Python Environment

- Python **3.14.2** environment is set up using **pyenv**
- Virtual environment is configured and active

## Frameworks and Dependencies

- **FastAPI** is already installed and ready to use
- **Gemini** is set up for LLM integrations

## Additional Rules
- Do not run commands by yourself unless explicitly specified, instead just ask user to execute this command with brief description of the command.

## Gemini Usage Example

According to the official Gemini documentation, basic usage is as follows:

```python
from google import genai

# The client gets the API key from the environment variable `GEMINI_API_KEY`
client = genai.Client()

response = client.models.generate_content(
    model="gemini-3-flash-preview",
    contents="Explain how AI works in a few words"
)

print(response.text)