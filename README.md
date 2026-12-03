Immich Skimmer
==============

Swipe through an [Immich](https://immich.app) album: right to keep, left to delete. Nothing is deleted while you swipe; at the
end you confirm once, and the deletes go to the Immich trash.

I want to bring a tinder-like experience to curating photo albums. In a common camera roll you'll have receipts, family moments, random signs, important docs and miniatures make it difficult to know from the grid and normal scroll-delete-confirm flow is very slow to traverse 100's of files. Also, Immich is a great place to hold this feature for 2 reasons: immich users are already people who care about storage and have some experience in using different tools; and [my web version](https://blog.marcelloavila.com/tools/skimmer/) doesn't have the access to phone data as easily.

<p>
  <img src="docs/screenshot-immich-album.png" alt="An Immich album with the Quick delete button bottom-right" width="420">
  <img src="docs/screenshot-immich-skimmer.png" alt="Skimmer sorting that album, styled like Immich" width="420">
</p>

Open an album in Immich and press **Quick delete** (bottom-right). Skimmer opens on that album, styled like Immich (light or
dark, as Immich is set), already logged in as you. Or open `/skimmer/` on your Immich address and pick an album there, or all your photos.

- **Keep** adds the photo or video to an album called **Skimmer keep**; **Delete** adds it to **Skimmer delete**. Undo takes it out again.
- When you finish and confirm, what you marked delete in this session goes to the **Immich trash**, where you can still restore it.
  Skimmer never deletes anything for good.
- Anything already in Skimmer keep or Skimmer delete isn't shown again, so you can stop and carry on later.
- Only your own photos and videos are shown (not ones shared with you). Videos play muted in the card.
- It uses only Immich's public API, as you, with your login. No API key, no database access.

Tested with Immich **v3.4.2**.

### Install

Skimmer is a small nginx container that sits in front of Immich: it passes everything through to Immich, serves Skimmer at
`/skimmer/` on the same address, and adds the Quick delete button to album pages.

1. Next to the `docker-compose.yml` you run Immich with: `git clone https://github.com/MarAvFe/immich-skimmer`
2. Add the `skimmer` service from [deploy/compose.example.yml](deploy/compose.example.yml) to that compose file, then `docker compose up -d`.
3. Open Immich through port **2284** instead of 2283. If you have an HTTPS reverse proxy (Caddy, Traefik, nginx…), point it at
   `skimmer:80` / port 2284 instead of at Immich.

Update with `git pull` in the `immich-skimmer` folder; no restart needed. To drop the button but keep `/skimmer/`, remove the two
marked lines in [deploy/nginx.conf](deploy/nginx.conf). To remove Skimmer, delete the service and point back at Immich.

The button is added to Immich's pages by that proxy (Immich has no way for add-ons to add buttons). If an Immich update changes
its pages, the worst case is that the button disappears; `/skimmer/` keeps working.

## Controls

| Do | Key | Action |
|----|-----|--------|
| Swipe right / ♥ | `K` | Keep |
| Swipe left / ✕ | `D` | Delete |
| Tap left half of the picture | `F` | Back |
| Tap right half of the picture | `J` | Next (skip) |
| ↶ | `Z` | Undo the last keep/delete, as far back as you like |
| ⤢ | `V` | Open in Immich's viewer (zoom, info) |
| 📁 | `B` | Pick another album |
| ■ (top) | `S` | Stop: end early and get the same delete question as when done |
| ← | `Q` | Back to Immich |

Keys can be remapped in Settings (top-right); they're saved in the browser.

## About

Made by Marcello Avila, largely written with an AI coding assistant (Claude) and tested by hand and by the self-tests in
[DEVELOPING.md](DEVELOPING.md). MIT licence. Inside Immich it follows Immich's own design.

It grew out of [Skimmer](https://github.com/MarAvFe/skimmer), the same swipes for a folder on your computer
([try it](https://blog.marcelloavila.com/tools/skimmer/)). The page here still does folders too when opened on `localhost`.
