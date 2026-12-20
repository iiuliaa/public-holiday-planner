-- CreateTable
CREATE TABLE "plans" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "country_code" CHAR(2) NOT NULL,
    "year" INTEGER NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "leave_days" (
    "id" SERIAL NOT NULL,
    "plan_id" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "note" VARCHAR(200) NOT NULL DEFAULT '',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "leave_days_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public_holidays" (
    "id" SERIAL NOT NULL,
    "country_code" CHAR(2) NOT NULL,
    "year" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "local_name" VARCHAR(160) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "is_global" BOOLEAN NOT NULL DEFAULT true,
    "types" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "fetched_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "public_holidays_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "plans_country_code_year_idx" ON "plans"("country_code", "year");

-- CreateIndex
CREATE UNIQUE INDEX "plans_title_country_code_year_key" ON "plans"("title", "country_code", "year");

-- CreateIndex
CREATE INDEX "leave_days_plan_id_idx" ON "leave_days"("plan_id");

-- CreateIndex
CREATE INDEX "leave_days_date_idx" ON "leave_days"("date");

-- CreateIndex
CREATE UNIQUE INDEX "leave_days_plan_id_date_key" ON "leave_days"("plan_id", "date");

-- CreateIndex
CREATE INDEX "public_holidays_country_code_year_idx" ON "public_holidays"("country_code", "year");

-- CreateIndex
CREATE UNIQUE INDEX "public_holidays_country_code_date_local_name_key" ON "public_holidays"("country_code", "date", "local_name");

-- AddForeignKey
ALTER TABLE "leave_days" ADD CONSTRAINT "leave_days_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;
