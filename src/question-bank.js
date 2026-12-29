import { isNewCheckpoint, isCheckpoint, hasInterlude } from "./course.js";
// A mounted game and the offline question audit use the same generator.
export function questionBank(kind, provider, extend) {
  function adventureQuestionVariants(id) {
    switch (kind) {
      case "checkpoint":
        return isNewCheckpoint(id)
          ? provider.checkpointVariants(id)
          : provider.gardenVariants();
      case "lantern":
        return extend(id, provider.variants[id]);
      case "nest":
        return extend(id, provider.nestVariants(id));
      case "track":
        return extend(id, provider.trackVariants(id));
      case "window":
        return extend(id, provider.windowVariants(id));
      case "dock":
        return extend(id, provider.dockVariants(id));
      case "courtyard":
        return extend(id, provider.courtyardVariants(id));
      case "family":
        return provider.familyVariants(id);
      case "story":
        return provider.storyMathVariants(id);
      case "bonus":
        return provider.bonusVariants(id);
      case "weekend":
        return provider.weekendVariants(id);
      case "adventure":
        return provider.parkVariants(id);
      default:
        throw Error("Unknown game");
    }
  }
  function adventureQuestions(level, previous = [], random = Math.random) {
    const all = adventureQuestionVariants(level);
    const differentVariant = all.filter(
      (qs) => qs[0].variant !== previous[0]?.variant,
    );
    const variants = differentVariant.length ? differentVariant : all;
    // Prefer a visibly different mathematical question over a new variant number.
    const prompts = (qs) => JSON.stringify(qs.map((q) => q.prompt));
    const ignored = ["id", "version", "variant", "layoutKey", "course"];
    // Moving a choice or drawing a different source card with the same picture
    // is not a new problem. Compare the original six even after several misses.
    const gate = isNewCheckpoint(level);
    if (gate) ignored.push("options", "sourceLevel");
    const content = (qs) =>
      JSON.stringify(gate ? qs.slice(0, 6) : qs, (key, value) =>
        ignored.includes(key) ? undefined : value,
      );
    const changedPrompts = variants.filter(
      (qs) => prompts(qs) !== prompts(previous),
    );
    const changedContent = variants.filter(
      (qs) => content(qs) !== content(previous),
    );
    const candidates =
      gate && changedContent.length
        ? changedContent
        : changedPrompts.length
          ? changedPrompts
          : changedContent.length
            ? changedContent
            : variants.filter((qs) => qs[0].variant !== previous[0]?.variant);
    // A new gap or a wider row can still require exactly the same move.
    // Avoid starting a replay with the same quantity when a change is available.
    const changedQuantity =
      kind === "lantern" && previous[0]
        ? candidates.filter(
            ([q]) =>
              JSON.stringify(q.answer) !== JSON.stringify(previous[0].answer),
          )
        : [];
    const available = changedQuantity.length
      ? changedQuantity
      : candidates.length
        ? candidates
        : variants;
    return available[
      Math.min(available.length - 1, Math.floor(random() * available.length))
    ];
  }

  function newAdventure(level) {
    return {
      version: 2,
      ...(kind === "family" ? { family: provider.newFamilyState() } : {}),
      ...(isCheckpoint(level) ? { garden: provider.newGardenState(level) } : {}),
      flowVersion: 3,
      ...(hasInterlude(level) ? { sideTrip: 1 } : {}),
      beat: 0,
      node: 0,
      choice: 0,
      decor: [],
      tasks: {},
      rides: 0,
      exploration: 0,
    };
  }

  return { adventureQuestions, newAdventure, adventureQuestionVariants };
}
