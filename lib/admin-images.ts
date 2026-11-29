// Admin dashboard pictures. Each picture has its own Dropbox link.
// The folder link does NOT make the pictures load — verified 29 Nov
// 2026: raw file URLs under a shared folder stay forbidden even when
// the folder link is public. Only per-file links work, the same way
// the homepage video works. Each file's link must be set to
// "Anyone with the link" in Dropbox. The banner link is already
// public; the other nine start private and appear on the page as
// soon as Jibo flips them — no code change needed then, because
// flipping a link does not change its address.

const RAW = "https://dl.dropboxusercontent.com/scl/fi";

export const ADMIN_IMAGES: Record<string, string> = {
  banner: `${RAW}/crjb5ssi5w47izvmw4dc2/img-admin-banner.webp?rlkey=j99mmhums19rmxjr8jyyppzto`,
  "corridor-ng-gh": `${RAW}/dejoycxkgk7pc6sfqpa09/img-corridor-ng-gh.webp?rlkey=woi3hghsuhplzq5emr5jttrk1`,
  "corridor-ng-ke": `${RAW}/wckafspgvwo9j0bvfqona/img-corridor-ng-ke.webp?rlkey=ex3v8p8ollroogdceghga5kpy`,
  "corridor-ng-za": `${RAW}/f5pwfw0p4gg2ftmg8l2no/img-corridor-ng-za.webp?rlkey=k65ii2yofavcbvszxhpyawss9`,
  "corridor-gh-ng": `${RAW}/cze1dvw9h75yfn0cue3rn/img-corridor-gh-ng.webp?rlkey=rv0wnu2781jazasyn5tzce83a`,
  "corridor-ke-ug": `${RAW}/5lcnnrej2ey27tue8wz5a/img-corridor-ke-ug.webp?rlkey=qvza7r6mh9irz1ivynzai1l09`,
  emptyChecks: `${RAW}/7wldjwzr9cm1grmzx1bev/img-empty-checks.webp?rlkey=5on30ze8u3j3djsnb3aj7pxd1`,
  stuckGate: `${RAW}/cy7z5hurhv33q1jprsfw7/img-stuck-gate.webp?rlkey=hxg7cw0nb5fa5gzocmxfuvav6`,
  broker: `${RAW}/3w5eh9vzqvf3k68o00fzo/img-broker.webp?rlkey=gxq5wslw84x9mq2nv9djq1q4b`,
  handshake: `${RAW}/k1f95brtp3yoplrx0sr0h/img-handshake.webp?rlkey=od0avq41lwn3dl9dczrcjbbpu`,
};
