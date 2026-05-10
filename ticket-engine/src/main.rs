use axum::{
    extract::{Request, State},
    http::StatusCode,
    middleware::{self, Next},
    response::Response,
    routing::{get, post},
    Json, Router,
};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use chrono::Utc;
use ed25519_dalek::{Signature, Signer, SigningKey, Verifier, VerifyingKey};
use rand::RngCore;
use serde::{Deserialize, Serialize};
use std::sync::Arc;

// ── State ─────────────────────────────────────────────────────────────────────

#[derive(Clone)]
struct AppState {
    signing_key: Arc<SigningKey>,
    verifying_key: Arc<VerifyingKey>,
    /// Only the backend may call /tickets/issue. Checked via X-Internal-Key header.
    service_key: Arc<String>,
}

// ── Ticket payload (compact field names to keep QR codes small) ───────────────

#[derive(Serialize, Deserialize, Clone)]
struct TicketPayload {
    /// booking UUID
    bid: String,
    /// event UUID
    eid: String,
    /// user UUID
    uid: String,
    /// event date ISO string
    #[serde(skip_serializing_if = "Option::is_none")]
    edt: Option<String>,
    /// issued-at unix timestamp
    iat: i64,
    /// expiry unix timestamp — verify rejects tickets past this point
    exp: i64,
    /// 16-byte random nonce (hex) — makes every ticket unique
    nonce: String,
}

// ── Issue ─────────────────────────────────────────────────────────────────────

#[derive(Deserialize)]
struct IssueRequest {
    booking_id: String,
    event_id: String,
    user_id: String,
    /// ISO-8601 event start time — ticket expires 2 h after this.
    /// Falls back to iat + 30 days if absent.
    event_date: Option<String>,
}

#[derive(Serialize)]
struct IssueResponse {
    ticket: String,
    booking_id: String,
    expires_at: i64,
}

// ── Verify ────────────────────────────────────────────────────────────────────

#[derive(Deserialize)]
struct VerifyRequest {
    ticket: String,
}

#[derive(Serialize)]
struct VerifyResponse {
    valid: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    payload: Option<TicketPayload>,
    #[serde(skip_serializing_if = "Option::is_none")]
    error: Option<String>,
}

// ── Auth middleware (issue endpoint only) ─────────────────────────────────────

async fn require_internal_key(
    State(state): State<AppState>,
    req: Request,
    next: Next,
) -> Result<Response, (StatusCode, &'static str)> {
    let key = req
        .headers()
        .get("x-internal-key")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");

    if key != state.service_key.as_str() {
        return Err((StatusCode::UNAUTHORIZED, "Missing or invalid X-Internal-Key"));
    }
    Ok(next.run(req).await)
}

// ── Handlers ──────────────────────────────────────────────────────────────────

async fn health() -> &'static str {
    "ok"
}

async fn issue_ticket(
    State(state): State<AppState>,
    Json(req): Json<IssueRequest>,
) -> Result<Json<IssueResponse>, (StatusCode, String)> {
    let now = Utc::now().timestamp();

    // Expiry = event start + 2 h grace period, or now + 30 days if no event date
    let exp = req
        .event_date
        .as_deref()
        .and_then(|s| chrono::DateTime::parse_from_rfc3339(s).ok())
        .map(|dt| dt.timestamp() + 2 * 3600)
        .unwrap_or(now + 30 * 86400);

    let mut nonce_bytes = [0u8; 16];
    rand::thread_rng().fill_bytes(&mut nonce_bytes);

    let payload = TicketPayload {
        bid: req.booking_id.clone(),
        eid: req.event_id,
        uid: req.user_id,
        edt: req.event_date,
        iat: now,
        exp,
        nonce: hex::encode(nonce_bytes),
    };

    let payload_json =
        serde_json::to_vec(&payload).map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

    let payload_b64 = URL_SAFE_NO_PAD.encode(&payload_json);
    let signature: Signature = state.signing_key.sign(&payload_json);
    let sig_b64 = URL_SAFE_NO_PAD.encode(signature.to_bytes());

    Ok(Json(IssueResponse {
        ticket: format!("EVTX1.{}.{}", payload_b64, sig_b64),
        booking_id: req.booking_id,
        expires_at: exp,
    }))
}

async fn verify_ticket(
    State(state): State<AppState>,
    Json(req): Json<VerifyRequest>,
) -> Json<VerifyResponse> {
    macro_rules! invalid {
        ($msg:expr) => {
            return Json(VerifyResponse { valid: false, payload: None, error: Some($msg.into()) })
        };
    }

    let parts: Vec<&str> = req.ticket.splitn(3, '.').collect();
    if parts.len() != 3 || parts[0] != "EVTX1" {
        invalid!("Invalid ticket format");
    }

    let payload_bytes = match URL_SAFE_NO_PAD.decode(parts[1]) {
        Ok(b) => b,
        Err(_) => invalid!("Invalid payload encoding"),
    };

    let sig_bytes = match URL_SAFE_NO_PAD.decode(parts[2]) {
        Ok(b) => b,
        Err(_) => invalid!("Invalid signature encoding"),
    };

    let sig_array: [u8; 64] = match sig_bytes.try_into() {
        Ok(a) => a,
        Err(_) => invalid!("Invalid signature length"),
    };

    let signature = Signature::from_bytes(&sig_array);

    if state.verifying_key.verify(&payload_bytes, &signature).is_err() {
        invalid!("Signature verification failed — ticket is invalid or tampered");
    }

    let payload: TicketPayload = match serde_json::from_slice(&payload_bytes) {
        Ok(p) => p,
        Err(e) => invalid!(format!("Payload parse error: {e}")),
    };

    // Reject expired tickets
    if Utc::now().timestamp() > payload.exp {
        return Json(VerifyResponse {
            valid: false,
            payload: Some(payload),
            error: Some("Ticket has expired".into()),
        });
    }

    Json(VerifyResponse { valid: true, payload: Some(payload), error: None })
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    let secret_hex =
        std::env::var("TICKET_SIGNING_SECRET").expect("TICKET_SIGNING_SECRET must be set");
    let secret_bytes = hex::decode(&secret_hex).expect("TICKET_SIGNING_SECRET must be valid hex");
    assert!(secret_bytes.len() >= 32, "TICKET_SIGNING_SECRET must be at least 64 hex chars");

    let seed: [u8; 32] = secret_bytes[..32].try_into().unwrap();
    let signing_key = SigningKey::from_bytes(&seed);
    let verifying_key = signing_key.verifying_key();

    let service_key =
        std::env::var("TICKET_ENGINE_SERVICE_KEY").expect("TICKET_ENGINE_SERVICE_KEY must be set");

    tracing::info!(pubkey = %hex::encode(verifying_key.to_bytes()), "Ed25519 key pair loaded");

    let state = AppState {
        signing_key: Arc::new(signing_key),
        verifying_key: Arc::new(verifying_key),
        service_key: Arc::new(service_key),
    };

    // /tickets/issue is protected; /tickets/verify and /health are open
    let protected = Router::new()
        .route("/tickets/issue", post(issue_ticket))
        .route_layer(middleware::from_fn_with_state(state.clone(), require_internal_key));

    let app = Router::new()
        .route("/health", get(health))
        .route("/tickets/verify", post(verify_ticket))
        .merge(protected)
        .with_state(state);

    let port = std::env::var("TICKET_PORT").unwrap_or_else(|_| "4002".to_string());
    let addr = format!("0.0.0.0:{port}");
    tracing::info!("Ticket engine listening on {addr}");

    let listener = tokio::net::TcpListener::bind(&addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
