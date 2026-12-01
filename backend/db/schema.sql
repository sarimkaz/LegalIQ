-- 1. ENABLE THE VECTOR EXTENSION WITHIN POSTGRESQL
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE cases (
    id SERIAL PRIMARY KEY,
    filename TEXT,
    court TEXT,
    date TEXT,
    judge_names TEXT[],
    processing_status TEXT DEFAULT 'pending',
    is_scanned BOOLEAN,
    raw_text TEXT,
    pdf_path TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE case_cards (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    issue TEXT,
    verdict TEXT,
    verdict_type TEXT,  -- acquittal/conviction/dismissed/allowed
    headnote TEXT,
    plain_summary TEXT,
    verdict_summary TEXT,
    petitioner_args JSONB,
    respondent_args JSONB,
    court_findings TEXT,
    timeline JSONB,
    confidence_scores JSONB,
    warnings JSONB,
    contradictions JSONB,
    explainability JSONB
);

CREATE TABLE case_laws (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    law_type TEXT,      -- IPC / CrPC / Constitution / Other
    section TEXT,
    description TEXT,
    paragraph_ref TEXT
);

CREATE TABLE case_precedents (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    cited_case_name TEXT,
    citation TEXT,
    court TEXT,
    usage_type TEXT,    -- supporting / distinguished / overruled
    mini_summary TEXT,
    paragraph_ref TEXT
);

-- 2. THE VECTOR CHANGE: Set to true mathematical array structure
CREATE TABLE case_embeddings (
    id SERIAL PRIMARY KEY,
    case_id INTEGER REFERENCES cases(id) ON DELETE CASCADE,
    embedding vector(1536)
);

CREATE TABLE watchlist (
    id SERIAL PRIMARY KEY,
    user_id TEXT,
    alert_type TEXT,    -- section / article / keyword
    alert_value TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE judge_analytics (
    id SERIAL PRIMARY KEY,
    judge_name TEXT UNIQUE,
    total_cases INTEGER DEFAULT 0,
    conviction_count INTEGER DEFAULT 0,
    acquittal_count INTEGER DEFAULT 0,
    bail_granted INTEGER DEFAULT 0
);