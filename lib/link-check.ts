import "server-only";
import { lookup, type LookupAddress } from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";

/** Addresses inside a private network. The server must never be sent there, not even by a redirect. */
const blocked = new BlockList();
for (const [net, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3]] as const)
  blocked.addSubnet(net, bits, "ipv4");

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !blocked.check(address, "ipv4");
  // Ordinary public IPv6 is 2000::/3. Tunnels that can carry a private IPv4 address are left out.
  return family === 6 && /^[23][0-9a-f]{3}:/i.test(address) && !/^(2002:|2001:0{0,4}:)/i.test(address);
}

/** Checks the address at the moment of connecting, so a name cannot change to a private one in between. */
const publicLookup: LookupFunction = (host, options, done) => {
  lookup(host, { ...options, all: true }, (error, found) => {
    const list = (found ?? []) as LookupAddress[];
    if (error) return done(error, "", 0);
    if (!list.length || !list.every(({ address }) => isPublicAddress(address))) return done(new Error("Not a public address"), "", 0);
    if (options.all) done(null, list);
    else done(null, list[0].address, list[0].family);
  });
};

function request(url: URL, signal: AbortSignal) {
  return new Promise<{ status: number; next?: string }>((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const call = client.get(url, { signal, lookup: publicLookup, agent: false, headers: { "user-agent": "portfolio-link-check", accept: "text/html,*/*" } }, (response) => {
      resolve({ status: response.statusCode ?? 0, next: response.headers.location });
      // Only the answer code matters. The page itself is never read.
      response.destroy();
    });
    call.on("error", reject);
  });
}

/** True when the site opens, false when it does not, null when it answered but would not say. */
export async function checkLink(address: string): Promise<boolean | null> {
  const signal = AbortSignal.timeout(8000);
  try {
    let url = new URL(address);
    for (let hop = 0; hop < 5; hop++) {
      const host = url.hostname.replace(/^\[|\]$/g, "");
      if (!/^https?:$/.test(url.protocol) || (isIP(host) && !isPublicAddress(host))) return false;
      const { status, next } = await request(url, signal);
      if (status >= 300 && status < 400 && next) {
        url = new URL(next, url);
        continue;
      }
      if (status >= 200 && status < 300) return true;
      // Some sites refuse automatic visits but work for people.
      return [401, 403, 405, 429].includes(status) ? null : false;
    }
    return false;
  } catch {
    return false;
  }
}
