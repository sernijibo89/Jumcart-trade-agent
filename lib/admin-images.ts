// Admin dashboard pictures. They live in Jibo's Dropbox folder
// "Jumcart Trade/admin-pictures" — the site cannot push binary files
// to GitHub, so the page reads them from Dropbox, the same way the
// homepage video works. One shared link covers the whole folder:
// https://www.dropbox.com/scl/fo/tzz0fvn179grg94kbrjea/AIQJaEw4gjPHsigv7hZUCQg?rlkey=gzd1zo31v1h7dhca8w4a4xfuo&dl=0
// The pictures only show once that folder link is set to
// "Anyone with the link" in Dropbox.

const FOLDER =
  "https://dl.dropboxusercontent.com/scl/fo/tzz0fvn179grg94kbrjea/AIQJaEw4gjPHsigv7hZUCQg";
const RLKEY = "gzd1zo31v1h7dhca8w4a4xfuo";

function picture(file: string): string {
  return `${FOLDER}/${file}?rlkey=${RLKEY}`;
}

export const ADMIN_IMAGES: Record<string, string> = {
  banner: picture("img-admin-banner.webp"),
  "corridor-ng-gh": picture("img-corridor-ng-gh.webp"),
  "corridor-ng-ke": picture("img-corridor-ng-ke.webp"),
  "corridor-ng-za": picture("img-corridor-ng-za.webp"),
  "corridor-gh-ng": picture("img-corridor-gh-ng.webp"),
  "corridor-ke-ug": picture("img-corridor-ke-ug.webp"),
  emptyChecks: picture("img-empty-checks.webp"),
  stuckGate: picture("img-stuck-gate.webp"),
  broker: picture("img-broker.webp"),
  handshake: picture("img-handshake.webp"),
};
