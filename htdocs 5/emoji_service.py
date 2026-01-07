import requests
import os
import random
import logging

logger = logging.getLogger(__name__)

class EmojiService:
    def __init__(self, api_key):
        self.api_key = api_key
        self.base_url = "https://emoji-api.com"
        # Cache for basic emotions to reduce API calls
        self.emotion_cache = {
            "Happy": "😀",
            "Sad": "😢",
            "Angry": "😠",
            "Surprised": "😮",
            "Neutral": "😐",
            "Thinking": "🤔"
        }

    def get_emoji_by_keyword(self, keyword):
        """Fetch an emoji based on a keyword from emoji-api.com"""
        if not self.api_key:
            return ""
            
        try:
            url = f"{self.base_url}/emojis?search={keyword}&access_key={self.api_key}"
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                emojis = response.json()
                if emojis and isinstance(emojis, list):
                    # Pick a random one from the results
                    return random.choice(emojis).get('character', "")
        except Exception as e:
            logger.error(f"Error fetching emoji for keyword {keyword}: {e}")
        
        return ""

    def get_emoji_for_emotion(self, emotion):
        """Get a relevant emoji from the API or cache for a given emotion"""
        if not self.api_key:
            return self.emotion_cache.get(emotion, "")

        # Try to search for the emotion keyword
        emoji = self.get_emoji_by_keyword(emotion.lower())
        if emoji:
            return emoji
            
        # Fallback to local cache if API fails or returns nothing
        return self.emotion_cache.get(emotion, "")

    def augment_text_with_emojis(self, text, emotion="Neutral"):
        """Add emojis to the end of the text based on emotion and content"""
        emoji = self.get_emoji_for_emotion(emotion)
        
        # Also try to find a keyword-based emoji from the text
        # We'll just pick one common word if the text is short, or just stick to emotion
        if len(text.split()) < 10:
             # Try to get an emoji for a key word in a short sentence
             words = [w for w in text.split() if len(w) > 4]
             if words:
                 extra_emoji = self.get_emoji_by_keyword(random.choice(words))
                 if extra_emoji:
                     return f"{text} {extra_emoji} {emoji}".strip()
        
        return f"{text} {emoji}".strip()

# Initialize from environment
EMOJI_API_KEY = os.getenv("EMOJI_API_KEY")
emoji_service = EmojiService(EMOJI_API_KEY)
