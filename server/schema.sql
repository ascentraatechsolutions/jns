-- JNS Organics database. Applied by `npm run db:setup`; safe to run again.

CREATE TABLE IF NOT EXISTS products (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug                VARCHAR(220) NOT NULL,
  -- The collation ignores case, so "Acetone" and "acetone" count as the same name.
  name                VARCHAR(200) NOT NULL,
  category            VARCHAR(40)  NOT NULL,
  cas_number          VARCHAR(20),
  product_code        VARCHAR(60),
  product_type        VARCHAR(60),
  chemical_name       VARCHAR(300),
  synonyms            JSON,
  molecular_formula   VARCHAR(100),
  molecular_weight    VARCHAR(20),
  description         TEXT,
  packaging_options   JSON,
  availability_status VARCHAR(20),
  featured            BOOLEAN      NOT NULL DEFAULT FALSE,
  -- Structure picture: an upload (/api/media/1) or a drawing in public/structures.
  image               VARCHAR(300),
  created_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_slug (slug),
  UNIQUE KEY uq_products_name (name),
  KEY ix_products_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS admins (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email         VARCHAR(200) NOT NULL,
  password_hash VARCHAR(200) NOT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Remembers that the starter products were loaded, so deleted ones never come back.
CREATE TABLE IF NOT EXISTS meta (
  name  VARCHAR(50)  NOT NULL,
  value VARCHAR(200) NOT NULL,
  PRIMARY KEY (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Page sections changed in the dashboard. A section with no row shows the built-in wording.
CREATE TABLE IF NOT EXISTS content (
  section_key VARCHAR(60) NOT NULL,
  data        JSON        NOT NULL,
  updated_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (section_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Pictures uploaded in the dashboard, kept in the database so one backup holds everything.
CREATE TABLE IF NOT EXISTS media (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  mime       VARCHAR(30)  NOT NULL,
  bytes      MEDIUMBLOB   NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Messages sent through the website's forms. Saved first, then emailed, so none are lost.
CREATE TABLE IF NOT EXISTS submissions (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  type        VARCHAR(20)  NOT NULL,
  name        VARCHAR(300) NOT NULL,
  email       VARCHAR(300) NOT NULL,
  -- The filled-in fields as [label, value] pairs, in form order.
  data        JSON         NOT NULL,
  resume_name VARCHAR(200),
  resume      MEDIUMBLOB,
  is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
  emailed     BOOLEAN      NOT NULL DEFAULT FALSE,
  email_error VARCHAR(300),
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
