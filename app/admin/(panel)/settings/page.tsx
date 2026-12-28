import type { Metadata } from "next";
import Image from "next/image";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ItemForm } from "@/components/admin/item-form";
import { PageHead } from "@/components/admin/page-head";
import { PasswordForm } from "@/components/admin/password-form";
import { UploadForm } from "@/components/admin/upload-form";
import { removeResume, saveProfile, uploadPhoto, uploadResume } from "@/lib/admin/actions";
import { toFormValues } from "@/lib/admin/fields";
import { profileFields } from "@/lib/admin/resources";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Settings" };

// Dashboard pages wait for the session check and fresh data.
export const instant = false;

export default async function SettingsPage() {
  await requireAdmin();
  const profile = await db.siteProfile.findUniqueOrThrow({ where: { id: 1 } });
  return (
    <>
      <PageHead title="Settings">Your details, files and password.</PageHead>
      <div className="mb-12 grid max-w-[60rem] gap-4 md:grid-cols-2">
        <section className="dp-tile" aria-labelledby="photo">
          <h2 id="photo" className="title-3">Profile photo</h2>
          {profile.photoUrl ? <Image src={profile.photoUrl} alt={profile.photoAlt ?? "Your photo"} width={120} height={150} className="rounded-lg bg-photo" /> : null}
          <UploadForm action={uploadPhoto} accept="image/jpeg,image/png,image/webp" label="New photo" button="Upload photo" />
          <p className="small dp-secondary">Use a PNG or WebP with a transparent background to keep the glow behind you. Any other photo covers it.</p>
        </section>
        <section className="dp-tile" aria-labelledby="resume">
          <h2 id="resume" className="title-3">Resume</h2>
          {profile.resumeUrl ? (
            <div className="flex flex-wrap items-center gap-4">
              <a className="dp-link control" href={profile.resumeUrl} target="_blank">Open the current resume</a>
              <ConfirmButton small action={removeResume} label="Remove" title="Remove the resume?" text="The View resume button goes away until you upload a new one." />
            </div>
          ) : <p className="small dp-secondary">No resume yet, so the View resume button is hidden. Check it for private details before you upload it: anyone can open it.</p>}
          <UploadForm action={uploadResume} accept="application/pdf" label="New resume, PDF" button="Upload resume" />
        </section>
      </div>
      <h2 className="title-3 mb-5">Your details</h2>
      <ItemForm action={saveProfile} fields={profileFields} values={toFormValues(profileFields, profile)} />
      <section className="mt-12 border-t border-line pt-8" aria-labelledby="password">
        <h2 id="password" className="title-3 mb-5">Password</h2>
        <PasswordForm />
      </section>
    </>
  );
}
