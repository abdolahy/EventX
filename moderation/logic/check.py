import csv
import string
import pandas as pd
import pickle
import re
import os
import ftfy
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction.text import TfidfVectorizer
from .append_file import append_file_contents

# Character lookalike mappings for normalization
I_LOOKALIKES = ["|", "1", "!", "í", "ì", "î", "ï"]
A_LOOKALIKES = ["4", "@", "á", "à", "â", "ä"]
E_LOOKALIKES = ["3", "€", "é", "è", "ê", "ë"]
O_LOOKALIKES = ["0", "ó", "ò", "ô", "ö"]
S_LOOKALIKES = ["5", "$"]
G_LOOKALIKES = ["6", "9"]
T_LOOKALIKES = ["7", "+"]
B_LOOKALIKES = ["8"]
Z_LOOKALIKES = ["2"]

LOOKALIKE_GROUPS = {
    "i": I_LOOKALIKES,
    "a": A_LOOKALIKES,
    "e": E_LOOKALIKES,
    "o": O_LOOKALIKES,
    "s": S_LOOKALIKES,
    "g": G_LOOKALIKES,
    "t": T_LOOKALIKES,
    "b": B_LOOKALIKES,
    "z": Z_LOOKALIKES,
}

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
DATA_PATH = os.path.join(DATA_DIR, "labeled_data.csv")
SINGLE_WORD = os.path.join(DATA_DIR, "single_word.csv")
PREPROCESSED = os.path.join(DATA_DIR, "preprocessed_data.csv")
FEEDBACK = os.path.join(DATA_DIR, "feedback.csv")
VECTOR_PATH = os.path.join(BASE_DIR, "vectorizer.pkl")
MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")

LOOKALIKE_TO_CANON = {}
for canonical, variations in LOOKALIKE_GROUPS.items():
    LOOKALIKE_TO_CANON[canonical] = canonical
    for variation in variations:
        LOOKALIKE_TO_CANON[variation.lower()] = canonical


def write_to_feedback(text: str, label: str, feedback_file: str) -> None:
    """Append feedback to CSV file, avoiding duplicate entries."""
    file_exists = os.path.exists(feedback_file)
    with open(feedback_file, "a+", newline="", encoding="utf-8") as f:
        f.seek(0)
        reader = csv.reader(f, delimiter=",")
        for line in reader:
            if text in line:
                return
        writer = csv.writer(f, delimiter=",")
        if not file_exists:
            writer.writerow(["label", "sentence"])
        writer.writerow([label, text])


def save_feedback(text: str, original_result: str) -> None:
    """
    Saves feedback from the UI into a CSV file for future model retraining.
    Since the user clicked "Incorrect", the true label is the opposite of original_result.
    If original_result is "ok" (Clean=0), true label is "1" (Offensive).
    If original_result is "ko" (Offensive=1), true label is "0" (Clean).
    """
    label = "1" if original_result == "ok" else "0"
    write_to_feedback(text, label, FEEDBACK)

def check_text(text: str) -> bool:
    """Check if text is allowed. Returns True if clean, False if offensive."""
    normalized = normalize_lookalikes(text.lower())
    words = normalized.split()
    if len(words) == 1:
        return check_single_word(normalized)
    return check_sentence(normalized)


def normalize_lookalikes(text: str) -> str:
    """Normalize characters by replacing lookalikes with canonical forms."""
    return "".join(LOOKALIKE_TO_CANON.get(char.lower(), char.lower()) for char in text)

def check_single_word(text: str) -> bool:
    """Check a single word against the blocklist."""
    if not os.path.exists(SINGLE_WORD):
        return True
    with open(SINGLE_WORD, "r") as f:
        reader = csv.reader(f, delimiter=",")
        for line in reader:
            if len(line) < 2:
                continue
            word = normalize_lookalikes(line[1].strip().lower())
            score = line[0].strip()
            if word == text and int(score) >= 5:
                return False
    return True

_loaded_vectorizer = None
_loaded_model = None


def get_model():
    """Load and cache the ML model and vectorizer."""
    global _loaded_vectorizer, _loaded_model
    if _loaded_vectorizer is None or _loaded_model is None:
        if os.path.exists(VECTOR_PATH) and os.path.exists(MODEL_PATH):
            with open(VECTOR_PATH, 'rb') as file:
                _loaded_vectorizer = pickle.load(file)
            with open(MODEL_PATH, 'rb') as file:
                _loaded_model = pickle.load(file)
    return _loaded_vectorizer, _loaded_model

def clean_tweet(text: str) -> str:
    """Clean tweet text by removing mentions, URLs, and special characters."""
    text = re.sub(r'@\w+', '', text)
    text = re.sub(r'http\S+', '', text)
    text = re.sub(r'&#?\w+;', '', text)
    text = re.sub(r'[^a-zA-Z0-9\s]', '', text)
    text = re.sub(r'\s+', ' ', text).strip()
    if text.startswith('RT '):
        text = text[3:].strip()
    text = ftfy.fix_text(text)
    text = re.sub(r'(?<=\S) {1,5}(?=\S)', '', text)
    return text.lower()

def check_sentence(text: str) -> bool:
    """
    Evaluates a full sentence using the trained LogisticRegression model.
    Returns True if the sentence is allowed (clean), False if it is blocked (offensive).
    """
    vec, mod = get_model()
    if vec is None or mod is None:
        preprocessing(text)
        vec, mod = get_model()

    cleaned = clean_tweet(text)
    X_test = vec.transform([cleaned])
    prediction = mod.predict(X_test)[0]

    if prediction == 0:
        for word in cleaned.split():
            if not check_single_word(word):
                write_to_feedback(cleaned, "1", FEEDBACK)
                return False

    if os.path.exists(FEEDBACK):
        with open(FEEDBACK, "r") as f:
            feedback_lines = f.readlines()
            if len(feedback_lines) > 6:
                new_prediction = retrain(text)
                append_file_contents(FEEDBACK, DATA_PATH)
                with open(FEEDBACK, "w") as f_clear:
                    f_clear.write(feedback_lines[0])
                return new_prediction == 0

    return prediction == 0

def preprocessing(text: str) -> None:
    """
    First step in parsing: remove punctuation and lowercase.
    """
    translator = str.maketrans('', '', string.punctuation)
    words = text.translate(translator).split()
    tokenize(words)


def tokenize(words: list) -> None:
    """Create bigrams from words and extract features."""
    bigrams = []
    for i in range(len(words) - 1):
        bigrams.append(words[i] + " " + words[i + 1])
    feature_extraction(bigrams, words)


def logistic_regression(X_train, y_train, X_test, y_test):
    """Train and save a logistic regression model for text classification."""
    vectorizer = TfidfVectorizer(ngram_range=(1, 2), max_features=10000)
    X_train_vectorized = vectorizer.fit_transform(X_train)
    X_test_vectorized = vectorizer.transform(X_test)

    model = LogisticRegression(class_weight='balanced')
    model.fit(X_train_vectorized, y_train)
    model.predict(X_test_vectorized)
    accuracy = model.score(X_test_vectorized, y_test) * 100

    with open(VECTOR_PATH, 'wb') as file:
        pickle.dump(vectorizer, file)
        print("Vectorizer saved successfully!")

    with open(MODEL_PATH, 'wb') as file:
        pickle.dump(model, file)
        print("Model saved successfully!")

    print(f"Model accuracy: {accuracy}%")
    return model

def feature_extraction(bigrams, words):
    """Extract features from dataset and train the model."""
    df = pd.read_csv(DATA_PATH)
    df['label'] = (df['class'] != 2).astype(int)
    df_subset = df[['tweet', 'label']].copy()
    df_subset['tweet'] = df_subset['tweet'].apply(clean_tweet)

    X = df_subset["tweet"]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    logistic_regression(X_train, y_train, X_test, y_test)

    return df_subset

def retrain(text: str) -> int:
    """Retrain model with new feedback data."""
    print("Retraining model...")
    if os.path.exists(MODEL_PATH):
        os.rename(MODEL_PATH, os.path.join(BASE_DIR, "model-v2.pkl"))
    if os.path.exists(VECTOR_PATH):
        os.rename(VECTOR_PATH, os.path.join(BASE_DIR, "vectorizer-v2.pkl"))

    preprocessing(text)
    vec, mod = get_model()
    cleaned = clean_tweet(text)
    X_test = vec.transform([cleaned])
    return mod.predict(X_test)[0]