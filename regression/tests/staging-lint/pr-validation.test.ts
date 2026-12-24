import { checkBlockingConditions, detectRuleChanges, extractRulesFromLabels, runInGitHubActions } from "./run-validation"

const context = {
  payload: { pull_request: { number: 42 } },
  repo: { owner: "Azure", repo: "azure-openapi-validator" },
}

function mockCore() {
  return { setFailed: jest.fn(), warning: jest.fn(), notice: jest.fn() }
}

function mockGitHub(files: { filename: string; status: string }[]) {
  return {
    paginate: jest.fn().mockResolvedValue(files),
    rest: { pulls: { listFiles: jest.fn() } },
  }
}

test("selects named rules from labels, ignoring unrelated labels and empty rule names", () => {
  expect(extractRulesFromLabels([{ name: "TEST- PostResponseCodes " }, "test-RuleTwo", "bug", "test-"])).toEqual([
    "PostResponseCodes",
    "RuleTwo",
  ])
})

test("requires test labels for a PR that modifies a rule", async () => {
  const github = mockGitHub([{ filename: "packages/rulesets/src/spectral/functions/post-response-codes.ts", status: "modified" }])
  const core = mockCore()

  await runInGitHubActions({ github, core, context })

  expect(core.setFailed).toHaveBeenCalledWith(expect.stringContaining("no test rules specified"))
  expect(github.paginate).toHaveBeenCalledWith(github.rest.pulls.listFiles, {
    owner: "Azure",
    repo: "azure-openapi-validator",
    pull_number: 42,
    per_page: 100,
  })
})

test("detects newly added native rules", async () => {
  const github = mockGitHub([{ filename: "packages/rulesets/src/native/functions/rule.ts", status: "added" }])

  await expect(detectRuleChanges(github, context)).resolves.toBe(true)
})

test("ignores deleted rules and changes to tests or docs", async () => {
  const github = mockGitHub([
    { filename: "packages/rulesets/src/spectral/az-arm.ts", status: "removed" },
    { filename: "packages/rulesets/src/spectral/test/rule-test.ts", status: "modified" },
    { filename: "README.md", status: "modified" },
  ])

  await expect(detectRuleChanges(github, context)).resolves.toBe(false)
})

test("blocks validation errors until they are acknowledged", () => {
  const core = mockCore()
  const result = { specs: 1, errors: 1, warnings: 0, commandFailures: 0 }

  checkBlockingConditions({ labels: [], core, result })
  expect(core.setFailed).toHaveBeenCalledWith(expect.stringContaining("errors-acknowledged"))

  core.setFailed.mockClear()
  checkBlockingConditions({ labels: [{ name: "errors-acknowledged" }], core, result })
  expect(core.setFailed).not.toHaveBeenCalled()
  expect(core.warning).toHaveBeenCalledWith(expect.stringContaining("errors-acknowledged"))
})

test("blocks command failures even when validation errors are acknowledged", () => {
  const core = mockCore()
  const result = { specs: 2, errors: 1, warnings: 0, commandFailures: 1 }

  checkBlockingConditions({ labels: ["errors-acknowledged"], core, result })
  expect(core.setFailed).toHaveBeenCalledWith(expect.stringContaining("1 command failure(s)"))
})
