# CLAUDE.md

Guidance for Claude Code when working in this project.

## Project

RupalixSanskar, a wedding website.

- Repository: https://github.com/ADwivedi-afk/RupalixSanskar
- State as of 2026-12-22: `site/` holds the demo book in plain HTML, CSS and JavaScript, with no build step (see `README.md`). Hosting has not been chosen. Ask before picking a host, and record the choice here.

## Pages

- `indore-map.html`: self-contained game-style map (venue: Ashokraj Resort & Farms, Tejaji Nagar, Khandwa Road). Edit the `STOPS` list in the file to change places (real latitude/longitude in `at:`), text and photos. Directions are true; distances are compressed. Photos are embedded in the `PHOTOS` block. No build step needed.

## Getting started

```
git clone https://github.com/ADwivedi-afk/RupalixSanskar.git
cd RupalixSanskar
claude
```

Claude Code reads this file automatically when started in the project folder.

## Working together

- Pull the latest `main` before starting.
- Work on a branch (`feature/<short-name>`) and open a pull request. Don't push straight to `main`.
- Keep each pull request to one change.
- Don't commit secrets or guests' personal details (phone numbers, addresses, RSVP data).
- When you add a tool, command or folder convention, update this file in the same pull request.

## Design references

These images were collected for the site's look. They may not be in the repo yet.

| File | Shows |
| --- | --- |
| `017ed99f17cdf22b3a7eb822b6f39970.jpg` | Haldi card: hanging parasols, marigolds, greenery |
| `696b57bf9597753e0b6fcfc005cfd1d2.jpg` | Portrait background: trailing flowers, banana leaves, brass pots |
| `c3eb57166905e571306c23bc8554a869.jpg` | Palace gateway with pink door, watermarked by its artist |
| `download.png` | Flower arrangement on wooden stools with a brass elephant |
| `fc419072acbc993163ec7e88a8677609.jpg` | Banana tree illustration |

Visual direction suggested by these: soft cream backgrounds, leaf greens, marigold orange, pink accents, traditional Indian motifs.

Check that we have permission to use an image before publishing it on the site, especially the watermarked one.
