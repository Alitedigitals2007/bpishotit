CREATE TABLE "gallery_folders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(120) NOT NULL,
	"slug" varchar(80) NOT NULL,
	"description" varchar(600),
	"cover_image" varchar(2000),
	"cover_image_alt" varchar(300),
	"status" varchar(10) DEFAULT 'draft' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(80) NOT NULL,
	"title" varchar(180) NOT NULL,
	"eyebrow" varchar(180),
	"summary" varchar(800) NOT NULL,
	"body" text NOT NULL,
	"cover_image" varchar(2000),
	"cover_image_alt" varchar(300),
	"seo_description" varchar(500),
	"show_in_nav" boolean DEFAULT false NOT NULL,
	"status" varchar(10) DEFAULT 'draft' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"folder_id" uuid NOT NULL,
	"title" varchar(180) NOT NULL,
	"description" varchar(800),
	"src" varchar(2000) NOT NULL,
	"alt" varchar(300) NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"status" varchar(10) DEFAULT 'draft' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"brand_name" varchar(100) NOT NULL,
	"brand_tagline" varchar(160) NOT NULL,
	"location" varchar(160) NOT NULL,
	"email" varchar(200) NOT NULL,
	"phone" varchar(60) NOT NULL,
	"instagram" varchar(200) NOT NULL,
	"phones" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"socials" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"contact" jsonb NOT NULL,
	"announcement" varchar(240),
	"hero_eyebrow" varchar(180) NOT NULL,
	"hero_title" varchar(240) NOT NULL,
	"hero_subtitle" varchar(600) NOT NULL,
	"hero_cta_label" varchar(80) NOT NULL,
	"hero_secondary_label" varchar(80) NOT NULL,
	"hero_image" varchar(2000) NOT NULL,
	"hero_image_alt" varchar(300) NOT NULL,
	"intro_eyebrow" varchar(180) NOT NULL,
	"intro_title" varchar(240) NOT NULL,
	"intro_body" varchar(1200) NOT NULL,
	"services_eyebrow" varchar(180) NOT NULL,
	"services_title" varchar(240) NOT NULL,
	"services_body" varchar(1200) NOT NULL,
	"services" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"stats" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"testimonial_quote" varchar(1000) NOT NULL,
	"testimonial_author" varchar(200) NOT NULL,
	"footer_note" varchar(600) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "photos" ADD CONSTRAINT "photos_folder_id_gallery_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."gallery_folders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "gallery_folders_slug_idx" ON "gallery_folders" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "gallery_folders_status_idx" ON "gallery_folders" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "pages_status_idx" ON "pages" USING btree ("status");--> statement-breakpoint
CREATE INDEX "photos_folder_idx" ON "photos" USING btree ("folder_id");--> statement-breakpoint
CREATE INDEX "photos_status_idx" ON "photos" USING btree ("status");--> statement-breakpoint
CREATE INDEX "photos_featured_idx" ON "photos" USING btree ("featured");