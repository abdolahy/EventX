import csv
import string
import pandas as pd
import pickle
import re
import os
from glob import glob
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction.text import TfidfVectorizer

i_la = ["|", "1", "!", "í", "ì", "î", "ï"]
a_la = ["4", "@", "á", "à", "â", "ä"]
e_la = ["3", "€", "é", "è", "ê", "ë"]
o_la = ["0", "ó", "ò", "ô", "ö"]
s_la = ["5", "$"]
g_la = ["6", "9"]
t_la = ["7", "+"]
b_la = ["8"]
z_la = ["2"]

LOOKALIKE_GROUPS = {
	"i": i_la,
	"a": a_la,
	"e": e_la,
	"o": o_la,
	"s": s_la,
	"g": g_la,
	"t": t_la,
	"b": b_la,
	"z": z_la,
}

# Hardcoded blocklist of offensive words (normalized form)
# These will be blocked regardless of ML model availability
OFFENSIVE_WORDS = {
	"fuck", "fucking", "fucked", "fucker", "fuckers", "fucks",
	"shit", "shits", "shitty", "bullshit",
	"ass", "asshole", "assholes",
	"bitch", "bitches", "bitchy",
	"damn", "damned", "dammit",
	"crap", "crappy",
	"dick", "dicks", "dickhead",
	"cock", "cocks",
	"pussy", "pussies",
	"cunt", "cunts",
	"bastard", "bastards",
	"whore", "whores",
	"slut", "sluts",
	"nigga", "niggas", "nigger", "niggers", "nigg",
	"faggot", "faggots", "fag", "fags",
	"retard", "retards", "retarded",
	"idiot", "idiots",
	"stupid",
	"dumb", "dumbass",
	"moron", "morons",
	"loser", "losers",
	"trash",
	"garbage",
	"hate", "hater", "haters",
	"kill", "killing",
	"die", "dies", "dying",
	"rape", "raped", "rapist",
	"piss", "pissed",
	"wtf", "stfu", "gtfo", "lmfao",
}

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
CIVIL_COMMENTS_DIR = os.path.join(DATA_DIR, "civil_comments")
SINGLE_WORD = os.path.join(DATA_DIR, "single_word.csv")
PREPROCESSED = os.path.join(DATA_DIR, "preprocessed_data.csv")
FEEDBACK = os.path.join(DATA_DIR, "feedback.csv")
VECTOR_PATH = os.path.join(BASE_DIR, "vectorizer.pkl")
MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")
FEEDBACK_RETRAIN_THRESHOLD = 100

DATA_1 = ""

LOOKALIKE_TO_CANON = {}
for canonical, variations in LOOKALIKE_GROUPS.items():
	LOOKALIKE_TO_CANON[canonical] = canonical
	for variation in variations:
		LOOKALIKE_TO_CANON[variation.lower()] = canonical

# with open("test.csv", "r") as f:
#     reader = csv.reader(f, delimiter="\t")
#     for i, line in enumerate(reader):
#         print 'line[{}] = {}'.format(i, line)



def write_toFeedback(text: str, label: str, feedback_file: str):
	os.makedirs(os.path.dirname(feedback_file), exist_ok=True)
	file_exists = os.path.exists(feedback_file)
	with open(feedback_file, "a+", newline="", encoding="utf-8") as f:
		f.seek(0)  # Move file pointer to beginning to read existing content
		reader = csv.reader(f, delimiter=",")
		for i, line in enumerate(reader):
			if text in line:
				return  # Avoid duplicate entries
		writer = csv.writer(f, delimiter=",")  # Use comma delimiter to match reader and file format
		if not file_exists:
			writer.writerow(["label", "sentence"])
		writer.writerow([label, text])


def feedback_entries_count(feedback_file: str) -> int:
	if not os.path.exists(feedback_file):
		return 0

	with open(feedback_file, "r", encoding="utf-8") as f:
		feedback_lines = f.readlines()

	if not feedback_lines:
		return 0

	# Exclude CSV header from count
	return max(0, len(feedback_lines) - 1)


def retrain_if_threshold_reached(text: str):
	if feedback_entries_count(FEEDBACK) < FEEDBACK_RETRAIN_THRESHOLD:
		return None

	new_prediction = retrain(text)

	# Keep only CSV header after retraining.
	header = "label,sentence\n"
	if os.path.exists(FEEDBACK):
		with open(FEEDBACK, "r", encoding="utf-8") as f:
			feedback_lines = f.readlines()
		if feedback_lines:
			header = feedback_lines[0]

	with open(FEEDBACK, "w", encoding="utf-8") as f_clear:
		f_clear.write(header)

	return new_prediction

def save_feedback(text: str, original_result: str):
	"""
	Saves feedback from the UI into a CSV file for future model retraining.
	Since the user clicked "Incorrect", the true label is the opposite of original_result.
	If original_result is "ok" (Clean=0), true label is "1" (Offensive).
	If original_result is "ko" (Offensive=1), true label is "0" (Clean).
	"""
	feedback_file = FEEDBACK
	normalized_text = text.strip()
	if not normalized_text:
		return

	label = "1" if original_result == "ok" else "0"
	write_toFeedback(normalized_text, label, feedback_file)
	retrain_if_threshold_reached(normalized_text)

def check_text(text: str) -> bool:
	"""
	Check if text is allowed (True) or should be blocked (False).
	Uses a multi-layer approach:
	1. Check against hardcoded blocklist (fastest, most reliable)
	2. For single words, also check CSV blocklist if available
	3. For sentences, use ML model if available
	"""
	normalized = normalize_lookalikes(text.lower())
	words = normalized.split()
	
	# Layer 1: Check each word against hardcoded blocklist
	for word in words:
		# Remove punctuation from word for matching
		clean_word = ''.join(c for c in word if c.isalnum())
		if clean_word in OFFENSIVE_WORDS:
			return False
	
	# Layer 2: For single words, also check CSV if available
	if len(words) == 1:
		if not one_word(normalized):
			return False
		return True
	
	# Layer 3: For sentences, use ML model
	return sentence(normalized)


def normalize_lookalikes(text: str) -> str:
	return "".join(LOOKALIKE_TO_CANON.get(char.lower(), char.lower()) for char in text)

def one_word(text: str) -> bool:
	if not os.path.exists(SINGLE_WORD):
		return True

	with open(SINGLE_WORD, "r") as f:
		reader = csv.reader(f, delimiter=",")
		for i, line in enumerate(reader):
			# print('line[{}] = {}'.format(i, line))
			if len(line) < 2:
				continue
			word = normalize_lookalikes(line[1].strip().lower())
			score = line[0].strip()
			# print("Score: ", score)
			if (word == text):
				if (int(scoring(word, score)) >= 5):
					return False
	return True

loaded_vectorizer = None
loaded_model = None

def get_model():
	global loaded_vectorizer, loaded_model
	if loaded_vectorizer is None or loaded_model is None:
		if os.path.exists(VECTOR_PATH) and os.path.exists(MODEL_PATH):
			with open(VECTOR_PATH, 'rb') as file:
				loaded_vectorizer = pickle.load(file)
			with open(MODEL_PATH, 'rb') as file:
				loaded_model = pickle.load(file)
	return loaded_vectorizer, loaded_model

def clean_tweet(text):
	text = re.sub(r'@\w+', '', text)
	text = re.sub(r'http\S+', '', text)
	text = re.sub(r'&#?\w+;', '', text)
	text = re.sub(r'[^a-zA-Z0-9\s]', '', text)
	text = re.sub(r'\s+', ' ', text).strip()
	if text.startswith('RT '):
		text = text[3:].strip()
	text = text.lower()
	return text

def sentence(text) -> bool:
	"""
	Evaluates a full sentence using the trained LogisticRegression model.
	Returns True if the sentence is allowed (clean), False if it is blocked (offensive).
	Falls back to blocklist check if the model cannot be loaded.
	"""
	vec, mod = get_model()

	if vec is None or mod is None:
		# Try to train from civil comments data if available.
		try:
			preprocessing(text)
			vec, mod = get_model()
		except Exception:
			# No training data available — fall back to blocklist check only.
			# The hardcoded blocklist was already checked in check_text(),
			# so if we reach here, the text passed that check.
			return True

	# Still no model after training attempt — text already passed blocklist check.
	if vec is None or mod is None:
		return True

	try:
		cleaned = clean_tweet(text)
		X_test = vec.transform([cleaned])
		prediction = mod.predict(X_test)[0]

		# Model says clean (0) — double-check individual words against the blocklist.
		if prediction == 0:
			for word in cleaned.split():
				if not one_word(word):
					write_toFeedback(cleaned, "1", FEEDBACK)
					retrain_if_threshold_reached(cleaned)
					return False

		new_prediction = retrain_if_threshold_reached(cleaned)
		if new_prediction is not None:
			return new_prediction == 0
		return prediction == 0

	except Exception:
		# Any unexpected model error — allow through rather than blocking content.
		return True

def preprocessing(text):
	'''
	This is the first step in parsing the word/sentence
	Removing white space, ponctuation and lowercasing the word.
	the end result should be a clear sentence. 
	'''
	translator = str.maketrans('', '', string.punctuation)
	# Apply the translation table to the sentence
	words = text.translate(translator).split()
	tokenize(words)
	# =========================
	# Step 1 — Load Dataset
	# =========================
	# pd.set_option("display.max_colwidth", None)
	# df = pd.read_csv(DATA_PATH)

	

def tokenize(words: list):
	bigrams = []
	for i in range(len(words)):
		if i < len(words) - 1:
			bigrams.append(words[i] + " " + words[i + 1])

	'''
	Split the sentence into words, will use that to better pair those words with the preprocessed data
	and decide the result
	'''
	feature_extraction(bigrams, words)


def logistic_regression(X_train, y_train, X_test, y_test):
	vectorizer = TfidfVectorizer(ngram_range=(1,2), max_features=10000)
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

	print(accuracy)

	return model


def load_training_dataframe() -> pd.DataFrame:
	"""
	Build a binary training set from civil comments files and optional user feedback.
	Label mapping: 1 = offensive/toxic, 0 = clean.
	"""
	label_columns = [
		"toxicity",
		"severe_toxicity",
		"obscene",
		"threat",
		"insult",
		"identity_attack",
		"sexual_explicit",
	]
	dataframes = []

	for csv_path in sorted(glob(os.path.join(CIVIL_COMMENTS_DIR, "*.csv"))):
		try:
			df = pd.read_csv(csv_path, on_bad_lines="skip", engine="python")
		except Exception:
			continue

		if "text" not in df.columns:
			continue

		available_labels = [col for col in label_columns if col in df.columns]
		if not available_labels:
			continue

		for col in available_labels:
			df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0.0)

		df = df[["text"] + available_labels].copy()
		df["label"] = (df[available_labels].max(axis=1) >= 0.5).astype(int)
		df = df.rename(columns={"text": "tweet"})[["tweet", "label"]]
		dataframes.append(df)

	if os.path.exists(FEEDBACK):
		try:
			feedback_df = pd.read_csv(FEEDBACK)
			if {"label", "sentence"}.issubset(feedback_df.columns):
				feedback_df = feedback_df[["sentence", "label"]].copy()
				feedback_df = feedback_df.rename(columns={"sentence": "tweet"})
				feedback_df["label"] = pd.to_numeric(feedback_df["label"], errors="coerce").fillna(0).astype(int)
				dataframes.append(feedback_df[["tweet", "label"]])
		except Exception:
			pass

	if not dataframes:
		raise ValueError("No valid training data found in civil comments dataset")

	combined_df = pd.concat(dataframes, ignore_index=True)
	combined_df["tweet"] = combined_df["tweet"].astype(str).fillna("").str.strip()
	combined_df = combined_df[combined_df["tweet"] != ""]
	return combined_df

def feature_extraction(bigrams, words):
	# Load and combine civil comments files into a binary dataset
	df_subset = load_training_dataframe()

	df_subset['tweet'] = df_subset['tweet'].apply(clean_tweet)

	X = df_subset["tweet"]
	y = df_subset["label"]

	# split the dataset 80/20 to train and test the model
	X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

	model = logistic_regression(X_train, y_train, X_test, y_test)

	return df_subset

'''
# Source - https://stackoverflow.com/a/8858026
# Posted by ig0774, modified by community. See post 'Timeline' for change history
# Retrieved 2026-03-04, License - CC BY-SA 4.0

import os
import shutil

os.rename("path/to/current/file.foo", "path/to/new/destination/for/file.foo")
os.replace("path/to/current/file.foo", "path/to/new/destination/for/file.foo")
shutil.move("path/to/current/file.foo", "path/to/new/destination/for/file.foo")

'''

def retrain(text):
	global loaded_vectorizer, loaded_model
	print("Retraining")
	model_backup = os.path.join(BASE_DIR, "model-v2.pkl")
	vector_backup = os.path.join(BASE_DIR, "vectorizer-v2.pkl")

	if os.path.exists(MODEL_PATH):
		if os.path.exists(model_backup):
			os.remove(model_backup)
		os.replace(MODEL_PATH, model_backup)

	if os.path.exists(VECTOR_PATH):
		if os.path.exists(vector_backup):
			os.remove(vector_backup)
		os.replace(VECTOR_PATH, vector_backup)

	loaded_vectorizer = None
	loaded_model = None

	preprocessing(text)
	vec, mod = get_model()
		
	cleaned = clean_tweet(text)
	X_test = vec.transform([cleaned])
	prediction = mod.predict(X_test)[0]
	return prediction


def scoring(text: str, score: int) -> int:
	return score

#Input text
# ↓
# Preprocessing
# ↓
# Tokenization
# ↓
# Feature extraction
# ↓
# Scoring
# ↓
# Decision (allow / warn / block)