import re
from textblob import TextBlob

# Extended keyword dictionary simulating a comprehensive Medical NER
SYMPTOM_DB = {
    "fever": 2,
    "cough": 1,
    "headache": 1,
    "nausea": 3,
    "vomiting": 3,
    "fatigue": 2,
    "shortness of breath": 5,
    "diarrhea": 4,
    "chills": 2,
    "rash": 2,
    "sore throat": 2,
    "body aches": 2,
    "loss of taste": 3,
    "loss of smell": 3,
    "chest pain": 5
}

def analyze_text(text: str):
    """
    Advanced NLP utilizing TextBlob for context sentiment polarity.
    Excludes positive "noise" records using ML weighting.
    """
    text_lower = text.lower()
    detected = []
    base_severity = 0
    
    # 1. Named Entity Extraction (Mocked via RegEx)
    for symptom, weight in SYMPTOM_DB.items():
        if re.search(r'\b' + re.escape(symptom) + r'\b', text_lower):
            detected.append(symptom)
            base_severity += weight
            
    if not detected:
        return {"symptoms": [], "severity": 0}
        
    # 2. Context Analysis using TextBlob Polarity
    # Polarity ranges from -1.0 (negative) to 1.0 (positive)
    blob = TextBlob(text)
    polarity = blob.sentiment.polarity
    
    # If the sentiment is very positive (> 0.2), it's likely a figure of speech ("That party was sick!")
    # or someone making a joke. We reduce or nullify the severity.
    if polarity > 0.2:
        return {"symptoms": detected, "severity": 0} # Ignore it as noise
        
    # If the sentiment is very negative (< -0.2), it's likely a legitimate medical complaint
    sentiment_multiplier = 1.0
    if polarity < -0.2:
        sentiment_multiplier = 1.5 # Boost severity for highly negative personal complaints
    
    avg_severity = base_severity / len(detected)
    # Combine average severity + quantity multiplier + ML sentiment multiplier
    final_severity = (avg_severity + (len(detected) * 0.5)) * sentiment_multiplier
    
    # Cap severity conceptually at 5
    final_severity = min(5, round(final_severity))
    
    return {
        "symptoms": detected,
        "severity": final_severity
    }
