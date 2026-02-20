import random
import requests
import json
import time

cities = [
    {"name": "New York", "lat": 40.7128, "lng": -74.0060},
    {"name": "Los Angeles", "lat": 34.0522, "lng": -118.2437},
    {"name": "Chicago", "lat": 41.8781, "lng": -87.6298},
    {"name": "Houston", "lat": 29.7604, "lng": -95.3698},
    {"name": "Miami", "lat": 25.7617, "lng": -80.1918}
]

sentences = [
    "I have been having a terrible fever for the last two days.",
    "My throat is so sore and I have a bad cough. Feeling awful.",
    "Just threw up feeling lots of nausea.",
    "The fatigue is real, can't get out of bed today.",
    "Experiencing shortness of breath after going outside.",
    "Headache is pounding, anyone else getting this flu bug?",
    "Woke up with chills and a slight fever.",
    "Saw the doctor for this weird rash and diarrhea.",
    "Completely lost my voice, terrible sore throat."
]

noisy_sentences = [
    "Just watched a movie, it was sick!",
    "Bieber fever is back guys!",
    "Going out with friends tonight in the city.",
    "What a beautiful day to have a picnic."
]

def generate_mock_data(num_samples=100):
    print("Generating mock data...")
    for i in range(num_samples):
        # Pick a random city
        city = random.choice(cities)
        
        # Add some jitter to coordinates (spread them around the city ~ 10-20km)
        lat = city["lat"] + random.uniform(-0.2, 0.2)
        lng = city["lng"] + random.uniform(-0.2, 0.2)
        
        # 80% chance of a symptom sentence, 20% noise
        if random.random() < 0.8:
            text = random.choice(sentences)
        else:
            text = random.choice(noisy_sentences)
            
        source = random.choice(["twitter", "reddit"])
        
        payload = {
            "source": source,
            "original_text": text,
            "latitude": lat,
            "longitude": lng
        }
        
        try:
            res = requests.post("http://localhost:8000/reports/", json=payload)
            if res.status_code == 200:
                pass
            time.sleep(1.5) # Simulating real-time streaming for WebSocket demonstration
        except Exception as e:
            print(f"Failed to connect to API: {e}")
            print("Make sure the backend is running first!")
            return
            
    print(f"Successfully ingested {num_samples} reports.")

if __name__ == "__main__":
    generate_mock_data(150)
