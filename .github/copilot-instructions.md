# GitHub Copilot Instructions for azure-openapi-validator

## Project Overview

This is `azure-openapi-validator` (aka `LintDiff`), a linter for Azure OpenAPI specifications. It is an extension of AutoRest and supports Spectral lint rule format. The repository contains automated linter rules that apply to API specs in the azure-rest-api-specs repository.

## Architecture

This is a pnpm workspace monorepo with the following main packages:

- `packages/azure-openapi-validator/core` - Core functionality (`@microsoft.azure/openapi-validator-core`)
- `packages/azure-openapi-validator/autorest` - AutoRest extension (`@microsoft.azure/openapi-validator`)
- `packages/rulesets` - Ruleset implementations (`@microsoft.azure/openapi-validator-rulesets`)
  - `src/spectral/` - Spectral format rules
  - `src/native/` - Native TypeScript rules
- `regression` - Regression tests

## Build and Test Commands

### Prerequisites
- Node.js >= 20.17.0 for building the repository (individual packages may support earlier versions)
- pnpm at the version pinned in the root `package.json` `packageManager` field (`npm install -g pnpm@<version>`)

### Essential Commands

**Build:**
```bash
pnpm install   # Install dependencies
pnpm build     # Build all projects
```

**Test:**
```bash
pnpm test                                                    # Run all tests
npx jest --config packages/rulesets/jest.native.config.js  # Native tests only (in packages/rulesets)
npx jest --config packages/rulesets/jest.config.js         # Spectral tests only (in packages/rulesets)
```

**Lint:**
```bash
pnpm lint      # Run linter on all projects
pnpm lint:fix  # Auto-fix linting issues
```

**Other:**
```bash
pnpm regen-ruleindex   # Regenerate docs/rules.md after rule changes
pnpm regression-test   # Run regression tests
pnpm run pack:all      # Pack the publishable packages
```

## Development Workflow

### Before Submitting a PR
1. Ensure branch is based on up-to-date `main`
2. Run `pnpm install`, `pnpm build`, `pnpm lint` and `pnpm test`
3. If adding/modifying rules, run `pnpm regen-ruleindex` to update `docs/rules.md`
4. Add changelog entries under `## Unreleased` in the `CHANGELOG.md` of each changed package
5. For significant changes, manually update `changelog.md`

### Adding New Linter Rules
1. Add the new rule with appropriate severity and documentation
2. Add a label to your PR in the format `test-<RuleName>` to trigger the staging-lint check pipeline
3. Verify the rule works correctly by checking the staging-lint check results
4. Iterate on the rule based on validation results until it works as expected
5. Once the PR is merged, the rule is automatically deployed and released

## Coding Conventions

### TypeScript
- Target: ES2019
- Module: CommonJS
- Strict null checks enabled
- No implicit any
- Import helpers from tslib (set `noEmitHelpers: true`, `importHelpers: true`)

### Code Style
- **Prettier** configured as auto-formatter
  - No semicolons (`semi: false`)
  - Print width: 140 characters
- **ESLint** enforced - all projects must pass `pnpm lint` with `--max-warnings=0`
- Use existing libraries when possible
- Prefer clear, descriptive variable names

### Null Safety Pattern
**Important:** After calling `Workspace.resolveRef()`, always check both `!source` and `!source.value` since the function's return type is `EnhancedSchema | undefined`, and the value property can be undefined when the $ref target doesn't exist.

Example:
```typescript
const source = Workspace.resolveRef(enhancedSchema, inventory)
if (!source || !source.value) {
  // Handle undefined case
  return
}
// Safe to use source.value
```

### Rule Properties
When writing validation rules:
- Provide clear error messages
- Include documentation links
- Set appropriate severity (error/warning/info)
- Follow existing rule patterns in `packages/rulesets/src/`

## Testing

- Jest is used for testing
- Spectral tests are in `packages/rulesets/src/spectral/test/`
- Native tests are in `packages/rulesets/src/native/tests/` and match `*-test(s).ts`
- Coverage threshold: ≥80% statement coverage for `src/spectral/functions/*.ts`
- Native tests use `jest.native.config.js`
- Spectral tests use `jest.config.js`

## Common Tasks

### Testing Rules with Staging-Lint Check
The `.github/workflows/staging-lint-checks.yaml` workflow allows you to test specific rules:
- Add a label to your PR in format `test-<RuleName>` (e.g., `test-ProvisioningStateSpecifiedForLROPut`)
- You can also specify rules in the PR body: `rules: RuleName1, RuleName2`
- The workflow runs selected rules against a subset of Azure REST API specs
- Check the workflow results and linter-findings artifact to validate rule behavior

### Running Locally from Source
See CONTRIBUTING.md section "How to run LintDiff locally from source"

### Setting Rule to Staging Only (Legacy)
The `stagingOnly: true` property in Spectral rules still exists but the deployment process has evolved. For new rules, use the staging-lint check workflow (above) to validate before production deployment. See CONTRIBUTING.md section "How to set a Spectral rule to run only in staging" for details on the stagingOnly property.

### Regenerating Rules Documentation
```bash
pnpm regen-ruleindex
```
This updates `docs/rules.md` with the current rules index.

### Reproducing LintDiff Failures
Follow instructions in CONTRIBUTING.md under "How to locally reproduce a LintDiff failure"

## Important Files

- `pnpm-workspace.yaml` - Workspace projects and pnpm settings (overrides, supply-chain policy)
- `package.json` - Root scripts and pinned pnpm version
- `docs/rules.md` - Generated index of all rules (regenerate with `pnpm regen-ruleindex`)
- `CONTRIBUTING.md` - Detailed contribution guidelines (41KB+)
- `changelog.md` - Project changelog

## Documentation

All rules should have documentation in `docs/` directory. When adding a new rule, create a corresponding `.md` file in `docs/` with:
- Rule description
- Examples of violations
- Examples of correct usage
- Links to relevant Azure API guidelines

## Dependencies

- pnpm version is pinned in the root `package.json` `packageManager` field
- Strict peer dependencies enabled
- Node.js >= 20.17.0 required for the repository (individual packages may support earlier versions)

## Deployment

Changes merge to `main` deploy to staging LintDiff. For production deployment:
1. Create release PR with changelog
2. Tag release
3. Build and publish to npm
4. Verify deployment using CloudMine/Kusto queries

See CONTRIBUTING.md "How to deploy your changes" for detailed instructions.
