# TrackBoard

**An interactive checklist for Blackboard assignments.**

Blackboard shows when things are due, but it has no way to mark an assignment as finished. TrackBoard turns your Blackboard calendar into a checklist, so you can check off finished work and clear it from view.

## Features

- **Checklist:** check off assignments as you finish them; "Show done" brings them back.
- **Four views:** by date (Overdue, Today, Tomorrow, This week, Next week, Later), by course, a plain list, and a month calendar.
- **Course colors:** each course gets its own color, and you can change any assignment's course.
- **Your own tasks:** add study sessions or anything else that isn't on Blackboard.
- **Search and filters** by assignment or course.
- **Light and dark mode**, following your system setting.

## How to use it

1. In Blackboard, open **Calendar**, then the gear or share icon, and copy your calendar link (it ends in `.ics`).
2. Open TrackBoard, paste the link, and choose **Connect**.
3. TrackBoard refreshes from Blackboard each time you open it.

No link? Download the `.ics` file from Blackboard and upload it instead.

## Privacy

- Your checkmarks, tasks, and calendar link are saved **only in your own browser** (local storage). There are no accounts and no database.
- To refresh your calendar, TrackBoard asks a small Cloudflare Worker (`worker.js`) to fetch your Blackboard feed, because browsers block pages from reading another site's calendar directly. The worker only fetches `https` links from Blackboard hosts, only answers TrackBoard's own address, and stores and logs nothing.

## Run your own copy

1. Fork this repo and turn on **GitHub Pages** (Settings → Pages → Deploy from branch → `main`).
2. In Cloudflare, create a Worker, paste in `worker.js`, and set `ALLOWED_ORIGIN` to your Pages address.
3. In `index.html`, set `PROXY` to your Worker's address.

## Built with

HTML, CSS, and JavaScript, with no frameworks or build step.
