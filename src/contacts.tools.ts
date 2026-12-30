import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createContacts, type Contacts } from "./contacts.ts";
import { createContactInput, searchContactsInput } from "./contacts.inputs.ts";
import { linesResult, textResult } from "./results.ts";

export function registerContactsTools(
  server: McpServer,
  contacts: Contacts = createContacts(),
) {
  server.registerTool(
    "contacts_create",
    {
      title: "Create Contact",
      description:
        "Create a new contact in the default account of Apple Contacts",
      inputSchema: createContactInput.shape,
    },
    async (input) => {
      const { id } = await contacts.create(input);
      const name = [input.firstName, input.lastName].filter(Boolean).join(" ");

      return textResult(`Created contact "${name}" (id: ${id}).`);
    },
  );

  server.registerTool(
    "contacts_search",
    {
      title: "Search Contacts",
      description:
        "Search Apple Contacts by name. Returns one line per contact with name, phones, emails, and id.",
      inputSchema: searchContactsInput.shape,
    },
    async (input) =>
      linesResult(await contacts.search(input), "No contacts found."),
  );
}
