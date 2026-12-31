<div align="center">

# I keep Angular apps young.

My portfolio is a small 3D village. Walk around, play a song, or let me look at your code.

**[Visit the village → stefankuburovic.github.io](https://stefankuburovic.github.io/)**

<a href="https://stefankuburovic.github.io/"><img src="docs/readme/village.webp" width="100%" alt="A snowy 3D village with a house, a windmill, a church on a hill, a guitar, a basketball hoop and a snowman"></a>

</div>

I'm Stefan Kuburovic, a frontend engineer from Serbia. I upgrade and modernize Angular apps. The rest of my life is in the village too: my family, my church, my guitar, and a Fantasy Premier League team that is not doing well.

> 🇷🇸 Сајт је и на српском. Језик мењаш дугметом „Српски“ у горњем десном углу.

## What you'll find

| Place | What's there |
| --- | --- |
| [**Village**](https://stefankuburovic.github.io/#village) | Who I am. Click the house, the guitar, the church or the dog. |
| [**Health Check**](https://stefankuburovic.github.io/#health) | A free review of your Angular codebase that ends with an upgrade plan. Here is [a sample (PDF)](https://stefankuburovic.github.io/ng-checkup/health-check-sample.pdf). |
| [**GitHub road**](https://stefankuburovic.github.io/#gh) | My open-source Angular tools and two apps I'm proud of. |
| [**LinkedIn road**](https://stefankuburovic.github.io/#li) | One building per job, from today back to 2012. |
| [**Songs**](https://stefankuburovic.github.io/#songs) | "Little Gold", a song I made with Suno. The lights and the village move with it. |

<table>
  <tr>
    <td width="50%"><img src="docs/readme/github-road.webp" alt="The GitHub road: a tall ng-checkup building beside a big screen running the tool"></td>
    <td width="50%"><img src="docs/readme/stage.webp" alt="The song stage with drums, coloured spotlights and a cheering crowd"></td>
  </tr>
  <tr>
    <td align="center">The GitHub road, with ng-checkup on the big screen</td>
    <td align="center">The stage at the end of the road</td>
  </tr>
</table>

### It follows the seasons

The village changes with the date on your device. In winter, Santa has crashed his sleigh into the signpost and is hiding somewhere. Find him and you get 20% off the work after the Health Check.

<table>
  <tr>
    <td width="50%"><img src="docs/readme/spring.webp" alt="The village in spring, with blossoming trees and tulips"></td>
    <td width="50%"><img src="docs/readme/summer.webp" alt="The village in summer, with green trees and a parasol"></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/readme/autumn.webp" alt="The village in autumn, with orange trees and pumpkins"></td>
    <td width="50%"><img src="docs/readme/winter.webp" alt="The village in winter, with snow and a snowman"></td>
  </tr>
</table>

## My Angular tools

| Project | What it does |
| --- | --- |
| [**ng-checkup**](https://github.com/stefankuburovic/ng-checkup) | A one-minute modernization report for any Angular codebase. See an example report [for developers](https://stefankuburovic.github.io/ng-checkup/example.html), [for a manager](https://stefankuburovic.github.io/ng-checkup/example-executive.html) or [for print](https://stefankuburovic.github.io/ng-checkup/example-print.html). |
| [**ng-signal-toast**](https://www.npmjs.com/package/ng-signal-toast) | Toast notifications. Try [the demo](https://stefankuburovic.github.io/ng-toast/). |
| [**ng-signal-select**](https://www.npmjs.com/package/ng-signal-select) | A select with search, single and multiple choice, and templates. |
| [**ng-number-field**](https://www.npmjs.com/package/ng-number-field) | Number and currency inputs that format while you type. |
| [**ng-phone-input**](https://www.npmjs.com/package/ng-phone-input) | A phone number input with a country picker and validation. |

Run ng-checkup in your Angular project:

```bash
npx ng-checkup-cli
```

It also runs in [VS Code](https://marketplace.visualstudio.com/items?itemName=stefankuburovic.ng-checkup-vscode), [WebStorm](https://github.com/stefankuburovic/ng-checkup-jetbrains), [Chrome](https://chromewebstore.google.com/detail/ng-checkup/lkhkfilggifmaojbchomekpphldfobfj) and [GitHub Actions](https://github.com/marketplace/actions/ng-checkup).

## How it's built

The site is plain HTML, CSS and JavaScript modules, with [three.js](https://threejs.org/) loaded from a CDN. It has no framework, no dependencies to install and no build step.

- **The models are code.** The houses, trees and people are built from simple shapes in JavaScript, so there are no 3D model files to download.
- **It works without 3D.** The **Text** button turns the village into an ordinary page, and browsers without WebGL get that page automatically.
- **It respects reduced motion.** If your system asks for less motion, the village doesn't move with the music.
- **Music waits for you.** The song loads only after you press play.

### Run it locally

```bash
git clone https://github.com/stefankuburovic/stefankuburovic.github.io.git
cd stefankuburovic.github.io
python3 -m http.server 8000
```

Then open <http://localhost:8000>. To see another season, add `?debug&spring`, `?debug&summer`, `?debug&autumn` or `?debug&winter` to the address.

### Change something

| File | What's in it |
| --- | --- |
| `index.html` | The page and most of its text, in English and Serbian |
| `village/data.js` | Projects, jobs and the stories in the village |
| `village/did.js` | What I did at each job |
| `village/world.js` | The scene and the camera |
| `village/season.js` | What each season looks like |
| `village/music.js` | The song and its player |

After any change in `village/`, run this before you commit:

```bash
node tools/stamp.mjs
```

It updates the version of each file in `index.html`, so browsers never mix old and new files. GitHub Pages publishes whatever is on `main`.

## Say hello

Which Angular version are you on? [Write to me](https://stefankuburovic.github.io/#contact) or find me on [LinkedIn](https://www.linkedin.com/in/stefankuburovic/), and I'll tell you what the next step up takes.
