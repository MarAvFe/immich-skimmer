Skimmer
=======

Swipe through photos: right to keep, left to delete. Works on an [Immich](https://immich.app) album or on a folder on your computer.
Nothing is deleted while you swipe; at the end you confirm once, and with Immich the deletes go to the Immich trash.

I want to bring a tinder-like experience to curating photo albums. In a common camera roll you'll have receipts, family moments, random signs, important docs and miniatures make it difficult to know from the grid and normal scroll-delete-confirm flow is very slow to traverse 100's of files. Also, Immich is a great place to hold this feature for 2 reasons: immich users are already people who care about storage and have some experience in using different tools; and [my web version](https://blog.marcelloavila.com/tools/skimmer/) doesn't have the access to phone data as easily.

## With Immich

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

1. Next to the `docker-compose.yml` you run Immich with: `git clone https://github.com/MarAvFe/skimmer`
2. Add the `skimmer` service from [deploy/compose.example.yml](deploy/compose.example.yml) to that compose file, then `docker compose up -d`.
3. Open Immich through port **2284** instead of 2283. If you have an HTTPS reverse proxy (Caddy, Traefik, nginx…), point it at
   `skimmer:80` / port 2284 instead of at Immich.

Update with `git pull` in the `skimmer` folder; no restart needed. To drop the button but keep `/skimmer/`, remove the two
marked lines in [deploy/nginx.conf](deploy/nginx.conf). To remove Skimmer, delete the service and point back at Immich.

The button is added to Immich's pages by that proxy (Immich has no way for add-ons to add buttons). If an Immich update changes
its pages, the worst case is that the button disappears; `/skimmer/` keeps working.

## With a folder

Use the hosted version at **[blog.marcelloavila.com/tools/skimmer](https://blog.marcelloavila.com/tools/skimmer/)**, or open `index.html` in
**Chrome or Edge** (desktop or Android). One file, no install, no server. Firefox and Safari can't write to local folders, so they get a notice instead.

<p>
  <img src="docs/screenshot-mobile.jpg" alt="Skimmer on a phone, mid-swipe to keep" height="420">
  <img src="docs/screenshot-desktop.jpg" alt="Skimmer on desktop" height="420">
</p>

<sub>Sample photos in these screenshots are from <a href="https://unsplash.com">Unsplash</a> (Unsplash License).</sub>

Pick a folder (top-left). It shows the folder's `.png`, `.jpg`, `.jpeg` and `.gif` files (not subfolders). Keep moves a picture
into `keep/`, Delete into `delete/`. If either already holds a file with the same name, the move is refused and nothing is overwritten.

After the last picture, or when you press Stop and confirm, Skimmer asks **All done! Do you want to DELETE?** (Yes / No / I'm not
sure). Yes asks for one more confirmation with the count, then permanently deletes the pictures you marked delete in this session
(browsers have no recycle bin; other files already in `delete/` are left alone), moves the kept ones back, and removes `keep/` and
`delete/` if they're empty. No / Not now / Esc leaves everything in `keep/` and `delete/`.

On a phone, folder access needs `https://` or `localhost`, so use the hosted version in Chrome for Android.

## Controls

| Do | Key | Action |
|----|-----|--------|
| Swipe right / ♥ | `K` | Keep |
| Swipe left / ✕ | `D` | Delete |
| Tap left half of the picture | `F` | Back |
| Tap right half of the picture | `J` | Next (skip) |
| ↶ | `Z` | Undo the last keep/delete, as far back as you like |
| ⤢ | `V` | Open full size (with Immich: in Immich's viewer) |
| 📁 | `B` | Pick a folder or album |
| ■ (top) | `S` | Stop: end early and get the same delete question as when done |
| ← (Immich only) | `Q` | Back to Immich |

Keys can be remapped in Settings (top-right); they're saved in the browser.

## About

Made by Marcello Avila, largely written with an AI coding assistant (Claude) and tested by hand and by the self-tests in
[DEVELOPING.md](DEVELOPING.md). MIT licence.

The folder version's look is neo-brutalism, after lesson 04 of [Brutalist Substyles](https://www.brutalistwebdesign.com/pdf/brut111.pdf);
inside Immich it follows Immich's own design.

### History

Skimmer was called QUIT (QUick Image Tagger). The first version was a Python/Tkinter window with a row of buttons; this repo started as that.

![Old QUIT](docs/old-quit.png)
