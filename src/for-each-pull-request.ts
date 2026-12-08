/**
 * Run `fn` on each pull request, one at a time.
 *
 * Every pull request is attempted even if an earlier one fails; if any
 * failed, throws one error listing them all.
 */
export async function forEachPullRequest<T extends {number: number}>(
  pullRequests: T[],
  fn: (pullRequest: T) => Promise<void>
): Promise<void> {
  const failures: string[] = []

  for (const pullRequest of pullRequests) {
    try {
      await fn(pullRequest)
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      failures.push(`#${pullRequest.number}: ${reason}`)
    }
  }

  if (failures.length > 0) {
    throw new Error(
      `Failed for ${failures.length} of ${pullRequests.length} pull requests:\n${failures.join('\n')}`
    )
  }
}
