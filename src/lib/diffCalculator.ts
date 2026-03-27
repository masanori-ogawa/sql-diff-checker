import { diffLines, diffWords } from 'diff'

export type LineSide = 'same' | 'del' | 'add' | 'chg'

export interface SideBySideRow {
  left: {
    text: string
    lineNum: number | null
    side: LineSide
  } | null
  right: {
    text: string
    lineNum: number | null
    side: LineSide
  } | null
  /** 隣接する removed+added を行単位で対応付けた行のとき true（行内単語 diff 用） */
  useWordDiff: boolean
}

function splitLines(value: string): string[] {
  if (value === '') {
    return []
  }
  const lines = value.split('\n')
  if (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop()
  }
  return lines
}

/**
 * diffLines の結果から、左右並びの行リストを構築する。
 * 連続する removed と added は行数が揃う範囲で対応付け、useWordDiff を付与する。
 */
export function buildSideBySideRows(oldText: string, newText: string): SideBySideRow[] {
  const parts = diffLines(oldText, newText)
  const rows: SideBySideRow[] = []
  let leftNum = 1
  let rightNum = 1
  let removedBuffer: string[] = []

  const flushRemovedOnly = () => {
    for (const line of removedBuffer) {
      rows.push({
        left: { text: line, lineNum: leftNum++, side: 'del' },
        right: null,
        useWordDiff: false,
      })
    }
    removedBuffer = []
  }

  const pairRemovedAndAdded = (addedLines: string[]) => {
    const leftLines = removedBuffer
    removedBuffer = []
    const max = Math.max(leftLines.length, addedLines.length)
    for (let i = 0; i < max; i++) {
      const L = leftLines[i]
      const R = addedLines[i]
      if (L !== undefined && R !== undefined) {
        if (L === R) {
          rows.push({
            left: { text: L, lineNum: leftNum++, side: 'same' },
            right: { text: R, lineNum: rightNum++, side: 'same' },
            useWordDiff: false,
          })
        } else {
          rows.push({
            left: { text: L, lineNum: leftNum++, side: 'chg' },
            right: { text: R, lineNum: rightNum++, side: 'chg' },
            useWordDiff: true,
          })
        }
      } else if (L !== undefined) {
        rows.push({
          left: { text: L, lineNum: leftNum++, side: 'del' },
          right: null,
          useWordDiff: false,
        })
      } else if (R !== undefined) {
        rows.push({
          left: null,
          right: { text: R, lineNum: rightNum++, side: 'add' },
          useWordDiff: false,
        })
      }
    }
  }

  for (const part of parts) {
    const lines = splitLines(part.value)
    if (part.removed) {
      removedBuffer.push(...lines)
      continue
    }
    if (part.added) {
      pairRemovedAndAdded(lines)
      continue
    }
    flushRemovedOnly()
    for (const line of lines) {
      rows.push({
        left: { text: line, lineNum: leftNum++, side: 'same' },
        right: { text: line, lineNum: rightNum++, side: 'same' },
        useWordDiff: false,
      })
    }
  }
  flushRemovedOnly()

  return rows
}

export type WordPartKind = 'same' | 'del' | 'add'

export interface WordPart {
  text: string
  kind: WordPartKind
}

/** 行内単語レベル diff（左パネル用: 削除を強調、右パネル用: 追加を強調） */
export function buildWordDiffParts(left: string, right: string): {
  leftParts: WordPart[]
  rightParts: WordPart[]
} {
  const changes = diffWords(left, right)
  const leftParts: WordPart[] = []
  const rightParts: WordPart[] = []
  for (const ch of changes) {
    if (ch.added) {
      rightParts.push({ text: ch.value, kind: 'add' })
    } else if (ch.removed) {
      leftParts.push({ text: ch.value, kind: 'del' })
    } else {
      leftParts.push({ text: ch.value, kind: 'same' })
      rightParts.push({ text: ch.value, kind: 'same' })
    }
  }
  return { leftParts, rightParts }
}
