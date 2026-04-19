import os
import requests
from dotenv import load_dotenv

load_dotenv()

HF_API_KEY = os.getenv("HUGGINGFACE_API_KEY")

# We use Mistral-7B, a free, extremely powerful open-source model perfect for coding feedback
API_URL = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2"

def query_huggingface(prompt: str, max_tokens: int = 150) -> str:
    """Wrapper function to query Hugging Face Free API safely."""
    if not HF_API_KEY or HF_API_KEY == "your_hf_token_here" or HF_API_KEY == "put_your_key_here":
        return "MOCK AI ACTIVE: (No Hugging Face token provided). Great job! The behavior agent calculated a 85% efficiency score."
    
    headers = {"Authorization": f"Bearer {HF_API_KEY}"}
    payload = {
        "inputs": f"[INST] {prompt} [/INST]",
        "parameters": {
            "max_new_tokens": max_tokens,
            "temperature": 0.3,
            "return_full_text": False
        }
    }
    
    try:
        response = requests.post(API_URL, headers=headers, json=payload, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if isinstance(result, list) and len(result) > 0:
                return result[0].get('generated_text', '').strip()
            return result
        elif response.status_code == 503:
            return "MOCK AI ACTIVE: (Model is currently loading on Hugging Face servers, try again in 30 seconds)."
        else:
            return f"API ERROR ({response.status_code}): {response.text}"
            
    except Exception as e:
        return f"AI Connection Error: {str(e)}"
