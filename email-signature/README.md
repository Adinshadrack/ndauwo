# Ndauwo Safaris — email signature

A Gmail signature built from the company logo and the site's brand colours
(orange `#f67a05`, burnt orange `#c52a0e`, forest `#1b291e`, sand `#efe5db`, ink `#11110f`).

| File | What it is |
| --- | --- |
| `signature.html` | The signature itself. Open it in a browser to preview, then copy the table into Gmail. |

## Install in Gmail

1. Open [signature.html](./signature.html) in a browser.
2. Select from the top of the logo down to the last line (`Instagram @ndauwosafaritours`) and copy — `Ctrl+C`.
3. In Gmail: **Settings → See all settings → General → Signature → Create new**, name it `Ndauwo Safaris`.
4. Click into the signature box and paste with `Ctrl+V` (**not** `Ctrl+Shift+V`).
5. Set **Signature defaults** for new mail and for replies/forwards, then scroll down and **Save changes**.
6. Send yourself a test mail and check it in the Gmail app as well as on desktop.

Do not drag or resize the logo in the Gmail editor — Gmail will squeeze it and the wordmark will distort.
If it looks resized, press `Ctrl+Z` inside the signature box and paste again.

## Before you paste

Replace these placeholders in `signature.html`:

| In the file | Belongs |
| --- | --- |
| `Your Name` | the sender's full name |
| `Safari Planner` | the role, kept in uppercase |
| `0799 729 889` and `tel:+255799729889` | phone shown and the number the link dials |
| `info@ndauwosafaris.co.tz` and `mailto:info@ndauwosafaris.co.tz` | email shown and the mailto target |
| `ndauwosafaris.co.tz` (both places) | website text and its link |
| `Arusha, Tanzania` and the `maps.app.goo.gl` link | office line and where it points |
| `@ndauwosafaritours` | Instagram handle, link already points at the account |

If the signature is used on a non-company mailbox, keep `info@ndauwosafaris.co.tz` in the contact
register so travellers still reach the office inbox, and change only the name and role.

## How it is built

- Table layout with inline styles only — no `<style>` block, no flex or grid, no shadows, so
  Gmail and Outlook both render it as designed.
- Width 520px; the sand contact register is a single tinted panel, not a card with a side stripe.
- The 5px band under the logo is a table of brand-coloured cells, so the signature still looks
  branded when images are blocked. The alt text is styled in ink so the fallback reads as a
  typographic lockup rather than a broken image.
- Montserrat is named first but falls back to Arial/Helvetica, because recipients rarely have the
  webfont installed.
- The logo is loaded from Cloudinary (the same file the website header uses), so nothing has to be
  attached to the mail. If the logo is ever replaced, update the `src` in `signature.html`.
- Every value is its own action: `tel:`, `mailto:`, website, Instagram and the map pin all link.
