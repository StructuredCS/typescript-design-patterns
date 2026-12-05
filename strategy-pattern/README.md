# Strategy Pattern in TypeScript (When a Function Is Enough)

[![Watch: Strategy Pattern in TypeScript (When a Function Is Enough)](https://img.youtube.com/vi/ATvOFrPMGEo/maxresdefault.jpg)](https://youtu.be/ATvOFrPMGEo)

▶ **[Watch the video on YouTube](https://youtu.be/ATvOFrPMGEo)** (12 minutes)

In TypeScript, a strategy is usually just a function: `type ShippingStrategy = (order: Order) => number`.
Use a class only when the strategy has state, a dependency or a lifecycle, and even then hand out a function.
If you add operations more often than variants, keep the exhaustive `switch` instead.

## The rule of thumb

- One method → a function.
- Needs settings → a function that returns a function.
- Needs state or a lifecycle → a class, but hand out a function.
- New operations more often than new variants → keep the exhaustive switch.

## The code, step by step

Running example: shipping cost at checkout. Prices are in cents. Each step links to its place in the video.

| Step | In the video | File | Run |
|---|---|---|---|
| 1. The bug: `default: return 0` ships drones for free | [0:00](https://youtu.be/ATvOFrPMGEo?t=0) | `src/1-switch.ts` | `npm run strategy:bug` |
| 2. Exhaustive switch with `never` (good for closed sets) | [0:37](https://youtu.be/ATvOFrPMGEo?t=37) | `src/2-exhaustive.ts`, `broken/2-exhaustive-missing-drone.ts` | `npm run strategy:never` |
| 3. The textbook, Java-style Strategy (interface + classes + context) | [2:16](https://youtu.be/ATvOFrPMGEo?t=136) | `src/3-classes.ts` | — |
| 4. A one-method interface is a function type; `Record` catches the missing case | [4:02](https://youtu.be/ATvOFrPMGEo?t=242) | `src/4-functions.ts`, `broken/4-record-missing-drone.ts` | `npm run strategy:record` |
| `sort()` is the context, the comparator is the strategy | [5:53](https://youtu.be/ATvOFrPMGEo?t=353) | `src/sort-is-a-strategy.ts` | `npm run strategy:sort` |
| 5. A strategy with settings: a function that returns a function | [6:24](https://youtu.be/ATvOFrPMGEo?t=384) | `src/5-factories.ts` | — |
| Quiz answers: same-day and members stay functions | [7:25](https://youtu.be/ATvOFrPMGEo?t=445) | `src/pause-answers.ts` | — |
| 6. When a class earns its place, and the unbound-`this` trap | [8:17](https://youtu.be/ATvOFrPMGEo?t=497) | `src/6-class-behind-function.ts`, `src/6-unbound-bug.ts` | `npm run strategy:unbound`, `npm run strategy:fixed` |

The slides show the same code without `export` keywords.

## Next

**[Repository Pattern in TypeScript, With and Without It](https://youtu.be/TTfCYTVJ734)** ([code](../repository-pattern)): the same swapping idea one layer down, for where your data lives.
