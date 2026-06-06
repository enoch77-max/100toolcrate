import google.generativeai as genai

api_key = "AQ.Ab8RN6IijR72jfjRpS0p4tODU0_dowNqdihhLrlzJglHBMETow"
genai.configure(api_key=api_key)

try:
    for m in genai.list_models():
        print(m.name)
except Exception as e:
    print("Error:", str(e))
