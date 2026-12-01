import type { Metadata } from "next";
import Link from "next/link";
import { SupportContact } from "@/components/support-contact";
import { LegalShell } from "@/components/legal-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How FrameKoi collects, uses, stores, and deletes your data.",
  robots: { index: true, follow: true }
};

const LAST_UPDATED = "2026-12-01";

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" lastUpdated={LAST_UPDATED} currentPath="/legal/privacy">
      <p>
        This Privacy Policy explains how FrameKoi (&ldquo;we&rdquo;, &ldquo;us&rdquo;)
        processes personal information when you use our website and creative tools.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>
          <strong>Account data:</strong> email address you provide to sign in via magic link.
        </li>
        <li>
          <strong>Uploaded photos:</strong> photos and other media you upload for available creative tools. We treat
          these as sensitive personal data.
        </li>
        <li>
          <strong>Generated outputs:</strong> AI-rendered images we produce from your uploads.
        </li>
        <li>
          <strong>Usage data:</strong> credits ledger, generation history, and limited request
          metadata used for security and reliability. We use site traffic statistics and keep daily counts of successful brow previews by page language and input type. The brow counter does not store account details, photos, camera frames, file names, or browser identifiers.
        </li>
        <li>
          <strong>Payment data:</strong> we never store full payment card numbers. Our payment
          provider Creem handles that and shares order and refund status with us.
        </li>
      </ul>

      <h2>2. Biometric notice (Illinois BIPA, Texas CUBI, and similar laws)</h2>
      <p>
        Live try-on face landmarks are calculated locally in your browser and are not stored. When
        you request an HD result, the uploaded photo may contain facial geometry. We process it only to
        produce your requested result. We do <strong>not</strong> use it to identify you
        against any database, sell them, or share them with advertisers. By uploading a photo and
        checking the consent box, you provide written release for this processing.
      </p>
      <p>
        Retention: original photos are configured to expire within 24 hours; generated results
        within 30 days during paid beta. You may delete account generation data earlier from your
        dashboard or by emailing{" "}
        <SupportContact kind="privacy" />.
      </p>

      <h2>3. How we use your data</h2>
      <ul>
        <li>Operate the AI generation workflow (upload, moderation, render, deliver).</li>
        <li>Maintain accounts, credits, and order history.</li>
        <li>Prevent fraud, abuse, and underage use.</li>
        <li>Improve performance and reliability (we do not train models on your uploads).</li>
      </ul>

      <h2>4. Sharing</h2>
      <p>We share data only with vendors that help us run the service:</p>
      <ul>
        <li>Supabase (authentication and database hosting).</li>
        <li>Cloudflare R2 (object storage for uploads and results).</li>
        <li>Router Creative Center (AI inference using the configured GPT or Grok model).</li>
        <li>AWS Rekognition (content safety screening).</li>
        <li>Inngest (background job queue).</li>
        <li>Creem (checkout, order, dispute, and refund processing).</li>
      </ul>
      <p>We do not sell personal information.</p>

      <h2>5. Your rights</h2>
      <p>
        Depending on where you live, you may have rights to access, correct, delete, port, restrict,
        or object to processing of your personal information; to opt out of targeted advertising
        and sale (we do not do either); and to lodge a complaint with a supervisory authority. To
        exercise these rights email <SupportContact kind="privacy" /> from the email
        attached to your account. We respond within 30 days.
      </p>

      <h2>6. International transfers</h2>
      <p>
        We operate from China and use service providers in other countries. Your information may be
        processed outside your country of residence. Where applicable law requires a transfer
        mechanism, the required safeguards must be in place before the relevant processing.
      </p>

      <h2>7. Children</h2>
      <p>
        The service is for users 18 and older. We use automated age estimation on uploads. If we
        discover an account belongs to a minor we will delete it and any associated data.
      </p>

      <h2>8. Changes</h2>
      <p>
        We will post material changes at least 30 days before they take effect and notify
        registered users by email.
      </p>

      <h2>9. Contact</h2>
      <p>
        Privacy questions: <SupportContact kind="privacy" />. See also our{" "}
        <Link href="/legal/terms">Terms of Service</Link>,{" "}
        <Link href="/legal/cookies">Cookie Policy</Link>, and{" "}
        <Link href="/legal/dmca">DMCA Notice</Link>.
      </p>
    </LegalShell>
  );
}
