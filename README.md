# Nash OS

My portfolio, built like a Mac desktop on a computer and an iPhone home screen on a phone.

**Live:** https://nashworkos.vercel.app

## Update the content

The words and numbers inside the windows are in one file: `src/data/portfolio.ts`. Change them once and every window, and search, updates.

The PDF that visitors download is `public/Nash-Dodti-Resume.pdf`. Replace it with your own, or make it again from the Resume window with `scripts/make-resume-pdf.py`.

## Things to try

- **On a phone:** swipe up from the bar at the bottom to go home, swipe right to go back, pull down on the home screen to search.
- **On a computer:** press ⌘K or Ctrl K to search, drag a window to the side of the screen, minimize it into the dock, or type `help` in the Contact window.
- **Share one page:** add `#resume`, `#experience`, `#projects`, `#about` or `#contact` to the address. `#projects/food` opens one project.

## Run it on your computer

You need Node.js.

```sh
npm install
npm run dev
```

Other commands: `npm run build`, `npm test`, `npm run lint`.

Built with React, TypeScript, Tailwind CSS and Framer Motion.
