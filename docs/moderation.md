# Moderation Documentation

## Architecture Shift

The moderation subsystem was moved from Flask HTTP endpoints to a direct Python CLI invocation model.

Old model:

- backend -> HTTP call -> Flask moderation service.

Current model:

- backend comment creation -> subprocess call (`python main.py --text ...`) -> JSON verdict.

## Files

- Entry point: `moderation/main.py`
- Rule logic: `moderation/logic/check.py`
- Feedback merge helper: `moderation/logic/append_file.py`

Legacy Flask entrypoint `moderation/app.py` can remain for manual experimentation,
but backend production flow uses the CLI entrypoint.

## CLI Contract

Input:

- argument mode: `--text "..."`
- optional stdin mode (plain or JSON)

Output (stdout):

```json
{"flagged": false, "reason": null}
```

or

```json
{"flagged": true, "reason": "Offensive language detected"}
```

## Rule Set

Current moderation behavior follows the original model pipeline in `check.py`:

- lookalike normalization before classification,
- one-word moderation path using `single_word.csv`,
- sentence moderation using trained vectorizer/model,
- feedback accumulation in `feedback.csv`,
- periodic retraining and feedback append via `append_file.py`.

## Backend Integration

`CommentsService` handles moderation in `create()` and performs graceful degradation:

- if moderation script cannot run, comment submission is allowed,
- if moderation flags content, the comment is soft-deleted and a penalty is applied.

## Penalty Ladder (Requested Custom Policy)

Applied by offense count:

1. warning
2. warning
3. timeout 2.5 minutes
4. timeout 1 hour
5. timeout 2 days
6. comment-ban
7. site-ban

## Runtime Environment Variables

- `MODERATION_SCRIPT_PATH`
- `MODERATION_PYTHON_BIN`
- `MODERATION_TIMEOUT_MS`

Docker default mapping mounts the moderation folder into backend container at `/app/moderation` and sets `MODERATION_SCRIPT_PATH=/app/moderation/main.py`.
