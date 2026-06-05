import json
import google.generativeai as genai
import sys

# Configure Gemini
api_key = "AIzaSyD1kYMaUH3o6nnmcXOvDEfXGmW8y0IGfu4"
genai.configure(api_key=api_key)

model = genai.GenerativeModel('gemini-1.5-flash')

def test():
    prompt = "Reply with 'OK' if you can read this."
    try:
        response = model.generate_content(prompt)
        print("Success:", response.text)
    except Exception as e:
        print("Error:", str(e))

test()
