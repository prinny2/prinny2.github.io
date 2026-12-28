# Applied AI demos · Vinícius Freire

[![Demo checks](https://github.com/prinny2/prinny2.github.io/actions/workflows/demos.yml/badge.svg)](https://github.com/prinny2/prinny2.github.io/actions/workflows/demos.yml)

[Explore the live portfolio](https://prinny2.github.io/?utm_source=github#demos) · [Read the architecture notes](https://github.com/Resonanza/resonanza-architecture)

The examples run in a browser without an API key or a login. The document audit replays a public historical record. The other demos use illustrative data.

| Demo | Try this |
| --- | --- |
| [Panorama](https://prinny2.github.io/panorama-native.html?utm_source=github) | Trace Sync in the native macOS captures, then try the [shutdown simulation](https://prinny2.github.io/panorama.html?utm_source=github) with fictional data. |
| [Source audit](https://prinny2.github.io/demos/source-audit/?utm_source=github) | Compare two readings with the second unit on a scanned page. |
| [Answer check](https://prinny2.github.io/demos/answer-check/?utm_source=github) | Test a valid citation attached to the wrong measurement. |
| [Tool approval](https://prinny2.github.io/demos/tool-review/?utm_source=github) | Edit the input after approval. |
| [Clinic replies · PT](https://prinny2.github.io/demos/clinic-replies/?utm_source=github) | Remove the appointment time and review three drafts. |
| [Webhook replay](https://prinny2.github.io/demos/webhook-replay/?utm_source=github) | Deliver retries out of order. |
| [Lead scoring · PT](https://prinny2.github.io/demos/lead-scoring/?utm_source=github) | Remove a contact field from a high-scoring lead. |
| [Reply review](https://prinny2.github.io/demos/reply-review/?utm_source=github) | Disable the carrier feed. |
| [Scheduling notes](https://prinny2.github.io/demos/note-check/?utm_source=github) | Change the confirmed slot. |
| [Detection threshold](https://prinny2.github.io/demos/threshold-lab/?utm_source=github) | Compare false alarms and missed detections. |
| [Intake routing](https://prinny2.github.io/demos/lead-routing/?utm_source=github) | Change the project deadline and inspect the rule. |

## Run locally

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). Each example lives under [demos](demos/). You can inspect the logic in its index.html.

## Check a change

Run `python3 -m unittest discover -s tests -v` and `node --test tests/traffic.cjs`. The offline tests check demo navigation, local assets, language declarations, heading structure, image alt attributes and accessible label references. GitHub Actions also checks JavaScript syntax on pushes to main and on pull requests.

## Privacy

The hosted pages count visible loads by broad source. Each demo counts its first control action per load. The homepage and the two Panorama pages share one counter. Their first Panorama control change counts once per page load. No form values or full referring URLs are sent to the counters. A random per-load value handles duplicate events. The analytics code honors Do Not Track, Global Privacy Control and the opt-out on the page. Local runs and links with `?test=1` are excluded. Counts describe activity, not individual people.
