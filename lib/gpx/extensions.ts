import { isElement, nodeVal } from "../shared";

export type ExtendedValues = [string, string | number][];

export function getExtensions(node: Element | null): ExtendedValues {
  let values: [string, string | number][] = [];
  if (node === null) return values;
  for (const child of Array.from(node.childNodes)) {
    if (!isElement(child)) continue;
    const name = abbreviateName(child.nodeName);
    if (child.localName === "TrackPointExtension") {
      // loop again for nested garmin extensions (eg. "gpxtpx:hr"). The
      // prefix differs between apps (gpxtpx: from Strava, ns3: from
      // Garmin Connect), so match on the local name.
      values = values.concat(
        getExtensions(child).map(([name, val]): [string, string | number] => [
          abbreviateName(name.replace(/^[^:]*:/, "gpxtpx:")),
          val,
        ])
      );
    } else {
      // push custom extension (eg. "power")
      const val = nodeVal(child);
      values.push([name, parseNumeric(val)]);
    }
  }
  return values;
}

function abbreviateName(name: string) {
  return ["heart", "gpxtpx:hr", "hr"].includes(name) ? "heart" : name;
}

const NUMBER = /^\s*[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?\s*$/i;

/**
 * Only convert values that are a number as a whole. parseFloat alone
 * would turn text like "2024-01-01T10:00:00Z" into 2024.
 */
function parseNumeric(val: string) {
  return NUMBER.test(val) ? Number.parseFloat(val) : val;
}
