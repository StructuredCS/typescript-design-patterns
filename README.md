# Design Patterns in TypeScript

[![CI](https://github.com/StructuredCS/typescript-design-patterns/actions/workflows/ci.yml/badge.svg)](https://github.com/StructuredCS/typescript-design-patterns/actions/workflows/ci.yml)

Code for the [StructuredCS](https://www.youtube.com/@StructuredCS) videos on software design in TypeScript.
Each folder goes with one video and stands on its own: watch the video, then run the code.

| Video | The point in one line | Code |
|---|---|---|
| ▶ [Strategy Pattern in TypeScript (When a Function Is Enough)](https://youtu.be/ATvOFrPMGEo) | In TypeScript, a strategy is usually just a function. | [`strategy-pattern/`](strategy-pattern) |
| ▶ [Repository Pattern in TypeScript, With and Without It](https://youtu.be/TTfCYTVJ734) | Put a repository where your code depends on rules about the data, not around every table. | [`repository-pattern/`](repository-pattern) |
| ▶ [N+1 Query Problem in TypeScript (Count the Round Trips)](https://youtu.be/dQlHtahz5aM) | Count round trips, not queries: fix the loop when every query crosses a network and N grows. | [`n-plus-one-query-problem/`](n-plus-one-query-problem) |

New videos are added here as they come out.

## Run the code

Needs Node 22.13 or later (the built-in `node:sqlite` module works without a flag from 22.13; the CI runs Node 24).

```bash
npm install
npm run typecheck   # everything in */src and */test compiles
npm test            # node:test via tsx
npm run check:examples  # every demo from the videos still behaves as shown
```

Files in `*/broken/` are meant to fail (they show the compiler errors from the videos) and have their own npm scripts. CI runs all of the above on every push.

By [Qiang Hao](https://qhao.info/), author of [*Grokking Relational Database Design*](https://mng.bz/PRER).

Licensed under the [MIT License](LICENSE).
