import dns from "node:dns";
import test from "node:test";
import assert from "node:assert/strict";
import { fetchUrlText, isBlockedHost } from "../lib/tools.js";

test("isBlockedHost blocks loopback, link-local, RFC1918, and allows public hosts", () => {
  for (const h of [
    "localhost",
    "sub.localhost",
    "127.0.0.1",
    "10.0.0.1",
    "172.16.5.4",
    "192.168.1.1",
    "169.254.169.254",
    "0.0.0.0",
    "::1",
    "[::1]",
    "fe80::1",
    "fd00::1",
  ]) {
    assert.equal(isBlockedHost(h), true, `expected blocked: ${h}`);
  }
  for (const h of ["example.com", "api.github.com", "172.15.0.1", "172.32.0.1"]) {
    assert.equal(isBlockedHost(h), false, `expected allowed: ${h}`);
  }
});

test("fetchUrlText rejects non-http protocols and local hosts before connecting", async () => {
  await assert.rejects(() => fetchUrlText("file:///etc/passwd"), /Unsupported URL protocol/);
  await assert.rejects(() => fetchUrlText("http://127.0.0.1:8080/secret"), /Blocked local or private host/);
  await assert.rejects(() => fetchUrlText("http://169.254.169.254/latest/meta-data/"), /Blocked local or private host/);
  await assert.rejects(() => fetchUrlText("http://localhost/admin"), /Blocked local or private host/);
});

test("public names that merely start like a private IPv6 prefix are allowed", () => {
  for (const h of ["fda.gov", "fcc.gov", "fc2.com", "fdroid.org"]) {
    assert.equal(isBlockedHost(h), false, `expected allowed: ${h}`);
  }
});

test("alternative spellings of local addresses are blocked", () => {
  // new URL() rewrites these the way fetchUrlText sees them.
  for (const url of [
    "http://[::ffff:127.0.0.1]/",
    "http://[::ffff:192.168.1.1]/",
    "http://[fe90::1]/",
    "http://2130706433/",
    "http://localhost./",
  ]) {
    assert.equal(isBlockedHost(new URL(url).hostname), true, `expected blocked: ${url}`);
  }
  assert.equal(isBlockedHost("::ffff:8.8.8.8"), false);
});

test("a public name that resolves to a local address is blocked before connecting", async (t) => {
  t.mock.method(dns, "lookup", (_host, _options, callback) =>
    callback(null, [{ address: "93.184.215.14", family: 4 }, { address: "127.0.0.1", family: 4 }])
  );
  await assert.rejects(() => fetchUrlText("http://rebind.example/"), /Blocked local or private host: rebind\.example/);
});
