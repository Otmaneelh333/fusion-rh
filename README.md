# Fusion RH

Première plateforme RH propulsée par Fusion AI.

## Setup

```bash
npm install
cp .env.local.example .env.local
# fill in your Supabase and Fusion AI credentials
npm run dev
```

## Env variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `NEXT_PUBLIC_FUSION_WEBHOOK_BASE` | Fusion AI webhook base URL |
| `NEXT_PUBLIC_WEBHOOK_SECRET` | Webhook secret (client-side) |
| `WEBHOOK_SECRET` | Webhook secret (server-side for receiver) |

## Admin page

Go to `/admin` to configure:
- Webhook URL for "Créer dossier" form
- Webhook URL for "Déclarer conflit" form  
- Google Sheets CSV URLs for KPI data (comma-separated)

## Supabase seed SQL

```sql
-- Run this in your Supabase SQL editor to create all tables

CREATE TABLE IF NOT EXISTS collaborateurs (
    dossier_id        VARCHAR(50)   PRIMARY KEY,
    nom               VARCHAR(255)  NOT NULL,
    email             VARCHAR(255)  NOT NULL UNIQUE,
    contrat_type      VARCHAR(50)   NOT NULL,
    type_parcours     VARCHAR(50)   NOT NULL,
    statut            VARCHAR(50)   NOT NULL DEFAULT 'ouvert',
    date_debut        DATE,
    responsable_rh    VARCHAR(255),
    email_manager     VARCHAR(255),
    score_risque      INTEGER       DEFAULT 0,
    niveau_risque     VARCHAR(50)   DEFAULT 'Faible',
    recommandation_ia TEXT,
    last_analysis     TIMESTAMPTZ,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS periodes_essai (
    id                SERIAL        PRIMARY KEY,
    dossier_id        VARCHAR(50)   NOT NULL REFERENCES collaborateurs(dossier_id) ON DELETE CASCADE,
    date_debut        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    date_fin          TIMESTAMPTZ   NOT NULL,
    alerte_j30        TIMESTAMPTZ,
    alerte_j7         TIMESTAMPTZ,
    statut            VARCHAR(50)   NOT NULL DEFAULT 'en_cours',
    decision          VARCHAR(50),
    decision_date     TIMESTAMPTZ,
    score_risque      INTEGER       DEFAULT 0,
    recommandation_ia TEXT,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS departs (
    depart_id         VARCHAR(50)   PRIMARY KEY,
    dossier_id        VARCHAR(50)   NOT NULL REFERENCES collaborateurs(dossier_id) ON DELETE CASCADE,
    motif             VARCHAR(100),
    statut            VARCHAR(50)   NOT NULL DEFAULT 'en_cours',
    date_init         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    date_cloture      TIMESTAMPTZ,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sous_etapes_depart (
    id                SERIAL        PRIMARY KEY,
    depart_id         VARCHAR(50)   NOT NULL REFERENCES departs(depart_id) ON DELETE CASCADE,
    equipe            VARCHAR(50)   NOT NULL,
    tache             TEXT          NOT NULL,
    delai_h           INTEGER       NOT NULL,
    statut            VARCHAR(50)   NOT NULL DEFAULT 'pending',
    deadline          TIMESTAMPTZ,
    completed_at      TIMESTAMPTZ,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS conflits (
    conflit_id        VARCHAR(50)   PRIMARY KEY,
    dossier_id        VARCHAR(50)   REFERENCES collaborateurs(dossier_id) ON DELETE SET NULL,
    parties           TEXT          NOT NULL,
    type_conflit      VARCHAR(100)  NOT NULL,
    gravite           INTEGER       NOT NULL CHECK (gravite BETWEEN 1 AND 5),
    escalade_dg       BOOLEAN       NOT NULL DEFAULT FALSE,
    statut            VARCHAR(50)   NOT NULL DEFAULT 'ouvert',
    resolution        TEXT,
    strategie_ia      TEXT,
    date_ouverture    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    date_cloture      TIMESTAMPTZ,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contrats (
    id                SERIAL        PRIMARY KEY,
    dossier_id        VARCHAR(50)   NOT NULL REFERENCES collaborateurs(dossier_id) ON DELETE CASCADE,
    type_contrat      VARCHAR(50)   NOT NULL,
    date_debut        DATE          NOT NULL,
    date_fin          DATE,
    statut            VARCHAR(50)   NOT NULL DEFAULT 'actif',
    flag_alerte       BOOLEAN       NOT NULL DEFAULT FALSE,
    urgence           VARCHAR(50),
    recommandation_ia VARCHAR(50),
    motif_ia          TEXT,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rappels_planifies (
    rappel_id         SERIAL        PRIMARY KEY,
    dossier_id        VARCHAR(50)   REFERENCES collaborateurs(dossier_id) ON DELETE CASCADE,
    type_rappel       VARCHAR(100)  NOT NULL,
    date_rappel       TIMESTAMPTZ   NOT NULL,
    niveau            INTEGER       NOT NULL CHECK (niveau IN (1, 2, 3)),
    destinataire      VARCHAR(255)  NOT NULL,
    envoye            BOOLEAN       NOT NULL DEFAULT FALSE,
    sent_at           TIMESTAMPTZ,
    source_workflow   VARCHAR(50),
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scores_risque (
    id                SERIAL        PRIMARY KEY,
    dossier_id        VARCHAR(50)   NOT NULL REFERENCES collaborateurs(dossier_id) ON DELETE CASCADE,
    score_risque      INTEGER       NOT NULL CHECK (score_risque BETWEEN 0 AND 10),
    niveau_risque     VARCHAR(50)   NOT NULL,
    recommandation_ia TEXT,
    analyse_date      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Enable realtime on all tables
ALTER PUBLICATION supabase_realtime ADD TABLE collaborateurs;
ALTER PUBLICATION supabase_realtime ADD TABLE periodes_essai;
ALTER PUBLICATION supabase_realtime ADD TABLE departs;
ALTER PUBLICATION supabase_realtime ADD TABLE sous_etapes_depart;
ALTER PUBLICATION supabase_realtime ADD TABLE conflits;
ALTER PUBLICATION supabase_realtime ADD TABLE rappels_planifies;
ALTER PUBLICATION supabase_realtime ADD TABLE contrats;
ALTER PUBLICATION supabase_realtime ADD TABLE scores_risque;
```
