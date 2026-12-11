import { type P, get1, nodeVal } from "../shared";

const STYLE_NS = "http://www.topografix.com/GPX/gpx_style/0/2";

export function getLineStyle(node: Element | null): P {
  if (!node) return {};

  const line =
    node.getElementsByTagNameNS(STYLE_NS, "line")[0] || get1(node, "line");
  if (!line) return {};

  const value = (name: string) =>
    nodeVal(line.getElementsByTagNameNS(STYLE_NS, name)[0] || get1(line, name));
  const color = value("color");
  const opacity = Number.parseFloat(value("opacity"));
  const width = Number.parseFloat(value("width"));

  const style: P = {};
  if (color) style.stroke = `#${color}`;
  if (!Number.isNaN(opacity)) style["stroke-opacity"] = opacity;
  // GPX width is in mm, convert to px with 96 px per inch.
  if (!Number.isNaN(width)) style["stroke-width"] = (width * 96) / 25.4;
  return style;
}
