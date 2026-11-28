function isFrame(node) {
  return ['artboard', 'frame'].includes(node.component?.toLowerCase()) || node.id === node.artboardId;
}

export async function followFrame(active, selection, getNode) {
  const { fileId, selectedNodes } = selection;
  if (active?.fileId !== fileId) active = null;
  if (!fileId || selectedNodes.length !== 1) return active;
  const [node] = selectedNodes;
  const target = (nodeId) => ({ fileId, nodeId });

  if (!isFrame(node)) return active ?? (node.artboardId ? target(node.artboardId) : null);
  if (!active || active.nodeId === node.id) return target(node.id);
  if (node.artboardId === active.nodeId) return active;

  // Nested frames are often clicked while editing a larger previewed frame.
  const seen = new Set([node.id]);
  for (let parentId = node.parentId; parentId && !seen.has(parentId);) {
    if (parentId === active.nodeId) return active;
    seen.add(parentId);
    const parent = await getNode(fileId, parentId);
    parentId = parent?.parentId;
  }
  return target(node.id);
}
