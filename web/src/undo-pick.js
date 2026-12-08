// Which change ⌘Z undoes on a frame: the agent's newest done comment, unless
// it was itself an undo (the next ⌘Z goes on to the change before it, rather
// than putting back what was just undone), or older than one you've read and
// closed (that newest change can't be undone any more, and an older one
// mustn't be undone in its place). readUpTo: when the newest change you read
// was done (in this tab, at once), and read: marked by the helper when you read
// a newer one (in any tab, kept over a reload). null when there's nothing to
// undo.
export function changeToUndo(comments, readUpTo = 0) {
  return comments
    .filter((comment) => comment.state === 'resolved' && !comment.undo && !comment.read && (comment.resolvedAt ?? 0) > readUpTo)
    .sort((a, b) => (b.resolvedAt ?? 0) - (a.resolvedAt ?? 0) || b.n - a.n)[0] ?? null;
}
