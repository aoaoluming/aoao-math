// Print the fixed family phrases only. No account file or database is read.
// The pronunciation override is rendered locally, with an independent list.
import { varieties } from "../src/seed-catalog.js";
import {
  giftArrival,
  visitGreeting,
  friendWords,
} from "../src/friend-lines.js";
import {
  giftSentence,
  pickSentence,
  bouquetLine,
  also,
  including,
  helped,
} from "../src/flower-names.js";

const counts = [...Array.from({ length: 19 }, (_, i) => i + 2), 50, 100, null];
const family = (name) => [
  ...varieties.flatMap((seed) => [
    giftSentence(name, seed),
    pickSentence(name, seed),
  ]),
  ...counts.flatMap((count) => [
    bouquetLine(name, count),
    bouquetLine(name, count, false),
  ]),
  giftArrival(name),
  visitGreeting(name, true, false),
];
const prompts =
  process.argv[2] === "local"
    ? family("呦呦")
    : [
        ...family("爸爸"),
        ...family("妈妈"),
        ...varieties.flatMap((seed) => [also(seed), including(seed)]),
        ...Object.values(friendWords),
        helped,
      ];
console.log(JSON.stringify([...new Set(prompts)]));
