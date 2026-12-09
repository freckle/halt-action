import {forEachPullRequest} from './for-each-pull-request.js'

const prs = [{number: 3}, {number: 2}, {number: 1}]

test('runs one pull request at a time, in order', async () => {
  const events: string[] = []

  await forEachPullRequest(prs, async pr => {
    events.push(`start ${pr.number}`)
    await Promise.resolve()
    events.push(`end ${pr.number}`)
  })

  expect(events).toEqual(['start 3', 'end 3', 'start 2', 'end 2', 'start 1', 'end 1'])
})

test('attempts every pull request, then reports all failures', async () => {
  const seen: number[] = []

  const result = forEachPullRequest(prs, async pr => {
    seen.push(pr.number)
    if (pr.number !== 2) {
      throw new Error(`boom ${pr.number}`)
    }
  })

  await expect(result).rejects.toThrow('Failed for 2 of 3 pull requests:\n#3: boom 3\n#1: boom 1')
  expect(seen).toEqual([3, 2, 1])
})

test('does nothing for no pull requests', async () => {
  await expect(forEachPullRequest([], async () => {})).resolves.toBeUndefined()
})
