-- Survey Platform Database Schema
-- Version: 1.0.0

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Organizations (multi-tenant)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    plan VARCHAR(50) NOT NULL DEFAULT 'free',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    settings JSONB DEFAULT '{
        "branding": {
            "logo_url": null,
            "primary_color": "#6366f1"
        },
        "limits": {
            "max_surveys": 3,
            "max_responses_per_month": 100
        }
    }'::jsonb
);

-- Teams
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Team Members
CREATE TABLE team_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'viewer',
    joined_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(team_id, user_id)
);

-- Surveys
CREATE TABLE surveys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    created_by UUID NOT NULL,

    -- Basic info
    title VARCHAR(500) NOT NULL,
    description TEXT,
    slug VARCHAR(200),

    -- Status
    status VARCHAR(50) DEFAULT 'draft',
    type VARCHAR(50) DEFAULT 'standard',

    -- Settings
    settings JSONB DEFAULT '{
        "anonymous": false,
        "multiple_responses": false,
        "show_progress": true,
        "randomize_questions": false,
        "require_completion": false,
        "collect_email": false,
        "collect_ip": false
    }'::jsonb,

    -- Branding
    branding JSONB DEFAULT '{
        "logo_url": null,
        "primary_color": "#6366f1",
        "custom_domain": null,
        "remove_branding": false,
        "custom_thank_you_message": "Thank you for your response!"
    }'::jsonb,

    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    published_at TIMESTAMP,
    closed_at TIMESTAMP,

    -- Metrics cache
    total_responses INT DEFAULT 0,
    total_completions INT DEFAULT 0,
    completion_rate DECIMAL(5,2),
    last_response_at TIMESTAMP,

    UNIQUE(organization_id, slug)
);

-- Questions
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
    position INT NOT NULL,

    -- Question content
    type VARCHAR(50) NOT NULL,
    text TEXT NOT NULL,
    description TEXT,

    -- Configuration
    required BOOLEAN DEFAULT true,
    options JSONB,

    -- Logic
    logic JSONB,

    -- Validation
    validation JSONB DEFAULT '{
        "min_length": null,
        "max_length": null,
        "min_value": null,
        "max_value": null,
        "regex": null
    }'::jsonb,

    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    UNIQUE(survey_id, position)
);

-- Survey Templates
CREATE TABLE survey_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    description TEXT,
    preview_image_url TEXT,
    questions JSONB NOT NULL,
    usage_count INT DEFAULT 0,
    is_public BOOLEAN DEFAULT true,
    created_by UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Submissions
CREATE TABLE submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,

    -- Respondent info
    respondent_email VARCHAR(255),
    respondent_metadata JSONB DEFAULT '{}'::jsonb,

    -- Tracking
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,

    -- Status
    status VARCHAR(50) DEFAULT 'in_progress',
    started_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    time_spent_seconds INT,

    -- Location
    country VARCHAR(2),
    city VARCHAR(100)
);

-- Responses
CREATE TABLE responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submission_id UUID REFERENCES submissions(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,

    -- Response data
    value TEXT,
    value_numeric DECIMAL(10,2),
    value_array JSONB,

    -- Metadata
    responded_at TIMESTAMP DEFAULT NOW()
);

-- Survey Metrics (cache)
CREATE TABLE survey_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
    metric_date DATE NOT NULL,

    -- Core metrics
    total_views INT DEFAULT 0,
    total_starts INT DEFAULT 0,
    total_completions INT DEFAULT 0,

    -- Calculated rates
    start_rate DECIMAL(5,2),
    completion_rate DECIMAL(5,2),
    drop_off_rate DECIMAL(5,2),

    -- Time metrics
    avg_time_seconds INT,
    median_time_seconds INT,

    updated_at TIMESTAMP DEFAULT NOW(),

    UNIQUE(survey_id, metric_date)
);

-- Question Metrics
CREATE TABLE question_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    metric_date DATE NOT NULL,

    -- Response distribution
    response_distribution JSONB DEFAULT '{}'::jsonb,

    -- Numeric metrics
    avg_score DECIMAL(5,2),
    nps_score INT,

    -- Text analysis
    sentiment_score DECIMAL(5,2),
    common_keywords JSONB,

    updated_at TIMESTAMP DEFAULT NOW(),

    UNIQUE(question_id, metric_date)
);

-- Indexes for performance
CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_surveys_org ON surveys(organization_id);
CREATE INDEX idx_surveys_status ON surveys(status);
CREATE INDEX idx_surveys_slug ON surveys(organization_id, slug);
CREATE INDEX idx_questions_survey ON questions(survey_id);
CREATE INDEX idx_questions_position ON questions(survey_id, position);
CREATE INDEX idx_submissions_survey ON submissions(survey_id);
CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_submissions_completed ON submissions(completed_at) WHERE completed_at IS NOT NULL;
CREATE INDEX idx_responses_submission ON responses(submission_id);
CREATE INDEX idx_responses_question ON responses(question_id);
CREATE INDEX idx_survey_metrics ON survey_metrics(survey_id, metric_date);
CREATE INDEX idx_question_metrics ON question_metrics(question_id, metric_date);
CREATE INDEX idx_team_members_user ON team_members(user_id);
CREATE INDEX idx_team_members_team ON team_members(team_id);

-- Insert default templates
INSERT INTO survey_templates (name, category, description, questions, is_public) VALUES
(
    'Customer Satisfaction (CSAT)',
    'customer_feedback',
    'Measure customer satisfaction with your product or service',
    '[
        {
            "type": "rating_scale",
            "text": "How satisfied are you with our service?",
            "required": true,
            "options": {"min": 1, "max": 5, "labels": ["Very Unsatisfied", "Unsatisfied", "Neutral", "Satisfied", "Very Satisfied"]}
        },
        {
            "type": "long_text",
            "text": "What could we do to improve your experience?",
            "required": false
        }
    ]'::jsonb,
    true
),
(
    'Net Promoter Score (NPS)',
    'customer_feedback',
    'Measure customer loyalty and satisfaction',
    '[
        {
            "type": "nps",
            "text": "How likely are you to recommend us to a friend or colleague?",
            "required": true,
            "options": {"min": 0, "max": 10}
        },
        {
            "type": "long_text",
            "text": "What is the primary reason for your score?",
            "required": false
        }
    ]'::jsonb,
    true
),
(
    'Product Feedback',
    'product',
    'Gather feedback about your product',
    '[
        {
            "type": "multiple_choice_single",
            "text": "How often do you use our product?",
            "required": true,
            "options": {"choices": ["Daily", "Weekly", "Monthly", "Rarely"]}
        },
        {
            "type": "emoji_rating",
            "text": "How would you rate your overall experience?",
            "required": true
        },
        {
            "type": "long_text",
            "text": "What features would you like to see added?",
            "required": false
        }
    ]'::jsonb,
    true
);

-- Seed data for development
INSERT INTO organizations (name, slug, plan) VALUES
('Demo Organization', 'demo-org', 'business');
