export function isManifesto(fileURL) {
  const path = fileURL?.pathname;
  return path?.endsWith('/content/manifesto.md') || /\/content\/manifesto\/[\w-]+\/v[\d.]+\.md$/.test(path ?? '');
}

function element(tagName, properties, children) {
  return { type: 'element', tagName, properties, children };
}

export const manifestoDocument = {
  name: 'manifesto-document',
  before(root, ctx) {
    const blocks = root.children.filter((node) => node.type !== 'text' || node.value.trim());
    const [title, subtitle, acronym, status, ...document] = blocks;
    if ([title, subtitle, acronym, status].map((node) => node?.tagName).join(' ') !== 'h1 h3 p p') {
      throw new Error('Expected the manifesto title, subtitle, acronym and version before the preamble.');
    }
    const frontmatter = ctx.data.astro.frontmatter;
    if (ctx.textContent(title) !== frontmatter.title) {
      throw new Error('The manifesto title must match its metadata.');
    }
    Object.assign(frontmatter, {
      subtitle: ctx.textContent(subtitle),
      acronym: ctx.textContent(acronym),
      versionLine: ctx.textContent(status),
    });

    const closing = document.findIndex((node) => node.tagName === 'hr');
    if (closing < 1) throw new Error('Expected the manifesto closing declaration after a horizontal rule.');
    const stewardship = document[closing - 1];
    ctx.setField(root, 'children', [
      ...document.slice(0, closing - 1),
      { ...stewardship, properties: { ...stewardship.properties, className: ['manifesto-stewardship'] } },
      document[closing],
      element('div', { className: ['manifesto-closing'] }, document.slice(closing + 1)),
    ]);
  },
  element: {
    filter: ['h2'],
    visit(node, ctx) {
      const title = ctx.textContent(node);
      const article = title.match(/^(.+? )([IVX]+)( — .+)$/u);
      ctx.setProperty(node, 'tabIndex', -1);
      if (!article) {
        const firstHeading = ctx.parent(node).children.find((child) => child.tagName === 'h2');
        ctx.setProperty(node, 'id', ctx.textContent(firstHeading) === title ? 'preamble' : 'our-commitment');
        return;
      }
      const [, prefix, numeral, remainder] = article;
      ctx.setProperty(node, 'id', `article-${numeral.toLowerCase()}`);
      ctx.setField(node, 'children', [
        { type: 'text', value: prefix },
        element('span', { className: ['manifesto-numeral'] }, [{ type: 'text', value: numeral }]),
        { type: 'text', value: remainder },
      ]);
    },
  },
};
