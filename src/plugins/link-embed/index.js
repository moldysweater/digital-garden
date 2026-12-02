const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function parseEmbedBlock(raw) {
  const data = {};
  for (const line of raw.split("\n")) {
    const match = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (match) {
      let val = match[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      data[match[1]] = val;
    }
  }
  return data;
}

module.exports = {
  setupEleventy(eleventyConfig) {
    eleventyConfig.addTransform("obsidian-link-embed", function (content) {
      if (!this.page.outputPath || !this.page.outputPath.endsWith(".html")) {
        return content;
      }

      return content.replace(
        /<pre><code class="language-embed">([\s\S]*?)<\/code><\/pre>/g,
        (_, rawCode) => {
          const decoded = rawCode
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'")
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">");

          const { title, description, url, image, favicon } = parseEmbedBlock(decoded);
          if (!url) return _;

          let hostname = url;
          try {
            hostname = new URL(url).hostname;
          } catch {}

          return `
          <a class="dg-link-embed-card" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">
            <div class="dg-link-embed-body">
              <div class="dg-link-embed-title">${escapeHtml(title || url)}</div>
              ${description ? `<div class="dg-link-embed-desc">${escapeHtml(description)}</div>` : ""}
              <div class="dg-link-embed-meta">
                ${favicon ? `<img src="${escapeHtml(favicon)}" alt="" class="dg-link-embed-favicon" loading="lazy" />` : ""}
                <span>${escapeHtml(hostname)}</span>
              </div>
            </div>
            ${image ? `<div class="dg-link-embed-thumb"><img src="${escapeHtml(image)}" alt="" loading="lazy" /></div>` : ""}
          </a>
        `;
        }
      );
    });
  }
};
