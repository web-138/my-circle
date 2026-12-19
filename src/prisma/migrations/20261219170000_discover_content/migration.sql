CREATE TYPE "DiscoverContentType" AS ENUM ('reel', 'announcement');

CREATE TABLE "discover_content" (
    "id" TEXT NOT NULL,
    "circle_id" TEXT NOT NULL,
    "author_user_id" TEXT NOT NULL,
    "type" "DiscoverContentType" NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "summary" TEXT NOT NULL,
    "category_label" TEXT NOT NULL,
    "tags" JSONB NOT NULL DEFAULT '[]',
    "region" TEXT NOT NULL,
    "media_url" TEXT,
    "duration_sec" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'published',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "discover_content_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "discover_content_status_created_at_idx"
    ON "discover_content"("status", "created_at");
CREATE INDEX "discover_content_circle_id_created_at_idx"
    ON "discover_content"("circle_id", "created_at");

ALTER TABLE "discover_content"
    ADD CONSTRAINT "discover_content_circle_id_fkey"
    FOREIGN KEY ("circle_id") REFERENCES "circles"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "discover_content"
    ADD CONSTRAINT "discover_content_author_user_id_fkey"
    FOREIGN KEY ("author_user_id") REFERENCES "users"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
