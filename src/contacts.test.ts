import { describe, expect, test } from "bun:test";
import { createContacts } from "./contacts.ts";
import { recordingRun } from "./testing.ts";

const ID = "80C37AE0-1557-46BA-8185-5123E469B9D8:ABPerson";

describe("contacts.create", () => {
  test("writes the name, phones and emails and returns the id", async () => {
    const { run, scripts, languages } = recordingRun(ID);

    const contact = await createContacts(run).create({
      firstName: "Ada",
      lastName: "Lovelace",
      phones: ["+54 9 11 5555 0100", "555-0101"],
      emails: ["ada@example.com"],
    });

    expect(contact).toEqual({ id: ID });
    expect(languages).toEqual(["JavaScript"]);
    expect(scripts[0]).toContain('contact.givenName = "Ada"');
    expect(scripts[0]).toContain('contact.familyName = "Lovelace"');
    expect(scripts[0]).toContain('["+54 9 11 5555 0100","555-0101"]');
    expect(scripts[0]).toContain('["ada@example.com"]');
  });

  test("writes the address", async () => {
    const { run, scripts } = recordingRun(ID);

    await createContacts(run).create({
      firstName: "Ada",
      address: { street: "Main 1", city: "London" },
    });

    expect(scripts[0]).toContain(
      'const address = {"street":"Main 1","city":"London"};',
    );
  });

  test("needs only a first name", async () => {
    const { run, scripts } = recordingRun(ID);

    await createContacts(run).create({ firstName: "Ada" });

    expect(scripts[0]).toContain('contact.familyName = ""');
    expect(scripts[0]).toContain("const phones = []");
    expect(scripts[0]).toContain("const emails = []");
    expect(scripts[0]).toContain("const address = null");
  });

  test("escapes quotes and backslashes", async () => {
    const { run, scripts } = recordingRun(ID);

    await createContacts(run).create({ firstName: 'Ada "A" \\' });

    expect(scripts[0]).toContain('contact.givenName = "Ada \\"A\\" \\\\"');
  });
});
