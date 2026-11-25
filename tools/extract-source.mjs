/**
 * Pulls the two pieces of real markup out of the captured SSR HTML:
 *  - the streamed page body (inside <div hidden id="S:0">)
 *  - the site footer, which is rendered as a body-level sibling
 *
 * Usage: node tools/extract-source.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const html = readFileSync("docs/research/gitskins/home.html", "utf8");

function sliceBalanced(source, startTag, endTag) {
  const start = source.indexOf(startTag);
  if (start === -1) throw new Error(`missing ${startTag}`);
  let depth = 1;
  let i = start + startTag.length;
  const re = new RegExp(`<${endTag}\\b|</${endTag}>`, "g");
  re.lastIndex = i;
  let m;
  while ((m = re.exec(source))) {
    if (m[0].startsWith("</")) {
      depth -= 1;
      if (depth === 0) return source.slice(i, m.index);
    } else {
      depth += 1;
    }
  }
  throw new Error(`unbalanced ${startTag}`);
}

const pageStart = '<div hidden id="S:0">';
const pageStartIdx = html.indexOf(pageStart);
if (pageStartIdx === -1) throw new Error("missing streamed page block");

// The hidden wrapper itself holds the page div; walk divs from just inside it.
const inner = html.slice(pageStartIdx + pageStart.length);
let depth = 1;
let end = inner.length;
const re = /<div\b|<\/div>/g;
let m;
while ((m = re.exec(inner))) {
  if (m[0] === "</div>") {
    depth -= 1;
    if (depth === 0) {
      end = m.index;
      break;
    }
  } else {
    depth += 1;
  }
}

let page = inner.slice(0, end);
page = page.replace(/<script[\s\S]*?<\/script>/g, "");
writeFileSync("docs/research/gitskins/page-markup.html", page);

const footerOpen = '<footer class="_footer_k7x2o_2">';
const footer = sliceBalanced(html, footerOpen, "footer");
const footerMarkup = `${footerOpen}${footer}</footer>`;
writeFileSync("docs/research/gitskins/footer-markup.html", footerMarkup);

console.log("page-markup.html", page.length, "bytes");
console.log("footer-markup.html", footerMarkup.length, "bytes");
