# AeloMail Cherry · platform review

Cherry 10 uses the wing silhouette with orange #ED681C and cherry #B72C43. The canonical SVG is public/aelomail/mark.svg. Brand Studies preserves the other concepts for comparison. The root MailDuck assets belong to other consumers.

## Storybook

The initial audit covered 65 story files. All 43 shared icons are in Components/Icons. The six alternate Duck glyphs are shown separately in Brand/Launcher icons. The 28 inline SVGs in nine example files include contextual artwork and remain candidates for case-by-case reuse. Ten MailDuck favicon references now resolve under a Storybook subpath. Thirteen mobile stories now select a viewport through globals. The toolbar offers 320, 360, 390 and 768 px widths.

Google Sans Variable remains the web UI font. The brand uses local Futura where available. Futura, Gill Sans and Avenir Next are not distributed with the package. Verify the fallback on devices without the fonts. Android uses the native text family. The mobile previews use browser fonts and sample data. They do not run native code.

## Rebuild

From the design system, run `node scripts/aelomail-icons.cjs ../aelomail ../aelomail-mobile` with local sharp installed. Omit both paths to regenerate only the Storybook web and iOS renders. To refresh the Android download, archive drawable/cherry*.xml, mipmap-anydpi-v*/ic_launcher.xml and values/cherry.xml relative to android/app/src/main/res in public/aelomail/android-icons.zip.

## Device checks

Inspect the iOS home screen and the Android round, rounded and themed launchers. Compare sign-in at narrow widths, landscape, large text and with a keyboard. Verify the error state, empty inbox, long subjects, reader and back navigation. Compare the native 44 pt and 48 dp controls. Check light and dark system settings separately. These checks require installed native apps.

Mobile/iOS and Mobile/Android each have separate Sign in, Sign in error, Inbox and Reader stories. Android also includes a compact 320 px screen.

## Mobile mail flows

The Storybook models use DuckWebmail origin/main at 666fcad as a reference, particularly MailPage, MessageActionsSheet, ComposeModal and useCompose. No network calls are made. Use fictional data. Files are represented only by name. Switching stories resets the session.

- From Inbox, search for Marta, open the result and select Reply. Save the draft, go back and open Folders → Drafts. Send the draft and check Sent.
- Open Message actions to change the star or unread state, or move a message to Trash. Open it there to restore it.
- From New message, add Cc and Bcc, attach and remove filenames, then discard the draft.
- For 320 px checks, open Android → Compact and continue through sign-in using sample values.

The editor models plain text. Scheduling, rich text, contact suggestions and real delivery are outside this preview.

## Shared mobile workspace

Switch between Mail, Calendar, Contacts and Filters inside a single story to keep the local session. A standalone story starts a fresh session. Search contacts by name or address. Use the book button to check several contacts, or type a partial name and use the arrow keys and Enter. Comma and semicolon separate typed addresses. To, Cc, Bcc and Guests use the same picker. The calendar uses local date and time for single-day events and never sends invitations.

The mobile rule editor uses the design system Sieve validator and compiler. It supports All or Any conditions, one action per rule, ordering, toggling and script preview. It does not install rules on a server.

A successful Free sign-in opens the sample inbox with one dismissible five-second banner. Paid sign-in skips it. The Android AdMob sample and iOS placeholder are local mock content without tracking or SDKs. There is no Apple ad feed. The timer is a preview choice, not an ad network guarantee.
