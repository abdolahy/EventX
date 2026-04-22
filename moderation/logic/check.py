import csv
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

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
CIVIL_COMMENTS_DIR = os.path.join(DATA_DIR, "civil_comments")
SINGLE_WORD = os.path.join(DATA_DIR, "single_word.csv")
FEEDBACK = os.path.join(DATA_DIR, "feedback.csv")
VECTOR_PATH = os.path.join(BASE_DIR, "vectorizer.pkl")
MODEL_PATH = os.path.join(BASE_DIR, "model.pkl")
FEEDBACK_RETRAIN_THRESHOLD = 5000
SINGLE_WORD_BLOCK_THRESHOLD = 5
SINGLE_WORD_HARD_BAN_THRESHOLD = 8

LOOKALIKE_TO_CANON = {}
for canonical, variations in LOOKALIKE_GROUPS.items():
	LOOKALIKE_TO_CANON[canonical] = canonical
	for variation in variations:
		LOOKALIKE_TO_CANON[variation.lower()] = canonical

# add a new line to the feedback file, but only if the exact text isn't already present (to avoid duplicates)
def write_toFeedback(text: str, label: str, feedback_file: str):
	os.makedirs(os.path.dirname(feedback_file), exist_ok=True)
	file_exists = os.path.exists(feedback_file)
	with open(feedback_file, "a+", newline="", encoding="utf-8") as f:
		f.seek(0)  # Move file pointer to beginning to read existing content
		reader = csv.reader(f, delimiter=",")
		for _, line in enumerate(reader):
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

# Checks if the number of feedback entries has reached the threshold for retraining.
# If the threshold is reached, it triggers retraining and clears the feedback file to start fresh.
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
	text = normalize_lookalikes(text.lower())
	if len(text.split()) == 1:
		return one_word(text)
	return sentence(text)


def normalize_lookalikes(text: str) -> str:
	return "".join(LOOKALIKE_TO_CANON.get(char.lower(), char.lower()) for char in text)

'''
 Simply checks if the single word is present in the single_word.csv blocklist
 and if it score is above the threshold, it blocks the word. Otherwise, it allows it.
 This will also be used to catch sentences that are marked as clean by the model, 
 but contain offensive words that should be blocked regardless of context.
'''
def one_word(text: str) -> bool:
	return one_word_score(text) < SINGLE_WORD_BLOCK_THRESHOLD

loaded_vectorizer = None
loaded_model = None
loaded_blocklist_scores = None
loaded_hard_ban_words = None

def get_blocklist_maps():
	"""
	Load and split blocklist entries into scored words and hard-ban words.
	Hard-ban words are used only for sentence fallback overrides.
	"""
	global loaded_blocklist_scores, loaded_hard_ban_words

	if loaded_blocklist_scores is not None and loaded_hard_ban_words is not None:
		return loaded_blocklist_scores, loaded_hard_ban_words

	score_by_word = {}
	hard_ban_words = set()

	if os.path.exists(SINGLE_WORD):
		with open(SINGLE_WORD, "r", encoding="utf-8") as f:
			reader = csv.reader(f, delimiter=",")
			for line in reader:
				if len(line) < 2:
					continue

				word = normalize_lookalikes(line[1].strip().lower())
				if not word:
					continue

				try:
					score = int(line[0].strip())
				except ValueError:
					continue

				# Keep the highest score when a word appears more than once.
				if score > score_by_word.get(word, 0):
					score_by_word[word] = score

	for word, score in score_by_word.items():
		if score >= SINGLE_WORD_HARD_BAN_THRESHOLD:
			hard_ban_words.add(word)

	loaded_blocklist_scores = score_by_word
	loaded_hard_ban_words = hard_ban_words
	return loaded_blocklist_scores, loaded_hard_ban_words


def one_word_score(text: str) -> int:
	score_by_word, _ = get_blocklist_maps()
	return score_by_word.get(text, 0)


def is_hard_ban_word(text: str) -> bool:
	_, hard_ban_words = get_blocklist_maps()
	return text in hard_ban_words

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

	# This regex looks for clusters of 4 or more short words (1-2 chars) separated by spaces, which may indicate obfuscated offensive language. It removes the spaces to help the model recognize them as a single token.
	pattern = r'\b(?:\w{1,2}\s+){3,}\w{1,2}\b'

	# The lambda takes the matched cluster and removes its spaces
	text = re.sub(pattern, lambda m: m.group(0).replace(' ', ''), text)
	text = text.lower()
	text = text.replace("you are", "you_are")
	return text

def sentence(text) -> bool:
	"""
	Evaluates a full sentence using the trained LogisticRegression model.
	Returns True if the sentence is allowed (clean), False if it is blocked (offensive).
	Falls back to allowing the comment if the model cannot be loaded or trained.
	"""
	vec, mod = get_model()

	if vec is None or mod is None:
		# Try to train from civil comments data if available.
		try:
			feature_extraction()
			vec, mod = get_model()
		except Exception:
			# No training data available — allow the comment through.
			# The model needs to be trained separately.
			return True

	# Still no model after training attempt — allow through.
	if vec is None or mod is None:
		return True

	try:
		cleaned = clean_tweet(text)
		X_test = vec.transform([cleaned])
		prediction = int(mod.predict_proba(X_test)[0, 1] >= 0.45)

		# Model says clean (0) — double-check individual words against the blocklist.
		if prediction == 0:
			for word in cleaned.split():
				# Only hard-ban words should override a clean sentence prediction.
				if is_hard_ban_word(word):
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


def logistic_regression(X_train, y_train, X_test, y_test):
	vectorizer = TfidfVectorizer(ngram_range=(1,2), max_features=50000, min_df=2, max_df=0.95)
	X_train_vectorized = vectorizer.fit_transform(X_train)
	X_test_vectorized = vectorizer.transform(X_test)

	model = LogisticRegression(class_weight='balanced', C=2.0, max_iter=2000)
	model.fit(X_train_vectorized, y_train)
	accuracy = model.score(X_test_vectorized, y_test) * 100

	with open(VECTOR_PATH, 'wb') as file:
		pickle.dump(vectorizer, file)
		print("Vectorizer saved successfully!")

	with open(MODEL_PATH, 'wb') as file:
		pickle.dump(model, file)
		print("Model saved successfully!")

	print(accuracy)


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
	combined_df = combined_df.drop_duplicates(subset=["tweet", "label"])
	return combined_df

def feature_extraction():
	# Load and combine civil comments files into a binary dataset
	df_subset = load_training_dataframe()

	df_subset['tweet'] = df_subset['tweet'].apply(lambda t: clean_tweet(normalize_lookalikes(str(t))))

	X = df_subset["tweet"]
	y = df_subset["label"]

	# split the dataset 80/20 to train and test the model
	X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

	logistic_regression(X_train, y_train, X_test, y_test)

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

	feature_extraction()
	vec, mod = get_model()
		
	cleaned = clean_tweet(text)
	X_test = vec.transform([cleaned])
	prediction = mod.predict(X_test)[0]
	return prediction