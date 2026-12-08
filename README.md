# Emmanuel & Peace — Wedding Invitation

Responsive, static wedding invitation built with semantic HTML, custom CSS, and vanilla JavaScript.

## Project structure

```text
emmanuel-peace-wedding/
├── index.html       # Page structure and CDN stylesheet
├── style.css        # Design tokens, responsive layout, and motion
├── main.js          # Countdown, music, RSVP preview, and calendar actions
└── README.md        # Setup and deployment notes
```

## Run locally

Extract the project and open `index.html` in a modern browser. For more consistent behavior (especially around local files and browser security), serve the folder over HTTP:

```bash
cd emmanuel-peace-wedding
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Dependencies and loading

- Bootstrap **5.3.3 CSS** is loaded from jsDelivr for utility classes used in the markup. Its verified Subresource Integrity hash is included.
- Google Fonts are loaded from Google Fonts; system serif/sans/cursive fallbacks remain available if fonts cannot be reached.
- Stylesheet and script use explicit `./style.css` and `./main.js` links, so the project works when hosted from its extracted root directory.
- JavaScript is loaded with `defer`, after the document is parsed. No Bootstrap JavaScript components are used.
- Wedding photographs are currently remote Unsplash image URLs. Replace them with locally supplied photographs if offline image loading is required.

## RSVP limitation

RSVP submission and guestbook messages are a browser-only preview; they are not sent or saved to a shared server. Connect a backend or form service to collect real guest responses.
