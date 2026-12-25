# My homepage

**[prakhar0517.github.io](https://prakhar0517.github.io/)**

[![Prakhar Sharma, next to a glowing globe made of threads and points](share.jpg)](https://prakhar0517.github.io/)

The globe is real data. Every thread is an AI agent from one of the three games I made, and every point is something it said or did: 55 agents and 647 messages and actions. Point at one to read it.

Things to try:

- [Find the impostor](https://prakhar0517.github.io/#impostor) in five real conversations between AI agents
- Investigate a suspicious Windows image with two checks, the way my ImageOps agent has to
- Ship an image to 25 session hosts, break it, and roll it back with one line
- Open the terminal with the backtick key and run `terraform destroy`

## Where the data comes from

The messages, numbers and transcripts come straight from the public logs of [Parallel Earth](https://github.com/Prakhar0517/parallel-earths), [Radio Silence](https://github.com/Prakhar0517/radio-silence) and [Is That You?](https://github.com/Prakhar0517/is-that-you). The pipeline and the failures come from [avd-lab-azure](https://github.com/Prakhar0517/avd-lab-azure). The ImageOps cases and the image versions are made up, and the page says so.

## How it's built

The page is one HTML file with no framework, no cookies, no tracking and nothing loaded from other sites. The globe is plain WebGL. To change it, edit the files in `src` and run:

```
npm install
npm run build
```

## Licence

The code is under the [MIT licence](LICENSE). The fonts, Bricolage Grotesque and Cascadia Mono, are under the [SIL Open Font License](LICENSE-fonts.txt).
