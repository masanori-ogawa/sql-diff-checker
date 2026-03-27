/**
 * CloudWatch やログからコピーした SQL に混入する不可視文字を除去する。
 * U+2060 WORD JOINER など、表示上はバックティックのように見えるケースがある。
 */
export function sanitizeSql(text: string): string {
  return text.replace(
    /[\u200B-\u200D\uFEFF\u2060-\u2064\u2066-\u2069\u00AD]/g,
    '',
  )
}
