import { createGenerator, type Generator } from "fumadocs-typescript";

const KEEP_DOM_PROPS = new Set(["disabled"]);

function createFilteredGenerator(): Generator {
  const base = createGenerator();

  return {
    ...base,
    async generateTypeTable(props, options) {
      const skippedNames = new Set<string>();
      const userTransform = options?.transform;

      const docs = await base.generateTypeTable(props, {
        ...options,
        transform(entry, propertyType, propertySymbol) {
          const decls =
            (propertySymbol.declarations as unknown as
              | readonly { path?: string }[]
              | undefined) ?? [];
          const isOnlyReactDomProp =
            decls.length > 0 &&
            decls.every((d) => (d.path ?? "").includes("/@types/react/"));

          if (isOnlyReactDomProp && !KEEP_DOM_PROPS.has(entry.name)) {
            skippedNames.add(entry.name);
          }

          userTransform?.call(this, entry, propertyType, propertySymbol);
        },
      });

      return docs.map((doc) => ({
        ...doc,
        entries: doc.entries.filter((entry) => !skippedNames.has(entry.name)),
      }));
    },
  };
}

export const typeGenerator = createFilteredGenerator();
