import katex from 'katex';

/**
 * 仅允许站内受信任的 \htmlData 与 \htmlClass 命令，严禁任意 HTML/URL 注入。
 */
export function renderLivingLatex(latex: string, displayMode = true): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: (context) =>
        context.command === '\\htmlData' || context.command === '\\htmlClass'
    });
  } catch {
    return latex;
  }
}
