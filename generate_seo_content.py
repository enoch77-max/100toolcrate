import json
import time
import google.generativeai as genai
import os
import sys

# Configure Gemini
API_KEYS = [
    "AQ.Ab8RN6JWhZKhDYVN5NWm3HyGd-tymjEO1LN8mVfRi-0g_b-mAQ"
]
current_key_idx = 0
genai.configure(api_key=API_KEYS[current_key_idx])

# We use the pro model or flash model for text generation
model = genai.GenerativeModel('gemini-2.5-flash')

def rotate_key():
    global current_key_idx, model
    current_key_idx = (current_key_idx + 1) % len(API_KEYS)
    print(f"Switching to API key index {current_key_idx}...")
    genai.configure(api_key=API_KEYS[current_key_idx])
    model = genai.GenerativeModel('gemini-2.5-flash')

def generate_tool_content(tool):
    global model
    prompt = f"""
    You are an expert SEO content writer. I have a free online web tool named "{tool['title']}".
    Description: {tool['desc']}
    Category: {tool['cat']}
    
    Please return a JSON object with the following structure:
    {{
        "seoTitle": "A highly optimized SEO title under 60 characters",
        "seoDesc": "A compelling meta description under 160 characters",
        "content": "Rich HTML content (using <h2>, <h3>, <p>, <ul>) explaining what the tool is, how to use it, why it is the best, and its features. Make it at least 300 words. Do NOT include <html> or <body> tags, just the inner HTML.",
        "faqs": [
            {{"q": "Question 1", "a": "Answer 1"}},
            {{"q": "Question 2", "a": "Answer 2"}},
            {{"q": "Question 3", "a": "Answer 3"}}
        ]
    }}
    
    CRITICAL: Only output raw JSON. Do not output markdown code blocks. Just the JSON text.
    """
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
        text = text.strip()
        
        data = json.loads(text)
        return data
    except Exception as e:
        err_msg = str(e).lower()
        print(f"Error generating content for {tool['id']}: {e}")
        if "429" in err_msg or "quota" in err_msg or "exhausted" in err_msg:
            rotate_key()
        return None

def main():
    input_file = 'tools.json'
    output_file = 'tools_optimized.json'
    
    try:
        with open(input_file, 'r', encoding='utf-8') as f:
            tools = json.load(f)
    except Exception as e:
        print(f"Failed to load tools.json: {e}")
        return
    
    # Check if we already have progress
    if os.path.exists(output_file):
        with open(output_file, 'r', encoding='utf-8') as f:
            optimized_tools = json.load(f)
    else:
        optimized_tools = []
        
    processed_ids = {t['id'] for t in optimized_tools}
    
    print(f"Total tools: {len(tools)}. Already processed: {len(processed_ids)}")
    
    for idx, tool in enumerate(tools):
        if tool['id'] in processed_ids:
            continue
            
        print(f"[{idx+1}/{len(tools)}] Processing {tool['title']}...")
        
        while True:
            generated_data = generate_tool_content(tool)
            if generated_data:
                # Merge
                updated_tool = tool.copy()
                updated_tool['seoTitle'] = generated_data.get('seoTitle', tool['seoTitle'])
                updated_tool['seoDesc'] = generated_data.get('seoDesc', tool['seoDesc'])
                updated_tool['content'] = generated_data.get('content', tool['content'])
                updated_tool['faqs'] = generated_data.get('faqs', tool.get('faqs', []))
                
                optimized_tools.append(updated_tool)
                
                # Save incrementally
                with open(output_file, 'w', encoding='utf-8') as f:
                    json.dump(optimized_tools, f, indent=2)
                    
                print(f"Successfully processed {tool['id']}.")
                break
            else:
                print(f"Failed to process {tool['id']}. Retrying in 60 seconds due to possible rate limit...")
                time.sleep(60)
        
        # Sleep to respect rate limits (Gemini free tier has 15 RPM, so sleep 5s to be safe)
        time.sleep(5)
        
    print("Optimization complete!")

if __name__ == "__main__":
    main()
