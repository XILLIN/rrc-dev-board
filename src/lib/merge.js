// ============================================================================
// 3-Way Board Conflict Merge Engine (Lossless Concurrent Editing)
// Merges base (last synced server snapshot), local (user's unsaved edits),
// and remote (teammate's latest version from Supabase) at card & field level.
// ============================================================================

function stableStringify(val) {
  return JSON.stringify(val ?? null);
}

function deepCopy(val) {
  return JSON.parse(JSON.stringify(val));
}

function mergeChecklists(baseList = [], localList = [], remoteList = []) {
  const baseMap = new Map(baseList.map((i) => [i.id, i]));
  const localMap = new Map(localList.map((i) => [i.id, i]));
  const remoteMap = new Map(remoteList.map((i) => [i.id, i]));

  const result = [];
  const seen = new Set();

  // Start from remote order, resolving edits/deletes against base
  for (const rItem of remoteList) {
    seen.add(rItem.id);
    const bItem = baseMap.get(rItem.id);
    const lItem = localMap.get(rItem.id);

    if (!lItem) {
      // Deleted locally: honor deletion only if remote did not change it
      if (bItem && stableStringify(bItem) === stableStringify(rItem)) continue;
      result.push(deepCopy(rItem));
      continue;
    }

    const localChanged = !bItem || stableStringify(bItem) !== stableStringify(lItem);
    const remoteChanged = !bItem || stableStringify(bItem) !== stableStringify(rItem);

    if (localChanged && !remoteChanged) {
      result.push(deepCopy(lItem));
    } else if (!localChanged && remoteChanged) {
      result.push(deepCopy(rItem));
    } else if (localChanged && remoteChanged) {
      result.push({
        ...deepCopy(rItem),
        text: lItem.text !== bItem?.text ? lItem.text : rItem.text,
        done: lItem.done !== bItem?.done ? lItem.done : rItem.done
      });
    } else {
      result.push(deepCopy(rItem));
    }
  }

  // Append newly added local checklist items
  for (const lItem of localList) {
    if (seen.has(lItem.id)) continue;
    if (!baseMap.has(lItem.id)) {
      result.push(deepCopy(lItem));
    }
  }

  return result;
}

function mergeSingleCard(baseCard, localCard, remoteCard) {
  const merged = deepCopy(remoteCard);
  const scalarFields = [
    'columnId',
    'title',
    'description',
    'feedback',
    'groupTag',
    'reviewStatus',
    'createdById',
    'color',
    'category',
    'reference',
    'image',
    'priority',
    'dueDate',
    'pinned',
    'updatedAt'
  ];

  for (const field of scalarFields) {
    const bVal = baseCard?.[field];
    const lVal = localCard?.[field];
    const rVal = remoteCard?.[field];
    const localChanged = stableStringify(bVal) !== stableStringify(lVal);
    const remoteChanged = stableStringify(bVal) !== stableStringify(rVal);

    if (localChanged && !remoteChanged) {
      merged[field] = deepCopy(lVal);
    } else if (localChanged && remoteChanged) {
      // Both edited same field: preserve local user's explicit latest edit
      merged[field] = deepCopy(lVal);
    }
  }

  // Merge assignees
  const bAss = baseCard?.assignees || [];
  const lAss = localCard?.assignees || [];
  const rAss = remoteCard?.assignees || [];
  const localAssChanged = stableStringify(bAss) !== stableStringify(lAss);
  const remoteAssChanged = stableStringify(bAss) !== stableStringify(rAss);
  if (localAssChanged && !remoteAssChanged) {
    merged.assignees = deepCopy(lAss);
  } else if (localAssChanged && remoteAssChanged) {
    // Union of both if both added different members
    merged.assignees = Array.from(new Set([...rAss, ...lAss]));
  }

  // Merge votes (peer upvotes / reactions)
  const bVotes = baseCard?.votes || [];
  const lVotes = localCard?.votes || [];
  const rVotes = remoteCard?.votes || [];
  const localVotesChanged = stableStringify(bVotes) !== stableStringify(lVotes);
  const remoteVotesChanged = stableStringify(bVotes) !== stableStringify(rVotes);
  if (localVotesChanged && !remoteVotesChanged) {
    merged.votes = deepCopy(lVotes);
  } else if (localVotesChanged && remoteVotesChanged) {
    const baseSet = new Set(bVotes);
    const localSet = new Set(lVotes);
    const resultSet = new Set(rVotes);
    for (const id of localSet) {
      if (!baseSet.has(id)) resultSet.add(id);
    }
    for (const id of baseSet) {
      if (!localSet.has(id)) resultSet.delete(id);
    }
    merged.votes = Array.from(resultSet);
  }

  // Merge checklist items cleanly by ID
  merged.checklist = mergeChecklists(
    baseCard?.checklist || [],
    localCard?.checklist || [],
    remoteCard?.checklist || []
  );

  return merged;
}

function mergeColumns(baseCols = [], localCols = [], remoteCols = []) {
  const baseMap = new Map(baseCols.map((c) => [c.id, c]));
  const localMap = new Map(localCols.map((c) => [c.id, c]));

  const merged = [];
  const seen = new Set();

  for (const rCol of remoteCols) {
    seen.add(rCol.id);
    const bCol = baseMap.get(rCol.id);
    const lCol = localMap.get(rCol.id);

    if (!lCol) {
      if (bCol && stableStringify(bCol) === stableStringify(rCol)) continue;
      merged.push(deepCopy(rCol));
      continue;
    }

    const localChanged = !bCol || stableStringify(bCol) !== stableStringify(lCol);
    const remoteChanged = !bCol || stableStringify(bCol) !== stableStringify(rCol);

    if (localChanged && !remoteChanged) {
      merged.push(deepCopy(lCol));
    } else if (!localChanged && remoteChanged) {
      merged.push(deepCopy(rCol));
    } else {
      merged.push({
        ...deepCopy(rCol),
        title: lCol.title !== bCol?.title ? lCol.title : rCol.title,
        emoji: lCol.emoji !== bCol?.emoji ? lCol.emoji : rCol.emoji,
        accent: lCol.accent !== bCol?.accent ? lCol.accent : rCol.accent
      });
    }
  }

  for (const lCol of localCols) {
    if (seen.has(lCol.id)) continue;
    if (!baseMap.has(lCol.id)) {
      merged.push(deepCopy(lCol));
    }
  }

  // Guarantee at least 1 column always exists
  if (merged.length === 0 && remoteCols.length > 0) {
    return deepCopy(remoteCols);
  }
  return merged;
}

function mergeCards(baseCards = [], localCards = [], remoteCards = [], validColIds = new Set(), fallbackColId = '') {
  const baseMap = new Map(baseCards.map((c) => [c.id, c]));
  const localMap = new Map(localCards.map((c) => [c.id, c]));

  const merged = [];
  const seen = new Set();

  // 1) Process every card present in remote
  for (const rCard of remoteCards) {
    seen.add(rCard.id);
    const bCard = baseMap.get(rCard.id);
    const lCard = localMap.get(rCard.id);

    if (!lCard) {
      // Card was deleted locally: honor deletion only if remote didn't touch it
      if (bCard && stableStringify(bCard) === stableStringify(rCard)) continue;
      merged.push(deepCopy(rCard));
      continue;
    }

    const localChanged = !bCard || stableStringify(bCard) !== stableStringify(lCard);
    const remoteChanged = !bCard || stableStringify(bCard) !== stableStringify(rCard);

    if (!localChanged) {
      merged.push(deepCopy(rCard));
    } else if (!remoteChanged) {
      merged.push(deepCopy(lCard));
    } else {
      merged.push(mergeSingleCard(bCard, lCard, rCard));
    }
  }

  // 2) Preserve cards added or edited locally that are absent from remote
  for (const lCard of localCards) {
    if (seen.has(lCard.id)) continue;
    const bCard = baseMap.get(lCard.id);
    if (!bCard) {
      // Brand new local card
      merged.push(deepCopy(lCard));
    } else if (stableStringify(bCard) !== stableStringify(lCard)) {
      // Deleted remotely, but edited locally -> keep local edit so work isn't lost
      merged.push(deepCopy(lCard));
    }
  }

  // 3) Ensure every card points to an existing column
  if (fallbackColId) {
    for (const c of merged) {
      if (!validColIds.has(c.columnId)) c.columnId = fallbackColId;
    }
  }

  return merged;
}

function mergeClassroom(baseCls = {}, localCls = {}, remoteCls = {}) {
  const b = baseCls || {};
  const l = localCls || {};
  const r = remoteCls || {};
  const merged = deepCopy(r);

  for (const key of ['studentSafeMode', 'anonymousMode', 'timer']) {
    const localChanged = stableStringify(b[key]) !== stableStringify(l[key]);
    const remoteChanged = stableStringify(b[key]) !== stableStringify(r[key]);
    if (localChanged && !remoteChanged) {
      merged[key] = deepCopy(l[key]);
    } else if (localChanged && remoteChanged) {
      merged[key] = deepCopy(l[key]);
    }
  }

  // Merge pulse metadata + per-user responses without losing concurrent student votes!
  const bPulse = b.pulse || {};
  const lPulse = l.pulse || {};
  const rPulse = r.pulse || {};
  const mergedPulse = deepCopy(rPulse);

  for (const pk of ['active', 'question', 'resetToken']) {
    const lc = stableStringify(bPulse[pk]) !== stableStringify(lPulse[pk]);
    const rc = stableStringify(bPulse[pk]) !== stableStringify(rPulse[pk]);
    if (lc && !rc) mergedPulse[pk] = deepCopy(lPulse[pk]);
    else if (lc && rc) mergedPulse[pk] = deepCopy(lPulse[pk]);
  }

  // If resetToken changed on either side, start responses fresh from the resetting side
  if (mergedPulse.resetToken !== bPulse.resetToken) {
    if (lPulse.resetToken === mergedPulse.resetToken && rPulse.resetToken !== mergedPulse.resetToken) {
      mergedPulse.responses = deepCopy(lPulse.responses || {});
    } else if (rPulse.resetToken === mergedPulse.resetToken && lPulse.resetToken !== mergedPulse.resetToken) {
      mergedPulse.responses = deepCopy(rPulse.responses || {});
    } else {
      mergedPulse.responses = { ...(rPulse.responses || {}), ...(lPulse.responses || {}) };
    }
  } else {
    const bResp = bPulse.responses || {};
    const lResp = lPulse.responses || {};
    const rResp = rPulse.responses || {};
    const combined = { ...rResp };
    const allKeys = new Set([...Object.keys(bResp), ...Object.keys(lResp)]);
    for (const uid of allKeys) {
      if (lResp[uid] !== bResp[uid]) {
        if (lResp[uid] === undefined) delete combined[uid];
        else combined[uid] = lResp[uid];
      }
    }
    mergedPulse.responses = combined;
  }

  merged.pulse = mergedPulse;
  return merged;
}

export function extractBoardSnapshot(board) {
  return deepCopy({
    title: board?.title || '',
    subtitle: board?.subtitle || '',
    icon: board?.icon || '📌',
    themeId: board?.themeId || 'liquid-aurora',
    useMemberTabs: board?.useMemberTabs !== false,
    columns: Array.isArray(board?.columns) ? board.columns : [],
    cards: Array.isArray(board?.cards) ? board.cards : [],
    classroom: board?.classroom || {}
  });
}

export function mergeBoardConflict(baseSnapshot, localBoard, remoteBoard) {
  const base = baseSnapshot || extractBoardSnapshot(remoteBoard);
  const local = extractBoardSnapshot(localBoard);
  const remote = extractBoardSnapshot(remoteBoard);

  const metaFields = ['title', 'subtitle', 'icon', 'themeId', 'useMemberTabs'];
  const mergedMeta = {};
  for (const f of metaFields) {
    const localChanged = stableStringify(base[f]) !== stableStringify(local[f]);
    const remoteChanged = stableStringify(base[f]) !== stableStringify(remote[f]);
    mergedMeta[f] = localChanged && !remoteChanged ? local[f] : localChanged && remoteChanged ? local[f] : remote[f];
  }

  const columns = mergeColumns(base.columns, local.columns, remote.columns);
  const validColIds = new Set(columns.map((c) => c.id));
  const fallbackColId = columns[0]?.id || '';
  const cards = mergeCards(base.cards, local.cards, remote.cards, validColIds, fallbackColId);
  const classroom = mergeClassroom(base.classroom, local.classroom, remote.classroom);

  const merged = {
    ...mergedMeta,
    columns,
    cards,
    classroom
  };

  const differsFromRemote = stableStringify(merged) !== stableStringify(remote);
  return { merged, differsFromRemote };
}
