## Naming conventions

The following naming conventions are used for files and data in the project:

- **Files and folders** use *kebab-case*.
- **True constants** use *UPPER_SNAKE_CASE*.
- **Ordinary constants** use *camelCase*.
- **Variables and properties** use *camelCase*.
- **Functions and methods** use *camelCase*.
- **Classes** use *PascalCase*.
- **Interfaces** use *PascalCase*.
- **Type aliases** use *PascalCase*.
- **Booleans** start with *is*, *has*, *can*, or *should*.

* **Public entry points** end with *.entry.ts*.
* **Test files** end with *.test.ts*, preceded by the tested module's name.

True constants are fixed, broadly applicable values with a well-established meaning. Ordinary constants are values declared with const that are local to a particular implementation or context.

## File Import Conventions

A module may import another module if at least one condition holds:

1. **Public Hierarchy Package** — The target is the entry point of a sibling or descendant package.
2. **Internal Implementation** — The target is an implementation module belonging to the same package.
3. **Global** — The target is a top-level global or sub-directory module.
4. **Module Test** — The module is a test module for the target.

The following restrictions apply:

1. **No Circular Dependencies** — Circular dependencies between packages are forbidden.
2. **Foundation Isolation** — Foundational modules may not import non-foundational modules.