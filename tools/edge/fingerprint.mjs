// Отпечаток исходников функции verify-battle: FNV-1a по путям и текстам файлов (одинаково в сборке и в тесте).
export function fingerprint(files) {
  let h = 0x811c9dc5;
  for (const [p, text] of files) {
    const s = p + '\n' + text.replace(/\r\n/g, '\n') + '\n';
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
  }
  return h.toString(16).padStart(8, '0');
}
