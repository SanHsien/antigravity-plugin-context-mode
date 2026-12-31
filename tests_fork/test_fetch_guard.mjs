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
