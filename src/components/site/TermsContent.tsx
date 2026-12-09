import { siteConfig, formatInr } from "@/site.config";

/** SPEC §8 draft terms (organizers must review and replace). Used by /terms and the drawer. */
export function TermsContent({ highlightPrize = false }: { highlightPrize?: boolean }) {
  const prize = formatInr();
  return (
    <>
      <p className="ver">Version {siteConfig.termsVersion} · draft wording, to be replaced by the organizers.</p>
      <h3>1. Eligibility</h3>
      <p>Open to current students of {siteConfig.collegeName} with a valid official college email.</p>
      <h3>2. Limited spots</h3>
      <p>{siteConfig.capacity} spots, first come, first served. A ticket confirms your spot, subject to these terms.</p>
      <h3>3. One per person</h3>
      <p>One registration per person, email and phone number. Duplicate or fake registrations may be cancelled without notice.</p>
      <h3>4. Entry</h3>
      <p>Show your ticket (QR code) and college ID at entry. Tickets are personal and non-transferable.</p>
      <h3>5. WhatsApp</h3>
      <p>By registering, you agree to be added to the event WhatsApp group for updates. You can leave at any time.</p>
      <h3>6. Conduct</h3>
      <p>Be respectful to everyone, in person and on the server. Organizers may remove anyone who harasses others, cheats or disrupts the event.</p>
      <h3>7. Changes</h3>
      <p>Organizers may change the schedule or venue, or cancel. Updates will be posted on WhatsApp and @{siteConfig.instagramHandle}.</p>
      <h3>8. Photos</h3>
      <p>Photos and videos may be taken at the event and shared on MuCraft&apos;s social media. Tell an organizer if you&apos;d prefer not to appear.</p>
      <section id="privacy">
        <h3>9. Your data (privacy notice)</h3>
        <p>
          We collect your name, WhatsApp number, college email and (optionally) Minecraft Java username <b>only to run this event</b>: confirming your spot,
          contacting you, and checking you in. Only MuCraft organizers can see it. It is not sold or shared. It is deleted within {siteConfig.dataRetentionDays}{" "}
          days after the event. To see or delete your data earlier, contact {siteConfig.contact}.
        </p>
      </section>
      <section id="terms-10" className={highlightPrize ? "hl" : undefined}>
        <h3>10. Cash prize</h3>
        <p>
          The prize is <b>{prize}</b> in total: {siteConfig.prizeFormat}. Only registered participants who attend and play are eligible. Before payout, winners
          must show their college ID, and it must match their registration. Payment is made by {siteConfig.prizePayout} to an account in the winner&apos;s own
          name. Cheating, using someone else&apos;s ticket, or breaking these terms means losing the prize. The organizers&apos; decision on winners is final.
          If the event is cancelled, the prize may be carried over to a rescheduled event. Organizers should confirm any tax requirements that apply to the
          payout.
        </p>
      </section>
      <h3>11. Not affiliated</h3>
      <p>{siteConfig.disclaimer}</p>
    </>
  );
}
