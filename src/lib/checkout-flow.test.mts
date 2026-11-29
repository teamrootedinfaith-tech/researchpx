import assert from "node:assert/strict";
import { test } from "node:test";
import { afterGoogleDestination } from "./after-google.ts";

test("Google checkout returns straight to checkout when the profile is incomplete", () => {
  assert.equal(afterGoogleDestination("/checkout/", false), "/checkout/");
  assert.equal(afterGoogleDestination("/checkout/", true), "/checkout/");
  assert.equal(afterGoogleDestination("/account/", false), "/account/finish/?next=%2Faccount%2F");
  assert.equal(afterGoogleDestination("/account/", true), "/account/");
});
