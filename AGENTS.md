# Repository instructions

## UI changes

After a user interface improvement or fix, automatically complete the following
without asking for separate approval, unless the user says otherwise:

1. Format the changed code and run the relevant checks, including compilation.
2. Commit the task's changes and push the current branch to its remote.
3. Run `pnpm run deploy` and wait for the deployment and application restart.
4. Tell the user the deployment result and ask them to test the change.

Do not include unrelated working-tree changes unless the user asks for them.
If verification, the push, or deployment fails, report the failure rather than
claiming success. The deploy command tails logs after deployment; stop the log
tail once deployment and application startup are confirmed.
