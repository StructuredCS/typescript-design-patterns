# Design Patterns in TypeScript

Code for the [StructuredCS](https://www.youtube.com/@StructuredCS) videos on software design in TypeScript.
Each folder goes with one video and stands on its own: watch the video, then run the code.

| Video | The point in one line | Code |
|---|---|---|
| ▶ [Strategy Pattern in TypeScript (When a Function Is Enough)](https://youtu.be/eWKE1wTtan4) | In TypeScript, a strategy is usually just a function. | [`strategy-pattern/`](strategy-pattern) |

New videos are added here as they come out.

## Run the code

```bash
npm install
npm run typecheck   # everything in */src and */test compiles
npm test            # node:test via tsx
```

Files in `*/broken/` are meant to fail (they show the compiler errors from the videos) and have their own npm scripts.

By [Qiang Hao](https://qhao.info/), author of [*Grokking Relational Database Design*](https://mng.bz/PRER).
