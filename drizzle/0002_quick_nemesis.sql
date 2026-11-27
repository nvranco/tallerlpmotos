ALTER TABLE "job_photos" ALTER COLUMN "job_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "job_photos" ADD COLUMN "motorcycle_id" integer;--> statement-breakpoint
ALTER TABLE "job_photos" ADD CONSTRAINT "job_photos_motorcycle_id_motorcycles_id_fk" FOREIGN KEY ("motorcycle_id") REFERENCES "public"."motorcycles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "job_photos_moto_idx" ON "job_photos" USING btree ("motorcycle_id");--> statement-breakpoint
ALTER TABLE "job_photos" ADD CONSTRAINT "job_photos_owner_check" CHECK (("job_photos"."job_id" is null) <> ("job_photos"."motorcycle_id" is null));