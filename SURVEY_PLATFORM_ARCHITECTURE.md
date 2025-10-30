# 🎯 MicroStack Survey Platform - Arquitetura Completa

## 📊 Visão Geral
Clone enterprise do SaberFeedback - Plataforma completa de Feedback & Surveys com microserviços escaláveis.

---

## 🏗️ ARQUITETURA DE MICROSERVIÇOS

```
┌─────────────────────────────────────────────────────────────────┐
│                        USUÁRIOS/CLIENTES                         │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
         ┌───────────────────────────────┐
         │   Web Admin (Next.js/React)   │
         │   - Survey Builder UI         │
         │   - Analytics Dashboard       │
         │   - Team Management           │
         └───────────────┬───────────────┘
                         │
                         ▼
         ┌───────────────────────────────┐
         │    API Gateway (Express)      │
         │    - Auth middleware          │
         │    - Rate limiting            │
         │    - Request routing          │
         └───────────────┬───────────────┘
                         │
         ┌───────────────┴───────────────┐
         │                               │
         ▼                               ▼
┌────────────────┐              ┌────────────────┐
│  Auth Service  │              │ Survey Service │
│  (FastAPI)     │              │  (FastAPI)     │
│  - JWT tokens  │              │  - CRUD surveys│
│  - User mgmt   │              │  - Questions   │
└────────────────┘              │  - Templates   │
         │                      └────────┬───────┘
         │                               │
         ▼                               ▼
┌────────────────┐              ┌────────────────┐
│ Response Svc   │◄─────────────│ Analytics Svc  │
│  (FastAPI)     │              │  (Python/ML)   │
│  - Collect     │              │  - Metrics     │
│  - Store       │              │  - Insights    │
│  - Validate    │              │  - Reports     │
└────────┬───────┘              └────────┬───────┘
         │                               │
         ▼                               ▼
┌────────────────────────────────────────────────┐
│           PostgreSQL Databases                 │
│  - auth_db                                     │
│  - survey_db (surveys, questions, logic)       │
│  - response_db (responses, submissions)        │
│  - analytics_db (metrics, reports)             │
└────────────────────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────────┐
│              Supporting Services               │
│  - Redis (cache, sessions)                     │
│  - RabbitMQ (async processing)                 │
│  - S3/MinIO (file uploads)                     │
└────────────────────────────────────────────────┘
```

---

## 📦 MICROSERVIÇOS ESPECÍFICOS

### 1. **Survey Service** (Port 8001)
**Responsabilidades:**
- CRUD de surveys (pesquisas)
- Gerenciamento de questões
- Templates pré-built
- Lógica de branching/skip
- Publicação/unpublish
- Versionamento

**Tecnologias:**
- FastAPI (Python 3.12)
- PostgreSQL
- Redis para cache

### 2. **Response Service** (Port 8002)
**Responsabilidades:**
- Coleta de respostas
- Validação de dados
- Rate limiting por IP
- Armazenamento otimizado
- Anonimização (GDPR)
- Export de respostas

**Tecnologias:**
- FastAPI (Python 3.12)
- PostgreSQL (particionamento por survey_id)
- Redis para deduplicação

### 3. **Analytics Service** (Port 8003)
**Responsabilidades:**
- Processamento de métricas
- Response rate calculation
- Completion rate
- Sentiment analysis (NLP)
- Trend analysis
- Cross-tabulation
- Report generation

**Tecnologias:**
- Python 3.12
- Pandas para processamento
- Scikit-learn para ML
- Celery para jobs assíncronos

### 4. **Template Service** (Port 8004)
**Responsabilidades:**
- Survey templates pré-construídos
- Industry-specific templates
- Template marketplace
- Customização de templates

### 5. **Billing Service** (Port 8005)
**Responsabilidades:**
- Gestão de planos (Free, Pro, Business, Enterprise)
- Integração Stripe
- Usage tracking (respostas/mês)
- Upgrade/downgrade
- Invoicing

### 6. **Notification Service** (Port 8006)
**Responsabilidades:**
- Email invitations
- Response notifications
- Threshold alerts
- Team notifications
- Webhooks

---

## 🗄️ DATABASE SCHEMA

### **survey_db**

```sql
-- Organizations (multi-tenant)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    plan VARCHAR(50) NOT NULL DEFAULT 'free', -- free, pro, business, enterprise
    created_at TIMESTAMP DEFAULT NOW(),
    settings JSONB -- branding, white-label, etc.
);

-- Teams dentro de organizations
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Members (usuários em teams)
CREATE TABLE team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID REFERENCES teams(id),
    user_id UUID NOT NULL, -- referência ao auth service
    role VARCHAR(50) NOT NULL, -- admin, editor, viewer
    joined_at TIMESTAMP DEFAULT NOW()
);

-- Surveys (pesquisas)
CREATE TABLE surveys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id),
    created_by UUID NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'draft', -- draft, active, paused, closed
    type VARCHAR(50) DEFAULT 'standard', -- standard, nps, csat, ces

    -- Settings
    settings JSONB DEFAULT '{
        "anonymous": false,
        "multiple_responses": false,
        "show_progress": true,
        "randomize_questions": false,
        "require_completion": false
    }',

    -- Branding
    branding JSONB DEFAULT '{
        "logo_url": null,
        "primary_color": "#6366f1",
        "custom_domain": null,
        "remove_branding": false
    }',

    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    published_at TIMESTAMP,
    closed_at TIMESTAMP,

    -- Metrics cache
    total_responses INT DEFAULT 0,
    completion_rate DECIMAL(5,2),
    last_response_at TIMESTAMP
);

-- Questions (questões do survey)
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
    position INT NOT NULL,

    -- Question content
    type VARCHAR(50) NOT NULL, -- text, multiple_choice, rating, nps, likert, date, file
    text TEXT NOT NULL,
    description TEXT,

    -- Configuration
    required BOOLEAN DEFAULT true,
    options JSONB, -- para multiple choice, rating scales, etc.

    -- Logic
    logic JSONB, -- skip logic, branching

    -- Validation
    validation JSONB DEFAULT '{
        "min_length": null,
        "max_length": null,
        "min_value": null,
        "max_value": null,
        "regex": null
    }',

    created_at TIMESTAMP DEFAULT NOW(),

    UNIQUE(survey_id, position)
);

-- Survey Templates
CREATE TABLE survey_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100), -- feedback, market_research, hr, customer_satisfaction
    description TEXT,
    preview_image_url TEXT,
    questions JSONB NOT NULL,
    usage_count INT DEFAULT 0,
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_surveys_org ON surveys(organization_id);
CREATE INDEX idx_surveys_status ON surveys(status);
CREATE INDEX idx_questions_survey ON questions(survey_id);
CREATE INDEX idx_team_members_user ON team_members(user_id);
```

### **response_db**

```sql
-- Survey Submissions (uma submissão = uma pessoa respondendo)
CREATE TABLE submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    survey_id UUID NOT NULL,

    -- Respondent info (opcional - pode ser anônimo)
    respondent_email VARCHAR(255),
    respondent_metadata JSONB, -- custom fields, demographics

    -- Tracking
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,

    -- Status
    status VARCHAR(50) DEFAULT 'in_progress', -- in_progress, completed, abandoned
    started_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    time_spent_seconds INT,

    -- Location (se applicable)
    country VARCHAR(2),
    city VARCHAR(100)
);

-- Responses (respostas individuais por questão)
CREATE TABLE responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES submissions(id) ON DELETE CASCADE,
    question_id UUID NOT NULL,

    -- Response data
    value TEXT, -- resposta como string
    value_numeric DECIMAL(10,2), -- para ratings, NPS
    value_array JSONB, -- para multiple choice com múltiplas respostas

    -- Metadata
    responded_at TIMESTAMP DEFAULT NOW()
);

-- Indexes para performance
CREATE INDEX idx_submissions_survey ON submissions(survey_id);
CREATE INDEX idx_submissions_status ON submissions(status);
CREATE INDEX idx_submissions_completed ON submissions(completed_at) WHERE completed_at IS NOT NULL;
CREATE INDEX idx_responses_submission ON responses(submission_id);
CREATE INDEX idx_responses_question ON responses(question_id);

-- Particionamento por survey_id (opcional, para high-volume)
-- CREATE TABLE responses_partitioned (LIKE responses) PARTITION BY HASH (survey_id);
```

### **analytics_db**

```sql
-- Metrics cache (pre-computed metrics)
CREATE TABLE survey_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    survey_id UUID NOT NULL,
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

-- Question Analytics
CREATE TABLE question_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL,
    metric_date DATE NOT NULL,

    -- Response distribution
    response_distribution JSONB, -- {option_1: count, option_2: count}

    -- Numeric metrics (for rating/NPS)
    avg_score DECIMAL(5,2),
    nps_score INT, -- Net Promoter Score

    -- Text analysis (for open-ended)
    sentiment_score DECIMAL(5,2), -- -1 to 1
    common_keywords JSONB,

    updated_at TIMESTAMP DEFAULT NOW(),

    UNIQUE(question_id, metric_date)
);

-- Reports (generated reports)
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    survey_id UUID NOT NULL,
    generated_by UUID NOT NULL,
    report_type VARCHAR(50), -- summary, detailed, cross_tab, export

    -- Report data
    data JSONB,
    file_url TEXT, -- PDF/Excel export URL

    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP
);

-- Indexes
CREATE INDEX idx_survey_metrics ON survey_metrics(survey_id, metric_date);
CREATE INDEX idx_question_metrics ON question_metrics(question_id, metric_date);
```

---

## 🎨 QUESTION TYPES SUPORTADOS

```json
{
  "question_types": [
    {
      "type": "short_text",
      "icon": "📝",
      "description": "Short answer (single line)",
      "max_length": 255
    },
    {
      "type": "long_text",
      "icon": "📄",
      "description": "Long answer (paragraph)",
      "max_length": 10000
    },
    {
      "type": "multiple_choice_single",
      "icon": "⚪",
      "description": "Multiple choice (select one)",
      "requires_options": true
    },
    {
      "type": "multiple_choice_multiple",
      "icon": "☑️",
      "description": "Multiple choice (select many)",
      "requires_options": true
    },
    {
      "type": "rating_scale",
      "icon": "⭐",
      "description": "Rating scale (1-5, 1-10, etc.)",
      "config": {
        "min": 1,
        "max": 5,
        "labels": ["Very Poor", "Poor", "Average", "Good", "Excellent"]
      }
    },
    {
      "type": "nps",
      "icon": "📊",
      "description": "Net Promoter Score (0-10)",
      "config": {
        "min": 0,
        "max": 10,
        "detractor_max": 6,
        "passive_max": 8
      }
    },
    {
      "type": "likert_scale",
      "icon": "📈",
      "description": "Likert scale",
      "options": [
        "Strongly Disagree",
        "Disagree",
        "Neutral",
        "Agree",
        "Strongly Agree"
      ]
    },
    {
      "type": "emoji_rating",
      "icon": "😊",
      "description": "Emoji rating",
      "options": ["😠", "🙁", "😐", "🙂", "😄"]
    },
    {
      "type": "yes_no",
      "icon": "✅",
      "description": "Yes/No question"
    },
    {
      "type": "date",
      "icon": "📅",
      "description": "Date picker"
    },
    {
      "type": "time",
      "icon": "🕐",
      "description": "Time picker"
    },
    {
      "type": "file_upload",
      "icon": "📎",
      "description": "File upload",
      "config": {
        "max_size_mb": 10,
        "allowed_types": ["pdf", "doc", "jpg", "png"]
      }
    }
  ]
}
```

---

## 💰 BILLING & PLANS

```json
{
  "plans": {
    "free": {
      "name": "Free",
      "price": 0,
      "features": {
        "max_surveys": 3,
        "max_responses_per_month": 100,
        "max_questions_per_survey": 10,
        "basic_analytics": true,
        "export_csv": true,
        "branding": "Platform branding visible",
        "support": "Community"
      }
    },
    "pro": {
      "name": "Pro",
      "price": 29,
      "features": {
        "max_surveys": -1,
        "max_responses_per_month": 1000,
        "max_questions_per_survey": -1,
        "advanced_analytics": true,
        "export_formats": ["csv", "excel", "pdf"],
        "custom_branding": true,
        "remove_branding": false,
        "logic_jumps": true,
        "email_notifications": true,
        "support": "Email"
      }
    },
    "business": {
      "name": "Business",
      "price": 79,
      "features": {
        "max_surveys": -1,
        "max_responses_per_month": 10000,
        "max_questions_per_survey": -1,
        "advanced_analytics": true,
        "sentiment_analysis": true,
        "export_formats": ["csv", "excel", "pdf", "pptx"],
        "custom_branding": true,
        "remove_branding": true,
        "white_label": true,
        "custom_domain": true,
        "api_access": true,
        "webhooks": true,
        "team_collaboration": true,
        "max_team_members": 10,
        "support": "Priority email"
      }
    },
    "enterprise": {
      "name": "Enterprise",
      "price": "Custom",
      "features": {
        "everything_in_business": true,
        "unlimited_responses": true,
        "unlimited_team_members": true,
        "sso_integration": true,
        "dedicated_support": true,
        "sla": "99.9%",
        "custom_features": true,
        "on_premise_option": true
      }
    }
  }
}
```

---

## 🚀 APIS E ENDPOINTS

### Survey Service API

```yaml
POST   /api/surveys                    # Create survey
GET    /api/surveys                    # List surveys
GET    /api/surveys/:id                # Get survey
PUT    /api/surveys/:id                # Update survey
DELETE /api/surveys/:id                # Delete survey
POST   /api/surveys/:id/publish        # Publish survey
POST   /api/surveys/:id/close          # Close survey

# Questions
POST   /api/surveys/:id/questions      # Add question
PUT    /api/surveys/:id/questions/:qid # Update question
DELETE /api/surveys/:id/questions/:qid # Delete question

# Templates
GET    /api/templates                  # List templates
POST   /api/surveys/from-template/:id  # Create from template
```

### Response Service API

```yaml
# Public endpoints (no auth)
GET    /api/public/survey/:id          # Get survey for response
POST   /api/public/survey/:id/submit   # Submit response

# Authenticated endpoints
GET    /api/surveys/:id/responses      # List responses
GET    /api/surveys/:id/export         # Export responses
DELETE /api/responses/:id              # Delete response
```

### Analytics Service API

```yaml
GET    /api/surveys/:id/analytics      # Get analytics
GET    /api/surveys/:id/metrics        # Get metrics
GET    /api/surveys/:id/insights       # Get AI insights
POST   /api/surveys/:id/report         # Generate report
```

---

## 📱 MOBILE APP FEATURES

```markdown
**Survey Creation (Mobile Optimized)**
- Simplified builder for quick surveys
- Template library
- Photo/video questions
- Voice-to-text for questions

**Response Collection**
- Offline response capability
- Auto-save progress
- Camera integration
- Location tracking (optional)

**Analytics**
- Real-time response notifications
- Key metrics dashboard
- Quick export
```

---

**Pronto para começar a implementação?**

Próximos passos:
1. Criar Survey Service
2. Criar Database migrations
3. Implementar Survey Builder UI
4. Implementar Analytics Dashboard

Continuo? 🚀
