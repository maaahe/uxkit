// Turns a worksheet Markdown template into an accessible, fillable form (HTML string).
// Conventions in content/worksheets/*.md:
//   "## Heading" followed by "…"         -> labelled textarea (an italic line in between becomes the hint)
//   "[placeholder]" and "______" inline  -> inline text input
//   "☐" / "○" inline or in table cells   -> radio choices (checkbox when alone)
//   empty table cells                     -> editable cells, with an "Add row" control
//   "Answer − 1 =" style cells            -> text plus a small input
import { marked, type Tokens, type Token } from 'marked';
import { rewriteLinks } from './content';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attr = esc;
const inline = (s: string) => rewriteLinks(marked.parseInline(s, { async: false }) as string);
const plain = (s: string) =>
  s.replace(/\*\*|__/g, '').replace(/^_|_$/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();

export interface RenderedWorksheet {
  html: string;
  attribution: string[];
  fieldCount: number;
}

export function renderWorksheet(body: string, slug: string): RenderedWorksheet {
  // Keep only the template part: after the preview image, before the source footer.
  let src = body.split(/\n---\n_Source/)[0];
  const img = src.search(/^!\[[^\]]*\]\(previews\/[^)]+\)\s*$/m);
  if (img >= 0) src = src.slice(src.indexOf('\n', img) + 1);

  let uid = 0;
  const id = () => `${slug}-f${++uid}`;
  let group = 0;
  const out: string[] = [];
  const attribution: string[] = [];
  let lastHeading = '';
  let pendingHint = '';
  let fieldCount = 0;

  // Inline sentinels so markdown parsing doesn't eat blanks.
  const S_BLANK = '\u0001';
  const S_OPEN = '\u0002';
  const S_CLOSE = '\u0003';

  function inlineControls(text: string, label: string): string {
    let t = text
      .replace(/_{3,}/g, S_BLANK)
      .replace(/\[([^\]\n]+)\](?!\()/g, (_m, p) => `${S_OPEN}${p}${S_CLOSE}`);
    let html = inline(t);
    html = html.replace(new RegExp(`${S_OPEN}([^${S_CLOSE}]+)${S_CLOSE}`, 'g'), (_m, ph) => {
      fieldCount++;
      const p = plain(ph);
      return `<input type="text" class="blank" id="${id()}" placeholder="${attr(p)}" aria-label="${attr(p)}" style="--chars:${Math.max(8, Math.min(p.length + 2, 34))}">`;
    });
    html = html.replace(new RegExp(S_BLANK, 'g'), () => {
      fieldCount++;
      return `<input type="text" class="blank short" id="${id()}" aria-label="${attr(label || 'Blank')}" placeholder="…">`;
    });
    // ☐ / ○ choices
    if (/[☐○]/.test(html)) {
      const g = `${slug}-g${++group}`;
      const marks = (html.match(/[☐○]/g) || []).length;
      const type = marks > 1 ? 'radio' : 'checkbox';
      html = html.replace(/([☐○])\s*([^☐○<]*)/g, (_m, mark, lbl) => {
        fieldCount++;
        // ○ marks are scale points: keep trailing text (e.g. "Polarity B") outside the choice.
        const l = mark === '○' ? '' : lbl.trim();
        const tail = mark === '○' && lbl.trim() ? ` <span class="pole">${lbl.trim()}</span>` : '';
        const cid = id();
        return `<label class="choice"><input type="${type}" name="${g}" id="${cid}" value="${attr(l || 'x')}"><span class="mark" aria-hidden="true"></span>${l ? `<span>${l}</span>` : `<span class="sr">Option</span>`}</label>${tail} `;
      });
    }
    return html;
  }

  function table(tok: Tokens.Table) {
    const hasEmpty = tok.rows.some((r) => r.some((c) => c.text.trim() === ''));
    // Rows can be added when the table is a blank grid, or numbered like "Goal 1, Goal 2".
    const blankRows = tok.rows.every((r) => r.every((c) => c.text.trim() === ''));
    const numberedRows = tok.rows.every((r) => /^[A-Za-z ]+\s\d+$/.test(r[0]?.text.trim() || '') && r.slice(1).every((c) => c.text.trim() === ''));
    const repeatable = hasEmpty && (blankRows || numberedRows);
    const headers = tok.header.map((h) => plain(h.text));
    const thead = `<thead><tr>${tok.header.map((h) => `<th scope="col" data-md="${attr(h.text)}">${inline(h.text) || '<span class="sr">Row</span>'}</th>`).join('')}</tr></thead>`;
    const rows = tok.rows.map((r, ri) => {
      const boxes = r.filter((c) => c.text.trim() === '☐').length;
      const rg = `${slug}-g${++group}`;
      const cells = r.map((c, ci) => {
        const t = c.text.trim();
        const head = headers[ci] || `Column ${ci + 1}`;
        const rowLabel = plain(r[0]?.text || '') || `Row ${ri + 1}`;
        if (t === '') {
          fieldCount++;
          return `<td class="cell-edit" data-kind="cell"><textarea id="${id()}" rows="2" aria-label="${attr(`${head}, ${rowLabel}`)}"></textarea></td>`;
        }
        if (t === '☐') {
          fieldCount++;
          const type = boxes > 1 ? 'radio' : 'checkbox';
          return `<td class="cell-choice" data-kind="choice"><label class="choice solo"><input type="${type}" name="${rg}" id="${id()}" value="${attr(head)}" aria-label="${attr(`${rowLabel}: ${head}`)}"><span class="mark" aria-hidden="true"></span></label></td>`;
        }
        if (/=\s*$/.test(t)) {
          fieldCount++;
          return `<td data-kind="calc">${inline(t)} <input type="text" inputmode="decimal" class="blank short" id="${id()}" aria-label="${attr(`${rowLabel} score`)}"></td>`;
        }
        return `<td data-kind="static" data-md="${attr(c.text)}">${inlineControls(c.text, head)}</td>`;
      });
      return `<tr>${cells.join('')}</tr>`;
    });
    const addRow = repeatable
      ? `<button type="button" class="add-row no-print" data-add-row><svg class="icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>Add row</button>`
      : '';
    return `<div class="ws-table" data-kind="table"${repeatable ? ' data-repeatable' : ''}><div class="ws-table-scroll"><table>${thead}<tbody>${rows.join('')}</tbody></table></div>${addRow}</div>`;
  }

  function walk(tokens: Token[]) {
    for (const t of tokens) {
      switch (t.type) {
        case 'heading': {
          const h = t as Tokens.Heading;
          lastHeading = plain(h.text);
          pendingHint = '';
          const lvl = h.depth <= 2 ? 2 : 3;
          out.push(`<h${lvl} class="ws-h" data-kind="h" data-level="${h.depth}" data-md="${attr(h.text)}">${inline(h.text)}</h${lvl}>`);
          break;
        }
        case 'paragraph': {
          const p = t as Tokens.Paragraph;
          const text = p.text.trim();
          if (text === '…' || text === '...') {
            fieldCount++;
            const fid = id();
            const hint = pendingHint;
            const ph = hint && !/[☐○]/.test(hint) ? plain(hint) : hint ? 'List the options, one per line' : '';
            // Attach the textarea to the heading just rendered.
            const last = out[out.length - 1] || '';
            if (/data-kind="h"/.test(last)) {
              out[out.length - 1] = last.replace(/^<h(\d) /, `<h$1 id="${fid}-label" `);
            } else if (/data-kind="hint"/.test(last) && /data-kind="h"/.test(out[out.length - 2] || '')) {
              out[out.length - 2] = out[out.length - 2].replace(/^<h(\d) /, `<h$1 id="${fid}-label" `);
            }
            const big = /picture|screenshot|sketch/i.test(lastHeading);
            out.push(
              `<div class="ws-field${big ? ' big' : ''}" data-kind="field"><textarea id="${fid}" aria-labelledby="${fid}-label" rows="${big ? 8 : 4}" placeholder="${attr(ph)}"></textarea></div>`,
            );
            pendingHint = '';
            break;
          }
          if (/^_[^_].*_$/.test(text) && !/_{3,}/.test(text)) {
            pendingHint = text.slice(1, -1);
            out.push(`<p class="ws-hint" data-kind="hint" data-md="${attr(text)}">${inline(text)}</p>`);
            break;
          }
          if (/^Source:/.test(text)) {
            attribution.push(inline(text));
            break;
          }
          if (/_{3,}|\[[^\]]+\](?!\()|[☐○]/.test(text)) {
            out.push(`<p class="ws-inline" data-kind="inline">${inlineControls(text, lastHeading)}</p>`);
          } else {
            out.push(`<p class="ws-static" data-kind="static" data-md="${attr(text)}">${inline(text)}</p>`);
          }
          break;
        }
        case 'table':
          out.push(table(t as Tokens.Table));
          break;
        case 'list': {
          const l = t as Tokens.List;
          const tag = l.ordered ? 'ol' : 'ul';
          const items = l.items.map((i) => `<li data-md="${attr(i.text)}">${inlineControls(i.text, lastHeading)}</li>`).join('');
          out.push(`<${tag} class="ws-list" data-kind="list" data-ordered="${l.ordered ? 1 : 0}">${items}</${tag}>`);
          break;
        }
        case 'blockquote':
          out.push(`<blockquote class="ws-static" data-kind="static" data-md="${attr((t as Tokens.Blockquote).text)}">${inline((t as Tokens.Blockquote).text)}</blockquote>`);
          break;
        case 'hr':
        case 'space':
          break;
        default:
          if ('raw' in t && t.raw.trim()) out.push(`<div class="ws-static" data-kind="static" data-md="${attr(t.raw.trim())}">${inline(t.raw)}</div>`);
      }
    }
  }

  walk(marked.lexer(src));
  return { html: out.join('\n'), attribution, fieldCount };
}
