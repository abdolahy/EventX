# Moderation CLI

This moderation package is invoked by backend comment creation through `main.py`.

## Core Logic

The moderation decision path is implemented in `logic/check.py` and preserved as model-driven logic:

- lookalike character normalization,
- single-word moderation path using `data/single_word.csv`,
- sentence-level classification with vectorizer/model loading,
- retraining trigger based on feedback volume,
- feedback merge through `logic/append_file.py`.

`logic/append_file.py` is part of the retraining flow and remains in use.

## Data Files

The script reads data from `moderation/data/`:

- `labeled_data.csv`
- `single_word.csv`
- `feedback.csv`
- `preprocessed_data.csv`

Model files are stored in the moderation root:

- `model.pkl`
- `vectorizer.pkl`

## CLI Usage

```bash
python main.py --text "some comment text"
```

Or stdin:

```bash
echo "some comment text" | python main.py
```

Or JSON stdin:

```bash
echo '{"text":"some comment text"}' | python main.py --stdin-json
```

Output format:

```json
{"flagged": false, "reason": null}
```