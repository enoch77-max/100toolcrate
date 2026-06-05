import google.generativeai as genai
import sys

try:
    genai.configure(api_key="AIzaSyD1kYMaUH3o6nnmcXOvDEfXGmW8y0IGfu4")
    model = genai.GenerativeModel('gemini-1.5-flash')
    response = model.generate_content("Say hello")
    print("Success:", response.text)
except Exception as e:
    print("Error:", str(e))
