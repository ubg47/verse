
export default async function handler(req, res) {
  try {
    const response = await fetch(
      "https://bible-api-navy.vercel.app/verse/random?version=NIV&language=en"
    );

    if (!response.ok) throw new Error("Bible API failed");

    const data = await response.json();

    const escapeXml = (value) =>
      String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;"
      })[c]);

    const passage = escapeXml(data.passage);
    const citation = escapeXml(data.citation);

    // Wrap the verse into readable lines
    const words = passage.split(" ");
    const lines = [];
    let line = "";

    for (const word of words) {
      if ((line + " " + word).trim().length > 55) {
        lines.push(line);
        line = word;
      } else {
        line = (line + " " + word).trim();
      }
    }
    if (line) lines.push(line);

    const visibleLines = lines.slice(0, 4);

    const verseText = visibleLines.map((line, i) =>
      `<text x="400" y="${112 + i * 32}"
        text-anchor="middle" fill="#ffca3a"
        font-family="Arial" font-size="21">
        ${line}
      </text>`
    ).join("");

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="800" height="300" viewBox="0 0 800 300">

      <rect width="800" height="300" rx="18" fill="#242423"/>

      <rect x="4" y="4" width="792" height="292"
            rx="15" fill="none"
            stroke="#8ac926" stroke-width="3"/>

      <text x="400" y="48" text-anchor="middle"
            fill="#8ac926" font-family="Arial"
            font-size="27" font-weight="bold">
        ✝ VERSE OF THE DAY
      </text>

      ${verseText}

      <text x="400" y="245" text-anchor="middle"
            fill="#8ac926" font-family="Arial"
            font-size="25" font-weight="bold">
        ${citation}
      </text>

      <text x="400" y="276" text-anchor="middle"
            fill="#aaaaaa" font-family="Arial"
            font-size="14">
        NEW INTERNATIONAL VERSION
      </text>
    </svg>`;

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.status(200).send(svg);

  } catch (error) {
    res.status(500).send("Unable to load Bible verse");
  }
}
