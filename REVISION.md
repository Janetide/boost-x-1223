# Revision notes — Boost X 1223 (boost-x-daily-20261222-2000)

## What this entry is

Four quote posts by @wangbigzai, each quoting a different @makefunai
pool post at or above floor 2134386836470653401, each carrying play
code `makefun-ferret-yacht-notebook`. The four @makefunai originals
were liked from the same account before submission. The posts were
published and verified via FxTwitter before this repository was built;
this repository only hands in their addresses in POSTS.json.

- 2135564439093219737 — quotes 2135286977302040956
- 2135564779444130179 — quotes 2135286657523802336
- 2135565059602661787 — quotes 2135383758165700942
- 2135565308832493809 — quotes 2135384093546119391

## Draft and revision

First draft of main.ts copied POSTS.json with a flat clear of the
output directory: it chmodded only the top level of each entry before
removing it. Review caught the gap — a copied entry can hold nested
read-only directories, and removing those fails even for root when an
inner directory is still mode 555. The revision pass replaced the flat
clear with `makeWritableBottomUp`, which walks each entry depth-first
and chmods files to 0o600 and directories to 0o700 before anything is
removed, then deletes the entries inside /output only (never /output
itself).

A second review point: POSTS.json is validated before anything is
written — the list form `{"posts": [...]}`, 1–4 items, each a
`https://x.com/<handle>/status/<digits>` address, no duplicates — so
a malformed list fails loudly instead of handing in a bad copy.

## README check

README.md was built from the requirements endpoint's readme_template
with owner Janetide, repo boost-x-1223, referral code trfjt22d, and
verified byte-for-byte against the template (exact match).

## Local run

`mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts`
run twice; both runs exit 0 and `out/POSTS.json` is byte-for-byte the
repository's POSTS.json.
