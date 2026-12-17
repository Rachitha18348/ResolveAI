
-- =========================================
-- ResolveAI Database Schema
-- PostgreSQL
-- =========================================

-- 1. USERS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer'
        CHECK (role IN ('customer', 'agent', 'admin')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. COMPLAINTS
CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_number VARCHAR(20) NOT NULL UNIQUE
        DEFAULT (
            'CMP-' || UPPER(
                SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 8)
            )
        ),
    customer_id UUID NOT NULL REFERENCES users(id),
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'unclassified',
    priority VARCHAR(20) NOT NULL DEFAULT 'medium'
        CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    status VARCHAR(30) NOT NULL DEFAULT 'submitted'
        CHECK (status IN (
            'submitted', 'under_review', 'awaiting_customer',
            'resolved', 'closed'
        )),
    order_reference VARCHAR(100),
    source VARCHAR(20) NOT NULL DEFAULT 'web'
        CHECK (source IN ('web', 'voice')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. TICKETS
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_number VARCHAR(20) NOT NULL UNIQUE
        DEFAULT (
            'TKT-' || UPPER(
                SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 8)
            )
        ),
    complaint_id UUID NOT NULL UNIQUE REFERENCES complaints(id),
    assigned_agent_id UUID REFERENCES users(id),
    status VARCHAR(30) NOT NULL DEFAULT 'open'
        CHECK (status IN (
            'open', 'in_progress', 'waiting', 'resolved', 'closed'
        )),
    priority VARCHAR(20) NOT NULL DEFAULT 'medium'
        CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    due_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. AI ANALYSES
CREATE TABLE ai_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES complaints(id),
    model_provider VARCHAR(50),
    category VARCHAR(50),
    sentiment VARCHAR(20)
        CHECK (sentiment IS NULL OR sentiment IN (
            'positive', 'neutral', 'negative'
        )),
    urgency VARCHAR(20)
        CHECK (urgency IS NULL OR urgency IN (
            'low', 'medium', 'high', 'urgent'
        )),
    confidence NUMERIC(5, 4)
        CHECK (confidence IS NULL OR confidence BETWEEN 0 AND 1),
    extracted_information JSONB NOT NULL DEFAULT '{}'::JSONB,
    suggested_resolution TEXT,
    draft_response TEXT,
    analysis_status VARCHAR(20) NOT NULL DEFAULT 'completed'
        CHECK (analysis_status IN ('pending', 'completed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. POLICIES
CREATE TABLE policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. CONVERSATIONS
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES complaints(id),
    sender_id UUID REFERENCES users(id),
    sender_type VARCHAR(20) NOT NULL
        CHECK (sender_type IN ('customer', 'agent', 'ai', 'system')),
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. RESOLUTION RECORDS
CREATE TABLE resolution_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    complaint_id UUID NOT NULL REFERENCES complaints(id),
    resolution_summary TEXT NOT NULL,
    response_to_customer TEXT,
    approved_by UUID REFERENCES users(id),
    approval_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (approval_status IN ('pending', 'approved', 'rejected')),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES
CREATE INDEX idx_complaints_customer ON complaints(customer_id);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_priority ON complaints(priority);
CREATE INDEX idx_tickets_agent ON tickets(assigned_agent_id);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_ai_analyses_complaint ON ai_analyses(complaint_id);
CREATE INDEX idx_conversations_complaint ON conversations(complaint_id);
CREATE INDEX idx_policies_category ON policies(category);
CREATE INDEX idx_resolution_complaint ON resolution_records(complaint_id);
