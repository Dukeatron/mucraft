import { siteConfig } from "@/site.config";

/**
 * MU-Craft Terms & Conditions and Guidelines (organizers' wording, from mucraft-tc.docx).
 * Used by /terms and the drawer. Section 6 is also shown on its own behind the
 * landing page's "Prize rules" button.
 */

type Section = { id?: string; title?: string; lead?: string; items: string[] };

const PRIZE_RULES: Section = {
  id: "prize",
  title: "6. Points, leaderboard and prizes",
  items: [
    "Points are earned through in-game advancements, mini-games, events, activities and offline mini-games and activities, as announced on the day.",
    "The server leaderboard at the official end time (9:00 pm) decides the final standings.",
    "The ₹10,000 prize pool is split as announced by the organizers before the event starts.",
    "Ties are broken by a tiebreaker round or rule announced by the organizers.",
    "Prizes are paid to the winner as an MU Reimbursement within 7 days of the event, after a check that no rules were broken.",
    "Prizes cannot be transferred or exchanged.",
  ],
};

const TERMS: Section[] = [
  {
    title: "1. Eligibility and registration",
    items: [
      "MU-Craft is open to currently enrolled Masters' Union students who have registered through the official Google Form.",
      "Each person may register once and play on one Minecraft account only. Shared, borrowed or alternate accounts are not allowed.",
      "Registration closes when the organizers announce it or when seats at the venue are full, whichever comes first.",
      "Members of Team MU-Craft and event crew (admins, moderators, activity crew) cannot compete for the prize.",
    ],
  },
  {
    title: "2. Fair play",
    lead: "The following lead to immediate disqualification:",
    items: [
      "Using hacked clients, mods, cheats, macros, auto-clickers, X-ray texture packs or any unapproved software.",
      "Exploiting bugs or glitches to gain points, items or advantages. Bugs must be reported to an organizer instead.",
      "Touching, using or interfering with another player's device, account or session.",
      "Teaming, trading or sharing points unless a game mode explicitly allows it.",
      "Getting outside help with the secret challenge or offline mini-game answers before they are officially released.",
    ],
  },
  {
    title: "3. Conduct",
    lead: "MU-Craft has zero tolerance for misbehavior. No warnings are guaranteed.",
    items: [
      "Harassment, abuse, slurs, threats or bullying, in game chat, voice or in person, lead to removal from the event.",
      "Griefing (deliberately destroying other players' builds or ruining their game) is not allowed.",
      "Damaging venue property, campus property or equipment leads to removal, and the person is responsible for the cost of the damage.",
      "Participants must follow all Masters' Union campus rules throughout the event.",
    ],
  },
  {
    title: "4. Recording and media consent",
    items: [
      "The event will be photographed and recorded, and this media may be used in any format and on any platform.",
      "By attending, participants consent to their image, voice, in-game name and gameplay appearing in this media, including on MU-Craft and Masters' Union channels and in promotional material.",
      "Anyone who does not want to appear on camera must tell an organizer at check-in so they can be kept out of close-up shots where possible.",
    ],
  },
  {
    title: "5. Disqualification and organizers' decisions",
    items: [
      "Organizers can warn, penalize points, suspend or remove any participant who breaks these terms.",
      "A disqualified participant loses all points and any claim to the prize.",
      "The organizers' decision on rule breaks, scores and disputes is final.",
    ],
  },
  PRIZE_RULES,
  {
    title: "7. Devices, data and personal belongings",
    items: [
      "Participants are responsible for their own devices, chargers, accounts and belongings.",
      "Team MU-Craft and Masters' Union are not responsible for lost, stolen or damaged items, or for device or connection problems.",
      "Information from the registration form is used only to run MU-Craft and contact participants about it.",
    ],
  },
  {
    title: "8. Changes to the event",
    items: [
      "The organizers may change the schedule, rules, game modes or venue, and will announce any change in the official WhatsApp community.",
      "If the event is postponed or cancelled, registered participants will be informed as soon as possible.",
    ],
  },
];

const PLAYER_GUIDELINES: Section[] = [
  {
    title: "Before the event",
    items: [
      "Make sure the Minecraft account you registered with works and you know its login.",
      "Join the MU-Craft WhatsApp community. All updates, the server address and the prize split are shared in Announcements.",
      "Bring a fully charged laptop, your charger and headphones. Extension boards are limited.",
      "Check in at Speakeasy by 9:45 am so the game can start on time at 10:00 am.",
    ],
  },
  {
    title: "During the event",
    items: [
      "Play only on your own device and account, and keep your in-game name the same as the one you registered with.",
      "Keep game chat clean. Chat is logged and moderators are watching.",
      "Report bugs, cheating or problems to a crew member wearing a MU-Craft tag. Don't deal with it yourself.",
      "Cameras will be around throughout the day. Stay in frame if you want your moment on the page.",
      "Food and refreshments are provided for registered participants at the announced break times.",
    ],
  },
  {
    title: "Offline mini-games and activities",
    items: [
      "Offline mini-games and activities run at set times through the day at Speakeasy, announced in game and in the Announcements group.",
      "Follow the activity crew's instructions for each round.",
      "Points from each round are added to the leaderboard by the crew.",
      "Stay inside the areas the organizers mark. Classrooms, offices and restricted areas are off-limits.",
      "Don't damage equipment or venue property used for the activities.",
    ],
  },
  {
    title: "After the event",
    items: [
      "Final standings are announced at 9:00 pm, once the server is frozen.",
      "The winner is contacted within 7 days for the prize, after the fair-play check.",
      "Tag the MU-Craft page in your stories and posts. The best ones get reshared.",
    ],
  },
];

const CREW_GUIDELINES: Section = {
  lead: "These apply to Team MU-Craft and every volunteer working the event.",
  items: [
    "No competing. Crew cannot play for points or the prize, because they know the challenges and can see other players' data.",
    "Stay neutral. Apply every rule the same way to friends and strangers. Any rule-break call involving a friend goes to another crew member.",
    "Escalate, don't argue. Disputes go to one of the core six, whose decision is final.",
    "Log every penalty with the time, player name and reason, so decisions can be explained if questioned.",
    "Keep the server and recordings running. At least one tech crew member is at the server and one at the recording setup at all times. Hand over before stepping away.",
  ],
};

function Block({ s, ordered }: { s: Section; ordered: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <section id={s.id}>
      {s.title && <h3>{s.title}</h3>}
      {s.lead && <p>{s.lead}</p>}
      <List>
        {s.items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </List>
    </section>
  );
}

/** Section 6 on its own, for the landing page's "Prize rules" sheet. */
export function PrizeRules() {
  return (
    <div className="terms-doc">
      <p>
        The cash prize is paid as an <b>MU Reimbursement</b> within 7 days of the event.
      </p>
      <Block s={{ ...PRIZE_RULES, id: undefined, title: "Points, leaderboard and prizes" }} ordered />
      <p className="ver">From the MU-Craft Terms &amp; Conditions. The full terms apply.</p>
    </div>
  );
}

export function TermsContent() {
  return (
    <div className="terms-doc">
      <p className="ver">Version {siteConfig.termsVersion}</p>
      <p>By registering for or taking part in MU-Craft, every participant agrees to the terms and guidelines below.</p>
      <h2>Terms &amp; Conditions</h2>
      {TERMS.map((s) => (
        <Block key={s.title} s={s} ordered />
      ))}
      <h2>Player guidelines</h2>
      {PLAYER_GUIDELINES.map((s) => (
        <Block key={s.title} s={s} ordered={false} />
      ))}
      <h2>Crew guidelines</h2>
      <Block s={CREW_GUIDELINES} ordered={false} />
      <p className="ver">{siteConfig.disclaimer}</p>
    </div>
  );
}
