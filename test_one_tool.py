import json
import google.generativeai as genai
import sys

# Configure Gemini
api_key = "AQ.Ab8RN6IijR72jfjRpS0p4tODU0_dowNqdihhLrlzJglHBMETow"
genai.configure(api_key=api_key)

model = genai.GenerativeModel('gemini-2.0-flash')

def test():
    prompt = "Reply with 'API_KEY_WORKS' if you can read this."
    try:
        response = model.generate_content(prompt)
        print("Success:", response.text)
    except Exception as e:
        print("Error:", str(e))

test()
